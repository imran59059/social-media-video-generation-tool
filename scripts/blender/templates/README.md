# Blender Templates

Place reusable `.blend` studio templates here (for example `studio-base.blend`, `product-showcase.blend`, or `phone-orbit.blend`).

Use any template during rendering with:

```bash
npm run blender:render -- <project> --template=scripts/blender/templates/studio-base.blend
```

`scripts/blender/render_scene.py` automatically overrides resolution (`1080×1920`), FPS (`30`), frame range (matching `scenes.json`), render engine (`EEVEE` / `CYCLES`), and output file path (`public/projects/<project>/assets/blender-3d/<sceneId>.(mp4|png)`).
