import type { StyleConfig } from '../../types/style';

export const DARK_NEON_META: StyleConfig = {
  id: 'dark-neon',
  compositionId: 'DarkNeon',
  displayName: 'Dark Neon',
  description: 'Dark tech grid + mood-based neon accents + stock/UI/SVG scenes',
  width: 1080,
  height: 1920,
  fps: 30,
  defaultDurationSec: 25,
  assetCapabilities: {
    primaryAsset: 'icons',
    supportedAssets: ['icons', 'ui', 'stock'],
    needsStock: 'explicit',
    needsAutoSvg: true,
    needsGeneratedImages: false,
  },
};

export const DARK_NEON_TOKENS = {
  background: '#060913',
  cardBackground: 'rgba(15, 23, 42, 0.92)',
  defaultAccent: '#38bdf8',
  moods: {
    problem: '#f43f5e',
    solution: '#38bdf8',
    growth: '#10b981',
    brand: '#8b5cf6',
  },
  safePadding: '170px 56px 400px',
} as const;
