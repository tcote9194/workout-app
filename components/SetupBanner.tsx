import Link from "next/link";

export function SetupBanner({ missing }: { missing: string[] }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 text-sm">
      <h2 className="mb-2 text-base font-semibold">Almost ready 🛠️</h2>
      <p className="mb-3 text-muted">
        Add these to <code className="text-accent">.env.local</code> and restart
        the dev server:
      </p>
      <ul className="mb-3 space-y-1">
        {missing.map((m) => (
          <li key={m} className="font-mono text-xs text-danger">
            {m}
          </li>
        ))}
      </ul>
      <p className="text-muted">
        See <code className="text-accent">SETUP.md</code> for the 5-minute
        walkthrough. Then run the SQL in{" "}
        <code className="text-accent">supabase/schema.sql</code>.
      </p>
      <Link
        href="/"
        className="mt-3 inline-block rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-black"
      >
        Reload
      </Link>
    </div>
  );
}
