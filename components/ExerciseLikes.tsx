"use client";

import { useState, useTransition } from "react";
import { rateExercise } from "@/app/actions";
import { demoLink } from "@/lib/prompt";

export function ExerciseLikes({
  liked,
  disliked,
}: {
  liked: string[];
  disliked: string[];
}) {
  const [likes, setLikes] = useState(liked);
  const [dislikes, setDislikes] = useState(disliked);
  const [, start] = useTransition();

  const remove = (name: string, from: "like" | "dislike") => {
    if (from === "like") setLikes((l) => l.filter((n) => n !== name));
    else setDislikes((l) => l.filter((n) => n !== name));
    start(() => rateExercise(name, 0));
  };

  const Row = ({ name, from }: { name: string; from: "like" | "dislike" }) => (
    <li className="flex items-center justify-between gap-3 py-2">
      <a
        href={demoLink(name)}
        target="_blank"
        rel="noreferrer"
        className="text-sm underline decoration-border decoration-dotted underline-offset-4"
      >
        {name}
      </a>
      <button
        onClick={() => remove(name, from)}
        className="text-xs text-muted hover:text-danger"
      >
        ✕
      </button>
    </li>
  );

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-1 text-sm font-semibold text-accent">
          👍 Liked ({likes.length})
        </h2>
        {likes.length === 0 ? (
          <p className="text-sm text-muted">
            Thumbs-up exercises during a workout and they show up here — and get
            favored in future generations.
          </p>
        ) : (
          <ul className="divide-y divide-border/60">
            {likes.map((n) => (
              <Row key={n} name={n} from="like" />
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-1 text-sm font-semibold text-danger">
          👎 Avoiding ({dislikes.length})
        </h2>
        {dislikes.length === 0 ? (
          <p className="text-sm text-muted">Nothing flagged to avoid yet.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {dislikes.map((n) => (
              <Row key={n} name={n} from="dislike" />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
