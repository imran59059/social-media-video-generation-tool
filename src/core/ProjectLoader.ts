import type { StyleConfig, StyleRuntimeProps } from '../types/style';
import {
  fileExists,
  loadAudioDurationSec,
  loadAvailableSfx,
  loadCaptionsFromSrt,
  loadStockManifest,
  loadVideoConfig,
} from '../shared/audio/mediaLoader';

export type LoadedProjectResult = {
  durationInFrames: number;
  props: StyleRuntimeProps;
};

function prefixPath(project: string | undefined, file: string): string {
  const cleanFile = file.replace(/^\/+/, '');
  return project ? `projects/${project}/${cleanFile}` : cleanFile;
}

/**
 * Loads scenes.json, SRT captions, audio, SFX, and stock manifest
 * either from `public/projects/<project>/` or root `public/` as fallback.
 */
export async function loadProjectRuntime(
  meta: StyleConfig,
  project?: string,
): Promise<LoadedProjectResult> {
  const scenesPath = prefixPath(project, 'scenes.json');
  const config = await loadVideoConfig(scenesPath);

  const srtFile = config.srtFile ?? 'subtitles.srt';
  const srtPath = prefixPath(project, srtFile);
  const captions = await loadCaptionsFromSrt(srtPath);

  const audioFileRel = config.audioFile ?? 'voiceover.mp3';
  const audioPath = prefixPath(project, audioFileRel);
  const hasVoiceover = await fileExists(audioPath);

  const bgMusicRel = config.bgMusicFile;
  const bgMusicPath = bgMusicRel ? prefixPath(project, bgMusicRel) : undefined;
  const hasBgMusic = bgMusicPath ? await fileExists(bgMusicPath) : false;

  const availableSfx = await loadAvailableSfx();
  const stockManifest = await loadStockManifest(
    (await fileExists(prefixPath(project, 'stock/manifest.json')))
      ? prefixPath(project, 'stock/manifest.json')
      : 'stock/manifest.json',
  );

  const audioDurationSec = hasVoiceover ? await loadAudioDurationSec(audioPath) : 0;

  const maxSceneEndSec = config.scenes.reduce((max, s) => Math.max(max, s.endSec), 0);
  const maxCaptionEndSec = captions.length
    ? captions[captions.length - 1].endMs / 1000
    : 0;

  const totalSec =
    audioDurationSec > 0
      ? audioDurationSec
      : Math.max(maxSceneEndSec, maxCaptionEndSec, meta.defaultDurationSec);

  return {
    durationInFrames: Math.max(meta.fps * 3, Math.ceil(totalSec * meta.fps)),
    props: {
      project,
      config: {
        ...config,
        audioFile: audioPath,
        bgMusicFile: bgMusicPath ?? config.bgMusicFile,
      },
      captions,
      hasVoiceover,
      hasBgMusic,
      audioFile: audioPath,
      bgMusicFile: bgMusicPath,
      agencyName: config.agencyName ?? 'Alixia Software Agency',
      availableSfx,
      stockManifest,
    },
  };
}
