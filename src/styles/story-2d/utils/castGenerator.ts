import type { BackgroundMood, MoodKind, ScenePayload } from '../../../types/project';
import type {
  Puppet2DProps,
  PuppetBottomType,
  PuppetExpression,
  PuppetHairStyle,
  PuppetPose,
} from '../components/Puppet2D';
import type { WorldEnvironment } from '../components/StoryWorlds2D';

export type PuppetMotionChoreo =
  | 'enter-left'
  | 'enter-right'
  | 'gentle-sway'
  | 'patrol'
  | 'celebrate-hop'
  | 'steady';

export type GeneratedPuppetSpec = Puppet2DProps & {
  id: string;
  choreo: PuppetMotionChoreo;
};

export type TopicTheme =
  | 'business'
  | 'tech'
  | 'maps'
  | 'village-story'
  | 'worker'
  | 'health'
  | 'shop';

export type SceneCastPlan = {
  theme: TopicTheme;
  env: WorldEnvironment;
  puppets: GeneratedPuppetSpec[];
  showMapPin: boolean;
  showTeaBench: boolean;
  showSuitcase: boolean;
  showIconInCard: boolean;
};

/** Deterministic FNV-1a string hash so Remotion renders identically across parallel tabs. */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedStr: string) {
  let state = hashString(seedStr) || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length) % items.length];
}

const SKIN_TONES = ['#d49c6a', '#c58b59', '#b57a4a', '#a66b3f', '#e0b088'] as const;

const SHIRT_PALETTES: Record<TopicTheme, readonly string[]> = {
  business: ['#2563eb', '#0f766e', '#4f46e5', '#334155', '#0284c7', '#7c3aed', '#f8fafc'],
  tech: ['#3b82f6', '#6366f1', '#0891b2', '#1e293b', '#8b5cf6', '#10b981'],
  maps: ['#059669', '#2563eb', '#d97706', '#0284c7', '#4f46e5', '#dc2626'],
  'village-story': ['#f8fafc', '#3b82f6', '#15803d', '#b45309', '#64748b', '#fef3c7'],
  worker: ['#ea580c', '#f59e0b', '#0284c7', '#475569', '#16a34a'],
  health: ['#f8fafc', '#0ea5e9', '#0d9488', '#38bdf8', '#e2e8f0'],
  shop: ['#0f766e', '#d97706', '#2563eb', '#be123c', '#7c3aed', '#f8fafc'],
};

const BOTTOM_COLORS = ['#1e293b', '#334155', '#475569', '#1e3a8a', '#166534', '#3f3f46'] as const;
const HAIR_COLORS = ['#1f1b18', '#0f172a', '#292524', '#3b2f2f', '#52525b'] as const;

function detectTopicTheme(corpus: string): TopicTheme {
  const lower = corpus.toLowerCase();
  if (/google map|local seo|map pin|top 3|direction/.test(lower)) return 'maps';
  if (/প্রবাস|বিদেশ|গ্রাম|রফিক|রিকশা|চায়ের দোকান|বাবা|সুটকেস|village|probash/.test(lower)) {
    return 'village-story';
  }
  if (/নির্মাণ|মিস্ত্রি|কাজ|হেলমেট|paint|contractor|electrician|plumber|ac/.test(lower)) {
    return 'worker';
  }
  if (/doctor|clinic|dental|hospital|health|ডাক্তার|ক্লিনিক|হাসপাতাল/.test(lower)) {
    return 'health';
  }
  if (/facebook|instagram|algorithm|website|app|ai|software|coding|ফেসবুক|ওয়েবসাইট/.test(lower)) {
    return 'tech';
  }
  if (/দোকান|সেলুন|salon|shop|store|কাস্টমার|customer|order|অর্ডার/.test(lower)) {
    return 'shop';
  }
  return 'business';
}

