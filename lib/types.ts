// Shared types for the Workout Coach app.

export type GymSlug = "home" | "kris";
export type Profile = "tom" | "kris";

export interface User {
  slug: Profile;
  name: string;
  pin_hash: string | null;
  created_at: string;
}

// Per-exercise UI state for the current user, keyed by exercise name.
export interface ExerciseState {
  rating: number; // 1 | -1 | 0
  weight: number | null; // logged for THIS workout
  reps: number | null; // logged for THIS workout
  lastWeight: number | null; // most recent weight for this exercise (any workout)
  lastReps: number | null;
}

export type ExerciseStateMap = Record<string, ExerciseState>;

export interface EquipmentItem {
  name: string;
  available: boolean;
  note?: string;
}

export interface Gym {
  id: string;
  slug: GymSlug;
  name: string;
  weekdays: number[]; // 0=Sun..6=Sat
  cardio: "treadmill" | "rower";
  shared_db_kb: boolean;
  equipment: EquipmentItem[];
  created_at: string;
}

// ---- Generated workout plan (the JSON shape the model must return) ----

export interface PlanExercise {
  name: string;
  // reps as written by the trainer, e.g. "15", "10 ea", "30 sec", "12 ea"
  reps: string;
  // optional: which partner / station this is, used for shared-equipment days
  station?: string; // e.g. "DB", "KB", "TRX", "bodyweight"
  // optional progressive overload across the 4-week block
  progression?: string; // e.g. "W1 3x15 -> W4 4x8"
  demo_query?: string; // search term used to build a "how to" link
}

export interface PlanBlock {
  label: string; // "Block 1"
  rounds: string; // "4x", "3x", "1x"
  sequencing_note: string; // one-line rationale for why these are grouped/ordered
  exercises: PlanExercise[];
}

export interface WorkoutPlan {
  warmup: { rounds: string; exercises: PlanExercise[] };
  blocks: PlanBlock[];
  finisher: { format: string; note?: string };
}

export interface Workout {
  id: string;
  week_id: string | null;
  gym_id: string | null;
  weekday: number | null;
  date: string | null;
  theme: string | null;
  title: string | null;
  plan: WorkoutPlan;
  rationale: string | null;
  source: "generated" | "trainer" | "manual";
  status: "planned" | "done" | "skipped";
  created_at: string;
}

export interface Week {
  id: string;
  label: string | null;
  theme: string | null;
  week_number: number;
  block_id: string | null;
  partner_present: boolean;
  constraints_note: string | null;
  created_at: string;
}

export interface Feedback {
  id: string;
  workout_id: string;
  profile: Profile;
  rating: number; // 1 | -1 | 0
  notes: string | null;
  created_at: string;
}

export interface LogEntry {
  id: string;
  workout_id: string;
  profile: Profile;
  block_index: number | null;
  exercise_name: string;
  set_index: number | null;
  weight: number | null;
  reps: number | null;
  done: boolean;
  notes: string | null;
  created_at: string;
}

// ---- Generation request (what the UI sends to /api/generate) ----

export interface GenerateRequest {
  gymSlug: GymSlug;
  weekday: number;
  theme?: string; // optional; model picks one contrasting prior week if omitted
  priorTheme?: string; // theme of the most recent week, to contrast against
  weekNumber?: number; // 1-4 within a progressive block
  partnerPresent: boolean;
  sessionLength: 45 | 60 | 75;
  constraints?: string; // free text: "wrist sore", "pre-drive day", etc.
  // recent liked / disliked exercise names to bias generation
  liked?: string[];
  disliked?: string[];
}

export interface GenerateResponse {
  title: string;
  theme: string;
  rationale: string;
  plan: WorkoutPlan;
}
