import { demoLink } from "@/lib/prompt";
import type { PlanExercise, WorkoutPlan } from "@/lib/types";

function ExerciseRow({ ex }: { ex: PlanExercise }) {
  return (
    <li className="flex items-start justify-between gap-3 py-1.5">
      <div className="min-w-0">
        <a
          href={demoLink(ex.name, ex.demo_query)}
          target="_blank"
          rel="noreferrer"
          className="font-medium underline decoration-border decoration-dotted underline-offset-4"
        >
          {ex.name}
        </a>
        {ex.station ? (
          <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
            {ex.station}
          </span>
        ) : null}
        {ex.progression ? (
          <div className="text-xs text-muted">{ex.progression}</div>
        ) : null}
      </div>
      <span className="shrink-0 text-sm text-accent">{ex.reps}</span>
    </li>
  );
}

export function WorkoutView({
  plan,
  rationale,
}: {
  plan: WorkoutPlan;
  rationale?: string | null;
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
            <ExerciseRow key={i} ex={ex} />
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
              <ExerciseRow key={i} ex={ex} />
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
