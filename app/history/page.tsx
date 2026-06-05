import Link from "next/link";
import { supabaseConfigured } from "@/lib/supabase/server";
import { getWorkouts, getGyms } from "@/lib/data";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function HistoryPage() {
  if (!supabaseConfigured()) {
    return (
      <SetupBanner missing={["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]} />
    );
  }

  let workouts;
  let gymName: Record<string, string> = {};
  try {
    const [w, gyms] = await Promise.all([getWorkouts(60), getGyms()]);
    workouts = w;
    gymName = Object.fromEntries(gyms.map((g) => [g.id, g.name]));
  } catch {
    return (
      <p className="text-sm text-muted">Couldn&apos;t load history.</p>
    );
  }

  if (workouts.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">History</h1>
        <p className="text-sm text-muted">
          No workouts saved yet. Generate one to start your log.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">History</h1>
      <ul className="space-y-2">
        {workouts.map((w) => (
          <li key={w.id}>
            <Link
              href={`/workout/${w.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{w.title}</p>
                <p className="truncate text-xs text-muted">
                  {w.date ?? ""} ·{" "}
                  {w.weekday != null ? DAY[w.weekday] + " · " : ""}
                  {w.gym_id ? gymName[w.gym_id] ?? "" : ""}
                </p>
              </div>
              <StatusBadge status={w.status} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    done: "bg-accent-dim text-accent border-accent",
    skipped: "bg-danger/10 text-danger border-danger",
    planned: "bg-surface-2 text-muted border-border",
  };
  return (
    <span
      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] uppercase ${
        map[status] ?? map.planned
      }`}
    >
      {status}
    </span>
  );
}
