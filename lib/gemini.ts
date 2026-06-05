// Server-only Gemini wrapper. Uses the @google/genai SDK with structured JSON
// output so the model returns a workout plan matching our schema.
import "server-only";
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT, buildUserPrompt, RESPONSE_SCHEMA } from "./prompt";
import type { GenerateRequest, GenerateResponse, Gym } from "./types";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export function geminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export async function generateWorkout(
  req: GenerateRequest,
  gym: Gym,
): Promise<GenerateResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY missing. Set it in .env.local");

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: buildUserPrompt(req, gym),
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseJsonSchema: RESPONSE_SCHEMA,
      temperature: 0.9, // creative variety, as Mike values
    },
  });

  const text = response.text;
  if (!text) throw new Error("Empty response from Gemini");

  let parsed: GenerateResponse;
  try {
    parsed = JSON.parse(text) as GenerateResponse;
  } catch {
    throw new Error("Gemini returned non-JSON output");
  }
  return parsed;
}
