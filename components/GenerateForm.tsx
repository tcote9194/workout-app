"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "./ProfileProvider";
import { WorkoutView } from "./WorkoutView";
import { saveGeneratedWorkout } from "@/app/actions";
import type { Gym, GymSlug, GenerateResponse } from "@/lib/types";

const WEEKDAYS = [
  { value: 1, label: "Mon" },
  { value: 3, label: "Wed" },
  { value: 5, label: "Fri" },
];

const THEMES = [
  "Unilateral control + anti-rotation core",
  "Tempo & tension",
  "Single-side strength (offset + frontal plane)",
  "Power + stability contrast",
  "Loaded carry emphasis",
  "Posterior chain focus",
  "Push/pull superset density",
];

type Preview = GenerateResponse & { gymId: string; weekday: number };

export function GenerateForm({ gyms }: { gyms: Gym[] }) {
  const router = useRouter();
  const { profile } = useProfile();
  const [pending, start] = useTransition();

  const [gymSlug, setGymSlug] = useState(gyms[0]?.slug ?? "home");
  const gym = gyms.find((g) => g.slug === gymSlug) ?? gyms[0];

  const [weekday, setWeekday] = useState(gym?.weekdays?.[0] ?? 1);
  const [theme, setTheme] = useState("");
  const [weekNumber, setWeekNumber] = useState<number | "">("");
  const [partnerPresent, setPartnerPresent] = useState(true);
  const [sessionLength, setSessionLength] = useState<45 | 60 | 75>(60);
  const [constraints, setConstraints] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  const onGymChange = (slug: GymSlug) => {
    setGymSlug(slug);
    const g = gyms.find((x) => x.slug === slug);
    if (g?.weekdays?.length) setWeekday(g.weekdays[0]);
  };

  async function generate() {
    setLoading(true);
    setError(null);
    setPreview(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gymSlug,
          weekday,
          theme: theme || undefined,
          weekNumber: weekNumber || undefined,
          partnerPresent,
          sessionLength,
          constraints: constraints || undefined,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setPreview(data as Preview);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function save() {
    if (!preview) return;
    start(async () => {
      await saveGeneratedWorkout({
        gymId: preview.gymId,
        weekday: preview.weekday,
        theme: preview.theme,
        title: preview.title,
        plan: preview.plan,
        rationale: preview.rationale,
      });
      router.push("/");
    });
  }

  const inputCls =
    "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent";
  const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-muted";

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <div>
          <label className={labelCls}>Gym</label>
          <div className="flex gap-2">
            {gyms.map((g) => (
              <button
                key={g.slug}
                onClick={() => onGymChange(g.slug)}
                className={`flex-1 rounded-lg border py-2 text-sm font-medium transition ${
                  gymSlug === g.slug
                    ? "border-accent bg-accent-dim text-accent"
                    : "border-border text-muted"
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className={labelCls}>Day</label>
            <div className="flex gap-2">
              {WEEKDAYS.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setWeekday(d.value)}
                  className={`flex-1 rounded-lg border py-2 text-sm transition ${
                    weekday === d.value
                      ? "border-accent bg-accent-dim text-accent"
                      : "border-border text-muted"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div className="w-28">
            <label className={labelCls}>Length</label>
            <select
              value={sessionLength}
              onChange={(e) =>
                setSessionLength(Number(e.target.value) as 45 | 60 | 75)
              }
              className={inputCls}
            >
              <option value={45}>45 min</option>
              <option value={60}>60 min</option>
              <option value={75}>75 min</option>
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Theme (optional)</label>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className={inputCls}
          >
            <option value="">Let Mike pick (contrasts last week)</option>
            {THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className={labelCls}>Progressive week</label>
            <select
              value={weekNumber}
              onChange={(e) =>
                setWeekNumber(e.target.value ? Number(e.target.value) : "")
              }
              className={inputCls}
            >
              <option value="">One-off</option>
              <option value={1}>Week 1 of 4</option>
              <option value={2}>Week 2 of 4</option>
              <option value={3}>Week 3 of 4</option>
              <option value={4}>Week 4 of 4</option>
            </select>
          </div>
          {gym?.shared_db_kb ? (
            <div className="flex flex-1 items-end">
              <button
                onClick={() => setPartnerPresent((p) => !p)}
                className={`w-full rounded-lg border py-2 text-sm transition ${
                  partnerPresent
                    ? "border-accent bg-accent-dim text-accent"
                    : "border-border text-muted"
                }`}
              >
                {partnerPresent ? "Kris is here" : "Solo"}
              </button>
            </div>
          ) : null}
        </div>

        <div>
          <label className={labelCls}>Constraints today (optional)</label>
          <input
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            placeholder="wrist sore, pre-drive day, chest sore…"
            className={inputCls}
          />
        </div>

        <button
          onClick={generate}
          disabled={loading}
          className="w-full rounded-lg bg-accent py-3 text-sm font-semibold text-black disabled:opacity-50"
        >
          {loading ? "Programming…" : "✨ Generate workout"}
        </button>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
      </div>

      {preview ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">{preview.title}</h2>
              <p className="text-sm text-accent">{preview.theme}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={generate}
                className="rounded-lg border border-border px-3 py-2 text-sm text-muted"
              >
                Redo
              </button>
              <button
                onClick={save}
                disabled={pending}
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"
              >
                {pending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
          <WorkoutView plan={preview.plan} rationale={preview.rationale} />
        </div>
      ) : null}
    </div>
  );
}
