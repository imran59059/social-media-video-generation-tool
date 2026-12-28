# VOX PAPER DOCUMENTARY — MASTER STYLE INSTRUCTION (`paper-vox`)

## Core Direction — Open-Ended Dynamic Visual Generation Engine
Create every video scene in a premium VOX-inspired paper documentary motion graphics style (`1080 × 1920`, `30 FPS`).

- **Remotion is purely the rendering engine** — never force a topic into fixed components or templates.
- **AI is the visual director & designer** — analyze the script, voiceover, emotion and narrative context to invent a **brand-new visual concept, composition, object set, asset count, animation sequence, and transition** for every single video and scene.
- **Optional examples, NEVER mandatory:** `red string`, `stamp`, `map`, `newspaper`, `route`, `unit-grid`, `chart` are purely optional building blocks — use them **only** when the story genuinely calls for them! Never treat them as a required checklist.
- **The ONLY invariant identity:** Warm archival cream paper, vintage cutout textures, subtle natural grain, muted editorial palette, and soft realistic overhead paper shadows.

> **"Change the visual storytelling, asset count, objects, layout and animation completely for every topic — keep only the warm archival paper documentary identity consistent."**

---

## 1. Visual Direction & Technical Requirements (Always Consistent)
**Visual Direction:**
- Authentic archival documentary aesthetic.
- Warm aged cream paper (`#f4efe6`), with dark charcoal editorial contrast (`#1c1917`) for Problem / Risk scenes.
- Vintage newspaper and historical photographic textures.
- Hand-cut paper edges and subtle realistic paper shadows.
- Slight imperfections and natural paper grain (`-2°` to `+2°` tilt, masking tape strips).
- Muted beige, brown, charcoal and faded red (`#b91c1c` / `#dc2626`) color palette, with restrained highlighter yellow (`#fde047`).
- Realistic overhead paper collage photography.
- Strong visual hierarchy — carefully composed, editorial and cinematic.
- **South Asian Visual Authenticity (INDIA / BANGLADESH / PAKISTAN — MANDATORY):**
  - ALL depicted people, clothing, shops, storefronts, streets, markets, homes, tea stalls, vehicles, currency props, and everyday objects **MUST reflect authentic Indian / Bangladeshi / Pakistani (South Asian) culture and local aesthetics** (e.g., Kolkata/Dhaka/Karachi style lanes, local rolling shutter shops, everyday South Asian faces & casual attire, bazar/sweet-shop counters, brass trays, glass tea cups, local smartphones/rickshaws/lanes).
  - **NEVER use American, Western, or European aesthetics** (no US diners, no Western suburban main streets, no Caucasian stock-model businessmen in Western suits, no US dollar bills, no American-style postal boxes or strip-mall storefronts).

**Technical Requirements:**
- Portrait `9:16` composition when a complete scene is requested.
- **Transparent PNG background** when an isolated cutout asset is requested for compositing in Remotion.
- No unnecessary decorative elements.
- No modern 3D rendering.
- No glossy UI design.
- No cartoon illustration.
- No random text or gibberish typography.
- Keep objects visually separated for compositing in Remotion.

**Anti-Template Diversity & Layout Memory Rule (CRITICAL FOR 1000+ UNIQUE VIDEOS):**
- **NEVER** repeat the same vertical `top header (y:-435) + center photo (y:20) + bottom note (y:445)` formula across projects or consecutive scenes!
- **Before planning any new topic:** READ `src/styles/paper-vox/layout-history.json` to see which archetypes were used recently, and **choose a DIFFERENT spatial archetype**:
  1. **`asymmetric-editorial`** — Tall portrait photo offset left (`x: -175, y: 40`), angled clippings/notes stacked vertically on the right (`x: +235`).
  2. **`diagonal-story-flow`** — 3 overlapping snapshots moving diagonally (`(-220, -340) → (0, 20) → (210, 360)`) connected by `red-arrow` / `underline` marks.
  3. **`evidence-board-focus-zoom`** — Full-canvas spread of 3–5 cutouts (`pin`, `tape`, `photo`, `clipping`, `map`) using **`focus-zoom` camera** (`focusX`, `focusY`, `from: 1.0`, `to: 1.35`) to physically travel from one object to the next!
  4. **`split-half-editorial`** — Top half giant typographic note/chart (`y: -360`), bottom half tilted collage (`y: +260`) — or swapped top/bottom between scenes!
  5. **`transformation-chain`** — Single hero object (`newspaper` / `map` / `document`) continuously transforming via `keyframes` + `tear-reveal` / `peel-swap` / `zoom-morph` across the scene.
