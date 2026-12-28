import type { MoodKind } from '../../types/project';
import type { StyleConfig } from '../../types/style';

export const MOTION_GRAPHICS_META: StyleConfig = {
  id: 'motion-graphics',
  compositionId: 'MotionGraphics',
  displayName: 'Motion Graphics',
  description:
    'Dark Tech UI Motion Graphics (9:16 Portrait) — 3D perspective floor grid, chapter HUD, CSS 3D tilted panels, stamps, animated cursor, particles, and word-level kinetic Bengali subtitles',
  width: 1080,
  height: 1920,
  fps: 30,
  defaultDurationSec: 60,
  assetCapabilities: {
    primaryAsset: 'ai-image-3d',
    supportedAssets: ['ai-image-3d', 'ui', 'icons', 'stock'],
    needsStock: 'explicit',
    needsAutoSvg: false,
    needsGeneratedImages: true,
  },
};

export const MG_TOKENS = {
  bgDeep: '#050a08',
  bgCharcoal: '#0b1210',
  bgGrid: 'rgba(16, 185, 129, 0.14)',
  surface: 'rgba(14, 22, 20, 0.88)',
  surfaceElevated: 'rgba(20, 32, 28, 0.94)',
  border: 'rgba(255, 255, 255, 0.12)',
  borderStrong: 'rgba(255, 255, 255, 0.24)',
  textMain: '#f8fafc',
  textMuted: 'rgba(226, 232, 240, 0.72)',
  solution: '#22c55e', // Emerald / neon green
  problem: '#ef4444', // Crisp alert red
  warning: '#f97316', // Vibrant orange
  brand: '#38bdf8', // Tech cyan
  gold: '#f59e0b', // Sheen / accent amber
} as const;

export function getMoodAccent(mood?: MoodKind, override?: string): string {
  if (override) return override;
  switch (mood) {
    case 'problem':
      return MG_TOKENS.problem;
    case 'growth':
    case 'solution':
      return MG_TOKENS.solution;
    case 'brand':
      return MG_TOKENS.warning;
    default:
      return MG_TOKENS.solution;
  }
}
