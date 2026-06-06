import { redirect } from "next/navigation";
import { getTasteSignals } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { ExerciseLikes } from "@/components/ExerciseLikes";

export const dynamic = "force-dynamic";

export default async function ExercisesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { liked, disliked } = await getTasteSignals(user.slug);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">{user.name}&apos;s exercises</h1>
        <p className="text-sm text-muted">
          Your personal like/dislike log — steers what gets programmed.
        </p>
      </div>
      <ExerciseLikes liked={liked} disliked={disliked} />
    </div>
  );
}
