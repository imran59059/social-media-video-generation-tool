# Voiceover Script Writing Guide (ElevenLabs + Natural Bangla)

Global instruction file for writing **natural, local, non-technical Bengali (`বাংলা`) voiceover scripts** for **ElevenLabs** across all `video-generator` projects.

Whenever a new topic is requested, **read and follow every rule in this file** before writing the script.

---

## 1. ElevenLabs Model & Voice Setup (Crucial for Bengali)

- **Model Choice (CRITICAL):**
  - Use **`Eleven v3`** (or **`Eleven v4`** if available on the account). These natively support Bengali (`বাংলা`).
  - **Avoid `Multilingual v2` and `Flash v2.5`** for Bengali scripts — they do not natively support Bengali and will produce heavy English/Hindi accent bleed or mispronunciations.
- **Voice Profile:**
  - Use a **native Bengali voice** or a **Voice Clone of a native Bengali speaker**. Never force an English-only voice to read Bengali.
- **Recommended Voice Settings (Starting Point):**
  - **Stability:** `45%–65%` (too high sounds robotic/flat; too low can cause artifacts or accent drift).
  - **Similarity / Clarity:** `75%–85%` (keeps the native Bengali accent locked without drifting into English phonetics).
  - **Keep the TTS text box 100% clean:** Never paste scene cues, timestamps, markdown, or `(UI Dashboard)` notes into the ElevenLabs text box.

---

## 2. How to Avoid English Accent / Tone in Bangla Voiceover

This is the **#1 rule** for making ElevenLabs sound like a real Bengali speaker instead of an English AI trying to read Bengali:

### A. 100% Bengali Unicode Script Only (No Romanized Banglish)
- **Never** write Banglish (`kemon achen`, `slow website`). It triggers English phonetic training and destroys the Bengali accent.
- Always write in **pure Bengali script (`বাংলা`)**.

### B. Transliterate ALL English Loanwords into Bengali Script
If English letters appear inside a Bengali sentence, ElevenLabs abruptly shifts into a Western/English accent. Write everyday English words **the way a local Bengali speaker naturally pronounces them**:

| Don't Write (English Letters) | Write Instead (Bangla Phonetic) |
| --- | --- |
| `Slow Website` | `স্লো ওয়েবসাইট` |
| `Customer` | `কাস্টমার` |
| `Google` | `গুগল` |
| `App` | `অ্যাপ` |
| `Link` | `লিংক` |
| `Mobile` | `মোবাইল` |
| `Business` | `বিজনেস` |
| `Order` | `অর্ডার` |
| `Message / DM` | `মেসেজ` বা `ডি এম` |
| `SEO` | `এস ই ও` |
| `Conversion` | `সেল` বা `অর্ডার` (prefer simple Bangla over jargon) |
| `Bounce Rate` | `কাস্টমার বেরিয়ে যাওয়া` |
| `Page Load` | `পেজ খোলা` বা `লোড হওয়া` |

### C. Spell Out ALL Numbers, Percentages, Decimals & Symbols in Bengali Words
Raw digits (`53%`, `0.1`, `100`, `₹500`) often make ElevenLabs read them in **English** ("fifty-three percent", "zero point one") or glitch. Always write them in **spoken Bengali words**:

| Don't Write | Write Instead (Spoken Bangla) |
| --- | --- |
| `53%` / `৫৩%` | `তিপ্পান্ন পার্সেন্ট` বা `অর্ধেকেরও বেশি` |
| `50%` / `৫০%` | `পঞ্চাশ পার্সেন্ট` বা `আর্ধেক` |
| `0.1s` / `০.১ সেকেন্ড` | `পয়েন্ট এক সেকেন্ড` বা `এক সেকেন্ডের দশ ভাগের এক ভাগ` |
| `3s` / `৩ সেকেন্ড` | `তিন সেকেন্ড` |
| `3x` / `৩ গুণ` | `তিন গুণ` |
| `123%` | `একশো তেইশ পার্সেন্ট` |
| `₹500` | `পাঁচশো টাকা` |
| `100` | `একশো` |

