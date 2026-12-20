# Video Generator (`video-generator`) — বিস্তারিত টেকনিক্যাল অ্যানালাইসিস ও পূর্ণাঙ্গ ওয়ার্কফ্লো রিপোর্ট

এই ডকুমেন্টে **Alixia Software Agency Video Generator** প্রোজেক্টটি কীভাবে ডেভেলপ করা হয়েছে, শুরু থেকে শেষ পর্যন্ত পূর্ণাঙ্গ ওয়ার্কফ্লো কীভাবে কাজ করে, কী কী টুলস ও ডিজাইন প্যাটার্ন ব্যবহার করা হয়েছে, বর্তমান স্টেজে কী ধরনের ভিডিও তৈরি করা সম্ভব এবং ভবিষ্যতে কী কী ইম্প্রুভমেন্ট প্রয়োজন—তা বিস্তারিতভাবে আলোচনা করা হয়েছে।

---

## ১. প্রোজেক্টের মূল দর্শন ও আর্কিটেকচার (Core Philosophy)

এই প্রোজেক্টটি একটি **Data-Driven / Config-Driven Programmatic Video Engine**, যা **Remotion** (React দিয়ে ভিডিও বানানোর ফ্রেমওয়ার্ক)-এর ওপর তৈরি।

সাধারণ ভিডিও এডিটিং সফটওয়্যার (যেমন Premiere Pro বা CapCut)-এ প্রতিটি ভিডিওর জন্য ম্যানুয়ালি টাইমলাইনে ক্লিপ বসাতে হয়। কিন্তু এখানে পুরো ভিডিওটি কোডের বদলে **তিনটি ইনপুট ফাইল** দিয়ে নিয়ন্ত্রিত হয়:
1. `public/scenes.json` — ভিডিওর প্রতিটি সিনের টাইমিং, মুড, ট্রানজিশন, ভিজ্যুয়াল, ও টেক্সট কনফিগারেশন।
2. `public/voiceover.mp3` — AI (যেমন ElevenLabs) থেকে জেনারেট করা মূল ভয়েসওভার অডিও।
3. `public/subtitles.srt` — ভয়েসওভারের সাথে মিলিয়ে তৈরি সাবটাইটেল ফাইল।

এছাড়া পুরো প্রোজেক্টটি **`DESIGN_SYSTEM.md`**-এর ৬টি মূল নীতির ওপর ভিত্তি করে ডিজাইন করা হয়েছে:
- **2–3 Visible Objects Rule:** স্ক্রিনে একসাথে সর্বোচ্চ ২–৩টি মূল এলিমেন্ট (ছোট হেডলাইন + একটি হিরো ভিজ্যুয়াল + সাপোর্টিং লেবেল/ক্যাপশন)।
- **Continuous Alive Motion:** কোনো অবজেক্টই স্থির থাকে না (`ENTER → ACTIVE MOTION → BREATHING PAUSE → EXIT`)।
- **1.5–2.5s Pacing Rule:** প্রতি ১.৫ থেকে ২.৫ সেকেন্ড পরপর ভিজ্যুয়াল পরিবর্তন বা বিট (`beats`)।
- **Visual Storytelling:** শুধু টেক্সট না দেখিয়ে ট্রান্সফরমেশন দেখানো (যেমন: পেইন্ট ব্রাশ → ওয়েবসাইট, গুগল সার্চ → প্রোফাইল কার্ড)।
- **Mood-Based Color System:** সিনের কনটেক্সট অনুযায়ী রঙের পরিবর্তন (`problem`, `solution`, `growth`, `brand`)।
- **Bilingual Subtitles & Subtle SFX:** বাংলা ও ইংরেজি ইউনিকোড ক্যাপশন এবং ভয়েসওভারের নিচে হালকা সাউন্ড ইফেক্ট।

---

## ২. সম্পূর্ণ এন্ড-টু-এন্ড ওয়ার্কফ্লো (Full Production & Runtime Workflow)

