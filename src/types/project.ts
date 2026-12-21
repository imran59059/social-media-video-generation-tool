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

export type SfxKind = 'pop' | 'whoosh' | 'click' | 'notification' | 'success';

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
