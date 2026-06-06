import { ExerciseRow } from "./ExerciseRow";
import type { ExerciseStateMap, WorkoutPlan } from "@/lib/types";

export function WorkoutView({
  plan,
  rationale,
  workoutId,
  state,
  interactive = false,
}: {
  plan: WorkoutPlan;
  rationale?: string | null;
  workoutId?: string;
  state?: ExerciseStateMap;
  interactive?: boolean;
}) {
  return (
    <div className="space-y-4">
      {rationale ? (
        <p className="rounded-xl border border-border bg-accent-dim/40 p-3 text-sm leading-relaxed text-text">
          {rationale}
        </p>
      ) : null}

      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-1 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
            Warm-up
          </h3>
          <span className="text-xs text-muted">{plan.warmup.rounds}</span>
        </div>
        <ul className="divide-y divide-border/60">
          {plan.warmup.exercises.map((ex, i) => (
            <ExerciseRow key={i} ex={ex} interactive={false} />
          ))}
        </ul>
      </section>

      {plan.blocks.map((block, bi) => (
        <section
          key={bi}
          className="rounded-xl border border-border bg-surface p-4"
        >
          <div className="mb-1 flex items-baseline justify-between">
            <h3 className="text-sm font-semibold">{block.label}</h3>
            <span className="text-xs font-semibold text-accent">
              {block.rounds}
            </span>
          </div>
          {block.sequencing_note ? (
            <p className="mb-2 text-xs italic text-muted">
              {block.sequencing_note}
            </p>
          ) : null}
          <ul className="divide-y divide-border/60">
            {block.exercises.map((ex, i) => (
              <ExerciseRow
                key={i}
                ex={ex}
                workoutId={workoutId}
                state={state?.[ex.name]}
                interactive={interactive}
              />
            ))}
          </ul>
        </section>
      ))}

      <section className="rounded-xl border border-border bg-surface p-4">
        <h3 className="mb-1 text-sm font-semibold uppercase tracking-wide text-muted">
          Finisher
        </h3>
        <p className="text-sm">{plan.finisher.format}</p>
        {plan.finisher.note ? (
          <p className="mt-1 text-xs text-muted">{plan.finisher.note}</p>
        ) : null}
      </section>
    </div>
  );
}
