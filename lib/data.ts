// Server-only data access. All DB reads/writes go through here.
import "server-only";
import { supabaseAdmin } from "./supabase/server";
import type {
  EquipmentItem,
  Feedback,
  Gym,
  GymSlug,
  LogEntry,
  Profile,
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

export async function saveFeedback(input: {
  workoutId: string;
  profile: Profile;
  rating: number;
  notes?: string;
}): Promise<void> {
  const sb = supabaseAdmin();
  // one feedback row per (workout, profile): delete old then insert
  await sb
    .from("feedback")
    .delete()
    .eq("workout_id", input.workoutId)
    .eq("profile", input.profile);
  const { error } = await sb.from("feedback").insert({
    workout_id: input.workoutId,
    profile: input.profile,
    rating: input.rating,
    notes: input.notes ?? null,
  });
  if (error) throw error;
}

export async function getFeedbackForWorkout(
  workoutId: string,
): Promise<Feedback[]> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("feedback")
    .select("*")
    .eq("workout_id", workoutId);
  if (error) throw error;
  return (data ?? []) as unknown as Feedback[];
}

// Pull liked / disliked exercise names from recent rated workouts to bias the
// next generation. Liked = exercises from up-voted workouts; disliked = down.
export async function getTasteSignals(profile: Profile): Promise<{
  liked: string[];
  disliked: string[];
}> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("feedback")
    .select("rating, workouts(plan)")
    .eq("profile", profile)
    .order("created_at", { ascending: false })
    .limit(12);
  if (error) throw error;

  const liked = new Set<string>();
  const disliked = new Set<string>();
  for (const row of (data ?? []) as unknown[]) {
    const r = row as {
      rating: number;
      // the join may come back as an object or a single-element array
      workouts: { plan: WorkoutPlan } | { plan: WorkoutPlan }[] | null;
    };
    const joined = Array.isArray(r.workouts) ? r.workouts[0] : r.workouts;
    const plan = joined?.plan;
    if (!plan) continue;
    const names = plan.blocks.flatMap((b) => b.exercises.map((e) => e.name));
    for (const n of names) {
      if (r.rating > 0) liked.add(n);
      else if (r.rating < 0) disliked.add(n);
    }
  }
  // a disliked exercise overrides a liked one
  for (const d of disliked) liked.delete(d);
  return {
    liked: [...liked].slice(0, 12),
    disliked: [...disliked].slice(0, 12),
  };
}

export async function logSets(
  workoutId: string,
  profile: Profile,
  entries: Array<{
    block_index: number | null;
    exercise_name: string;
    set_index: number | null;
    weight: number | null;
    reps: number | null;
    done: boolean;
  }>,
): Promise<void> {
  const sb = supabaseAdmin();
  // simplest reliable approach: clear this profile's logs for the workout, reinsert
  await sb
    .from("logs")
    .delete()
    .eq("workout_id", workoutId)
    .eq("profile", profile);
  if (entries.length === 0) return;
  const { error } = await sb.from("logs").insert(
    entries.map((e) => ({ ...e, workout_id: workoutId, profile })),
  );
  if (error) throw error;
}

export async function getLogs(
  workoutId: string,
  profile: Profile,
): Promise<LogEntry[]> {
  const sb = supabaseAdmin();
  const { data, error } = await sb
    .from("logs")
    .select("*")
    .eq("workout_id", workoutId)
    .eq("profile", profile);
  if (error) throw error;
  return (data ?? []) as unknown as LogEntry[];
}
