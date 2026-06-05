"use client";

import { useState, useTransition } from "react";
import { saveEquipment } from "@/app/actions";
import type { EquipmentItem, Gym } from "@/lib/types";

export function EquipmentEditor({ gym }: { gym: Gym }) {
  const [items, setItems] = useState<EquipmentItem[]>(gym.equipment);
  const [newName, setNewName] = useState("");
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);

  const dirty = JSON.stringify(items) !== JSON.stringify(gym.equipment);

  function toggle(i: number) {
    setItems((prev) =>
      prev.map((it, idx) =>
        idx === i ? { ...it, available: !it.available } : it,
      ),
    );
    setSaved(false);
  }

  function remove(i: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== i));
    setSaved(false);
  }

  function add() {
    const name = newName.trim();
    if (!name) return;
    setItems((prev) => [...prev, { name, available: true }]);
    setNewName("");
    setSaved(false);
  }

  function persist() {
    start(async () => {
      await saveEquipment(gym.slug, items);
      setSaved(true);
    });
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="font-semibold">{gym.name}</h2>
        <span className="text-xs text-muted">
          {gym.cardio === "rower" ? "🚣 rower" : "🏃 treadmill"}
          {gym.shared_db_kb ? " · shared DB/KB" : ""}
        </span>
      </div>

      <ul className="divide-y divide-border/60">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-3 py-2">
            <button
              onClick={() => toggle(i)}
              className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${
                it.available
                  ? "border-accent bg-accent text-black"
                  : "border-border text-transparent"
              }`}
            >
              ✓
            </button>
            <span
              className={`flex-1 text-sm ${
                it.available ? "" : "text-muted line-through"
              }`}
            >
              {it.name}
            </span>
            <button
              onClick={() => remove(i)}
              className="text-xs text-muted hover:text-danger"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add equipment…"
          className="flex-1 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button
          onClick={add}
          className="rounded-lg border border-border px-3 py-2 text-sm text-muted"
        >
          Add
        </button>
      </div>

      <button
        onClick={persist}
        disabled={!dirty || pending}
        className="mt-3 w-full rounded-lg bg-accent py-2 text-sm font-semibold text-black disabled:opacity-40"
      >
        {pending ? "Saving…" : saved && !dirty ? "Saved ✓" : "Save changes"}
      </button>
    </section>
  );
}