প্রোজেক্টের ওয়ার্কফ্লো দুটি বড় ভাগে বিভক্ত: **(A) Pre-Render Content & Asset Pipeline** এবং **(B) Remotion Runtime Rendering Pipeline**।

```mermaid
flowchart TD
    A["1. Topic Input -> ChatGPT Prompt (CHATGPT_PROMPT.md)"] --> B["2. Voiceover Script + scenes.json"]
    B --> C["3. ElevenLabs TTS -> voiceover.mp3 + subtitles.srt"]
    C --> D["4. Save files in public/"]
    D --> E["5. npm run fetch-assets (Iconify API -> public/assets/)"]
    D --> F["6. npm run fetch-stock (Coverr/Wikimedia/NASA -> public/stock/)"]
    E --> G["7. Remotion Boot: src/index.ts -> src/Root.tsx"]
    F --> G
    G --> H["8. calculateMetadata(): Read scenes.json, SRT, Audio Duration, Stock Manifest"]
    H --> I["9. AgencyReel.tsx: Background + Audio + Sequence per Scene + CaptionsOverlay"]
    I --> J["10. npm run studio (Preview) / npm run render -> out/reel.mp4"]
```

### ধাপ A: কন্টেন্ট তৈরি ও অ্যাসেট সংগ্রহ (Pre-Render Workflow)

1. **স্ক্রিপ্ট ও সিন প্ল্যানিং (`CHATGPT_PROMPT.md`):**
   - ইউজার `CHATGPT_PROMPT.md`-এর প্রম্পট ব্যবহার করে ChatGPT-কে একটি টপিক দেয়।
   - ChatGPT দুটি আউটপুট দেয়: (১) ElevenLabs-এর জন্য **Voiceover Script** (বাংলা হরফ + ইংরেজি টেক/বিজনেস টার্মস), এবং (২) Remotion-এর জন্য **`scenes.json`**।
   - `scenes.json`-এ **Alixia Signature Visual Mix** অনুসরণ করতে বলা হয়: ~২৫% Stock Footage, ~৩৫% Software UI Demo, ~২৫% SVG/Motion Graphics, এবং ~১৫% Typography/CTA।
2. **ভয়েসওভার ও সাবটাইটেল তৈরি:**
   - ElevenLabs-এ স্ক্রিপ্ট পেস্ট করে `voiceover.mp3` এবং `subtitles.srt` ডাউনলোড করে `public/` ফোল্ডারে রাখা হয়।
   - এরপর `subtitles.srt`-এর আসল টাইমস্ট্যাম্প অনুযায়ী `public/scenes.json`-এর `startSec`, `endSec`, ও `beats` অ্যাডজাস্ট করা হয়।
3. **অটো-অ্যাসেট ডাউনলোড (`npm run fetch-assets` → `scripts/fetch-assets.mjs`):**
   - স্ক্রিপ্টটি পুরো `public/scenes.json` স্ক্যান করে `"auto:<query>"` প্যাটার্নের সব স্ট্রিং খুঁজে বের করে (যেমন `"auto:house painter"`)।
   - প্রতিটি কোয়েরির জন্য `https://api.iconify.design/search` কল করে এবং অগ্রাধিকার অনুযায়ী রঙিন ভেক্টর সেট (`noto`, `flat-color-icons`, `fluent-emoji`, `twemoji`, `lucide`, `tabler`) থেকে SVG ডাউনলোড করে `public/assets/auto-<slug>.svg` নামে সেভ করে।
   - আগে ডাউনলোড করা থাকলে ক্যাশ থেকে স্কিপ করে; কিছু না পেলে `lucide:sparkles` ফলব্যাক নেয়।
