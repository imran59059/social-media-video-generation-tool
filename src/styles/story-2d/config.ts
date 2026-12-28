import type { StyleConfig } from '../../types/style';

export const STORY_2D_META: StyleConfig = {
  id: 'story-2d',
  compositionId: 'Story2D',
  displayName: 'Story 2D',
  description: 'Minimalist Flat-Vector 2D Puppet Storytelling: Viewfinder frame, Top-Third captions & animated puppets',
  width: 1080,
  height: 1920,
  fps: 30,
  defaultDurationSec: 105,
  assetCapabilities: {
    primaryAsset: 'icons',
    supportedAssets: ['icons', 'ui', 'ai-image-2d'],
    needsStock: 'none',
    needsAutoSvg: false,
    needsGeneratedImages: false,
  },
};

export const STORY_2D_TOKENS = {
  nightBg: 'linear-gradient(180deg, #0b1020 0%, #1a2138 68%, #26212e 100%)',
  sunsetBg: 'linear-gradient(180deg, #1b1729 0%, #5c2d38 55%, #b45309 100%)',
  indoorBg: 'linear-gradient(180deg, #1e1612 0%, #2d211b 70%, #3a2b23 100%)',
  dayBg: 'linear-gradient(180deg, #0f172a 0%, #1e293b 65%, #334155 100%)',
  pillBg: 'rgba(15, 23, 42, 0.78)',
  highlightAmber: '#fbbf24',
  highlightCyan: '#38bdf8',
  highlightCoral: '#fb7185',
  highlightEmerald: '#34d399',
} as const;
