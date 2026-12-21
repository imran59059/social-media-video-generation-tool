import type React from 'react';
import type { Caption } from '@remotion/captions';
import type { VideoConfig } from './project';

export type StockManifestItem = {
  file: string;
  mediaType: 'video' | 'image';
};

/**
 * Unified runtime props passed by ProjectLoader / Root to any registered style plugin.
 */
export type StyleRuntimeProps = {
  project?: string;
  config: VideoConfig;
  captions: Caption[];
  hasVoiceover: boolean;
  hasBgMusic: boolean;
  audioFile?: string;
  bgMusicFile?: string;
  agencyName?: string;
  availableSfx: Record<string, boolean>;
  stockManifest: Record<string, StockManifestItem>;
};

export type AssetCapabilities = {
  /** 'none' = never fetch stock, 'explicit' = only stock/composed scenes, 'all' = every scene with stockQuery */
  needsStock: 'none' | 'explicit' | 'all';
  needsAutoSvg: boolean;
};

export type StyleConfig = {
  id: string;
  compositionId: string;
  displayName: string;
  description: string;
  width: number;
  height: number;
  fps: number;
  defaultDurationSec: number;
  assetCapabilities?: AssetCapabilities;
};

export type StylePlugin = {
  meta: StyleConfig;
  component: React.FC<StyleRuntimeProps>;
};
