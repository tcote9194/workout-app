import Link from "next/link";
import { supabaseConfigured } from "@/lib/supabase/server";
import { getWorkouts, getGyms } from "@/lib/data";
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
          Check your Supabase keys and that you ran{" "}
          <code className="text-accent">supabase/schema.sql</code>.
        </p>
      </div>
    );
  }

  if (gymsCount === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5 text-sm">
        <h2 className="mb-2 text-base font-semibold">Run the schema</h2>
        <p className="text-muted">
          No gyms found. Paste{" "}
          <code className="text-accent">supabase/schema.sql</code> into the
          Supabase SQL editor and run it — that seeds your two gyms.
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
          <p className="mt-1 text-sm text-muted">
            Generate your first session in Mike&apos;s style.
          </p>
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

      <WorkoutView plan={latest.plan} rationale={latest.rationale} />
    </div>
  );
}