- **After finishing a new topic:** Append its `{ project, archetype, openingPattern, dominantCamera }` entry to `src/styles/paper-vox/layout-history.json` so the next video stays genuinely fresh!

**High-Retention Full-Canvas Density Rule:**
- **Scene Pacing:** Target **`2.5–4.5s` per scene** (~20–28 scenes for a 90–105s reel) — never hold one static layout for 10+ seconds!
- **Word-by-Word Sentence Buildup Rule (CRITICAL):**
  - For every sentence in `subtitles.srt`, break down **every important spoken word** and assign it its own unique **old-paper cutout `.png` image**.
  - Inside that sentence's scene, **animate each word's matching `.png` cutout onto the screen sequentially at its exact spoken timestamp (`startFrame`)** so the viewer watches the sentence build up word-by-word visually.
  - Keep earlier cutouts subtly settled/re-arranged on screen while new words arrive (using `enter`, `keyframes`, `marks`, and gentle `camera` moves) — never hold one static slide!
- **Full `1080 × 1920` Canvas Utilization:** Arrange incoming word cutouts dynamically across the vertical frame:
  - **Upper zone (`y: -490 → -280`):** Archive strip, headline word cutout, date/section tag, or warning stamp.
  - **Hero zone (`y: -90 → +150`):** Primary spoken word cutouts and transformations.
  - **Lower/side zone (`y: +270 → +540`):** Follow-up word cutouts, hand-cut notes, comparison bars, pins, or arrows.
- **No unnecessary bottom subtitle strip** — keep visuals clean and editorial.

---

## 2. Animation (Must Change According to Topic)
Do not force every topic into a map or newspaper animation. Analyze each sentence and choose visual metaphors dynamically:
- **Business topics:** shop cutouts, storefronts, customers, documents, receipts and signage.
- **Technology topics:** devices, computers, connected paper diagrams, interface cutouts and technical illustrations.
- **Marketing topics:** advertisements, audience silhouettes, charts, newspaper headlines and visual comparisons.
- **Problems:** torn paper reveals, missing pieces, broken connections and highlighted warnings.
- **Solutions:** unfolding documents, connecting lines, rearranged cutouts and progressive visual reveals.
- **Statistics:** large editorial numbers, paper charts and visual comparisons.
- **Location topics:** maps, pins, routes and geographical cutouts.
- **Process explanations:** sequential paper cards, diagrams and layered illustrations.

---

## 3. 6-Layer Dynamic Documentary Engine (`motionSequence`)
Do not limit scenes to a single fixed preset. **Combine atomic primitives across all 6 layers** using exact SRT-anchored frame timing (`startFrame`, `duration`, `delay`, `target`):

1. **Composition Layer (`composition`):** Flexible multi-object stage supporting:
   - `kind`: `'image' | 'photo' | 'clipping' | 'newspaper' | 'document' | 'map' | 'chart' | 'note' | 'svg' | 'shape' | 'group'`
   - Nested `children` inside `group` compositions.
   - Continuous object-level `keyframes` (`frame`, `x`, `y`, `scale`, `rotate`, `opacity`).