### D. Use Bengali Vowel/Spelling Fixes When a Word Sounds Western
- If a word sounds mispronounced or clipped with an English vowel, adjust it phonetically in Bengali (e.g., `হয়` → `হয়ে` where flow needs it, or write out subtle `ও`/`অ` sounds cleanly).
- Avoid ambiguous conjuncts when a simpler spoken spelling reads cleaner (e.g., `একটু`, `বলুন তো`, `হয়েছে`, `যাচ্ছে`, `দিয়ে`).

---

## 3. Punctuation, Pauses & Official ElevenLabs Audio Tags (`Eleven v3` / `v4`)

- **DO NOT use SSML `<break time="1s" />` tags** on `Eleven v3` / `v4` — they are not supported there and can be spoken out loud.
- **Use natural punctuation for rhythm and breathing:**
  - `,` (কমা) → short breathing pause.
  - `।` (দাঁড়ি) → full stop / clean sentence end.
  - `—` (em-dash) → sharp dramatic pause before a punchline or big number.
  - `...` (ellipsis) → suspense, hesitation, or conversational trailing thought.
  - `?` (প্রশ্নবোধক) → natural rising question tone.
  - `!` (বিস্ময়সূচক) → energy / emphasis.

### Supported Inline Audio Tags (Use Exact Tag Names Only)
Place these in square brackets `[...]` directly before a phrase to control emotion, delivery, human reactions, or subtle sound effects:

| Category | Exact Supported Tags | Best Use in Bangla Scripts |
| --- | --- | --- |
| **Emotion** | `[weak]`, `[angry]`, `[bored]`, `[menacing]`, `[playful]`, `[tired]`, `[excited]` | `[playful]` for relatable local hook, `[excited]` for big win/growth stat, `[bored]` for waiting/slowness, `[angry]` for frustration |
| **Vocalizations** | `[clears throat]`, `[coughing]`, `[chuckling]`, `[sighing]`, `[sniffling]`, `[yawning]`, `[laughing]`, `[sharp exhale]`, `[scoffing]`, `[humming]`, `[panting]`, `[gasping]` | `[chuckling]` / `[scoffing]` for witty local humor, `[sighing]` for lost customers, `[gasping]` before a shocking stat |
| **Delivery** | `[whispering]`, `[singing]`, `[slowly]`, `[softly]`, `[pause]`, `[voice breaking]` | `[pause]` before key stats/punchlines, `[slowly]` to emphasize critical numbers, `[whispering]` for insider tips |
| **Character** | `[sleepy drowsy voice]`, `[witch voice]`, `[drunken voice]` | Only for rare comedic skits / dialogue contrast (skip for normal explainers) |
| **Sound Effects** | `[keyboard typing]`, `[echoing]`, `[knocking on door]`, `[bell ringing]`, `[phone ringing]`, `[dog barking]`, `[crowd cheering]`, `[applause]`, `[rain falling]`, `[drum roll]`, `[heartbeat]`, `[engine starting]` | `[drum roll]` or `[heartbeat]` for suspense before revealing a stat; `[knocking on door]` / `[phone ringing]` for story scenes |

**Audio Tag Rules:**
- Use **only** the exact tag names listed above — do not invent random English stage directions inside the script.
- **Less is more:** Aim for **3–7 well-placed tags** per 60–90s script. Over-tagging makes the voice feel theatrical or unstable.
- **No double-stacking SFX:** If you plan to add Remotion SFX from `public/sfx/` during editing (e.g., `pop`, `whoosh`, `stamp`, `notification`), skip ElevenLabs sound effect tags on those same beats so the audio stays crisp and uncluttered.
- Keep everything outside `[...]` brackets in **100% pure Bengali Unicode (`বাংলা`)** with zero stray English words or digits.

---

## 4. Tone, Language & Audience Rules (Local Non-Technical Style)

