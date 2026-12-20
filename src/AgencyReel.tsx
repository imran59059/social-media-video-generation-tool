import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont as loadLatinFont } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadBengaliFont } from '@remotion/google-fonts/NotoSansBengali';
import type { Caption } from '@remotion/captions';
import type { ScenePayload, TransitionKind, VideoConfig } from './types';
import { extractKeywordEvents } from './utils/keywordVisuals';
import { resolveSceneAccentColor, resolveSmoothAccentColor } from './utils/moodColors';
import { BackgroundLayer } from './components/BackgroundLayer';
import { SceneRenderer } from './components/SceneRenderer';
import { CaptionsOverlay } from './components/CaptionsOverlay';
import type { StockManifestEntry } from './components/blocks/StockBlock';

const { fontFamily: latinFont } = loadLatinFont();
const { fontFamily: bengaliFont } = loadBengaliFont();
const fontFamily = `${latinFont}, ${bengaliFont}, sans-serif`;

const AUTO_TRANSITIONS: TransitionKind[] = ['scale-pop', 'slide-up', 'blur-in', 'slide-left'];

export type AgencyReelProps = {
  config: VideoConfig;
  captions: Caption[];
  hasVoiceover: boolean;
  hasBgMusic: boolean;
  availableSfx?: Record<string, boolean>;
  stockManifest?: Record<string, StockManifestEntry>;
};

export const AgencyReel: React.FC<AgencyReelProps> = ({
  config,
  captions,
  hasVoiceover,
  hasBgMusic,
  availableSfx = {},
  stockManifest = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;
  const defaultAccent = config.accentColor ?? '#38bdf8';
  const keywordEvents = useMemo(() => extractKeywordEvents(captions), [captions]);

  const currentAccentColor = resolveSmoothAccentColor(config.scenes, currentSec, defaultAccent);

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <BackgroundLayer agencyName={config.agencyName} accentColor={currentAccentColor} />

      {hasVoiceover && config.audioFile ? (
        <Audio src={staticFile(config.audioFile)} volume={1} />
      ) : null}

      {hasBgMusic && config.bgMusicFile ? (
        <Audio
          src={staticFile(config.bgMusicFile)}
          volume={config.bgMusicVolume ?? 0.08}
          loop
        />
      ) : null}

      {config.scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const durationInFrames = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        const payload = (scene.data ?? scene) as ScenePayload;
        const sceneAccent = resolveSceneAccentColor(scene, defaultAccent);
        const transition = scene.transition ?? AUTO_TRANSITIONS[idx % AUTO_TRANSITIONS.length];

        const sceneStartMs = scene.startSec * 1000;
        const sceneEndMs = scene.endSec * 1000;
        const sceneKeywordEvents = keywordEvents
          .filter((ev) => ev.startMs >= sceneStartMs && ev.startMs < sceneEndMs)
          .map((ev) => ({ ...ev, startMs: ev.startMs - sceneStartMs }));

        return (
          <Sequence key={scene.id ?? `scene-${idx}`} from={from} durationInFrames={durationInFrames}>
            <SceneRenderer
              scene={payload}
              accentColor={sceneAccent}
              transition={transition}
              sfx={scene.sfx}
              availableSfx={availableSfx}
              keywordEvents={sceneKeywordEvents}
              stockManifest={stockManifest}
            />
          </Sequence>
        );
      })}

      <CaptionsOverlay captions={captions} accentColor={currentAccentColor} />
    </AbsoluteFill>
  );
};
