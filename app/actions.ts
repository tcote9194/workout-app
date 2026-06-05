"use server";

import { revalidatePath } from "next/cache";
import {
  saveWorkout,
  setWorkoutStatus,
  saveFeedback,
  updateGymEquipment,
  logSets,
} from "@/lib/data";
import type {
  EquipmentItem,
  GymSlug,
  Profile,
  WorkoutPlan,
} from "@/lib/types";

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

export async function rateWorkout(
  workoutId: string,
  profile: Profile,
  rating: number,
  notes?: string,
) {
  await saveFeedback({ workoutId, profile, rating, notes });
  revalidatePath("/history");
  revalidatePath(`/workout/${workoutId}`);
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

export async function saveEquipment(
  slug: GymSlug,
  equipment: EquipmentItem[],
) {
  await updateGymEquipment(slug, equipment);
  revalidatePath("/equipment");
}

export async function saveLogs(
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
) {
  await logSets(workoutId, profile, entries);
  revalidatePath(`/workout/${workoutId}`);
}