- **Target Audience:** Non-technical local business owners and everyday neighborhood guys (*পাড়ার ছেলেরা*, local shopkeepers, salon/clinic/store owners).
- **Speaking Style:** Natural **চলিত বাংলা** — like a smart friend explaining something over tea at *পাড়ার মোড়*, **NOT** textbook/news-reader Bengali or formal corporate talk.
- **Zero Unexplained Jargon:** Replace tech words (`LCP`, `TTFB`, `bounce rate`, `conversion funnel`, `CDN`, `caching`) with everyday analogies:
  - Slow loading → *দোকানের সাটার জ্যাম হয়ে থাকা* / *চা আসতে দেরি হওয়া* / *লাইনে দাঁড়িয়ে বিরক্ত হওয়া*.
  - Ad spend wasting on a slow site → *ফুটো পকেটে টাকা রাখা* / *অ্যাড দিয়ে ডেকে এনে দরজা বন্ধ রাখা*.
- **Short, Punchy Sentences (Breath Control):**
  - Keep each sentence around **8–14 words**.
  - Long multi-clause sentences make ElevenLabs lose breath support and slip back into English downward intonation.

### No-Salesy / Zero-Self-Interest Authority Rule (CRITICAL)
- **Never sound like you are pitching or fishing for leads.** Avoid lines like:
  - *"আপনার সাইটের লিংক কমেন্টে দিন বা মেসেজ করুন — আমি দেখে বলে দেব।"*
  - *"আমাদের সাথে যোগাযোগ করুন / ডি এম করুন ফ্রি অডিটের জন্য।"*
  - Viewers immediately sense a sales pitch and stop trusting the message.
- **Positioning Goal:** Sound like an **expert friend with deep real-world knowledge** who is sharing insights purely for **their benefit and business growth** — with **zero hidden agenda (কোনো স্বার্থ নেই)**.
- **End with selfless, empowering value:** Give them one simple thing they can check/do *themselves* right now, or a natural takeaway (save/share for a business friend).

---

## 5. Script Structure & Visual Sync (Matches `DESIGN_SYSTEM.md`)

Always sync the script structure with our `1080 × 1920` Reels/Shorts pacing (`1.5–2.5s` meaningful visual change):

1. **Hook (`0–8s`):** Relatable local everyday pain point or shocking question. Stop the scroll immediately.
2. **Problem + Real Stat (`8–22s`):** Backed by verified market research (Google, Deloitte, Portent, etc.) — translated into super simple numbers/ratios.
3. **Simple Analogy / Proof (`22–38s`):** Show *why* it matters in real money or lost customers (comparison: Fast vs Slow).
4. **Solution / Good News (`38–50s`):** How a small fix brings real measurable growth.
5. **Selfless Wrap-up + Value-First Ending (`50–65s`):** Leave them with a sharp insight and one simple thing they can verify *themselves* (or save/share with a business friend). **No "DM me your link / let me audit it" salesy pitch.**

---

## 6. Required Output Format for Every New Script

Whenever asked to write a voiceover script for a topic, provide **two clean sections**:

1. **ElevenLabs Ready Script (Copy-Paste Block):**
   - Pure Bengali Unicode (`বাংলা`) only outside square-bracket `[...]` tags.
   - ZERO stray English letters, ZERO raw digits/symbols, ZERO timestamps, ZERO visual notes.
   - Short lines, natural punctuation (`।`, `,`, `—`, `...`, `?`, `!`), and **3–7 strategic inline audio tags** from Section 3 (e.g., `[playful]`, `[pause]`, `[slowly]`, `[chuckling]`, `[excited]`, `[sighing]`).
2. **Scene & Visual Sync Table (For Editing / `scenes.json`):**
   - Section / approximate duration
   - Spoken beat summary
   - Visual / UI Dashboard / Stats cue matching the project's chosen style (`dark-neon`, `liquid-glass`, `paper-vox`, or `story-2d`).
