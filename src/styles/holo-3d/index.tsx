import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { Caption } from '@remotion/captions';
import type { ScenePayload } from '../../types/project';
import type { StyleRuntimeProps } from '../../types/style';
import { FONT_FAMILY_BENGALI_FIRST } from '../../shared/typography/fonts';
import { SfxCue } from '../../shared/sfx/SfxCue';
import { HOLO_3D_TOKENS } from './config';
import { HoloStageBackground, HoloTransition } from './components/HoloPrimitives';
import { HoloSceneRenderer } from './scenes/HoloSceneRenderer';

const HoloCaptions: React.FC<{ captions: Caption[]; isProblem: boolean }> = ({
  captions,
  isProblem,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;
  if (!captions.length) return null;

  const accent = isProblem ? HOLO_3D_TOKENS.coral : HOLO_3D_TOKENS.cyan;

  const pages: { startMs: number; endMs: number; words: Caption[] }[] = [];
  let buf: Caption[] = [];
  const flush = () => {
    if (!buf.length) return;
    pages.push({
      startMs: buf[0].startMs,
      endMs: buf[buf.length - 1].endMs,
      words: buf,
    });
    buf = [];
  };

  for (let i = 0; i < captions.length; i++) {
    const c = captions[i];
    const prev = buf[buf.length - 1];
    if (prev && c.startMs - prev.endMs > 260) flush();
    buf.push(c);
    if (buf.length >= 4 || /[।?!]$/.test(c.text.trim())) flush();
  }
  flush();

  const activePage = pages.find((p, i) => {
    const next = pages[i + 1];
    const end = next ? Math.min(next.startMs, p.endMs + 500) : p.endMs + 450;
    return currentMs >= p.startMs && currentMs < end;
  });

  if (!activePage) return null;

  const pageStartFrame = Math.round((activePage.startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 18, stiffness: 220 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 150,
        paddingLeft: 56,
        paddingRight: 56,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px)`,
          opacity: Math.min(1, pop * 1.3),
          padding: '14px 28px',
          backgroundColor: 'rgba(4, 18, 24, 0.82)',
          border: `1.5px solid ${accent}aa`,
          boxShadow: `0 0 24px ${accent}44`,
          borderRadius: 14,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '4px 12px',
          maxWidth: 940,
        }}
      >
        {activePage.words.map((w, idx) => {
          const active = currentMs >= w.startMs && currentMs <= w.endMs;
          return (
            <span
              key={`${w.startMs}-${idx}`}
              style={{
                fontSize: 38,
                fontWeight: active ? 900 : 700,
                padding: active ? '0px 10px' : '0px 2px',
                borderRadius: 8,
                backgroundColor: active ? `${accent}33` : 'transparent',
                color: active ? '#ffffff' : HOLO_3D_TOKENS.textMain,
                textShadow: active ? `0 0 14px ${accent}` : 'none',
              }}
            >
              {w.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Holo3dReel: React.FC<StyleRuntimeProps> = ({
  project,
  config,
  captions,
  hasVoiceover,
  hasBgMusic,
  audioFile = 'voiceover.mp3',
  bgMusicFile,
  agencyName = 'Alixia Software Agency',
  availableSfx = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeScene = config.scenes.find(
    (sc) => currentSec >= sc.startSec && currentSec < sc.endSec,
  );
  const isProblem = activeScene?.mood === 'problem';
  const accent = isProblem ? HOLO_3D_TOKENS.coral : HOLO_3D_TOKENS.cyan;
  const displayAgency = config.agencyName || agencyName;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY_BENGALI_FIRST }}>
      <HoloStageBackground isProblem={isProblem} />

      {hasVoiceover ? <Audio src={staticFile(audioFile)} volume={1} /> : null}
      {hasBgMusic && bgMusicFile ? (
        <Audio src={staticFile(bgMusicFile)} volume={config.bgMusicVolume ?? 0.06} loop />
      ) : null}

      {/* Top HUD Masthead */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 14,
          borderBottom: `1.5px solid ${accent}55`,
          zIndex: 25,
        }}
      >
        <span
          style={{
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: '#ecfeff',
            textShadow: `0 0 12px ${accent}`,
          }}
        >
          {displayAgency}
        </span>
        <span
          style={{
            padding: '5px 16px',
            borderRadius: 99,
            border: `1.5px solid ${accent}`,
            backgroundColor: `${accent}22`,
            fontSize: 16,
            fontWeight: 900,
            letterSpacing: 1.8,
            color: accent,
          }}
        >
          HOLO // 3D
        </span>
      </div>

      {config.scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const duration = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        const payload = (scene.data ?? scene) as ScenePayload;
        const sceneProblem = scene.mood === 'problem';

        return (
          <Sequence key={scene.id ?? `holo-${idx}`} from={from} durationInFrames={duration}>
            <HoloTransition>
              <SfxCue sfx={scene.sfx} availableSfx={availableSfx} volume={0.22} />
              <HoloSceneRenderer scene={payload} isProblem={sceneProblem} project={project} />
            </HoloTransition>
          </Sequence>
        );
      })}

      <HoloCaptions captions={captions} isProblem={isProblem} />
    </AbsoluteFill>
  );
};