4. **স্টক মিডিয়া ডাউনলোড (`npm run fetch-stock` → `scripts/fetch-stock.mjs`):**
   - স্ক্রিপ্টটি `scenes.json`-এর সব `"stockQuery"` সংগ্রহ করে।
   - `.env` ফাইল থেকে `COVERR_API_KEY` লোড করে এবং ৩টি সোর্স থেকে পর্যায়ক্রমে খোঁজে:
     1. **Coverr API** (ফ্রি MP4 স্টক ভিডিও, যদি API কী থাকে)
     2. **Wikimedia Commons API** (JPEG/PNG ছবি)
     3. **NASA Images API** (পাবলিক ডোমেইন ছবি)
   - ডাউনলোড করা ফাইল `public/stock/stock-<slug>.<ext>` হিসেবে সেভ হয়।
   - একই সাথে `public/stock/manifest.json` (কোয়েরি → ফাইলের নাম ও `mediaType` ম্যাপিং) এবং `public/stock/licenses.json` (অ্যাট্রিবিউশন ও লাইসেন্স লগ) আপডেট হয়।

### ধাপ B: রেন্ডারিং ও রানটাইম পাইপলাইন (Remotion Engine Workflow)

5. **এন্ট্রি পয়েন্ট ও ডাইনামিক মেটাডাটা (`src/index.ts` → `src/Root.tsx`):**
   - `src/index.ts` মূল কম্পোনেন্ট `RemotionRoot` রেজিস্টার করে।
   - `src/Root.tsx`-এ `AgencyReel` কম্পোজিশনটি `1080×1920`, `30 FPS` হিসেবে ডিফাইন করা আছে।
   - রেন্ডার বা প্রিভিউ শুরুর আগেই `calculateMetadata` রান হয়:
     - `public/scenes.json` ফেচ করে `VideoConfig` লোড করে।
     - `srtFile` থাকলে `parseSrtToCaptions()` দিয়ে SRT পার্স করে।
     - `HEAD` রিকোয়েস্ট দিয়ে চেক করে `voiceover.mp3`, `bg-music.mp3`, `stock/manifest.json`, এবং `public/sfx/`-এর ৫টি সাউন্ড ইফেক্ট (`pop.wav`, `whoosh.wav`, `click.wav`, `notification.wav`, `success.wav`) ফাইলগুলো আছে কি না।
     - `@remotion/media-utils`-এর `getAudioDurationInSeconds()` দিয়ে `voiceover.mp3`-এর সঠিক দৈর্ঘ্য বের করে `durationInFrames` নির্ধারণ করে (অডিও না থাকলে সিন বা ক্যাপশনের সর্বোচ্চ সময় নেয়)।
6. **মূল কম্পোজিশন ও লেয়ারিং (`src/AgencyReel.tsx`):**
   - `PlusJakartaSans` (Latin) এবং `NotoSansBengali` (Bengali) ফন্ট একসাথে লোড করে পুরো `AbsoluteFill`-এ সেট করে।
   - বর্তমান ফ্রেম (`frame / fps`) অনুযায়ী `resolveSmoothAccentColor()` দিয়ে সিনের মুড কালার বের করে।
   - নিচের ৪টি লেয়ার একসাথে রেন্ডার করে:
     1. **`BackgroundLayer`:** ডার্ক টেক গ্রিড (`#060913`), ফ্লোটিং গ্লোয়িং অর্ব, ঘূর্ণায়মান ড্যাশড সার্কেল SVG, টপ প্রোগ্রেস বার এবং এজেন্সির নামের পিল।
     2. **Audio Layer:** `voiceover.mp3` (volume `1`) এবং `bgMusicFile` (লুপ করা, ডিফল্ট volume `0.08`)।
     3. **Scene Sequences:** প্রতিটি সিনের `startSec` ও `endSec` অনুযায়ী `<Sequence from={...} durationInFrames={...}>` তৈরি হয়। পাশাপাশি `extractKeywordEvents(captions)` থেকে ওই সিনের টাইম-রেঞ্জের মধ্যে পড়া কীওয়ার্ড ইভেন্টগুলো ফিল্টার করে `SceneRenderer`-এ পাঠানো হয়।
     4. **`CaptionsOverlay`:** সবার ওপরে ভাসমান ক্যাপশন বক্স।
