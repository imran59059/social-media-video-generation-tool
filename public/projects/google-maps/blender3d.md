# Google Maps — Blender 3D Setup Guide (`google-maps`)

Every scene (`gm01`–`gm21`) from `scenes.json` is mapped in **`public/projects/google-maps/blender3d.json`** to a bespoke procedural 3D studio scene built by **`scripts/blender/scene_builders.py`**.

## What gets rendered
- **Hook / Signal / Active Profile** → `map_pin_radar` (3D map pin + pulsing radar rings)
- **Top 3 / Missing** → `top3_podium` (3D ranking podium + map pins)
- **Competitor Route** → `competitor_route` (customer orbs diverting to competitor tower)
- **Most Calls Go to Top 3** → `bar_grid_calls` (3×3 call volume bar grid)
- **No Ads / 100% Organic** → `zero_ads_shield` (emerald metallic shield + orbital ring)
- **4 Ways Overview** → `hub_network_4` (central Maps hub + 4 connected nodes)
- **Primary Category** → `category_stack` (clean vs messy card layers)
- **Real Photos / 2x Week** → `photo_frames` (beveled glass gallery frames)
- **Reviews & Reply** → `review_stars` (5 gold stars + glowing reply pill)
- **Exact NAP** → `nap_sync_cubes` (3 blocks locking onto one sync beam)
- **Growth** → `growth_chart` (rising 3D bars + upward arrow)
- **Save** → `save_bookmark` (floating amber bookmark)
- **CTA** → `cta_portal` (rotating dual-ring beacon)

## Commands (run on local PC with Blender installed)
```bash
# 1. Inspect the full 21-scene 3D plan (no Blender needed)
npm run blender:render -- google-maps --dry-run

# 2. Quick test: render 1 scene as a PNG still first
npm run blender:render -- google-maps --scene=gm01-archival-hook --still

# 3. Render all 21 scenes as .mp4 clips (EEVEE)
npm run blender:render -- google-maps --engine=EEVEE --samples=32

# 4. Preview & composite with existing voiceover + music + Bengali captions
npm run studio Blender3D google-maps
npm run render Blender3D google-maps
```

Output clips are saved automatically to `public/projects/google-maps/assets/blender-3d/<sceneId>.mp4`.
