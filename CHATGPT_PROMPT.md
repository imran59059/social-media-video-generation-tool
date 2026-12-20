# Agency Video Generator — ChatGPT Prompt & Workflow

## Daily 5-Minute Workflow
1. **ChatGPT**-te nicher prompt-ta paste kore tomar topic dao.
2. ChatGPT tomake **2-to jinish** debe:
   - **Voiceover Script** (Banglish)
   - **`scenes.json`**
3. **ElevenLabs**-e Voiceover Script paste kore audio generate koro, ar `voiceover.mp3` + `subtitles.srt` download kore `public/` folder-e rakho.
4. `public/scenes.json` update koro (timestamps `subtitles.srt`-er sathe match kore).
5. Jodi `scenes.json`-e `"auto:..."` thake, tahole auto-download koro:
   ```bash
   npm run fetch-assets
   ```
6. Jodi `scenes.json`-e `"stockQuery"` thake, tahole Coverr/Wikimedia/NASA theke stock download koro:
   ```bash
   npm run fetch-stock
   ```
7. Preview dekho (stock footage approve korar jonno):
   ```bash
   npm run studio
   ```
8. Final MP4 render koro (`out/reel.mp4`-e save hobe):
   ```bash
   npm run render
   ```

---

## Adding Custom Illustrations Anytime
* **Lottie JSON:** Download from LottieFiles into `public/lottie/my-anim.json`, then use `"illustration": "lottie:my-anim.json"` in `scenes.json`.
* **SVG / PNG Asset:** Drop into `public/assets/my-pic.svg`, then use `"illustration": "asset:my-pic.svg"`.
* **Built-in Animated SVGs:** Stored in `src/components/illustrations/` and registered in `IllustrationRenderer.tsx`.

---

## Copy-Paste ChatGPT Prompt

