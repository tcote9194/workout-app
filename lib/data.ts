// Server-only data access. All DB reads/writes go through here.
import "server-only";
import { supabaseAdmin } from "./supabase/server";
import type {
  EquipmentItem,
  ExerciseStateMap,
  Gym,
  GymSlug,
  Profile,
  User,
  Workout,
  WorkoutPlan,
} from "./types";

export async function getGyms(): Promise<Gym[]> {
  const sb = supabaseAdmin();
  const { data, error } = await sb.from("gyms").select("*").order("slug");
  if (error) throw error;
  return (data ?? []) as unknown as Gym[];
}

export async function getGym(slug: GymSlug): Promise<Gym | null> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("gyms")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as Gym) ?? null;
}

export async function updateGymEquipment(
  slug: GymSlug,
  equipment: EquipmentItem[],
): Promise<void> {
  const sb = supabaseAdmin();
  const { error } = await sb
    .from("gyms")
    .update({ equipment })
    .eq("slug", slug);
  if (error) throw error;
}

export async function saveWorkout(input: {
  gymId: string | null;
  weekday: number | null;
  date: string | null;
  theme: string;
  title: string;
  plan: WorkoutPlan;
  rationale: string;
  source?: Workout["source"];
}): Promise<Workout> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("workouts")
    .insert({
      gym_id: input.gymId,
      weekday: input.weekday,
      date: input.date,
      theme: input.theme,
      title: input.title,
      plan: input.plan,
      rationale: input.rationale,
      source: input.source ?? "generated",
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as unknown as Workout;
}

export async function getWorkouts(limit = 60): Promise<Workout[]> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("workouts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as Workout[];
}

export async function getWorkout(id: string): Promise<Workout | null> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("workouts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as Workout) ?? null;
}

export async function setWorkoutStatus(
  id: string,
  status: Workout["status"],
): Promise<void> {
  const sb = supabaseAdmin();
  const { error } = await sb.from("workouts").update({ status }).eq("id", id);
  if (error) throw error;
}

// ---- Users / auth ----

export async function getUser(slug: Profile): Promise<User | null> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("users")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as User) ?? null;
}

export async function getUsers(): Promise<User[]> {
  const sb = supabaseAdmin();
  const { data, error } = await sb.from("users").select("*").order("slug");
  if (error) throw error;
  return (data ?? []) as unknown as User[];
}

export async function setUserPin(slug: Profile, pinHash: string): Promise<void> {
  const sb = supabaseAdmin();
  const { error } = await sb
    .from("users")
    .update({ pin_hash: pinHash })
    .eq("slug", slug);
  if (error) throw error;
}

// ---- Per-exercise feedback (the growing like/dislike log) ----

const norm = (s: string) => s.trim().toLowerCase();

// rating: 1 like, -1 dislike, 0 clears.
export async function setExerciseFeedback(
  userSlug: Profile,
  exerciseName: string,
  rating: number,
): Promise<void> {
  const sb = supabaseAdmin();
  // delete any existing row for this (user, exercise), then insert if non-zero
  const { data: existing } = await sb
    .from("exercise_feedback")
    .select("id, exercise_name")
    .eq("user_slug", userSlug);
  const match = (existing ?? []).find(
    (r: { exercise_name: string }) => norm(r.exercise_name) === norm(exerciseName),
  ) as { id: string } | undefined;
  if (match) {
    await sb.from("exercise_feedback").delete().eq("id", match.id);
  }
  if (rating !== 0) {
    const { error } = await sb.from("exercise_feedback").insert({
      user_slug: userSlug,
      exercise_name: exerciseName,
      rating,
    });
    if (error) throw error;
  }
}

// liked/disliked exercise names for a user, to bias generation.
export async function getTasteSignals(userSlug: Profile): Promise<{
  liked: string[];
  disliked: string[];
}> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("exercise_feedback")
    .select("exercise_name, rating")
    .eq("user_slug", userSlug)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as Array<{ exercise_name: string; rating: number }>;
  return {
    liked: rows.filter((r) => r.rating > 0).map((r) => r.exercise_name).slice(0, 20),
    disliked: rows
      .filter((r) => r.rating < 0)
      .map((r) => r.exercise_name)
      .slice(0, 20),
  };
}

// ---- Weight / reps logging (per user, per exercise) ----

export async function logExercise(
  workoutId: string,
  userSlug: Profile,
  exerciseName: string,
  weight: number | null,
  reps: number | null,
): Promise<void> {
  const sb = supabaseAdmin();
  // one row per (workout, user, exercise): clear then insert
  const { data: existing } = await sb
    .from("logs")
    .select("id")
    .eq("workout_id", workoutId)
    .eq("profile", userSlug)
    .eq("exercise_name", exerciseName);
  for (const r of (existing ?? []) as Array<{ id: string }>) {
    await sb.from("logs").delete().eq("id", r.id);
  }
  if (weight == null && reps == null) return;
  const { error } = await sb.from("logs").insert({
    workout_id: workoutId,
    profile: userSlug,
    exercise_name: exerciseName,
    weight,
    reps,
    done: true,
  });
  if (error) throw error;
}

// Build the per-exercise UI state map for a workout: this user's rating,
// this-workout log, and the last weight used for each exercise anywhere.
export async function getWorkoutExerciseState(
  workoutId: string,
  userSlug: Profile,
  plan: WorkoutPlan,
): Promise<ExerciseStateMap> {
  const sb = supabaseAdmin();
  const names = plan.blocks.flatMap((b) => b.exercises.map((e) => e.name));
  const unique = [...new Set(names)];
  const map: ExerciseStateMap = {};
  for (const n of unique) {
    map[n] = {
      rating: 0,
      weight: null,
      reps: null,
      lastWeight: null,
      lastReps: null,
    };
  }

  // ratings
  const { data: fb } = await sb
    .from("exercise_feedback")
    .select("exercise_name, rating")
    .eq("user_slug", userSlug);
  for (const r of (fb ?? []) as Array<{ exercise_name: string; rating: number }>) {
    const hit = unique.find((n) => norm(n) === norm(r.exercise_name));
    if (hit) map[hit].rating = r.rating;
  }

  // this-workout logs
  const { data: logs } = await sb
    .from("logs")
    .select("exercise_name, weight, reps")
    .eq("workout_id", workoutId)
    .eq("profile", userSlug);
  for (const l of (logs ?? []) as Array<{
    exercise_name: string;
    weight: number | null;
    reps: number | null;
  }>) {
    if (map[l.exercise_name]) {
      map[l.exercise_name].weight = l.weight;
      map[l.exercise_name].reps = l.reps;
    }
  }

  // last weight per exercise (across all workouts, this user)
  for (const n of unique) {
    const { data: prev } = await sb
      .from("logs")
      .select("weight, reps, created_at")
      .eq("profile", userSlug)
      .eq("exercise_name", n)
      .not("weight", "is", null)
      .order("created_at", { ascending: false })
      .limit(1);
    const row = (prev ?? [])[0] as
      | { weight: number | null; reps: number | null }
      | undefined;
    if (row) {
      map[n].lastWeight = row.weight;
      map[n].lastReps = row.reps;
    }
  }

  return map;
}

// Theme of the most recent workout, to contrast against in new generations.
export async function getLatestWorkoutTheme(): Promise<string | null> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("workouts")
    .select("theme")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  const row = (data ?? [])[0] as { theme: string | null } | undefined;
  return row?.theme ?? null;
}
