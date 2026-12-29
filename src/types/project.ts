export type IconName =
  | 'rocket'
  | 'search'
  | 'code'
  | 'trendingUp'
  | 'globe'
  | 'smartphone'
  | 'zap'
  | 'shield'
  | 'users'
  | 'check'
  | 'x'
  | 'dollar'
  | 'clock'
  | 'sparkles'
  | 'barChart'
  | 'message';

export type MoodKind = 'problem' | 'solution' | 'growth' | 'brand';

export type TransitionKind = 'scale-pop' | 'slide-up' | 'slide-left' | 'blur-in' | 'fade';

export type SfxKind =
  | 'pop'
  | 'whoosh'
  | 'click'
  | 'notification'
  | 'success'
  | 'paper-flip'
  | 'paper-tear'
  | 'tape-stick'
  | 'stamp'
  | 'marker-sweep'
  | 'shutter'
  | 'slide-whoosh'
  | 'riser';

export type AssetStrategy =
  | 'icons'
  | 'ui'
  | 'stock'
  | 'ai-image-2d'
  | 'ai-image-3d'
  | 'blender-3d';

export type MotionPreset =
  | 'ken-burns-in'
  | 'ken-burns-out'
  | 'pan-left'
  | 'pan-right'
  | 'float'
  | 'pop'
  | 'static';

export type BackgroundMood =
  | 'auto'
  | 'dark'
  | 'light'
  | 'warm'
  | 'sunset'
  | 'indoor'
  | 'night';

export type SceneDirection = {
  /** Style-agnostic visual description of what the scene should show */
  visualIntent?: string;
  /** Keywords for stock fetching, icon matching, or AI image prompting */
  keywords?: string[];
  /** Optional background mood direction */
  bgHint?: BackgroundMood;
  /** Optional camera / motion preset */
  motionHint?: MotionPreset;
  /** Optional typography feel */
  fontHint?: 'bold' | 'editorial' | 'minimal' | 'story';
  /** Preferred asset strategies in priority order */
  preferredAssets?: AssetStrategy[];
  /** Style-keyed generated/custom asset paths relative to project root (e.g. { "story-2d": "assets/story-2d/scene-1.png" }) */
  styleAssets?: Record<string, string>;
};

export type BuiltInIllustrationName =
  | 'web-layout'
  | 'secret-crowd'
  | 'seo-radar'
  | 'growth-chart'
  | 'funnel-flow'
  | 'mobile-app'
  | 'ads-burn'
  | 'ai-automation'
  | 'paint-to-web'
  | 'search-to-profile'
  | 'whatsapp-quote';

export type IllustrationRef =
  | BuiltInIllustrationName
  | `icon:${string}`
  | `auto:${string}`
  | `lottie:${string}`
  | `asset:${string}`
  | (string & {});

export type DynamicDiagramNode = {
  label: string;
  sublabel?: string;
  /** Any Iconify icon name e.g. "lucide:database" or "mdi:rocket" */
  icon?: string;
  color?: string;
};

export type DynamicDiagramData = {
  layout?: 'row' | 'stack' | 'hub';
  nodes: DynamicDiagramNode[];
};

export type SpotlightVariant = 'card' | 'borderless' | 'typography';

export type LayerMotion =
  | 'zoom-in'
  | 'pan-left'
  | 'pan-right'
  | 'float'
  | 'slide-up'
  | 'walk-across'
  | 'static';

export type AssetLayer = {
  /** e.g. "asset:road.png", "lottie:painter.json", or built-in illustration */
  src: IllustrationRef;
  motion?: LayerMotion;
  /** Horizontal offset in pixels from center */
  x?: number;
  /** Vertical offset in pixels from center */
  y?: number;
  scale?: number;
  delaySec?: number;
};

export type FrameTiming = {
  /** Frame index relative to the start of the active beat/scene */
  startFrame: number;
  /** Duration in frames */
  duration: number;
  /** Optional extra delay in frames */
  delay?: number;
  /** Optional target CompositionObject id */
  target?: string;
};

export type ObjectKeyframe = {
  /** Frame index relative to the start of the active beat/scene */
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
};

export type CompositionObjectKind =
  | 'image'
  | 'photo'
  | 'clipping'
  | 'newspaper'
  | 'document'
  | 'map'
  | 'chart'
  | 'note'
  | 'svg'
  | 'shape'
  | 'stamp'
  | 'string-network'
  | 'route'
  | 'unit-grid'
  | 'group';

export type EnterPrimitiveKind =
  | 'paper-unfold'
  | 'paper-tear'
  | 'clipping-reveal'
  | 'slide-card'
  | 'stamp-drop'
  | 'peel-in'
  | 'zoom-snap'
  | 'fade';

export type ExitPrimitiveKind =
  | 'fade'
  | 'tear-away'
  | 'fold-away'
  | 'slide-out'
  | 'drop-out';

