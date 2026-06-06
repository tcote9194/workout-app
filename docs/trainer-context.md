# Workout App — Full Context & Design Spec

## Overview

This document captures all training context, programming philosophy, equipment, and historical workouts from Tom's training history to power an AI-assisted workout programming app. The in-app coach persona is named **Spartan**.

---

## Users & Training Schedule

- **Tom** — primary user; trains Mon/Wed/Fri with partner **Kris**
- **Monday & Friday** — Tom's home gym
- **Wednesday** — Kris's gym
- All sessions are **full-body** (no muscle-group splits)

---

## Equipment by Location

### Tom's Home Gym (Monday & Friday)
- Adjustable dumbbells (up to 80 lbs)
- Adjustable kettlebell (up to 40 lbs)
- Adjustable bench
- TRX
- Valslides / bell slides
- Resistance bands
- Heel lifts
- Stability ball
- Treadmill

> **Critical constraint:** Tom and Kris share a single adjustable dumbbell and a single adjustable kettlebell simultaneously. Circuits must be programmed so one partner uses the DB while the other uses the KB, TRX, bands, or bodyweight — no equipment conflicts.

### Kris's Gym (Wednesday)
- Barbell + bench press setup
- Adjustable dumbbells (up to 50 lbs only)
- Single kettlebells (various, up to 60 lbs)
- Free weight plates (5–45 lbs, lots of variety)
- TRX
- Stability ball
- Rower
- Slam ball / med ball
- Treadmill
- Landmine (implied from exercise history)
- Cable machine / lat pulldown (implied from exercise history)

---

## Programming Philosophy

