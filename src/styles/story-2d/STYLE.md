# Style: `story-2d` (`Story2D`)

2D Flat-Vector Character Storytelling & Narrative Motion style (`1080 × 1920`, `30 FPS`).

## Visual Identity & Rules
- **Viewfinder Frame:** Crisp white corner L-brackets (`┌ ┐ └ ┘`) + centered letter-spaced brand masthead at top.
- **NO Bottom Caption Box:** The bottom 68% of the canvas is 100% reserved for 2D illustrated scenes, animated characters, and props.
- **Top-Third Narrative Typography:**
  - Live `subtitles.srt` lines appear in the upper-third (`top: 150px`): smaller white setup line + bold colored highlight line (`#fbbf24`, `#38bdf8`, `#fb7185`, `#34d399`).
  - Centered **Pill Tag** (`badge` / scene label) sits right below the narrative text.
- **Atmospheric Backdrops (driven by `mood`):**
  - `problem`: `sunset` / dramatic warm warning sky with twinkling stars
  - `solution`: `night` / starry sky
  - `growth`: `day` / crisp slate horizon
  - `brand`: `indoor` / warm wooden plank room backdrop

## Automatic `scenes.json` → 2D Character & Scene Translation
`scenes.json` stays 100% topic-only (never hardcode 2D character names in `scenes.json`). `Story2D` automatically translates any scene:
- **`hook`:** Protagonist (`Character2D`, holding phone + talking + blinking) standing next to `ShopFront2D`.
- **`spotlight`:** Character (`worried`/`happy`) + `GiantPhone2D` synced to `beats[]`.
- **`ui`:** Character (`shocked`/`worried` on `problem`, `happy` on `solution`) + `GiantPhone2D` + `ShopFront2D` (locked on `problem`).
- **`comparison`:** Protagonist + walking `Customer` (`walk-across` bounce) between the two option cards.
- **`flow`:** Character pointing/talking at `DeskSetup2D` + `GiantPhone2D` ticking off each step (`DONE ✓`).
- **`mockup` / `stats` / `cta`:** Happy character waving/pointing next to glowing `ShopFront2D` (`OPEN`) or `GiantPhone2D`.