7. **সিন ডিসপ্যাচ ও ট্রানজিশন (`src/components/SceneRenderer.tsx`):**
   - প্রতিটি সিনকে `TransitionWrapper` দিয়ে র‍্যাপ করা হয়। সিনে `transition` না দেওয়া থাকলে `['scale-pop', 'slide-up', 'blur-in', 'slide-left']` থেকে অটো-রোটেট করে।
   - সিনের শুরুতে `SfxCue` দিয়ে সংশ্লিষ্ট `.wav` সাউন্ড প্লে হয় (volume `0.4`)।
   - এরপর `scene.type` অনুযায়ী নির্দিষ্ট সিন কম্পোনেন্ট রেন্ডার হয়।
8. **এক্সপোর্ট (`remotion.config.ts` & `package.json`):**
   - `remotion.config.ts`-এ ফ্রেম ফরম্যাট `jpeg` এবং `overwriteOutput: true` সেট করা আছে।
   - `npm run render` চালালে `out/reel.mp4` তৈরি হয়।

---

## ৩. ব্যবহৃত টুলস, প্যাকেজ ও এক্সটার্নাল API

| টুল / প্যাকেজ | ভার্সন / উৎস | নির্দিষ্ট ভূমিকা |
| :--- | :--- | :--- |
| `remotion` & `@remotion/cli` | `^4.0.549` | ভিডিও টাইমলাইন, `<Sequence>`, `<Audio>`, `<OffthreadVideo>`, স্টুডিও ও CLI রেন্ডারিং |
| `@remotion/captions` | `^4.0.549` | `Caption` টাইপ ও ক্যাপশন ডেটা স্ট্রাকচার |
| `@remotion/google-fonts` | `^4.0.549` | `PlusJakartaSans` ও `NotoSansBengali` অটো-লোডিং |
| `@remotion/lottie` | `^4.0.549` | `public/lottie/*.json` থেকে Lottie অ্যানিমেশন প্লে করা (`delayRender`/`continueRender` সহ) |
| `@remotion/media-utils` | `^4.0.549` | `getAudioDurationInSeconds` দিয়ে ভয়েসওভারের আসল দৈর্ঘ্য মাপা |
| `@remotion/paths` | `^4.0.549` | SVG পাথ ম্যানিপুলেশন (অ্যানিমেটেড SVG-র জন্য) |
| `@remotion/transitions` | `^4.0.549` | ইনস্টল করা আছে, তবে বর্তমানে কোডে ব্যবহৃত নয় |
| `@iconify/react` | `^6.0.5` | `icon:<prefix>:<name>` ফরম্যাটে ১ লাখ+ আইকন রেন্ডার করা |
| `lucide-react` | `^1.89.0` | `IconBadge` (১৬টি প্রিসেট আইকন) ও `DynamicUiBlock`/`MockupScene` UI আইকন |
| `react` & `react-dom` | `^19.3.1` | কম্পোনেন্ট রেন্ডারিং |
| `typescript` | `^7.0.2` | স্ট্রিক্ট টাইপ চেকিং (`npm run typecheck`) |
| **Iconify Search API** | `api.iconify.design` | `fetch-assets.mjs` দিয়ে `auto:` SVG ডাউনলোড |
| **Coverr / Wikimedia / NASA** | REST APIs | `fetch-stock.mjs` দিয়ে ফ্রি স্টক ভিডিও ও ছবি সংগ্রহ |

---

## ৪. সফটওয়্যার ডিজাইন প্যাটার্ন ও ইঞ্জিনিয়ারিং কৌশল

1. **Config-Driven Architecture (`VideoConfig` & `TimedScene`):**
   - ডেটা এবং প্রেজেন্টেশন সম্পূর্ণ আলাদা। নতুন ভিডিও বানাতে শুধু `public/` ফোল্ডারের ডেটা বদলালেই হয়।
