import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkout } from "@/lib/data";
import { WorkoutView } from "@/components/WorkoutView";
import { WorkoutControls } from "@/components/WorkoutControls";

export const dynamic = "force-dynamic";

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workout = await getWorkout(id).catch(() => null);
  if (!workout) notFound();

  return (
    <div className="space-y-4">
      <Link href="/history" className="text-xs text-muted underline">
        ← History
      </Link>
      <div>
        <h1 className="text-xl font-bold leading-tight">{workout.title}</h1>
        {workout.theme ? (
          <p className="text-sm text-accent">{workout.theme}</p>
        ) : null}
      </div>

      <WorkoutControls workoutId={workout.id} initialStatus={workout.status} />

      <WorkoutView plan={workout.plan} rationale={workout.rationale} />
    </div>
  );
}