function chooseEnvironment(
  theme: TopicTheme,
  mood: MoodKind | undefined,
  bgHint: BackgroundMood | undefined,
  rng: () => number,
): WorldEnvironment {
  if (bgHint === 'indoor') return 'indoor-room';
  if (bgHint === 'sunset' || bgHint === 'warm') return 'sunset-city';
  if (bgHint === 'light') return 'day-street';
  if (bgHint === 'night' || bgHint === 'dark') return 'night-village';

  if (mood === 'problem') return rng() > 0.35 ? 'sunset-city' : 'indoor-room';
  if (mood === 'brand') return 'indoor-room';
  if (mood === 'growth') return theme === 'village-story' ? 'night-village' : 'day-street';

  switch (theme) {
    case 'village-story':
      return rng() > 0.4 ? 'night-village' : 'indoor-room';
    case 'tech':
    case 'business':
    case 'health':
      return rng() > 0.45 ? 'day-street' : 'indoor-room';
    case 'worker':
      return 'sunset-city';
    default:
      return rng() > 0.5 ? 'night-village' : 'day-street';
  }
}

function extractSceneText(scene: ScenePayload): string {
  const parts: string[] = [scene.type];
  if ('headline' in scene && scene.headline) parts.push(scene.headline);
  if ('subtext' in scene && scene.subtext) parts.push(scene.subtext);
  if ('title' in scene && scene.title) parts.push(scene.title);
  if ('badge' in scene && scene.badge) parts.push(scene.badge);
  if ('header' in scene && scene.header) parts.push(scene.header);
  if ('illustration' in scene && scene.illustration) parts.push(scene.illustration);
  return parts.join(' ');
}

function pickHairStyle(theme: TopicTheme, rng: () => number): PuppetHairStyle {
  if (theme === 'worker') return rng() > 0.3 ? 'helmet' : 'short';
  if (theme === 'village-story') {
    const r = rng();
    if (r < 0.25) return 'tupi';
    if (r < 0.4) return 'bald';
    return 'short';
  }
  const r = rng();
  if (r < 0.14) return 'bald';
  return 'short';
}

function pickBottomType(theme: TopicTheme, rng: () => number): PuppetBottomType {
  if (theme === 'village-story') return rng() > 0.25 ? 'lungi' : 'pants';
  if (theme === 'shop') return rng() > 0.72 ? 'lungi' : 'pants';
  return 'pants';
}

function pickExpression(mood: MoodKind | undefined, secondHalf: boolean, rng: () => number): PuppetExpression {
  if (mood === 'problem') {
    if (secondHalf) return rng() > 0.45 ? 'shocked' : 'sad';
    return rng() > 0.4 ? 'worried' : 'neutral';
  }
  if (mood === 'growth' || mood === 'brand') return 'happy';
  return rng() > 0.35 ? 'happy' : 'neutral';
}

function pickPoseAndChoreo(
  sceneType: ScenePayload['type'],
  mood: MoodKind | undefined,
  roleIdx: number,
  rng: () => number,
): { pose: PuppetPose; choreo: PuppetMotionChoreo } {
  if (sceneType === 'cta') {
    return {
      pose: roleIdx === 0 ? 'waving' : pick(rng, ['pointing', 'standing', 'holding-cup'] as const),
      choreo: roleIdx === 0 ? 'celebrate-hop' : 'gentle-sway',
    };
  }
  if (sceneType === 'comparison') {
    return roleIdx === 0
      ? { pose: mood === 'problem' ? 'standing' : 'pointing', choreo: 'gentle-sway' }
      : { pose: 'walking', choreo: 'patrol' };
  }
  if (sceneType === 'flow' || sceneType === 'stats') {
    return roleIdx === 0
      ? { pose: 'pointing', choreo: 'enter-left' }
      : { pose: pick(rng, ['holding-phone', 'holding-cup', 'talking'] as const), choreo: 'gentle-sway' };
  }
  if (sceneType === 'hook') {
    return roleIdx === 0
      ? { pose: pick(rng, ['holding-phone', 'talking', 'pointing'] as const), choreo: 'enter-left' }
      : { pose: pick(rng, ['talking', 'pointing', 'standing'] as const), choreo: 'enter-right' };
  }
  if (sceneType === 'ui') {
    return {
      pose: roleIdx === 0 ? 'holding-phone' : pick(rng, ['pointing', 'talking', 'standing'] as const),
      choreo: roleIdx === 0 ? 'gentle-sway' : 'enter-right',
    };
  }
  const poses: readonly PuppetPose[] = [
    'talking',
    'pointing',
    'holding-phone',
    'standing',
    'holding-cup',
  ];
  const choreos: readonly PuppetMotionChoreo[] = ['gentle-sway', 'enter-left', 'enter-right', 'steady'];
  return { pose: pick(rng, poses), choreo: pick(rng, choreos) };
}