export type CameraMoveKind =
  | 'push-in'
  | 'pull-out'
  | 'pan-left'
  | 'pan-right'
  | 'parallax-drift'
  | 'focus-zoom'
  | 'static';

export type HandDrawnMarkKind =
  | 'red-circle'
  | 'red-arrow'
  | 'underline'
  | 'highlighter-sweep'
  | 'cross-out'
  | 'bracket';

export type ObjectTransformKind =
  | 'tear-reveal'
  | 'peel-swap'
  | 'unfold-into'
  | 'cross-dissolve'
  | 'zoom-morph';

export type EnterPrimitive = FrameTiming & {
  type: EnterPrimitiveKind | (string & {});
};

export type ExitPrimitive = FrameTiming & {
  type: ExitPrimitiveKind | (string & {});
};

export type CameraMove = FrameTiming & {
  type: CameraMoveKind | (string & {});
  from?: number;
  to?: number;
  /** Optional target center-offset X (px) for coordinate focus-zoom panning */
  focusX?: number;
  /** Optional target center-offset Y (px) for coordinate focus-zoom panning */
  focusY?: number;
};

export type HandDrawnMark = FrameTiming & {
  type: HandDrawnMarkKind | (string & {});
  direction?: 'ltr' | 'rtl' | 'ttb';
  color?: string;
  strokeWidth?: number;
};

export type ObjectTransform = FrameTiming & {
  type: ObjectTransformKind | (string & {});
  fromTarget: string;
  toTarget: string;
  alignMode?: 'match-center' | 'match-bounds' | 'independent';
  layering?: 'to-on-top' | 'from-on-top-peel';
  easing?: 'linear' | 'ease-out' | 'spring';
};

export type CompositionObject = {
  id: string;
  kind: CompositionObjectKind;
  /** Asset reference e.g. "asset:paper-vox/clipping.jpg" */
  src?: IllustrationRef;
  /** Headline or body text for note / clipping / newspaper / document */
  text?: string;
  subtext?: string;
  /** Raw inline SVG markup when kind === 'svg' */
  svg?: string;
  /** Data rows when kind === 'chart' */
  chartData?: { label: string; value: number; color?: string }[];
  /** Built-in editorial shape when kind === 'shape' */
  shape?: 'rect' | 'circle' | 'pill' | 'tape' | 'pin';
  /** Pushpin nodes (relative px offsets from object center) when kind === 'string-network' */
  pins?: { x: number; y: number; color?: string }[];
  /** Pin index pairs connected by taut red string when kind === 'string-network' */
  edges?: [number, number][];
  /** Route waypoints (relative px offsets from object center) when kind === 'route' */
  points?: { x: number; y: number }[];
  /** Total cutout units & active highlighted units when kind === 'unit-grid' */
  totalUnits?: number;
  activeUnits?: number;
  gridCols?: number;
  /** Nested children when kind === 'group' */
  children?: CompositionObject[];
  /** Center offset in px relative to the stage center */
  x?: number;
  y?: number;
  width: number;
  height?: number;
  rotate?: number;
  scale?: number;
  opacity?: number;
  zIndex?: number;
  tape?: boolean;
  dark?: boolean;
  bgColor?: string;
  accentColor?: string;
  enter?: EnterPrimitive;
  exit?: ExitPrimitive;
  keyframes?: ObjectKeyframe[];
};

export type MotionSequence = {
  /** Layer 1: Multi-object & nested group composition */
  composition?: CompositionObject[];
  /** Layer 2: Default stage entrance (optional when objects define their own enter) */
  enter?: EnterPrimitive;
  /** Layer 3: Single or beat-level stacked camera moves */
  camera?: CameraMove | CameraMove[];
  /** Layer 4: Target-based hand-drawn marks */
  marks?: HandDrawnMark[];
  /** Layer 5: Object-to-object visual transformations */
  transforms?: ObjectTransform[];
  /** Layer 6: Default stage exit (optional when objects define their own exit) */
  exit?: ExitPrimitive;
};

export type VisualBeat = {
  /** Offset in seconds relative to the start of the scene */
  offsetSec: number;
  /** Duration in seconds for this beat */
  durationSec: number;
  illustration?: IllustrationRef;
  diagram?: DynamicDiagramData;
  /** Multi-layer animated assets (e.g. road + house + person) */
  layers?: AssetLayer[];
  /** Raw inline SVG markup generated dynamically */
  svg?: string;
  label?: string;
  variant?: SpotlightVariant;
  sfx?: SfxKind;
  /** Optional 6-layer composable motion sequence (SRT-anchored beat timing) */
  motionSequence?: MotionSequence;
};

export type HookSceneData = {
  type: 'hook';
  badge?: string;
  headline: string;
  highlightWord?: string;
  subtext?: string;
  icon?: IconName;
  illustration?: IllustrationRef;
  diagram?: DynamicDiagramData;
  layers?: AssetLayer[];
  svg?: string;
  beats?: VisualBeat[];
};

