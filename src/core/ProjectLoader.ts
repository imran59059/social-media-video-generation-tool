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

  // Verify any project-local SFX files referenced in scenes[].shots[] or layers[]
  const availableProjectSfx: Record<string, boolean> = {};
  const projectSfxNames = new Set<string>();
  for (const sc of config.scenes) {
    const shots = (sc as unknown as {
      shots?: { sfxFile?: string; layers?: { sfxFile?: string }[] }[];
    }).shots;
    if (!shots) continue;
    for (const sh of shots) {
      if (sh.sfxFile) projectSfxNames.add(sh.sfxFile);
      if (sh.layers) {
        for (const l of sh.layers) {
          if (l.sfxFile) projectSfxNames.add(l.sfxFile);
        }
      }
    }
  }
  await Promise.all(
    Array.from(projectSfxNames).map(async (file) => {
      availableProjectSfx[file] = await fileExists(prefixPath(project, `assets/sfx/${file}`));
    }),
  );

  const stockManifest = await loadStockManifest(
    (await fileExists(prefixPath(project, 'stock/manifest.json')))
      ? prefixPath(project, 'stock/manifest.json')
      : 'stock/manifest.json',
  );

  const resolvedStyleAssets: Record<string, string> = {};
  if (meta.assetCapabilities?.needsGeneratedImages) {
    for (let i = 0; i < config.scenes.length; i++) {
      const sc = config.scenes[i];
      const key = sc.id ?? `scene-${i + 1}`;
      const explicitRel = sc.direction?.styleAssets?.[meta.id];
      if (explicitRel) {
        const fullExplicit = prefixPath(project, explicitRel);
        if (await fileExists(fullExplicit)) {
          resolvedStyleAssets[key] = fullExplicit;
          continue;
        }
      }
      for (const ext of ['mp4', 'webm', 'png', 'jpg', 'jpeg', 'webp']) {
        const conventionPath = prefixPath(project, `assets/${meta.id}/${key}.${ext}`);
        if (await fileExists(conventionPath)) {
          resolvedStyleAssets[key] = conventionPath;
          break;
        }
      }
    }
  }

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
      availableProjectSfx,
      stockManifest,
      resolvedStyleAssets,
    },
  };
}
