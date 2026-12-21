# Style: `liquid-glass` (`LiquidGlass`)

Apple-inspired **Liquid Glass Motion Graphics** style (`1080 × 1920`, `30 FPS`) for high-trust Bengali + English tech/business Reels & Shorts.

## Visual Identity
- **Light Mode (Solution / Info):** `#f6f5ff` base with soft drifting Pastel Mesh Orbs (lavender, peach, pink, sky blue).
- **Dark Contrast Switch (Problem / Warning):** Deep violet-navy `#0b061d` radial backdrop with pulsing violet & coral glow for dramatic contrast.
- **Liquid Glass Cards:** Frosted translucent cards (`backdrop-filter: blur(24px)`), crisp white borders, and soft violet shadows.
- **Typography:** `NotoSansBengali` + `PlusJakartaSans` with **BlurHeadline** (blur-in + upward word stagger + pink-orange-purple gradient highlight).
- **Captions:** Minimal floating **Frosted Glass Pill** (`LiquidCaptions`) at bottom (`paddingBottom: 155`), with gradient highlight on the active spoken word—never a heavy black box.

## Signature Tactile Micro-Interactions
- **Search Bar + CursorPointer** (glides & clicks with ripple)
- **Floating Pill Chain + Tilted Stamp** (for problem scenes in Dark Contrast mode)
- **GlassToggle** (iOS-style On/Off switch)
- **Auto-Typing Reply + Circular Ring Gauge** (`%` match ring)
- **Dual Vertical Gradient Comparison Bars** (for growth/result scenes)
- **Bookmark / Follow Pill Click** (for CTAs)

## Timing Rule
- Sync every internal animation trigger (`at(absSec)`) directly to exact word/phrase timestamps in `subtitles.srt`.
- Use `LiquidTransition` (soft blur-dissolve + subtle scale) between scenes.