2. **Discriminated Union & Dispatcher Pattern (`src/types.ts`, `SceneRenderer.tsx`):**
   - `ScenePayload` ইউনিয়ন টাইপ প্রতিটি সিনের জন্য আলাদা স্ট্রিক্ট স্কিমা নিশ্চিত করে।
3. **Strategy / Prefix-Resolver & Registry Pattern (`IllustrationRenderer.tsx`):**
   - একটি একক কম্পোনেন্ট `IllustrationRenderer` স্ট্রিং প্রিফিক্স (`icon:`, `lottie:`, `auto:`, `asset:`) বা প্রপস (`layers`, `diagram`, `svg`) দেখে ডাইনামিকালি সঠিক রেন্ডারার বেছে নেয়।
4. **Composable Block Architecture (`ComposedScene.tsx`, `StockBlock.tsx`, `DynamicUiBlock.tsx`):**
   - `stock` এবং `ui` ব্লকগুলো স্বতন্ত্রভাবে যেমন ব্যবহার করা যায়, তেমনি `composed` সিনের ভেতরে `blocks[]` অ্যারে হিসেবে মিক্স করেও ব্যবহার করা যায়।
5. **Deterministic Frame-Based Motion (`MotionPrimitives.tsx`):**
   - সব অ্যানিমেশন `useCurrentFrame()` ও `spring()`/`interpolate()` ব্যবহার করে লেখা—ফলে ভিডিওর যেকোনো ফ্রেমে স্ক্রাব করলে বা রেন্ডার করলে ফলাফল ১০০% ডিটারমিনিস্টিক থাকে।
6. **Smooth Color State Interpolation (`moodColors.ts`):**
   - এক সিনের `mood` থেকে পরের সিনের `mood`-এ যাওয়ার সময় `0.5s` উইন্ডোতে `interpolateColors()` ব্যবহার করে রঙ মসৃণভাবে পরিবর্তন করা হয়।
7. **Heuristic Word-Timing & Keyword Extraction (`srtParser.ts`, `keywordVisuals.ts`):**
   - SRT-র প্রতিটি বাক্যের সময়কে শব্দের অক্ষরের ওজন (`word.length / totalChars`, সর্বনিম্ন `80ms`) অনুযায়ী ভাগ করে `Caption[]` বানানো হয়।
   - `CaptionsOverlay.tsx` এগুলোকে সর্বোচ্চ ৪ শব্দের পেজে ভাগ করে (৩৫০ms-এর বেশি বিরতি বা `।?!` দেখলে নতুন পেজ, আর ১ শব্দের অরফ্যান পেজ আগের পেজের সাথে মার্জ করে)।

---

## ৫. ১০টি সিন টাইপ ও তাদের সক্ষমতা (Scene Catalog)

