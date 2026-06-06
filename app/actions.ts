"use server";

import { revalidatePath } from "next/cache";
import {
  saveWorkout,
  setWorkoutStatus,
  updateGymEquipment,
  setExerciseFeedback,
  logExercise,
  getUser,
  setUserPin,
} from "@/lib/data";
import {
  getCurrentUser,
  setSessionCookie,
  clearSessionCookie,
  hashPin,
  verifyPin,
} from "@/lib/auth";
import type { EquipmentItem, GymSlug, Profile, WorkoutPlan } from "@/lib/types";

// ---- Auth ----

export async function loginAction(
  slug: Profile,
  pin: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!/^\d{4}$/.test(pin)) {
    return { ok: false, error: "PIN must be 4 digits" };
  }
  const user = await getUser(slug);
  if (!user) return { ok: false, error: "Unknown user" };

  if (!user.pin_hash) {
    // first login sets the PIN
    await setUserPin(slug, hashPin(slug, pin));
    await setSessionCookie(slug);
    return { ok: true };
  }
  if (!verifyPin(slug, pin, user.pin_hash)) {
    return { ok: false, error: "Wrong PIN" };
  }
  await setSessionCookie(slug);
  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  revalidatePath("/");
}

// ---- Workouts ----

export async function saveGeneratedWorkout(input: {
  gymId: string | null;
  weekday: number | null;
  theme: string;
  title: string;
  plan: WorkoutPlan;
  rationale: string;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const wk = await saveWorkout({ ...input, date: today, source: "generated" });
  revalidatePath("/");
  revalidatePath("/history");
  return wk.id;
}

export async function markStatus(
  workoutId: string,
  status: "planned" | "done" | "skipped",
) {
  await setWorkoutStatus(workoutId, status);
  revalidatePath("/");
  revalidatePath("/history");
  revalidatePath(`/workout/${workoutId}`);
}

// ---- Per-exercise feedback + weight log (scoped to logged-in user) ----

export async function rateExercise(exerciseName: string, rating: number) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not signed in");
  await setExerciseFeedback(user.slug, exerciseName, rating);
  revalidatePath("/");
  revalidatePath("/exercises");
}

export async function logExerciseAction(
  workoutId: string,
  exerciseName: string,
  weight: number | null,
  reps: number | null,
) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not signed in");
  await logExercise(workoutId, user.slug, exerciseName, weight, reps);
  revalidatePath(`/workout/${workoutId}`);
  revalidatePath("/");
}

// ---- Equipment ----

export async function saveEquipment(slug: GymSlug, equipment: EquipmentItem[]) {
  await updateGymEquipment(slug, equipment);
  revalidatePath("/equipment");
}
