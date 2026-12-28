# Style: `story-2d` (`Story2D`)

Minimalist Flat-Vector 2D Puppet Storytelling (`1080 × 1920`, `30 FPS`).

## Layout Zones (Non-Overlapping)
- **Viewfinder Frame:** Crisp white corner L-brackets + centered letter-spaced masthead.
- **Top-Third Narrative (`y: 158 → 468`):** Smaller crisp white setup line + bold mood-colored highlight line + centered rounded pill tag.
- **Puppet World Stage (`y: 475 → 1920`, `overflow: hidden`):**
  - **Floating Cream Info Card (`top: 24`):** Clean topic-accurate summary/rows/bars/checklists driven directly by `scenes.json` (never chops Bengali text).
  - **Articulated `Puppet2D` Characters (`bottom: 245`):** Standing on the ground strip with exact SVG width/height sizing (no CSS `scale()` layout overlap), blinking eyes, talking lip-sync, breathing, walking, waving, pointing, holding phone/cup.
  - **Environments (`StoryWorlds2D`):** `night-village` (stars + palms), `sunset-city` (warm skyline + sun), `indoor-room` (wood planks + moon window), `day-street`.
  - **Camera Push-In & Scene Transitions:** Smooth slow zoom-in + `scale-pop` / `slide-up` / `slide-left` / `blur-in` / `fade`.