| সিন টাইপ | কম্পোনেন্ট | মূল কাজ ও বৈশিষ্ট্য |
| :--- | :--- | :--- |
| `hook` | `HookScene.tsx` | ভিডিওর প্রথম ৩–৫ সেকেন্ডের হুক। `CameraDrift`, `FloatingStage` (আইকন/ইলাস্ট্রেশন), ব্যাজ, ও `KineticHeadline` (হাইলাইট শব্দসহ)। |
| `spotlight` | `SpotlightScene.tsx` | টাইম-ভিত্তিক `beats[]` (বা `keywordEvents`) চালানোর জন্য। ৩টি ভ্যারিয়েন্ট: `card`, `borderless`, `typography`। |
| `composed` | `ComposedScene.tsx` | একাধিক ব্লক (`stock`, `ui`, `illustration`, `text`) একসাথে মিশিয়ে দেখানো (`full-stock`, `split-vertical`, `center-stage`, `pip` লেআউট)। |
| `stock` | `StockBlock.tsx` | ফুল-ব্লিড স্টক ভিডিও (`OffthreadVideo`) বা ছবি (`Img`)। সাথে `slow-zoom`, `pan-left`, `pan-right` মোশন এবং `gradient`/`dark` ওভারলে। |
| `ui` | `DynamicUiBlock.tsx` | ৫ ধরনের অ্যানিমেটেড সফটওয়্যার মকআপ: `dashboard` (মেট্রিক + বার চার্ট), `crm` (লিড স্ট্যাটাস চেঞ্জ), `invoice` (বিল + WhatsApp স্ট্যাটাস), `chat` (কাস্টমার-বট কনভারসেশন), `recording` (ভিডিও ডেমো)। |
| `comparison` | `ComparisonScene.tsx` | দুটি কার্ড (`left` vs `right`) দিয়ে তুলনা দেখানো (যেমন লাল বনাম সবুজ/নীল অ্যাকসেন্ট)। |
| `flow` | `FlowScene.tsx` | ধাপে ধাপে প্রসেস (`STEP 1`, `STEP 2`...) দেখানো, যেখানে সময় অনুযায়ী অ্যাক্টিভ স্টেপ হাইলাইট হয়। |
| `stats` | `StatsScene.tsx` | বড় সংখ্যা/মেট্রিক কার্ড ও অ্যানিমেটেড প্রোগ্রেস বার চার্ট (`chartBars`)। |
| `mockup` | `MockupScene.tsx` | `browser` বা `phone` ফ্রেমে ওয়েবসাইট/অ্যাপ বুলেট পয়েন্ট দেখানো, সময়ের সাথে অ্যাক্টিভ বুলেট হাইলাইট। |
| `cta` | `CtaScene.tsx` | শেষের কল-টু-অ্যাকশন কার্ড: এজেন্সির নাম, হেডলাইন, পালসিং গ্রেডিয়েন্ট বাটন, ও সোশ্যাল হ্যান্ডেল। |

---

## ৬. বর্তমান স্টেজে কী ধরনের ভিডিও প্রোডিউস করা যাবে?

বর্তমান অবস্থায় এই ইঞ্জিনটি দিয়ে নিচের ধরনের ভিডিওগুলো খুব উচ্চমানের সাথে প্রোডিউস করা সম্ভব:

- **ফরম্যাট ও রেজোলিউশন:** শুধুমাত্র **9:16 Vertical Short-Form Videos (1080×1920, 30 FPS)** — অর্থাৎ **Instagram Reels, YouTube Shorts, Facebook Reels, TikTok**।
- **ভাষা:** **বাংলা + ইংরেজি মিক্সড (Bilingual)** ভিডিও অনায়াসে বানানো যায় (`NotoSansBengali` + `PlusJakartaSans` ফন্ট সাপোর্ট ও বাংলা দাঁড়ি `।` অনুযায়ী ক্যাপশন ব্রেকিং থাকায়)।
- **বিষয়বস্তু (Content Niches):**
  - **Software & Digital Marketing Agency Reels:** Local SEO, Google Business Profile, Website/App Development, AI & WhatsApp Automation নিয়ে শিক্ষামূলক ও প্রোমোশনাল ভিডিও।
  - **SaaS / Product Explainers:** লাইভ স্ক্রিন রেকর্ডিং ছাড়াই `DynamicUiBlock` দিয়ে CRM, Dashboard, Invoice, ও Chatbot ডেমো দেখানো।
  - **Listicles & Comparisons:** "৭টি উপায়", "WordPress বনাম Custom App", বা ৩–৪ ধাপের ফানেল/প্রসেস এক্সপ্লেইনার।

---

## ৭. কী কী ইম্প্রুভ করতে হবে (Detailed Gaps & Improvement Roadmap)

কোডবেস বিশ্লেষণ করে নিচের সুনির্দিষ্ট সমস্যা ও উন্নতির ক্ষেত্রগুলো পাওয়া গেছে:

### ক. হাই প্রায়োরিটি (Bugs & Behavioral Issues)