2. **Enter Layer (`enter`):** `paper-unfold`, `paper-tear`, `clipping-reveal`, `slide-card`, `stamp-drop`, `peel-in`, `zoom-snap`, `fade`.
3. **Camera Layer (`camera`):** Single or stacked beat-level moves (`push-in`, `pull-out`, `pan-left`, `pan-right`, `parallax-drift`, `static`).
4. **Marks Layer (`marks`):** Target-based SVG annotations (`red-circle`, `red-arrow`, `underline`, `highlighter-sweep`, `cross-out`, `bracket`) with `direction`, `color`, `startFrame`, `duration`, `target`.
5. **Transformation Layer (`transforms`):** Object-to-object visual transitions (`tear-reveal`, `peel-swap`, `unfold-into`, `cross-dissolve`, `zoom-morph`) with `fromTarget`, `toTarget`, `alignMode` (`match-center` | `match-bounds` | `independent`), `layering` (`to-on-top` | `from-on-top-peel`), `easing`.
6. **Exit Layer (`exit`):** Layer-specific exits (`fade`, `tear-away`, `fold-away`, `slide-out`, `drop-out`).

### Example: Object Transformation Sequence
```json
"motionSequence": {
  "composition": [
    {
      "id": "news-clip",
      "kind": "newspaper",
      "text": "LOCAL SEARCH",
      "x": 0, "y": 0, "width": 760, "height": 520, "rotate": -2, "tape": true,
      "enter": { "type": "paper-unfold", "startFrame": 0, "duration": 18 },
      "keyframes": [
        { "frame": 18, "rotate": -2, "scale": 1 },
        { "frame": 40, "rotate": 0, "scale": 1.04 }
      ]
    },
    {
      "id": "shop-photo",
      "kind": "photo",
      "src": "asset:paper-vox/shop.png",
      "x": 0, "y": 0, "width": 760, "height": 520, "tape": true
    }
  ],
  "transforms": [
    {
      "type": "tear-reveal",
      "fromTarget": "news-clip",
      "toTarget": "shop-photo",
      "alignMode": "match-center",
      "layering": "to-on-top",
      "startFrame": 45,
      "duration": 20
    }
  ],
  "camera": { "type": "push-in", "startFrame": 50, "duration": 70, "from": 1, "to": 1.18 },
  "marks": [
    { "type": "red-circle", "target": "shop-photo", "startFrame": 72, "duration": 22 }
  ]
}
```

---

## 4. Asset Source Contract (Prompt-Only `.png` Cutouts, NO Auto-Generation, NO Icons)
- `config.ts`: `primaryAsset: 'ai-image-2d'`, `supportedAssets: ['ai-image-2d']`, `needsStock: 'none'`, `needsAutoSvg: false`, `needsGeneratedImages: true`.
- **DO NOT auto-generate images using built-in image tools.** Always deliver all image prompts inside **`public/projects/<topic>/imagePrompts.md`** so the user can generate them externally.
- **ALL images MUST be `.png` (Transparent PNG cutouts in old archival paper style)** — never use `.jpg` for cutouts.
- **Save generated `.png` images to:** `public/projects/<topic>/assets/paper-vox/`.
- **Do NOT put readable text inside generated images** — Remotion renders Bengali/Hindi/English typography crisply.
- **Word-by-Word Image Prompt Sheet (`imagePrompts.md`) — MANDATORY:**
  - Every **important spoken word** inside every sentence (nouns, actions, numbers/concepts, examples, emotions — e.g. *মিষ্টির দোকান*, *সাটার*, *দশ সেকেন্ড*, *কাস্টমার*, *মোবাইল*, *ব্যাক বাটন*, *গুগল*, *রিসার্চ*, *অ্যাড*, *দরজা*, *অর্ডার*, *ধৈর্য*, *রিপোর্ট*, *লোডিং স্পিড*) MUST get its own **unique old-paper `.png` cutout prompt**.
  - For every topic, generate **`public/projects/<topic>/imagePrompts.md`** listing **ALL** required `.png` images grouped by **Scene / Sentence**, each with:
    1. Exact **`.png` filename** (e.g., `01-sweet-shop.png`, `02-shutter-stuck.png`)
    2. Destination folder (`public/projects/<topic>/assets/paper-vox/`)
    3. Format (**Transparent `.png` cutout**, old archival paper style)
    4. Exact **SRT timestamp & exact spoken word / phrase**
    5. Copy-paste ready **old archival VOX paper cutout prompt** (aged cream paper texture, hand-cut torn edges, muted editorial tones, soft shadow feel, **authentic Indian/Bangladeshi/Pakistani South Asian setting & people — NO American/Western style**, transparent background, NO text, NO 3D, NO glossy UI, NO cartoon).
  - When the user finishes placing the generated `.png` images in `assets/paper-vox/`, **scan the exact `.png` filenames on disk** and wire them into `scenes.json` so **every spoken word animates its matching `.png` onto the screen at the exact SRT beat!**