### Session Structure (every session)
1. **Dynamic warm-up** — mobility-focused, movement prep
2. **Working blocks** (2–3 circuits) — with brief notes on sequencing rationale
3. **Conditioning finisher** — treadmill intervals (home) or rowing intervals (Kris's gym)

### Core Principles
- **Full body every session** — no splits
- **Movement sequencing matters** — exercises within a block should set each other up (e.g., push-ups prime the shoulder for isolated overhead work; hip hinges prep glutes for loaded carry)
- **Progressive overload across weeks** — volume and intensity increase week over week (e.g., W1: 3x15 → W2: 3x12 → W3: 4x10 → W4: 4x8 with heavier weight)
- **Creative but grounded** — fresh exercises each week while keeping classic movement patterns (squat, hinge, push, pull, carry, core)
- **Theme-based weeks** — each week should have a distinct theme that contrasts the prior week (examples: unilateral control + anti-rotation core; tempo & tension; single-side strength + frontal plane work)
- **Partner equipment logic** — at home gym, each block should contain one KB station, one non-KB station (TRX, bands, bodyweight, DB), and optionally a shared "together" movement
- **Accommodate constraints immediately** — physical limitations (wrist pain, chest soreness, pre-drive days) get instant, frictionless adjustments
- **No over-explaining** — concise output preferred; include brief sequencing notes but don't pad

### Warm-Up Elements (draw from these)
- Incline treadmill walk (3–5 min, 8–12%)
- Treadmill jog (5 min)
- Treadmill: 1 min uphill walk + 1 min jog x 3
- Knee hugs
- Lunge + reach
- 3-step stretch
- Leg swings (15 ea)
- Lateral lunge
- Seal jacks (25)
- TRX Stoney Stretch (10 ea)
- Lizard lunge w/ thoracic mobility sweeps (10 ea)
- Foot-elevated SL glute bridge (15 ea)
- Banded lateral walk (15 ea)
- Split squat (15 ea)
- Push-up + T-rotation (6 ea)
- Shoulder matrix (10 ea)
- TRX row (25)
- 3-point hip hinge drill (15)
- SB deadbug (15 ea)
- Adductor kickstand rocks and sweeps (15 ea)

---

## Conditioning Finisher Formats

### Treadmill (Home Gym)
- Sprints tabata: 20 on / 10 off x 4 mins
- Intervals: 30/30 x 10, 40/20 x 10, 45/15 x 10, 50/10 x 10
- Progressive weekly: W1 1min fast/1min walk x10 → W2 90sec/1min x10 → W3 2min/1min x10 → W4 2min/30sec x10
- Incline sprint 45 sec + ROHS (8–10 ea) + TRX jump squat (10) x 5

### Rowing (Kris's Gym)
- Interval rowing circuits with other movements

---

## Historical Exercise Library

### Lower Body
- DB front squat / front-loaded squat
- DB incline chest press (also lower)
- SL Bulgarian split squat (+ 10-sec hold variant)
- DB RDL / Single-leg RDL + row
- SB hamstring curl
- Step-up
- Weighted alt reverse lunge / front-loaded alt rev lunge
- VS (Valslide) reverse lunge
- Cross-body lateral lunge + stability
- Leg extension w/ 2ct at top
- KB swing (various weights, 15–25 reps)
- Front squat (barbell or KB)

### Upper Body — Push
- DB chest press (flat, incline, alternating, floor alt)
- TRX push-up
- Hand release push-up
- Push-up (standard, + T-rotation)
- TRX atomic push-up
- Seated Arnold press
- Seated alt OHP
- DB squat + overhead press
- Push press
- KB clean + SA OHP
- Overhead slam (med ball)

### Upper Body — Pull
- TRX row (standard, underhand, high-to-low, 3-point)
- 3-point DB bent row
- DB 3-point row
- Seated lat pulldown (overhand + underhand grip)
- Bench-supported DB reverse fly
- TRX face pull
- TRX supermans
- Half-kneeling SA cable row
- Triangle lat pulldown
- RDL + row

### Core
- VS bodysaw
- VS knee tuck
- TRX atomic push-up (core component)
- SB core circles (15 ea)
- SB deadbug (15 ea)
- Plank-ups (10 ea)
- Side plank (30 sec ea)
- Side plank w/ elbow to fist (15 ea)
- Low-to-high chop (15 ea)
- Pallof press (15 ea)
- Side plank + cable row (15 ea)
- OHS (overhead squat, bodyweight, 15)

### Carries & Loaded Movement
- Suitcase carry (D&B x 3 ea / x 2 ea)
- Farmer's carry (both directions)
- Suitcase/OH carry (D&B x 2 ea)
- Front-loaded squat to bench

### Barbell (Kris's Gym Only)
- Barbell front squat
- Barbell push press
- Barbell alt reverse lunge
- Barbell RDL + row

---

## Sample Workouts (from the historical program)

### Day 1 — Home Style (Progressive 4-Week)
**Warm-up (1x):**
Incline treadmill walk (3 min / 8–12%), Foot-elevated SL glute bridge (15 ea), Banded lateral walk (15 ea), Split squat (15 ea), Push-up + T-rotation (6 ea)

**Block 1:** DB front squat (W1/3x15 → W4/4x8) + DB incline chest press (same progression)
**Block 2:** SL Bulgarian split squat (W1/3x15 → W4/3x10+10sec hold) + TRX push-up (15)
**Block 3:** DB RDL (W1/3x15 → W4/3x10) + SB hamstring curl (same) + VS bodysaw (15)
**Finisher:** Treadmill sprints (W1: 30/30x10 → W4: 50/10x10)

---

### Day 2 — Home Style (Progressive 4-Week)
**Warm-up (1x):**
Treadmill jog (5 min), Shoulder matrix (10 ea), TRX row (25), 3-point hip hinge drill (15)

**Block 1:** DB RDL + TRX row (W1/3x15 → W4/4x10)
**Block 2:** Seated Arnold press + 3-point DB row (W1/3x15 → W4/4x10)
**Block 3 (constant all 4 weeks, 4x):** KB swing (15), SB core circles (15 ea), VS reverse lunge (15 ea)
**Finisher (5x):** Treadmill incline sprint (45 sec) + ROHS (8–10 ea) + TRX jump squat (10)

---

### Day 3 — Kris's Gym Style (Progressive 4-Week)
**Warm-up (1x):**
Treadmill (1 min uphill + 1 min jog x 3), SB deadbug (15 ea), Adductor kickstand rocks and sweeps (15 ea), Seal jacks + jumping jacks (25 ea)

**Block 1:** KB clean + SA OHP (W1/3x10ea → W4/4x8ea) + OHS (15)
**Note:** W1: 3 sets → W2: 4 sets → W3: heavier 4 sets → W4: 5 sets lighter, no putting weight down

**Block 2 (barbell complex, weight in hand throughout):** Front squat (6) → push press (6) → alt rev lunge (6) → RDL + row (6)

**Block 3 (constant all 4 weeks, 3x):** TRX atomic push-up (15), VS knee tuck (15), Cross-body lateral lunge + stability (10 ea)

**Finisher:** Treadmill — W1: 1min/1min x10 → W2: 90sec/1min x10 → W3: 2min/1min x10 → W4: 2min/30sec x10

---

### Ad-Hoc Workouts (various historical sessions)

**Total Body A (home-style):**
Dynamic warm-up
- 4x: Squat + overhead press (12), TRX face pull (20), Push-up (15), Suitcase carry (D&B x 3 ea)
- 4x: Reverse lunge + curl (10 ea), TRX tricep ext (15), DB chest press (15), Side plank (30 sec ea)
- 4x: SL RDL + row (10 ea), 3-point row (15 ea), Plank-up (10 ea), Farmer's carry (D&B x 3)

**Total Body B (home-style):**
Dynamic warm-up
- 4x: Superman's (15), Overhead slams (15)
- 4x: Front squat (15), KB swing (20)
- 5x: Alt chest press (12 ea), TRX underhand row (20)
- 3x: Bicep curl (15), TRX tricep ext (15)

**Total Body C (Kris's gym):**
3x for all:
- Treadmill (1 min) → Plank-up (10 ea) → Farmer's carry (both directions)
- Treadmill (1 min) → Front-loaded squat to bench (15) → Front-loaded alt rev lunge (10 ea)
- Treadmill (1 min) → Chest press (12) → Seated row (15)
- Treadmill (1 min) → Seated alt OHP (10 ea) → Triangle lat pulldown (15)

**Total Body D (Kris's gym):**
4x: Suitcase loaded carry (D&B x 3 ea) + Plank-up (10 ea) + Low-to-high chop (15 ea) + Treadmill jog (1 min)
4x: Incline DB chest press (12) + Seated lat pulldown (12)
4x: Step-up (10 ea) + KB swing (15)
Finisher 5x: Treadmill sprint 30 sec @7–8mph + DB bicep curl (12) + Cable tricep ext (15)

**Total Body E (Kris's gym, core focus):**
3x: Pallof press (15 ea), Plank-ups (10 ea), Low-to-high chop (15 ea), Side plank + cable row (15 ea)
4x: TRX squat (25), DB chest press (12), Weighted alt rev lunge (12 ea)
4x: Seated lat PD overhand (12), Seated underhand PD (12), Bench-supported DB reverse fly (15)
Finisher: Treadmill sprints tabata 20/10 x 4 mins

**Total Body F (solo/home, core emphasis):**
4x: Plank-ups (10 ea), Side plank w/ elbow to fist (15 ea)
3–4x: DB squat + overhead press (12), Push-up (20), 3-point DB bent row (15 ea), KB swing (20)

**Total Body G (Kris's gym, abbreviated):**
3x: Overhead slam (15), Front squat (15), 3-point row (15 ea), DB floor alt chest press (15 ea), TRX Supermans (15)
3x: KB swing (25), Front-loaded alt rev lunge (12 ea), TRX high-to-low row (12 ea), Hand release push-up (15), SB deadbug (15 ea)

**Total Body H (Kris's gym):**
3x: Suitcase/OH carry (D&B x 2 ea), Plank-ups (10 ea), Low-to-high chop (10 ea), Plank (30–60 sec)
4x: Stairclimber (10 floors), Leg extension w/ 2ct at top (12), Heavy sled push / 4 plates (D&B)
4x: DB alt chest press (12 ea), Seated lat pulldown (12), Half-kneeling SA cable row (12)
Finisher 5x: Treadmill sprint 30 sec @7–8mph + DB bicep curl (12) + Cable tricep ext (15)

---

## App Workflow Design Notes

### Core App Function
Generate weekly 3-day workout programs (Mon/Wed/Fri) based on:
- Selected weekly theme
- Equipment availability (auto-assigned by day)
- Partner equipment conflict logic (home gym days)
- Progressive overload across 4 weeks (if multi-week mode)
- Contrast with prior week's theme

### Session Generation Rules
1. Always start with a dynamic warm-up (5–8 movements)
2. 2–3 working blocks; each block has 3–5 exercises
3. Include brief sequencing rationale per block (1 line)
4. Assign equipment correctly per location
5. End with conditioning finisher (treadmill or rower based on location)
6. Flag if exercises conflict with shared equipment (home gym)

### Weekly Theme Examples (rotate, avoid repeating back-to-back)
- Unilateral control + anti-rotation core
- Tempo & tension (slow eccentrics + explosive counterparts)
- Single-side strength (offset loads + frontal plane)
- Power + stability contrast
- Loaded carry emphasis
- Posterior chain focus
- Push/pull superset density

### User Input Fields (for app)
- Week number or theme selection
- Any physical constraints this week (injury, soreness, pre-drive/recovery day)
- Partner present? (Y/N — affects equipment logic on Mon/Fri)
- Preferred session length (45 / 60 / 75 min)

### Constraint Handling
- Wrist soreness → swap pressing to neutral grip or TRX variants; avoid heavy KB cleans
- Chest soreness → remove DB chest press; sub TRX row or face pulls
- Pre-drive day → low volume, no single-leg, avoid high-soreness movements
- Solo session (no Kris) → equipment conflict logic relaxed

### Output Format (mobile-friendly)
```
**[DAY] — [THEME]**

Warm-Up (1x)
- Exercise (reps)
- ...

Block 1 — [Sequencing note: e.g., "Hip hinge primer → loaded posterior chain"]
4x:
- Exercise (reps)
- Exercise (reps)
- ...

Block 2 — [Sequencing note]
...

Finisher
- Format x rounds
```

---

## Key Exercises to Preserve from the historical program
These appear frequently and should be treated as "anchor" movements the app can always draw from:
- KB swing
- DB RDL / SL RDL + row
- Bulgarian split squat
- Front-loaded squat / squat to bench
- TRX row (multiple grips)
- Push-up + variations (T-rotation, hand release, atomic)
- Plank-up / side plank
- Suitcase / farmer's carry
- Pallof press
- Low-to-high chop
- VS bodysaw / knee tuck
- SB deadbug / hamstring curl
- Alt reverse lunge (weighted, front-loaded)
- Arnold press / SA OHP
- Face pull / reverse fly

---

## Notes on Style & Tone
- Tom communicates briefly and directly — app outputs should match (concise, no padding)
- Autocorrect/voice errors may appear in user input — app should confirm ambiguous exercise names
- Immediate swaps when constraints are flagged, no friction
- Brief sequencing logic per block is appreciated but not over-explained
- Creative variety is valued — avoid repeating same exercises week to week
