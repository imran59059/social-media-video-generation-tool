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
import { BLENDER_3D_TOKENS, getBlenderMoodAccent } from './config';
import { BlenderStageBackdrop, BlenderTransition } from './components/BlenderPrimitives';
import { BlenderSceneRenderer } from './scenes/BlenderSceneRenderer';

const BlenderCaptions: React.FC<{ captions: Caption[]; accent: string }> = ({
  captions,
  accent,
}) => {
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
          backgroundColor: 'rgba(6, 10, 18, 0.84)',
          border: `1.5px solid ${accent}aa`,
          boxShadow: `0 12px 36px rgba(0,0,0,0.45), 0 0 22px ${accent}33`,
          borderRadius: 16,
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
                color: active ? '#ffffff' : BLENDER_3D_TOKENS.textMain,
                textShadow: active ? `0 0 12px ${accent}` : 'none',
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

export const Blender3dReel: React.FC<StyleRuntimeProps> = ({
  config,
  captions,
  hasVoiceover,
  hasBgMusic,
  audioFile = 'voiceover.mp3',
  bgMusicFile,
  agencyName = 'Alixia Software Agency',
  availableSfx = {},
  resolvedStyleAssets = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeScene = config.scenes.find(
    (sc) => currentSec >= sc.startSec && currentSec < sc.endSec,
  );
  const accent = activeScene?.accentColor || getBlenderMoodAccent(activeScene?.mood);
  const displayAgency = config.agencyName || agencyName;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY_BENGALI_FIRST }}>
      <BlenderStageBackdrop accent={accent} />

      {hasVoiceover ? <Audio src={staticFile(audioFile)} volume={1} /> : null}
      {hasBgMusic && bgMusicFile ? (
        <Audio src={staticFile(bgMusicFile)} volume={config.bgMusicVolume ?? 0.06} loop />
      ) : null}

      {/* Top Studio Masthead */}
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
            color: BLENDER_3D_TOKENS.textMain,
            textShadow: `0 0 12px ${accent}88`,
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
          BLENDER // 3D
        </span>
      </div>

      {config.scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const duration = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        const payload = (scene.data ?? scene) as ScenePayload;
        const sceneKey = scene.id ?? `scene-${idx + 1}`;
        const sceneAccent = scene.accentColor || getBlenderMoodAccent(scene.mood);
        const assetPath = resolvedStyleAssets[sceneKey];

        return (
          <Sequence key={sceneKey} from={from} durationInFrames={duration}>
            <BlenderTransition>
              <SfxCue sfx={scene.sfx} availableSfx={availableSfx} volume={0.22} />
              <BlenderSceneRenderer
                scene={scene}
                payload={payload}
                index={idx}
                accent={sceneAccent}
                assetPath={assetPath}
              />
            </BlenderTransition>
          </Sequence>
        );
      })}

      <BlenderCaptions captions={captions} accent={accent} />
    </AbsoluteFill>
  );
};
