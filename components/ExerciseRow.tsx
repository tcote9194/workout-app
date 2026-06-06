"use client";

import { useState, useTransition } from "react";
import { demoLink } from "@/lib/prompt";
import { rateExercise, logExerciseAction } from "@/app/actions";
import type { ExerciseState, PlanExercise } from "@/lib/types";

export function ExerciseRow({
  ex,
  workoutId,
  state,
  interactive,
}: {
  ex: PlanExercise;
  workoutId?: string;
  state?: ExerciseState;
  interactive: boolean;
}) {
  const [rating, setRating] = useState(state?.rating ?? 0);
  const [weight, setWeight] = useState(state?.weight?.toString() ?? "");
  const [reps, setReps] = useState(state?.reps?.toString() ?? "");
  const [, start] = useTransition();

  const link = (
    <a
      href={demoLink(ex.name, ex.demo_query)}
      target="_blank"
      rel="noreferrer"
      className="font-medium underline decoration-border decoration-dotted underline-offset-4"
    >
      {ex.name}
    </a>
  );

  if (!interactive) {
    return (
      <li className="flex items-start justify-between gap-3 py-1.5">
        <div className="min-w-0">
          {link}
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

  const rate = (value: number) => {
    const next = rating === value ? 0 : value;
    setRating(next);
    start(() => rateExercise(ex.name, next));
  };

  const saveLog = () => {
    const w = weight.trim() === "" ? null : Number(weight);
    const r = reps.trim() === "" ? null : Number(reps);
    start(() => logExerciseAction(workoutId!, ex.name, w, r));
  };

  return (
    <li className="py-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {link}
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
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <button
          onClick={() => rate(1)}
          className={`rounded-md border px-2 py-1 text-xs transition ${
            rating > 0
              ? "border-accent bg-accent-dim text-accent"
              : "border-border text-muted"
          }`}
          aria-label="Like exercise"
        >
          👍
        </button>
        <button
          onClick={() => rate(-1)}
          className={`rounded-md border px-2 py-1 text-xs transition ${
            rating < 0
              ? "border-danger bg-danger/10 text-danger"
              : "border-border text-muted"
          }`}
          aria-label="Dislike exercise"
        >
          👎
        </button>

        <div className="ml-auto flex items-center gap-1 text-sm">
          <input
            type="number"
            inputMode="decimal"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            onBlur={saveLog}
            placeholder="wt"
            className="w-14 rounded-md border border-border bg-surface-2 px-2 py-1 text-right outline-none focus:border-accent"
          />
          <span className="text-xs text-muted">lb ×</span>
          <input
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            onBlur={saveLog}
            placeholder="reps"
            className="w-14 rounded-md border border-border bg-surface-2 px-2 py-1 text-right outline-none focus:border-accent"
          />
        </div>
      </div>

      {state?.lastWeight != null ? (
        <p className="mt-1 text-right text-[11px] text-muted">
          last: {state.lastWeight} lb
          {state.lastReps != null ? ` × ${state.lastReps}` : ""}
        </p>
      ) : null}
    </li>
  );
}
