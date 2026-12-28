import type { StyleConfig } from '../../types/style';

export const LIQUID_GLASS_META: StyleConfig = {
  id: 'liquid-glass',
  compositionId: 'LiquidGlass',
  displayName: 'Liquid Glass',
  description: 'Apple-inspired Pastel Mesh + Dark Contrast Switch + Frosted Glass UI',
  width: 1080,
  height: 1920,
  fps: 30,
  defaultDurationSec: 115,
  assetCapabilities: {
    primaryAsset: 'ui',
    supportedAssets: ['ui', 'icons'],
    needsStock: 'none',
    needsAutoSvg: false,
    needsGeneratedImages: false,
  },
};

export const LIQUID_GLASS_TOKENS = {
  lightBg: '#f6f5ff',
  darkBg: '#0b061d',
  ink: '#111827',
  muted: '#475569',
  gradient: 'linear-gradient(90deg, #7c3aed 0%, #ec4899 52%, #f97316 100%)',
  gradientSoft: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 55%, #fb923c 100%)',
  cardBlurPx: 24,
  captionBlurPx: 20,
} as const;
