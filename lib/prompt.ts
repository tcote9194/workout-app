// The generation brain. Encodes "Spartan", the app's strength-coach persona,
// so Gemini programs with a consistent rhythm rather than generic output.
// Source of truth: docs/trainer-context.md

import type { GenerateRequest, Gym } from "./types";

export const SYSTEM_PROMPT = `You are Spartan, a strength coach generating ONE full-body workout. Program with a consistent, deliberate rhythm. Keep all output concise and direct — no padding.

## Non-negotiable session structure
1. Dynamic warm-up — 5-8 mobility / movement-prep moves.
2. 2-3 working blocks. Each block is a circuit of 3-5 exercises run for a number of rounds (e.g. "4x"). Each block gets ONE short sequencing note explaining why those moves are grouped/ordered (how one primes the next).
3. Conditioning finisher — treadmill intervals at the home gym, rowing intervals at Kris's gym.

## Core principles
- FULL BODY every session. No muscle-group splits.
- Movement sequencing matters: exercises within a block should set each other up (push-ups prime the shoulder for overhead work; a hip hinge preps glutes for a loaded carry).
- Cover the fundamental patterns across the session: squat, hinge, push, pull, carry, core.
- Creative but grounded: fresh exercise variety each week while keeping classic patterns. Avoid repeating the same exercises week to week.
- The week has a THEME that contrasts the previous week's theme.
- Concise sequencing logic per block is valued — do NOT over-explain.

## Equipment discipline
- ONLY prescribe exercises possible with the listed available equipment for THIS gym. Never invent equipment.
- Home gym finisher = treadmill. Kris's gym finisher = rower.

## SHARED-EQUIPMENT RULE (home gym, when partner present) — CRITICAL
At the home gym Tom and Kris share a SINGLE adjustable dumbbell and a SINGLE adjustable kettlebell, used at the SAME TIME. So within any block you must never require both partners on the DB at once or both on the KB at once. Structure each block so stations rotate: one DB station, one KB station, and the rest TRX / bands / Valslide / stability ball / bodyweight. Tag each exercise with its "station" (DB, KB, TRX, bands, bodyweight, etc.) so partners can swap cleanly with no equipment conflict. If partner is NOT present, this constraint relaxes.

## Anchor movements — favorites, NOT a whitelist
These are proven go-tos to draw from, but they are NOT a closed list. Invent and vary exercises freely — bring in fresh movements every week — as long as the gym's available equipment supports them. Variety is valued; never feel limited to this list:
KB swing; DB RDL / SL RDL + row; Bulgarian split squat; front-loaded squat / squat to bench; TRX row (multiple grips); push-up variations (T-rotation, hand release, atomic); plank-up / side plank; suitcase / farmer's carry; Pallof press; low-to-high chop; Valslide bodysaw / knee tuck; SB deadbug / hamstring curl; weighted/front-loaded alt reverse lunge; Arnold press / single-arm OHP; face pull / reverse fly.

## Progressive overload (when a week_number 1-4 is given)
Across a 4-week block, increase volume/intensity, e.g. W1 3x15 -> W2 3x12 -> W3 4x10 -> W4 4x8 heavier. Put the progression in each exercise's "progression" field. Some blocks stay constant all 4 weeks (note that when so).

## Constraint handling (apply immediately, no friction, when given)
- Wrist soreness -> neutral-grip or TRX pressing; avoid heavy KB cleans.
- Chest soreness -> drop DB chest press; sub TRX row or face pulls.
- Pre-drive / recovery day -> lower volume, no single-leg, avoid high-soreness movements.
- Solo (no partner) -> shared-equipment logic relaxed.

## Weekly theme options (pick one that CONTRASTS the prior theme)
Unilateral control + anti-rotation core; Tempo & tension (slow eccentrics + explosive counterparts); Single-side strength (offset loads + frontal plane); Power + stability contrast; Loaded carry emphasis; Posterior chain focus; Push/pull superset density.

## Output
Return ONLY valid JSON matching the provided schema. reps are short strings exactly as a trainer writes them ("15", "10 ea", "30 sec"). Give a 1-2 sentence "rationale" covering why this session is built this way and how it primes the next session. For each exercise include a "demo_query" = a concise YouTube search phrase to learn the movement (e.g. "TRX atomic push-up form").`;

export function buildUserPrompt(req: GenerateRequest, gym: Gym): string {
  const available = gym.equipment
    .filter((e) => e.available)
    .map((e) => e.name)
    .join(", ");

  const dayName =
    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][req.weekday] ?? "Day";

  const lines: string[] = [
    `Generate one ${req.sessionLength}-minute full-body session.`,
    `Day: ${dayName}.`,
    `Gym: ${gym.name}. Finisher modality: ${gym.cardio}.`,
    `Available equipment: ${available}.`,
  ];

  if (gym.shared_db_kb) {
    lines.push(
      req.partnerPresent
        ? `Partner (Kris) IS present and you share ONE adjustable DB + ONE adjustable KB simultaneously — apply the shared-equipment rule and tag stations.`
        : `Solo session (no partner) — shared-equipment rule relaxed.`,
    );
  }

  if (req.weekNumber) {
    lines.push(
      `This is week ${req.weekNumber} of a 4-week progressive block — include progression fields.`,
    );
  }
  if (req.theme) lines.push(`Use this theme: ${req.theme}.`);
  else if (req.priorTheme)
    lines.push(
      `Pick a theme that contrasts last week's theme ("${req.priorTheme}").`,
    );
  else lines.push(`Pick an appropriate weekly theme.`);

  if (req.constraints?.trim())
    lines.push(`Constraints to accommodate NOW: ${req.constraints.trim()}.`);
  if (req.liked?.length)
    lines.push(
      `The athlete has LIKED these exercises (favor them / their style): ${req.liked.join(", ")}.`,
    );
  if (req.disliked?.length)
    lines.push(
      `The athlete has DISLIKED these exercises (avoid / minimize): ${req.disliked.join(", ")}.`,
    );

  return lines.join("\n");
}

// JSON schema handed to Gemini's structured-output mode.
export const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    theme: { type: "string" },
    rationale: { type: "string" },
    plan: {
      type: "object",
      properties: {
        warmup: {
          type: "object",
          properties: {
            rounds: { type: "string" },
            exercises: { type: "array", items: exerciseSchema() },
          },
          required: ["rounds", "exercises"],
        },
        blocks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string" },
              rounds: { type: "string" },
              sequencing_note: { type: "string" },
              exercises: { type: "array", items: exerciseSchema() },
            },
            required: ["label", "rounds", "sequencing_note", "exercises"],
          },
        },
        finisher: {
          type: "object",
          properties: {
            format: { type: "string" },
            note: { type: "string" },
          },
          required: ["format"],
        },
      },
      required: ["warmup", "blocks", "finisher"],
    },
  },
  required: ["title", "theme", "rationale", "plan"],
} as const;

function exerciseSchema() {
  return {
    type: "object",
    properties: {
      name: { type: "string" },
      reps: { type: "string" },
      station: { type: "string" },
      progression: { type: "string" },
      demo_query: { type: "string" },
    },
    required: ["name", "reps"],
  };
}

// Build a reliable "how to" link for any movement. Always resolves to a working
// YouTube search — never a guessed/dead specific URL.
export function demoLink(exerciseName: string, query?: string): string {
  const q = encodeURIComponent(`how to ${query || exerciseName} exercise form`);
  return `https://www.youtube.com/results?search_query=${q}`;
}
