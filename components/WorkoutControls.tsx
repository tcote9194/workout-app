"use client";

import { useState, useTransition } from "react";
import { useProfile } from "./ProfileProvider";
import { rateWorkout, markStatus } from "@/app/actions";

export function WorkoutControls({
  workoutId,
  initialRating,
  initialStatus,
}: {
  workoutId: string;
  initialRating?: number;
  initialStatus?: "planned" | "done" | "skipped";
}) {
  const { profile } = useProfile();
  const [rating, setRating] = useState(initialRating ?? 0);
  const [status, setStatus] = useState(initialStatus ?? "planned");
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [pending, start] = useTransition();

  const rate = (value: number) => {
    const next = rating === value ? 0 : value;
    setRating(next);
    start(() => rateWorkout(workoutId, profile, next, notes || undefined));
  };

  const setW = (s: "planned" | "done" | "skipped") => {
    setStatus(s);
    start(() => markStatus(workoutId, s));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <button
          onClick={() => rate(1)}
          className={`flex-1 rounded-lg border py-2 text-sm font-medium transition ${
            rating > 0
              ? "border-accent bg-accent-dim text-accent"
              : "border-border bg-surface text-muted"
          }`}
        >
          👍 Liked
        </button>
        <button
          onClick={() => rate(-1)}
          className={`flex-1 rounded-lg border py-2 text-sm font-medium transition ${
            rating < 0
              ? "border-danger bg-danger/10 text-danger"
              : "border-border bg-surface text-muted"
          }`}
        >
          👎 Didn&apos;t like
        </button>
        <button
          onClick={() => setShowNotes((s) => !s)}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted"
        >
          📝
        </button>
      </div>

      {showNotes ? (
        <div className="flex gap-2">
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (why you liked / disliked it)"
            className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none"
          />
          <button
            onClick={() =>
              start(() =>
                rateWorkout(workoutId, profile, rating, notes || undefined),
              )
            }
            className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-black"
          >
            Save
          </button>
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        <button
          onClick={() => setW(status === "done" ? "planned" : "done")}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
            status === "done"
              ? "bg-accent text-black"
              : "border border-border bg-surface text-text"
          }`}
        >
          {status === "done" ? "✓ Done" : "Mark done"}
        </button>
        <button
          onClick={() => setW(status === "skipped" ? "planned" : "skipped")}
          className={`rounded-lg border px-3 py-2 text-sm transition ${
            status === "skipped"
              ? "border-danger text-danger"
              : "border-border text-muted"
          }`}
        >
          Skip
        </button>
      </div>
      {pending ? <p className="text-xs text-muted">Saving…</p> : null}
    </div>
  );
}