1. **`SpotlightScene`-এ Keyword Override কনফ্লিক্ট (`src/components/scenes/SpotlightScene.tsx` L220–260):**
   - **সমস্যা:** কোডে শর্ত দেওয়া আছে `keywordEvents && keywordEvents.length > 0` হলে সেটি `data.beats`-এর বদলে রেন্ডার হবে। ফলে `scenes.json`-এ যত্ন করে কাস্টম `beats` (যেমন `search-to-profile` বা `growth-chart`) দিলেও, ভয়েসওভারের SRT-তে যদি `keywordVisuals.ts`-এর কোনো শব্দ (যেমন `"Google"`, `"website"`, `"business"`) মিলে যায়, তাহলে কাস্টম বিটস পুরোপুরি বাদ পড়ে যায় এবং সাধারণ আইকন দেখায়। এছাড়া `KEYWORD_RULES` বর্তমানে কফি শপ / লোকাল SEO-র কিছু নির্দিষ্ট শব্দের জন্য হার্ডকোডেড।
   - **সমাধান:** `data.beats` থাকলে সেটিকে অগ্রাধিকার দেওয়া, অথবা `spotlight` সিনে অপশনাল `autoKeywords?: boolean` ফ্ল্যাগ যোগ করা।
2. **`ComposedScene`-এ `'pip'` লেআউট ইমপ্লিমেন্ট না থাকা (`src/components/scenes/ComposedScene.tsx`):**
   - **সমস্যা:** `types.ts`-এ `ComposedLayout` হিসেবে `'full-stock' | 'split-vertical' | 'center-stage' | 'pip'` ডিফাইন করা আছে। কিন্তু `ComposedScene.tsx`-এ শুধু `'full-stock'`-এর জন্য আলাদা কোড আছে; `'pip'` (Picture-in-Picture) এবং `'split-vertical'` একই সাধারণ ভার্টিকাল ফ্লেক্স কলামে রেন্ডার হয়।
   - **সমাধান:** `'pip'`-এর জন্য ব্যাকগ্রাউন্ডে ফুল-স্ক্রিন স্টক/রেকর্ডিং এবং কোণায় ছোট ফ্লোটিং উইন্ডো পজিশনিং ইমপ্লিমেন্ট করা।
3. **`DynamicDiagramSvg`-এ `'hub'` লেআউট অনুপস্থিত (`src/components/illustrations/DynamicDiagramSvg.tsx`):**
   - **সমস্যা:** `types.ts`-এ ডায়াগ্রাম লেআউট `'row' | 'stack' | 'hub'` আছে, কিন্তু কোডে শুধু `layout === 'row'` বনাম কলাম স্ট্যাক হ্যান্ডেল করা হয়েছে। `'hub'` দিলে সেটি সাধারণ ভার্টিকাল স্ট্যাক হয়ে যায়।
4. **SRT ওয়ার্ড-টাইমিং আনুমানিক হওয়া (`src/utils/srtParser.ts`):**
   - **সমস্যা:** `parseSrtToCaptions` একটি SRT ব্লকের মোট সময়কে অক্ষরের দৈর্ঘ্য দিয়ে ভাগ করে। মানুষ কথা বলার সময় কোনো শব্দ দ্রুত বা ধীরে বললে ওয়ার্ড হাইলাইট একটু আগে-পিছে হয়ে যায়।
   - **সমাধান:** ElevenLabs বা Whisper-এর আসল word-level alignment JSON সরাসরি ইমপোর্ট করার অপশন রাখা।

### খ. মিডিয়াম প্রায়োরিটি (Visual Polish & Script Reliability)

5. **সিন ট্রানজিশনে সত্যিকারের ওভারল্যাপ না থাকা (`src/AgencyReel.tsx`, `package.json`):**
   - **সমস্যা:** `@remotion/transitions` ইনস্টল করা থাকলেও `AgencyReel.tsx` সাধারণ `<Sequence>` ব্যবহার করে। ফলে দুটি সিনের মাঝে আসল cross-fade বা slide-over-slide ওভারল্যাপ হয় না।
   - **সমাধান:** `TransitionSeries` ব্যবহার করে সিনগুলোর মধ্যে স্মুথ ওভারল্যাপ ট্রানজিশন যোগ করা।
