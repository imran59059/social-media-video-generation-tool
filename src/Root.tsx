import React from 'react';
import { Composition, staticFile, type CalculateMetadataFunction } from 'remotion';
import { getAudioDurationInSeconds } from '@remotion/media-utils';
import { AgencyReel, type AgencyReelProps } from './AgencyReel';
import { GoogleMapsLiquidReel, type GoogleMapsLiquidProps } from './liquid-glass/GoogleMapsLiquidReel';
import { SFX_FILES } from './components/SfxCue';
import type { VideoConfig } from './types';
import { parseSrtToCaptions } from './utils/srtParser';

const FPS = 30;

async function fileExists(path: string): Promise<boolean> {
  try {
    const res = await fetch(staticFile(path), { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

const calculateMetadata: CalculateMetadataFunction<AgencyReelProps> = async () => {
  const configRes = await fetch(staticFile('scenes.json'));
  const config = (await configRes.json()) as VideoConfig;

  let captions = [] as AgencyReelProps['captions'];
  if (config.srtFile && (await fileExists(config.srtFile))) {
    const srtRes = await fetch(staticFile(config.srtFile));
    const srtText = await srtRes.text();
    captions = parseSrtToCaptions(srtText);
  }

  const hasVoiceover = config.audioFile ? await fileExists(config.audioFile) : false;
  const hasBgMusic = config.bgMusicFile ? await fileExists(config.bgMusicFile) : false;

  const availableSfx: Record<string, boolean> = {};
  await Promise.all(
    Object.entries(SFX_FILES).map(async ([key, file]) => {
      availableSfx[key] = await fileExists(file);
    }),
  );

  let stockManifest = {} as AgencyReelProps['stockManifest'];
  if (await fileExists('stock/manifest.json')) {
    try {
      const mRes = await fetch(staticFile('stock/manifest.json'));
      stockManifest = (await mRes.json()) as AgencyReelProps['stockManifest'];
    } catch {
      stockManifest = {};
    }
  }

  let audioDurationSec = 0;
  if (hasVoiceover && config.audioFile) {
    try {
      audioDurationSec = await getAudioDurationInSeconds(staticFile(config.audioFile));
    } catch {
      audioDurationSec = 0;
    }
  }

  const maxSceneEndSec = config.scenes.reduce((max, s) => Math.max(max, s.endSec), 10);
  const maxCaptionEndSec = captions.length
    ? captions[captions.length - 1].endMs / 1000 + 0.5
    : 0;
  const totalSec = audioDurationSec > 0
    ? audioDurationSec
    : Math.max(maxSceneEndSec, maxCaptionEndSec);

  return {
    durationInFrames: Math.max(FPS * 3, Math.ceil(totalSec * FPS)),
    fps: FPS,
    width: 1080,
    height: 1920,
    props: {
      config,
      captions,
      hasVoiceover,
      hasBgMusic,
      availableSfx,
      stockManifest,
    },
  };
};

const fallbackConfig: VideoConfig = {
  agencyName: 'Alixia Agency',
  accentColor: '#38bdf8',
  scenes: [],
};

const calculateLiquidMetadata: CalculateMetadataFunction<GoogleMapsLiquidProps> = async () => {
  const hasVoiceover = await fileExists('voiceover.mp3');
  let captions = [] as GoogleMapsLiquidProps['captions'];
  if (await fileExists('subtitles.srt')) {
    const srtRes = await fetch(staticFile('subtitles.srt'));
    const srtText = await srtRes.text();
    captions = parseSrtToCaptions(srtText);
  }

  const availableSfx: Record<string, boolean> = {};
  await Promise.all(
    Object.entries(SFX_FILES).map(async ([key, file]) => {
      availableSfx[key] = await fileExists(file);
    }),
  );

  let audioDurationSec = 0;
  if (hasVoiceover) {
    try {
      audioDurationSec = await getAudioDurationInSeconds(staticFile('voiceover.mp3'));
    } catch {
      audioDurationSec = 0;
    }
  }

  const maxCaptionEndSec = captions.length
    ? captions[captions.length - 1].endMs / 1000
    : 115;
  const totalSec = audioDurationSec > 0 ? audioDurationSec : maxCaptionEndSec;

  return {
    durationInFrames: Math.max(FPS * 3, Math.ceil(totalSec * FPS)),
    fps: FPS,
    width: 1080,
    height: 1920,
    props: {
      captions,
      hasVoiceover,
      audioFile: 'voiceover.mp3',
      agencyName: 'Alixia Software Agency',
      availableSfx,
    },
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GoogleMapsLiquid"
        component={GoogleMapsLiquidReel}
        durationInFrames={FPS * 115}
        fps={FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateLiquidMetadata}
        defaultProps={{
          captions: [],
          hasVoiceover: false,
          audioFile: 'voiceover.mp3',
          agencyName: 'Alixia Software Agency',
          availableSfx: {},
        }}
      />
      <Composition
        id="AgencyReel"
        component={AgencyReel}
        durationInFrames={FPS * 25}
        fps={FPS}
        width={1080}
        height={1920}
        calculateMetadata={calculateMetadata}
        defaultProps={{
          config: fallbackConfig,
          captions: [],
          hasVoiceover: false,
          hasBgMusic: false,
          availableSfx: {},
          stockManifest: {},
        }}
      />
    </>
  );
};
