# BLENDER 3D — MASTER STYLE INSTRUCTION (`blender-3d`)

## Core Direction
Hybrid **Blender (Cycles / EEVEE) + Remotion** pipeline (`1080 × 1920` 9:16 portrait, `30 FPS`).
- **Blender** renders cinematic 3D video clips (`.mp4` / `.webm`) or stills (`.png` / `.jpg` / `.webp`) with true lighting, shadows, depth, reflections, and camera moves.
- **Remotion** composites those renders with your existing **voiceover, background music, SFX cues, and Bengali-first kinetic captions**.

---

## 1. Folder Structure
```text
src/styles/blender-3d/
├── config.ts                    # Style metadata & studio lighting tokens
├── index.tsx                    # Main Remotion composition (Blender3D)
├── STYLE.md                     # This guide
├── components/
│   └── BlenderPrimitives.tsx    # Dark cyclorama backdrop, grid, transitions, glass panel
└── scenes/
    └── BlenderSceneRenderer.tsx # Plays .mp4/.webm/.png renders + graceful fallback card

scripts/blender/
├── render_scene.py              # Headless Blender Python (bpy) scene builder & renderer
├── render.mjs                   # Node CLI wrapper (`npm run blender:render`)
└── templates/                   # Optional reusable .blend scene templates

public/projects/<project>/
└── assets/blender-3d/
    └── <sceneId>.mp4 (or .png)  # Rendered 3D output per scene
```

---

## 2. Asset Resolution Contract
`ProjectLoader.ts` automatically resolves per-scene assets for `blender-3d` in this order:
1. Explicit override in `scenes.json`: `scene.direction.styleAssets["blender-3d"]`
2. Convention path: `public/projects/<project>/assets/blender-3d/<sceneId>.(mp4|webm|png|jpg|jpeg|webp)`
3. **Safe fallback:** If a scene has not been rendered yet, `BlenderSceneRenderer` renders a clean studio preview card showing the scene headline, mood badge, and expected output filename.

---

## 3. Commands
### Dry-run (works even without Blender installed)
```bash
npm run blender:render -- <project> --dry-run
```

### Render 3D clips with Blender (requires Blender installed locally / GPU worker)
```bash
# Render all scenes (EEVEE by default, 1080x1920 @ 30fps)
npm run blender:render -- <project>

# Render a single scene or still frame
npm run blender:render -- <project> --scene=<sceneId>
npm run blender:render -- <project> --still --engine=CYCLES --samples=64

# Use a custom .blend studio template
npm run blender:render -- <project> --template=scripts/blender/templates/studio-base.blend
```

### Preview & final composite in Remotion
```bash
npm run studio Blender3D <project>
npm run render Blender3D <project>
```

---

## 4. Mood-to-Lighting Palette
| Mood | Accent | Studio Rim Light |
| --- | --- | --- |
| `brand` | `#f59e0b` (Amber) | Warm key + subtle cool fill |
| `problem` | `#fb7185` (Coral) | Dramatic red-coral rim |
| `solution` | `#34d399` (Emerald) | Crisp teal-emerald rim |
| `growth` | `#38bdf8` (Cyan) | Electric cyan rim |