6. **`FlowScene` ও `MockupScene`-এ লিনিয়ার অ্যাক্টিভ স্টেপ (`FlowScene.tsx`, `MockupScene.tsx`):**
   - **সমস্যা:** `activeStepIndex` এবং `activeBulletIdx` সিনের মোট সময়কে সমান ভাগে ভাগ করে (`frame / durationInFrames`)। ভয়েসওভারে কোনো পয়েন্টে বেশি বা কম সময় লাগলে অ্যাক্টিভ হাইলাইট কথার সাথে মেলে না।
   - **সমাধান:** প্রতিটি `step` বা `bullet`-এ অপশনাল `startSec` বা `offsetSec` সাপোর্ট দেওয়া।
7. **`fetch-stock.mjs`-এর সীমাবদ্ধতা (`scripts/fetch-stock.mjs`):**
   - **সমস্যা:** সার্চ রেজাল্টের একদম প্রথম মিডিয়াটিই ডাউনলোড করে—এতে ৯:১৬ ভার্টিকাল ভিডিওর বদলে ১৬:৯ ল্যান্ডস্কেপ ভিডিও বা অপ্রাসঙ্গিক ছবি আসতে পারে। এছাড়া `fetch`-এ কোনো timeout বা retry লজিক নেই।
   - **সমাধান:** Coverr/Pexels-এ orientation/resolution ফিল্টারিং বা মাল্টিপল ক্যান্ডিডেট প্রিভিউ অপশন যোগ করা।
8. **অডিও ডাকার (Audio Ducking) না থাকা (`src/AgencyReel.tsx`):**
   - ব্যাকগ্রাউন্ড মিউজিকের ভলিউম পুরো ভিডিওতে স্থির (`0.08`) থাকে। ভয়েসওভারের বিরতিতে মিউজিক একটু বাড়ানো বা কথার সময় কমানোর ডাইনামিক ভলিউম কার্ভ নেই।

### গ. লং-টার্ম ও স্কেলেবিলিটি (Automation & Multi-Format)

9. **`scenes.json` Schema Validation না থাকা:**
   - `scenes.json`-এ কোনো ফিল্ড ভুল থাকলে বা টাইপো হলে রেন্ডারিংয়ের সময় অপ্রত্যাশিত আচরণ হতে পারে। `zod` দিয়ে একটি `validate-scenes` স্ক্রিপ্ট যোগ করলে রেন্ডারের আগেই এরর ধরা যাবে।
10. **মাল্টি-অ্যাসপেক্ট রেশিও সাপোর্ট না থাকা:**
    - `Root.tsx`-এ `1080×1920` এবং প্রায় সব সিনে `padding: '170px 56px 400px'` হার্ডকোড করা। ভবিষ্যতে YouTube (`16:9`) বা LinkedIn/Instagram Feed (`1:1` / `4:5`) বানাতে চাইলে রেসপন্সিভ লেআউট টোকেন প্রয়োজন হবে।
11. **অব্যবহৃত / পুরনো ফাইল ক্লিনআপ (`public/`):**
    - `public/` ফোল্ডারে পুরনো কিছু ফাইল (`01-subtitles.srt`, `01-voiceover.mp3`, `02-voiceover.mp3`, `old-subtitles.srt.old`, `subtitles copy.srt`) রয়ে গেছে, যেগুলো প্রোজেক্ট ক্লিন রাখার জন্য আলাদা আর্কাইভ বা রিমুভ করা উচিত।
12. **এন্ড-টু-এন্ড CLI অটোমেশন:**
    - বর্তমানে ChatGPT ও ElevenLabs থেকে ম্যানুয়ালি কপি-পেস্ট করতে হয়। একটি একক CLI স্ক্রিপ্ট দিয়ে টপিক → LLM (`scenes.json` + স্ক্রিপ্ট) → TTS API (`voiceover.mp3` + word timestamps) → `fetch-assets` → `fetch-stock` → `render` পর্যন্ত পুরো পাইপলাইন অটোমেট করা সম্ভব।