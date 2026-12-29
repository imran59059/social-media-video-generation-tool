import type { StyleConfig } from '../../types/style';

export const BLENDER_3D_META: StyleConfig = {
  id: 'blender-3d',
  compositionId: 'Blender3D',
  displayName: 'Blender 3D',
  description:
    'Headless Blender Cycles/EEVEE 3D renders composited with studio lighting HUD, voiceover, SFX & kinetic captions',
  width: 1080,
  height: 1920,
  fps: 30,
  defaultDurationSec: 105,
  assetCapabilities: {
    primaryAsset: 'blender-3d',
    supportedAssets: ['blender-3d', 'ai-image-3d', 'stock', 'icons'],
    needsStock: 'none',
    needsAutoSvg: false,
    needsGeneratedImages: true,
  },
};

export const BLENDER_3D_TOKENS = {
  bgDeep: '#05080f',
  bgMid: '#0d1526',
  bgWarm: '#19110d',
  amber: '#f59e0b',
  cyan: '#38bdf8',
  emerald: '#34d399',
  coral: '#fb7185',
  glassBg: 'rgba(10, 16, 28, 0.74)',
  glassBorder: 'rgba(226, 232, 240, 0.16)',
  textMain: '#f8fafc',
  textMuted: 'rgba(203, 213, 225, 0.78)',
} as const;

export function getBlenderMoodAccent(mood?: string): string {
  switch (mood) {
    case 'problem':
      return BLENDER_3D_TOKENS.coral;
    case 'solution':
      return BLENDER_3D_TOKENS.emerald;
    case 'growth':
      return BLENDER_3D_TOKENS.cyan;
    case 'brand':
    default:
      return BLENDER_3D_TOKENS.amber;
  }
}
