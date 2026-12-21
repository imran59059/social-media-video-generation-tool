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
import {
  LG_GRADIENT,
  LG_INK,
  LiquidTransition,
  MeshBackground,
} from './components/LiquidPrimitives';
import { LiquidSceneRenderer } from './scenes/LiquidSceneRenderer';

const FONT_FAMILY = FONT_FAMILY_BENGALI_FIRST;

/**
 * Minimal frosted glass floating caption pill (NO heavy black box).
 */
const LiquidCaptions: React.FC<{
  captions: Caption[];
  isDark: boolean;
}> = ({ captions, isDark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  if (!captions.length) return null;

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
    config: { damping: 18, stiffness: 200 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 155,
        paddingLeft: 56,
        paddingRight: 56,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px) scale(${0.96 + pop * 0.04})`,
          opacity: Math.min(1, pop * 1.2),
          padding: '14px 28px',
          borderRadius: 999,
          background: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.68)',
          border: isDark
            ? '1.5px solid rgba(255, 255, 255, 0.22)'
            : '1.5px solid rgba(255, 255, 255, 0.92)',
          boxShadow: isDark
            ? '0 18px 40px rgba(0,0,0,0.35)'
            : '0 14px 36px rgba(109,40,217,0.12)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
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
                fontWeight: active ? 800 : 600,
                ...(active
                  ? {
                      background: LG_GRADIENT,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      color: 'transparent',
                    }
                  : {
                      color: isDark ? 'rgba(248,250,252,0.82)' : 'rgba(17,24,39,0.72)',
                    }),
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

export const LiquidGlassReel: React.FC<StyleRuntimeProps> = ({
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
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;
  const totalSec = Math.max(1, durationInFrames / fps);

  const activeScene = config.scenes.find(
    (sc) => currentSec >= sc.startSec && currentSec < sc.endSec,
  );
  // Switch to dark contrast automatically when a scene has mood === 'problem' (except opening hook)
  const activeIdx = activeScene ? config.scenes.indexOf(activeScene) : -1;
  const isDark = activeIdx > 0 && activeScene?.mood === 'problem';

  const displayAgency = config.agencyName || agencyName;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <MeshBackground mode={isDark ? 'dark' : 'light'} />

      {hasVoiceover ? <Audio src={staticFile(audioFile)} volume={1} /> : null}
      {hasBgMusic && bgMusicFile ? (
        <Audio src={staticFile(bgMusicFile)} volume={config.bgMusicVolume ?? 0.06} loop />
      ) : null}

      {/* Top subtle agency badge */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 60,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 22px',
          borderRadius: 999,
          background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.65)',
          border: isDark
            ? '1px solid rgba(255,255,255,0.2)'
            : '1.5px solid rgba(255,255,255,0.9)',
          backdropFilter: 'blur(14px)',
          zIndex: 20,
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: LG_GRADIENT }} />
        <span style={{ fontSize: 22, fontWeight: 700, color: isDark ? '#f8fafc' : LG_INK }}>
          {displayAgency}
        </span>
      </div>

      {/* Top progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 60,
          right: 60,
          height: 6,
          borderRadius: 999,
          background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(124,58,237,0.14)',
          overflow: 'hidden',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (currentSec / totalSec) * 100)}%`,
            height: '100%',
            borderRadius: 999,
            background: LG_GRADIENT,
          }}
        />
      </div>

      {config.scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const duration = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        const payload = (scene.data ?? scene) as ScenePayload;
        const sceneDark = idx > 0 && scene.mood === 'problem';

        return (
          <Sequence key={scene.id ?? `lg-${idx}`} from={from} durationInFrames={duration}>
            <LiquidTransition>
              <SfxCue sfx={scene.sfx} availableSfx={availableSfx} volume={0.2} />
              <LiquidSceneRenderer scene={payload} isDark={sceneDark} />
            </LiquidTransition>
          </Sequence>
        );
      })}

      <LiquidCaptions captions={captions} isDark={isDark} />
    </AbsoluteFill>
  );
};