export type SpotlightSceneData = {
  type: 'spotlight';
  badge?: string;
  title?: string;
  subtitle?: string;
  variant?: SpotlightVariant;
  illustration?: IllustrationRef;
  diagram?: DynamicDiagramData;
  layers?: AssetLayer[];
  svg?: string;
  beats?: VisualBeat[];
};

export type ComparisonItem = {
  title: string;
  badge?: string;
  points: string[];
  accent?: 'red' | 'green' | 'blue';
  icon?: IconName;
};

export type ComparisonSceneData = {
  type: 'comparison';
  title: string;
  left: ComparisonItem;
  right: ComparisonItem;
};

export type FlowStep = {
  label: string;
  description?: string;
  icon?: IconName;
};

export type FlowSceneData = {
  type: 'flow';
  title: string;
  subtitle?: string;
  steps: FlowStep[];
};

export type StatItem = {
  value: string;
  label: string;
  delta?: string;
  icon?: IconName;
};

export type StatsSceneData = {
  type: 'stats';
  title: string;
  subtitle?: string;
  stats: StatItem[];
  chartBars?: { label: string; percent: number }[];
};

export type MockupSceneData = {
  type: 'mockup';
  title: string;
  device: 'browser' | 'phone';
  urlOrHeader: string;
  headline: string;
  bullets: string[];
  metricBadge?: string;
};

export type CtaSceneData = {
  type: 'cta';
  agencyName: string;
  headline: string;
  subtext: string;
  buttonText: string;
  handle?: string;
};

export type StockTreatment = {
  overlay?: 'dark' | 'gradient' | 'none';
  overlayOpacity?: number;
  blur?: number;
  saturation?: number;
};

export type StockMotion = {
  type?: 'slow-zoom' | 'pan-left' | 'pan-right' | 'static';
  scaleFrom?: number;
  scaleTo?: number;
};

export type StockBlockData = {
  kind: 'stock';
  /** Local filename in public/stock/ or auto-resolved from stockQuery */
  stockFile?: string;
  /** Search query for scripts/fetch-stock.mjs (Coverr -> Wikimedia -> NASA) */
  stockQuery?: string;
  mediaType?: 'video' | 'image';
  fit?: 'cover' | 'contain';
  treatment?: StockTreatment;
  motion?: StockMotion;
  title?: string;
  position?: 'top' | 'bottom' | 'center';
};

export type DynamicUiType = 'dashboard' | 'crm' | 'invoice' | 'chat' | 'recording';

export type DynamicUiData = {
  kind: 'ui';
  uiType: DynamicUiType;
  header?: string;
  badge?: string;
  metrics?: { label: string; value: string; delta?: string }[];
  rows?: { name: string; detail: string; status: string; nextStatus?: string }[];
  items?: { name: string; amount: string }[];
  total?: string;
  footerAction?: string;
  messages?: { sender: 'customer' | 'bot'; text: string }[];
  recordingFile?: string;
  device?: 'phone' | 'browser';
};

export type ComposedBlock =
  | StockBlockData
  | DynamicUiData
  | {
      kind: 'illustration';
      illustration?: IllustrationRef;
      diagram?: DynamicDiagramData;
      layers?: AssetLayer[];
      svg?: string;
      label?: string;
    }
  | {
      kind: 'text';
      headline: string;
      highlightWord?: string;
      subtext?: string;
    };

export type ComposedLayout = 'full-stock' | 'split-vertical' | 'center-stage' | 'pip';

export type ComposedSceneData = {
  type: 'composed';
  layout?: ComposedLayout;
  badge?: string;
  title?: string;
  blocks: ComposedBlock[];
};

export type StockSceneData = Omit<StockBlockData, 'kind'> & {
  type: 'stock';
};

export type SoftwareUiSceneData = Omit<DynamicUiData, 'kind'> & {
  type: 'ui';
  title?: string;
};

export type ScenePayload =
  | HookSceneData
  | SpotlightSceneData
  | ComposedSceneData
  | StockSceneData
  | SoftwareUiSceneData
  | ComparisonSceneData
  | FlowSceneData
  | StatsSceneData
  | MockupSceneData
  | CtaSceneData;

export type TimedScene = {
  id?: string;
  startSec: number;
  endSec: number;
  mood?: MoodKind;
  accentColor?: string;
  transition?: TransitionKind;
  sfx?: SfxKind;
  /** Optional per-scene background music volume override (e.g. 0.04 for tense problem, 0.09 for CTA) */
  bgMusicVolume?: number;
  /** Optional 6-layer composable motion sequence for scene-level orchestration */
  motionSequence?: MotionSequence;
  direction?: SceneDirection;
  data?: ScenePayload;
} & Partial<ScenePayload>;

export type VideoConfig = {
  agencyName: string;
  accentColor?: string;
  audioFile?: string;
  srtFile?: string;
  bgMusicFile?: string;
  bgMusicVolume?: number;
  scenes: TimedScene[];
};
