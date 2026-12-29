import React from 'react';
import { AgencyReel } from '../styles/dark-neon';
import { DARK_NEON_META } from '../styles/dark-neon/config';
import { LiquidGlassReel } from '../styles/liquid-glass';
import { LIQUID_GLASS_META } from '../styles/liquid-glass/config';
import { PaperVoxReel } from '../styles/paper-vox';
import { PAPER_VOX_META } from '../styles/paper-vox/config';
import { Story2dReel } from '../styles/story-2d';
import { STORY_2D_META } from '../styles/story-2d/config';
import { Holo3dReel } from '../styles/holo-3d';
import { HOLO_3D_META } from '../styles/holo-3d/config';
import { MotionGraphicsReel } from '../styles/motion-graphics';
import { MOTION_GRAPHICS_META } from '../styles/motion-graphics/config';
import { Blender3dReel } from '../styles/blender-3d';
import { BLENDER_3D_META } from '../styles/blender-3d/config';
import type { StylePlugin, StyleRuntimeProps } from '../types/style';

const DarkNeonAdapter: React.FC<StyleRuntimeProps> = (props) =>
  React.createElement(AgencyReel, {
    project: props.project,
    config: props.config,
    captions: props.captions,
    hasVoiceover: props.hasVoiceover,
    hasBgMusic: props.hasBgMusic,
    availableSfx: props.availableSfx,
    stockManifest: props.stockManifest,
  });

export const STYLE_PLUGINS: StylePlugin[] = [
  {
    meta: LIQUID_GLASS_META,
    component: LiquidGlassReel,
  },
  {
    meta: DARK_NEON_META,
    component: DarkNeonAdapter,
  },
  {
    meta: PAPER_VOX_META,
    component: PaperVoxReel,
  },
  {
    meta: STORY_2D_META,
    component: Story2dReel,
  },
  {
    meta: HOLO_3D_META,
    component: Holo3dReel,
  },
  {
    meta: MOTION_GRAPHICS_META,
    component: MotionGraphicsReel,
  },
  {
    meta: BLENDER_3D_META,
    component: Blender3dReel,
  },
];

export function getStylePlugin(styleId: string): StylePlugin | undefined {
  return STYLE_PLUGINS.find(
    (p) => p.meta.id === styleId || p.meta.compositionId.toLowerCase() === styleId.toLowerCase(),
  );
}
