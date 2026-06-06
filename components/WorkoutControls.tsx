"use client";

import { useState, useTransition } from "react";
import { markStatus } from "@/app/actions";

export function WorkoutControls({
  workoutId,
  initialStatus,
}: {
  workoutId: string;
  initialStatus?: "planned" | "done" | "skipped";
}) {
  const [status, setStatus] = useState(initialStatus ?? "planned");
  const [pending, start] = useTransition();

  const setW = (s: "planned" | "done" | "skipped") => {
    setStatus(s);
    start(() => markStatus(workoutId, s));
  };

  return (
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
      {pending ? <span className="text-xs text-muted">Saving…</span> : null}
    </div>
  );
}
