import { staticFile } from 'remotion';
import { getAudioDurationInSeconds } from '@remotion/media-utils';
import type { Caption } from '@remotion/captions';
import type { VideoConfig } from '../../types/project';
import type { StockManifestItem } from '../../types/style';
import { SFX_FILES } from '../sfx/SfxCue';
import { parseSrtToCaptions } from '../subtitles/srtParser';

export async function fileExists(path: string): Promise<boolean> {
  try {
    const res = await fetch(staticFile(path), { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loadAvailableSfx(): Promise<Record<string, boolean>> {
  const availableSfx: Record<string, boolean> = {};
  await Promise.all(
    Object.entries(SFX_FILES).map(async ([key, file]) => {
      availableSfx[key] = await fileExists(file);
    }),
  );
  return availableSfx;
}

export async function loadStockManifest(basePath = 'stock/manifest.json'): Promise<Record<string, StockManifestItem>> {
  if (!(await fileExists(basePath))) {
    return {};
  }
  try {
    const res = await fetch(staticFile(basePath));
    return (await res.json()) as Record<string, StockManifestItem>;
  } catch {
    return {};
  }
}

export async function loadAudioDurationSec(audioPath?: string): Promise<number> {
  if (!audioPath || !(await fileExists(audioPath))) {
    return 0;
  }
  try {
    return await getAudioDurationInSeconds(staticFile(audioPath));
  } catch {
    return 0;
  }
}

export async function loadCaptionsFromSrt(srtPath?: string): Promise<Caption[]> {
  if (!srtPath || !(await fileExists(srtPath))) {
    return [];
  }
  const res = await fetch(staticFile(srtPath));
  const text = await res.text();
  return parseSrtToCaptions(text);
}

export async function loadVideoConfig(scenesPath = 'scenes.json'): Promise<VideoConfig> {
  if (!(await fileExists(scenesPath))) {
    return {
      agencyName: 'Alixia Software Agency',
      accentColor: '#38bdf8',
      scenes: [],
    };
  }
  const res = await fetch(staticFile(scenesPath));
  return (await res.json()) as VideoConfig;
}
