import type { StyleConfig } from '../../types/style';

export const HOLO_3D_META: StyleConfig = {
  id: 'holo-3d',
  compositionId: 'Holo3D',
  displayName: 'Holo 3D',
  description: '3D holographic glass HUD, energy beam node graphs, animated radar & perspective grid stage',
  width: 1080,
  height: 1920,
  fps: 30,
  defaultDurationSec: 105,
  assetCapabilities: {
    primaryAsset: 'icons',
    supportedAssets: ['icons', 'stock', 'ui'],
    needsStock: 'explicit',
    needsAutoSvg: true,
    needsGeneratedImages: false,
  },
};

export const HOLO_3D_TOKENS = {
  bgDeep: '#030d12',
  bgMid: '#071b24',
  cyan: '#22d3ee',
  teal: '#14b8a6',
  gold: '#fbbf24',
  coral: '#fb7185',
  emerald: '#34d399',
  glassBg: 'rgba(7, 26, 34, 0.72)',
  glassBgDark: 'rgba(20, 10, 16, 0.74)',
  textMain: '#ecfeff',
  textMuted: 'rgba(207, 250, 254, 0.74)',
} as const;
