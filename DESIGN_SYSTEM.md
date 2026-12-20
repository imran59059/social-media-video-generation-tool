# Alixia Motion Design System

Global rules for all Alixia Software Agency animated explainer Reels & Shorts (`1080 × 1920`, `30 FPS`).

## 1. Visual Hierarchy (2–3 Visible Objects Rule)
At any given moment, the screen should contain at most **2–3 prominent elements**:
1. **Short Headline** (3–6 words max)
2. **One Hero Visual** (animated SVG, transformation, or focused UI)
3. **One Supporting Label / Active Caption**

Never crowd the screen with 4–5 equally bright bullet cards or unnecessary decorative clutter. Maintain generous negative space.

## 2. Continuous Alive Motion & Visual Breathing Space
Every hero object follows:
`ENTER (0–0.4s snappy spring) → ACTIVE MOTION (subtle float, 3D tilt, slow camera drift, or stroke draw) → BREATHING PAUSE → EXIT`
- Only the **hero object** gets primary movement; supporting elements use subtle motion.
- Avoid excessive bouncing, shaking, or fast spinning.
- Leave brief visual breathing pauses so viewers never experience motion fatigue.

## 3. Pacing & Transitions (1.5–2.5s Rule)
- Meaningful visual change every **1.5–2.5 seconds** synced to voiceover beats.
- Vary transitions across scenes (`scale-pop`, `slide-up`, `slide-left`, `blur-in`) — never repeat the same transition everywhere.

## 4. Visual Storytelling & Object Transformation
- Show processes visually rather than static slides (e.g., Paint Brush Stroke → Website Hero Section; Google Search Bar → Google Business Profile Card).
- Preserve visual continuity between related scenes.

## 5. Mood-Based Color System
Each scene can specify `"mood": "problem" | "solution" | "growth" | "brand"` (or `"accentColor"`):
- `problem`: `#f43f5e` (Coral Red)
- `solution`: `#38bdf8` (Alixia Cyan)
- `growth`: `#10b981` (Emerald Green)
- `brand`: `#8b5cf6` (Violet)

## 6. Subtitles & Sound Design
- **Subtitles:** Preserve exact SRT timestamps, support Bengali Unicode cleanly, show ~2–3 words per chunk when word-level timing allows, and never break Bengali words/phrases unnaturally or overlap the hero stage.
- **SFX:** Optional subtle cues (`pop`, `whoosh`, `click`, `notification`, `success`) at `0.15–0.22` volume so voiceover always remains crystal clear.
