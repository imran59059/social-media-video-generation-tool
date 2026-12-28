import type { StyleConfig } from '../../types/style';

export const PAPER_VOX_META: StyleConfig = {
  id: 'paper-vox',
  compositionId: 'PaperVox',
  displayName: 'Paper Vox',
  description: 'Vox-inspired newsprint paper texture, cutouts, masking tape & marker highlights',
  width: 1080,
  height: 1920,
  fps: 30,
  defaultDurationSec: 115,
  assetCapabilities: {
    primaryAsset: 'ai-image-2d',
    supportedAssets: ['ai-image-2d'],
    needsStock: 'none',
    needsAutoSvg: false,
    needsGeneratedImages: true,
  },
};

export const PAPER_VOX_TOKENS = {
  paperBg: '#f4efe6',
  darkPaperBg: '#1c1917',
  kraftCard: '#efe7d6',
  whiteCard: '#fffdf8',
  ink: '#1c1917',
  mutedInk: '#57534e',
  yellowMarker: '#fde047',
  redInk: '#dc2626',
  blueInk: '#2563eb',
  greenInk: '#15803d',
  tapeBg: 'rgba(253, 230, 138, 0.72)',
} as const;