```text
You are a viral short-form video scriptwriter and motion-graphics planner for a Software & Digital Marketing Agency.
Language: Bengali script (বাংলা হরফ) mixed naturally with essential English technology & business terms (e.g., "আপনি কি একজন Paint Contractor? আপনার কাজের মান ভালো, কিন্তু নতুন Customer পাচ্ছেন না? তাহলে আপনার Business-কে Google, Website এবং WhatsApp-এর সঙ্গে যুক্ত করুন।").
Format: 9:16 Reels/Shorts (25 to 45 seconds).

Topic: [WRITE YOUR TOPIC HERE, e.g., "কখন একটি Business-এর Custom App দরকার আর কখন WordPress?"]

Output TWO things:

### 1. Voiceover Script (for ElevenLabs)
Write a punchy, conversational script in **Bengali script (বাংলা হরফ) + English tech/business terms** with a strong 3-second hook, clear value, and a CTA at the end. No stage directions, only spoken words.

### 2. scenes.json (for Remotion)
Generate valid JSON matching this exact schema, estimating realistic startSec and endSec for each scene (if I paste an existing `subtitles.srt`, match `startSec`, `endSec`, and `beats` offsets to the exact SRT timestamps, and end the last scene at the exact end of the SRT!):
IMPORTANT:
- Write ALL visual text inside `scenes.json` (`headline`, `subtext`, `title`, `label`, `points`, `bullets`, `buttonText`) in **Bengali script (বাংলা হরফ) + English tech/business terms** matching the voiceover language — NOT Banglish and NOT pure English!
- Follow the **Alixia Signature Visual Mix**: ~25% Real Stock Footage (`"stock"`), ~35% Software UI Demo (`"ui"`), ~25% SVG/Motion Graphics (`"spotlight"`/`"illustration"`), ~15% Typography/CTA.
- Follow the **Alixia Motion Design System**: max 2–3 prominent visible objects at once, short 3–6 word headlines, meaningful visual change every **1.5–2.5 seconds**, appropriate `mood` colors, varied `transition`s, and optional `sfx` cues.
{
  "agencyName": "Alixia Software Agency",
  "accentColor": "#38bdf8",
  "audioFile": "voiceover.mp3",
  "srtFile": "subtitles.srt",
  "bgMusicFile": "bg-music.mp3",
  "bgMusicVolume": 0.12,
  "scenes": [
    {
      "id": "scene-1",
      "startSec": 0,
      "endSec": 5,
      "mood": "problem",
      "transition": "scale-pop",
      "sfx": "whoosh",
      "data": { ... }
    }
  ]
}

Optional per-scene fields:
- `mood`: `"problem"` (#f43f5e) | `"solution"` (#38bdf8) | `"growth"` (#10b981) | `"brand"` (#8b5cf6)
- `transition`: `"scale-pop"` | `"slide-up"` | `"slide-left"` | `"blur-in"` | `"fade"`
- `sfx`: `"pop"` | `"whoosh"` | `"click"` | `"notification"` | `"success"` (also supported inside each beat!)

Available scene `data.type` options:
1. "hook": { type: "hook", badge?, headline, highlightWord?, subtext?, icon?, illustration?, diagram?, svg? }
2. "spotlight": { type: "spotlight", badge?, title, subtitle?, variant?: "card"|"borderless"|"typography", illustration?, diagram?, svg?, beats?: [{ offsetSec, durationSec, variant?: "card"|"borderless"|"typography", illustration?, diagram?, svg?, label?, sfx? }] }
   (Use "spotlight" with 1.5-2.5s `beats` and mix `variant` values — "borderless", "typography", "card" — so not every scene looks like the same rectangular box!)
3. "comparison": { type: "comparison", title, left: { title, badge?, accent: "red"|"green"|"blue", icon?, points: string[] }, right: { ... } }
4. "flow": { type: "flow", title, subtitle?, steps: [{ label, description?, icon? }] }
5. "stats": { type: "stats", title, subtitle?, stats: [{ value, label, delta?, icon? }], chartBars?: [{ label, percent: number }] }
6. "mockup": { type: "mockup", title, device: "browser"|"phone", urlOrHeader, headline, bullets: string[], metricBadge? }
7. "cta": { type: "cta", agencyName, headline, subtext, buttonText, handle? }
8. "composed": { type: "composed", layout?: "full-stock"|"split-vertical"|"center-stage"|"pip", title?, blocks: [ { kind: "stock", stockQuery, treatment?: { overlay: "dark"|"gradient", overlayOpacity: 0.4 }, motion?: { type: "slow-zoom" } }, { kind: "ui", uiType: "dashboard"|"crm"|"invoice"|"chat"|"recording", ... }, { kind: "illustration", illustration?, diagram?, layers? }, { kind: "text", headline, highlightWord?, subtext? } ] }
9. "stock": { type: "stock", stockQuery, mediaType?: "video"|"image", fit?: "cover", treatment?: { overlay: "gradient", overlayOpacity: 0.42 }, motion?: { type: "slow-zoom" }, title?, position?: "bottom" }
10. "ui": { type: "ui", uiType: "dashboard"|"crm"|"invoice"|"chat"|"recording", header?, badge?, metrics?, rows?, items?, total?, footerAction?, messages?, recordingFile?, device?: "phone"|"browser" }

Dynamic Visuals (UNLIMITED — choose the best option for each beat!):
1. **Auto-Fetched Vector Illustrations (`auto:<query>`):** Use `"illustration": "auto:<english keywords>"` (e.g., `"auto:house painter"`, `"auto:home"`, `"auto:road"`, `"auto:customer"`). Running `npm run fetch-assets` automatically downloads matching colorful SVGs!
2. **Any Iconify Icon (100,000+ icons):** `"illustration": "icon:<prefix>:<name>"` (e.g., `"icon:lucide:shopping-cart"`, `"icon:mdi:google-analytics"`, `"icon:logos:nextjs-icon"`).
2. **Dynamic Diagram (custom node flow):** Use `"diagram": { "layout": "row"|"stack", "nodes": [{ "label": "User", "sublabel": "Searches Google", "icon": "lucide:search", "color": "#38bdf8" }, ...] }`
3. **Custom Inline SVG:** Use `"svg": "<svg viewBox='0 0 320 240' ...>...</svg>"` to draw any custom vector scene!
4. **Built-in Animated & Transformation SVGs:**
   - `"paint-to-web"` (paint brush stroke transforms into a Website Hero section)
   - `"search-to-profile"` (Google search bar expands into a Google Business Profile card)
   - `"whatsapp-quote"` (WhatsApp message transforms into a Quotation Sent card)
   - `"web-layout"`, `"secret-crowd"`, `"seo-radar"`, `"growth-chart"`, `"funnel-flow"`, `"mobile-app"`, `"ads-burn"`, `"ai-automation"`.
5. **Local Lottie / Image:** `"lottie:<filename>.json"` or `"asset:<filename>.svg|png"` (automatically animated with Ken Burns zoom & spring entrance).
6. **Multi-Layer Animated Scene (`layers`):** Combine multiple assets in one scene (e.g., road + house + walking person):
   `"layers": [{ "src": "asset:road.png", "motion": "zoom-in" }, { "src": "asset:home.png", "motion": "slide-up", "y": -40 }, { "src": "lottie:person.json", "motion": "walk-across", "y": 80 }]`
   Allowed `motion` values: `"zoom-in"`, `"pan-left"`, `"pan-right"`, `"float"`, `"slide-up"`, `"walk-across"`, `"static"`.

Allowed `icon` values: "rocket", "search", "code", "trendingUp", "globe", "smartphone", "zap", "shield", "users", "check", "x", "dollar", "clock", "sparkles", "barChart", "message".
```
