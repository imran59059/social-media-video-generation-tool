import type React from 'react';
import type { Caption } from '@remotion/captions';
import type { AssetStrategy, VideoConfig } from './project';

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
  /** Verified project-local SFX files under public/projects/<name>/assets/sfx/ keyed by filename */
  availableProjectSfx?: Record<string, boolean>;
  stockManifest: Record<string, StockManifestItem>;
  /** Verified existing style-specific generated images keyed by scene id (or index fallback) */
  resolvedStyleAssets?: Record<string, string>;
};

export type AssetCapabilities = {
  /** Primary asset strategy for this style */
  primaryAsset: AssetStrategy;
  /** Fallback strategies supported by this style */
  supportedAssets: AssetStrategy[];
  /** 'none' = never fetch stock, 'explicit' = only stock/composed scenes, 'all' = every scene with stockQuery */
  needsStock: 'none' | 'explicit' | 'all';
  needsAutoSvg: boolean;
  /** true = expects locally generated AI images under public/projects/<name>/assets/<styleId>/ */
  needsGeneratedImages?: boolean;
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
