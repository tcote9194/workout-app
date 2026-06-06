import { redirect } from "next/navigation";
import { supabaseConfigured } from "@/lib/supabase/server";
import { getUsers } from "@/lib/data";
import { getSessionSlug } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!supabaseConfigured()) {
    return (
      <SetupBanner missing={["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]} />
    );
  }

  // already signed in → go home
  if (await getSessionSlug()) redirect("/");

  let users;
  try {
    users = await getUsers();
  } catch {
    return (
      <div className="rounded-xl border border-border bg-surface p-5 text-sm text-muted">
        Couldn&apos;t load users. Run the migration{" "}
        <code className="text-accent">
          supabase/migrations/002_auth_and_prefs.sql
        </code>
        .
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-8">
      <div>
        <h1 className="text-2xl font-bold">
          Workout<span className="text-accent">Coach</span>
        </h1>
        <p className="text-sm text-muted">Sign in to your profile</p>
      </div>
      <LoginForm
        users={users.map((u) => ({
          slug: u.slug,
          name: u.name,
          hasPin: Boolean(u.pin_hash),
        }))}
      />
    </div>
  );
}
