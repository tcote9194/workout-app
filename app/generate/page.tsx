import { supabaseConfigured } from "@/lib/supabase/server";
import { geminiConfigured } from "@/lib/gemini";
import { getGyms } from "@/lib/data";
import { GenerateForm } from "@/components/GenerateForm";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default async function GeneratePage() {
  const missing: string[] = [];
  if (!supabaseConfigured()) {
    missing.push("SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY");
  }
  if (!geminiConfigured()) missing.push("GEMINI_API_KEY");
  if (missing.length) return <SetupBanner missing={missing} />;

  let gyms;
  try {
    gyms = await getGyms();
  } catch {
    return (
      <div className="rounded-xl border border-border bg-surface p-5 text-sm text-muted">
        Couldn&apos;t load gyms. Run{" "}
        <code className="text-accent">supabase/schema.sql</code> first.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Generate</h1>
      <GenerateForm gyms={gyms} />
    </div>
  );
}
