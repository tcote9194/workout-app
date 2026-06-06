import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseConfigured } from "@/lib/supabase/server";
import { getWorkouts, getGyms, getWorkoutExerciseState } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { WorkoutView } from "@/components/WorkoutView";
import { WorkoutControls } from "@/components/WorkoutControls";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  if (!supabaseConfigured()) {
    return (
      <SetupBanner missing={["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]} />
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let workouts;
  let gymsCount = 0;
  try {
    const [w, gyms] = await Promise.all([getWorkouts(1), getGyms()]);
    workouts = w;
    gymsCount = gyms.length;
  } catch {
    return (
      <div className="rounded-xl border border-border bg-surface p-5 text-sm">
        <h2 className="mb-2 text-base font-semibold">Database not reachable</h2>
        <p className="text-muted">
          Check your Supabase keys and that you ran the schema +
          migrations.
        </p>
      </div>
    );
  }

  if (gymsCount === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5 text-sm">
        <h2 className="mb-2 text-base font-semibold">Run the schema</h2>
        <p className="text-muted">
          No gyms found. Run{" "}
          <code className="text-accent">supabase/schema.sql</code> then the
          migrations in the Supabase SQL editor.
        </p>
      </div>
    );
  }

  const latest = workouts[0];

  if (!latest) {
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-xl border border-border bg-surface p-8">
          <p className="text-4xl">🏋️</p>
          <h2 className="mt-3 text-lg font-semibold">No workout yet</h2>
          <p className="mt-1 text-sm text-muted">Generate your first session.</p>
          <Link
            href="/generate"
            className="mt-4 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-black"
          >
            Generate a workout
          </Link>
        </div>
      </div>
    );
  }

  const state = await getWorkoutExerciseState(latest.id, user.slug, latest.plan);

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <div>
          <h1 className="text-xl font-bold leading-tight">{latest.title}</h1>
          {latest.theme ? (
            <p className="text-sm text-accent">{latest.theme}</p>
          ) : null}
        </div>
        <Link href="/generate" className="text-xs text-muted underline">
          New
        </Link>
      </div>

      <WorkoutControls workoutId={latest.id} initialStatus={latest.status} />

      <WorkoutView
        plan={latest.plan}
        rationale={latest.rationale}
        workoutId={latest.id}
        state={state}
        interactive
      />
    </div>
  );
}
