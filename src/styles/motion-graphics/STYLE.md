# DARK TECH UI 3D MOTION GRAPHICS — MASTER STYLE INSTRUCTION (`motion-graphics`)

## Core Direction — Multi-Shot Word-by-Word 3D Explainer Engine
Create every video in a crisp, ultra-clean **Dark Tech UI 3D Motion Graphics** style (`1080 × 1920` 9:16 portrait, `30 FPS`).

- **Remotion is purely the rendering engine** — never hardcode topic-specific assets inside `src/styles/motion-graphics/`.
- **Visual-First Storytelling:** Every **1.2–2.5 seconds**, show a **fresh 3D visual shot** matching the exact spoken word/phrase so viewers understand instantly *without reading walls of text*.
- **No Text Clutter:** Avoid bullet cards, paragraphs, or stacked headers over 3D images. Let the **3D object + camera move + varied highlight FX + word-level kinetic caption** tell the story.

---

## 1. Multi-Shot Timeline (`shots[]` in `scenes.json`)
Every scene uses a **`shots[]`** array rendered by `ShotTimelineStage.tsx`. Each shot specifies:
- `asset`: Exact `.png` filename inside `public/projects/<topic>/assets/motion-graphics/`.
- `atSec` / `endSec`: Exact SRT-anchored timing (relative to scene start).
- `transition`: Rotate across `'whip-pan' | 'zoom-morph' | 'flash-cut' | 'blur-swap' | 'slide-snap'`.
- `cameraBeats`: Multi-beat zoom in/out (`scale`), pan (`x`, `y`), 3D tilt (`rotateX/Y/Z`), `shake`, `flash`.
- `highlight`: **NEVER repeat the same red circle at center!** Choose the highlight style that matches the spoken word's meaning:
  - `'corner-bracket'` — sharp `[ ]` viewfinder frame snapping around a subject
  - `'spotlight-beam'` — angled volumetric top light beam dimming the edges
  - `'laser-scan'` — glowing horizontal scan line sweeping across the object
  - `'callout-arrow'` — sleek angled pointer line + 1–2 word label pill
  - `'loupe-zoom'` — magnified circular inset lens zooming `2.15×` into a real detail
  - `'stat-slam'` — giant glowing number slamming in (`53%`, `+123%`, `+8.4%`)
  - `'stamp-hit'` — tilted impact stamp (`STUCK`, `EXIT`, `WASTED`)
  - `'none'` — clean breathing shot

---

## 2. Asset Source Contract (Prompt-Only Word-by-Word 3D `.png` Workflow)
**DO NOT auto-generate images using built-in image tools.**  
- Write **`public/projects/<topic>/imagePrompts-motion-graphics.md`** listing **every required 3D `.png` shot prompt** grouped by scene.
- **Multi-Object Layered Word Buildup Rule (`layers[]`):**  
  When an important phrase/concept benefits from **2–4 distinct 3D images**, DO NOT just replace them one after another on an empty screen — **compose them TOGETHER inside the same shot using `layers[]`** so each object animates onto the screen in a different way (`pop-in`, `slide-left`, `slide-right`, `rise-up`, `drop-in`, `zoom-snap`) at its exact spoken SRT word timestamp (`delaySec`), with distinct `(x, y, size, rotate, zIndex)` placement! Mix layered multi-object shots with bold solo macro shots for cinematic pacing.
- **One important word/concept may need 2–4 distinct 3D shots/layers** (e.g., for *"sweet shop"*: shop + trays of sweets + customer). Target **~38–50 assets** for a 90–105s reel so viewers see fresh visual storytelling every **~1.5–2.4s**!
- Save downloaded Google Flow `.png` files into: **`public/projects/<topic>/assets/motion-graphics/`**.
- **Prompt Standards (Every Prompt — Meaningful Story-First Rule):**
  1. **Literal, Meaningful Storytelling (CRITICAL):** Never write vague or abstract prompts (like *"glowing sphere"* or *"futuristic icon"*). Every prompt MUST visually show the **exact meaning, action, cause-and-effect, and emotion** of the spoken words so a viewer understands instantly even on mute!
     - Include **Subject + Action + Emotional Cue + Specific Detail** (e.g., *instead of "a storefront"*, write *"a busy South Asian sweet shop counter with trays of steaming golden rasgulla & laddu and a glowing warm entrance inviting customers in"*).
     - Match the **exact number/comparison metaphor** visually (e.g., *1 fast rocket with 3 order boxes* vs *1 slow snail with 1 tiny fading box*).
  2. **Composition & Focal Point:** Describe **exactly where the hero detail sits** (center, lower-right, foreground) so Remotion's `highlight` (`corner-bracket`, `loupe-zoom`, `spotlight-beam`, `callout-arrow`) locks onto a meaningful real feature.
  3. **Format:** Isolated **3D glossy render**, **Transparent `.png` background**.
  4. **Aesthetic:** Matte charcoal / brushed dark metal / smoked glass aesthetic with dramatic mood rim light (`red` = problem, `green` = solution/growth, `orange`/`cyan` = brand/warning).
  5. **Perspective:** Tilted 3/4 isometric floating angle (or dramatic macro close-up for detail shots).
  6. **Authentic South Asian Context:** Use realistic Indian / Bangladeshi / Pakistani shops, streets, attire, people, and currency whenever applicable.
  7. **Strict Negative:** NO readable text, NO letters, NO numbers, NO logos, NO watermarks, NO flat 2D clip-art, NO white background.

---

## 3. Master SFX Library Workflow (`public/sfx/` + `sfxPrompts.md`)
**`public/sfx/` is the permanent Master SFX Library.** Never ask the user to re-download an SFX that already exists there!

1. **Scan Master Library FIRST:** Before creating `sfxPrompts.md` for any new topic, list all files in `public/sfx/`.
2. **Reuse Existing SFX:** For any standard motion/UI/action sound already in `public/sfx/` (e.g., `pop.wav`, `click.wav`, `whoosh.wav`, `slide-whoosh.wav`, `stamp.wav`, `riser.wav`, `success.wav`, `notification.wav`, `shutter.wav`, `marker-sweep.wav`, plus previously added custom `.mp3` files), **DO NOT** put it in `sfxPrompts.md`.
3. **Prompt ONLY Missing Unique SFX:** Write **`public/projects/<topic>/sfxPrompts.md`** listing **ONLY** the missing object-specific SFX needed for that topic (exact `.mp3` filename, duration `0.5s–2.0s`, timestamp, object/action, copy-paste AI SFX prompt).
4. **Master Save & Project Copy:** The user saves newly downloaded SFX files into **`public/sfx/`** (growing the master library for future videos). Then copy every SFX needed for the active topic from `public/sfx/` into **`public/projects/<topic>/assets/sfx/`** (keep the master copy safe in `public/sfx/`!).
5. **Every Image Gets Synced SFX:** Wire `sfxFile` + subtle `sfxVolume` (`0.12–0.18` for supporting layers, `0.22–0.26` for hero hits) on **every shot & layer** inside `scenes.json` so the whole reel feels snappy while voiceover stays crystal clear.
6. **Safe Fallback:** `ProjectLoader.ts` verifies every `sfxFile` via `fileExists` — missing files are skipped silently with zero crash.

---

## 4. Preview & Render Commands
```bash
npm run studio MotionGraphics <project-name>
npm run render MotionGraphics <project-name>
```
