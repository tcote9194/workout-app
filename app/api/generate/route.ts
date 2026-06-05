import { NextResponse } from "next/server";
import { generateWorkout, geminiConfigured } from "@/lib/gemini";
import { getGym, getTasteSignals } from "@/lib/data";
import type { GenerateRequest, GymSlug, Profile } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!geminiConfigured()) {
    return NextResponse.json(
      { error: "Gemini not configured. Add GEMINI_API_KEY to .env.local." },
      { status: 503 },
    );
  }

  let body: Partial<GenerateRequest> & { profile?: Profile };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const gymSlug = body.gymSlug as GymSlug;
  if (!gymSlug || body.weekday == null) {
    return NextResponse.json(
      { error: "gymSlug and weekday are required" },
      { status: 400 },
    );
  }

  const gym = await getGym(gymSlug);
  if (!gym) {
    return NextResponse.json(
      { error: `Gym '${gymSlug}' not found. Did you run the schema SQL?` },
      { status: 404 },
    );
  }

  // auto-blend the user's recent taste signals into the request
  const taste = await getTasteSignals(body.profile ?? "tom");

  const req: GenerateRequest = {
    gymSlug,
    weekday: body.weekday,
    theme: body.theme,
    priorTheme: body.priorTheme,
    weekNumber: body.weekNumber,
    partnerPresent: body.partnerPresent ?? true,
    sessionLength: (body.sessionLength as 45 | 60 | 75) ?? 60,
    constraints: body.constraints,
    liked: body.liked ?? taste.liked,
    disliked: body.disliked ?? taste.disliked,
  };

  try {
    const result = await generateWorkout(req, gym);
    return NextResponse.json({ ...result, gymId: gym.id, weekday: req.weekday });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