/**
 * Generates a deterministic, topic-appropriate random cast & animation plan per scene.
 * Different topics/projects produce distinct characters, outfits, environments, poses, and props.
 */
export function generateSceneCast(params: {
  projectSeed: string;
  sceneKey: string;
  sceneIndex: number;
  scene: ScenePayload;
  mood?: MoodKind;
  bgHint?: BackgroundMood;
  keywords?: string[];
  secondHalf?: boolean;
}): SceneCastPlan {
  const {
    projectSeed,
    sceneKey,
    sceneIndex,
    scene,
    mood = 'solution',
    bgHint = 'auto',
    keywords = [],
    secondHalf = false,
  } = params;

  const sceneText = `${extractSceneText(scene)} ${keywords.join(' ')}`;
  const theme = detectTopicTheme(`${projectSeed} ${sceneText}`);
  const rng = makeRng(`${projectSeed}::${sceneKey}::${sceneIndex}::${scene.type}`);

  const env = chooseEnvironment(theme, mood, bgHint, rng);

  // Choose 1 or 2 characters dynamically (varies per scene, stays clean & uncrowded)
  const count =
    scene.type === 'comparison' || scene.type === 'hook' || scene.type === 'cta'
      ? 2
      : rng() > 0.42
        ? 2
        : 1;

  const palette = SHIRT_PALETTES[theme];
  const puppets: GeneratedPuppetSpec[] = [];
  let usedShirt = '';

  for (let i = 0; i < count; i++) {
    let shirtColor = pick(rng, palette);
    if (shirtColor === usedShirt && palette.length > 1) {
      shirtColor = palette[(palette.indexOf(shirtColor) + 1) % palette.length];
    }
    usedShirt = shirtColor;

    const hairStyle = pickHairStyle(theme, rng);
    const { pose, choreo } = pickPoseAndChoreo(scene.type, mood, i, rng);
    const facing: 'right' | 'left' = count === 1 ? (rng() > 0.35 ? 'right' : 'left') : i === 0 ? 'right' : 'left';
    const height = Math.round(405 + rng() * 32);

    puppets.push({
      id: `${sceneKey}-p${i}`,
      height,
      facing,
      expression: pickExpression(mood, secondHalf, rng),
      pose,
      talking: i === 0 || (pose === 'talking' && rng() > 0.3),
      skinColor: pick(rng, SKIN_TONES),
      shirtColor,
      bottomType: pickBottomType(theme, rng),
      bottomColor: pick(rng, BOTTOM_COLORS),
      hairStyle,
      hairColor: pick(rng, HAIR_COLORS),
      hasGlasses: rng() < (theme === 'tech' || theme === 'business' || theme === 'health' ? 0.38 : 0.2),
      hasBeard: hairStyle === 'tupi' ? rng() < 0.7 : rng() < 0.14,
      blinkOffset: Math.floor(rng() * 75),
      choreo,
    });
  }

  const lower = sceneText.toLowerCase();
  const showMapPin =
    theme === 'maps' || /map|seo|google|location|pin|ডিরেকশন|সার্চ/.test(lower);
  const showSuitcase =
    /প্রবাস|বিদেশ|সুটকেস|travel|suitcase|airport|journey|migration/.test(lower);
  const showTeaBench =
    count === 1 && (theme === 'village-story' || /চা|tea|দোকান|bench|কথা/.test(lower));

  return {
    theme,
    env,
    puppets,
    showMapPin,
    showTeaBench,
    showSuitcase,
    showIconInCard: !showMapPin,
  };
}
