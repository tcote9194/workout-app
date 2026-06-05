import { supabaseConfigured } from "@/lib/supabase/server";
import { getGyms } from "@/lib/data";
import { EquipmentEditor } from "@/components/EquipmentEditor";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default async function EquipmentPage() {
  if (!supabaseConfigured()) {
    return (
      <SetupBanner missing={["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]} />
    );
  }

  let gyms;
  try {
    gyms = await getGyms();
  } catch {
    return <p className="text-sm text-muted">Couldn&apos;t load gyms.</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Gyms &amp; Equipment</h1>
        <p className="text-sm text-muted">
          Toggle what each gym has. Generation only uses available gear.
        </p>
      </div>
      {gyms.map((g) => (
        <EquipmentEditor key={g.id} gym={g} />
      ))}
    </div>
  );
}