---

## 5. Tactile Documentary Sound Design (13 Varied SFX)
Rotate across `public/sfx/`: `paper-flip`, `paper-tear`, `tape-stick`, `stamp`, `marker-sweep`, `shutter`, `slide-whoosh`, `riser`, `whoosh`, `pop`, `click`, `notification`, `success`.  
Dynamic mood-based `bgMusicVolume` is applied automatically (`problem` × 0.72, `solution` × 1.0, `growth` × 1.25, `brand`/`cta` × 1.35, with fade-in/out).

---

## 6. Separation of Concerns & AI Storyboard-First Workflow
- **AI Planner (creates JSON):**
  1. Read `subtitles.srt` + `voiceover.mp3` and analyze narrative meaning & emotional tone.
  2. Write `public/projects/<topic>/plan.md` (Visual Storyboard: scene metaphor, object composition, motion sequence, **Visual Repetition Check** confirming no unnecessary back-to-back reuse).
  3. Write `public/projects/<topic>/bgMusic.md` (1–2 line download guide: mood, Pixabay/YouTube search keywords, AI prompt, volume note).
  4. Write **`public/projects/<topic>/imagePrompts.md`** containing **one old-paper `.png` cutout prompt for every important spoken word** in every sentence (grouped by scene with exact SRT timestamps). **Do NOT auto-generate images here.**
  5. Write **pure deterministic `scenes.json`** where each sentence's scene animates its word-related `.png` cutouts sequentially with exact SRT-anchored `startFrame` / `offsetSec` timings.
- **Renderer (executes JSON):** `MotionSequenceStage.tsx` NEVER guesses topic meaning or picks random animations. Unknown primitives fall back silently to `fade`/`static`; missing assets show a clean paper fallback card.
- **Always maintain backward compatibility:** Legacy `scenes.json` using `card` / `typography` / `borderless` continue to render unchanged.

---

## 7. Scene Composition Guardrails & Storytelling Rules
**Avoid:**
- Repeating identical layouts.
- Random decorative paper elements.
- Excessive text.
- Too many objects moving simultaneously.
- Generic stock-style motion graphics.
- Reusing the same visual metaphor in consecutive scenes without narrative justification.

**Storytelling Rules (For Every Scene):**
1. Understand the meaning of the corresponding voiceover.
2. Identify the main subject, action and message.
3. Invent a topic-specific visual metaphor.
4. Design a unique paper collage composition (`2–5` meaningful objects).
5. Select the most appropriate animation technique across the 6 layers.
6. Animate objects according to exact SRT/voiceover timing.
7. Maintain continuity with the previous and next scenes.

The visual must explain the message, not merely decorate the screen.

**Consistency Rule:**
The subject matter, objects, composition and animation may change completely from scene to scene. However, keep consistent:
- Paper-based visual language.
- Texture and material quality.
- Color palette.
- Shadow treatment.
- Typography character.
- Animation smoothness.
- Documentary editorial aesthetic.

---

## 8. Final Objective
Make every video feel like a professionally handcrafted animated documentary.  
**Different animations. Different compositions. Different visual storytelling. Always the same recognizable VOX-inspired paper documentary aesthetic.**
