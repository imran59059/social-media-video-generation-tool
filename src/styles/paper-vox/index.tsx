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
import { PAPER_VOX_TOKENS } from './config';
import { PaperBackground, PaperTransition } from './components/PaperPrimitives';
import { PaperSceneRenderer } from './scenes/PaperSceneRenderer';

const FONT_FAMILY = FONT_FAMILY_BENGALI_FIRST;

const PaperCaptions: React.FC<{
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
    config: { damping: 18, stiffness: 210 },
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
          transform: `translateY(${interpolate(pop, [0, 1], [12, 0])}px) rotate(-0.6deg)`,
          opacity: Math.min(1, pop * 1.25),
          padding: '14px 28px',
          backgroundColor: isDark ? '#292524' : PAPER_VOX_TOKENS.whiteCard,
          border: isDark ? '2.5px solid #e7e5e4' : `2.5px solid ${PAPER_VOX_TOKENS.ink}`,
          boxShadow: isDark ? '6px 6px 0px rgba(0,0,0,0.7)' : `6px 6px 0px ${PAPER_VOX_TOKENS.ink}`,
          borderRadius: 8,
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
                borderRadius: 5,
                backgroundColor: active ? PAPER_VOX_TOKENS.yellowMarker : 'transparent',
                color: active
                  ? PAPER_VOX_TOKENS.ink
                  : isDark
                    ? '#f5f5f4'
                    : PAPER_VOX_TOKENS.ink,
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

export const PaperVoxReel: React.FC<StyleRuntimeProps> = ({
  project,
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
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;
  const baseBgVol = config.bgMusicVolume ?? 0.06;

  const getDynamicBgVolume = (f: number) => {
    const sec = f / fps;
    const sc = config.scenes.find((s) => sec >= s.startSec && sec < s.endSec);
    let target = baseBgVol;
    if (typeof sc?.bgMusicVolume === 'number') {
      target = sc.bgMusicVolume;
    } else if (sc?.mood === 'problem') {
      target = baseBgVol * 0.72;
    } else if (sc?.mood === 'growth') {
      target = baseBgVol * 1.25;
    } else if (sc?.mood === 'brand') {
      target = baseBgVol * 1.35;
    }
    const fadeIn = Math.min(1, f / Math.max(1, fps * 0.8));
    const fadeOut = Math.min(1, (durationInFrames - f) / Math.max(1, fps * 1.5));
    return Math.max(0, target * fadeIn * fadeOut);
  };

  const activeScene = config.scenes.find(
    (sc) => currentSec >= sc.startSec && currentSec < sc.endSec,
  );
  const activeIdx = activeScene ? config.scenes.indexOf(activeScene) : -1;
  // Always keep the authentic warm archival cream desk paper (dramatic tension comes from B&W photos + red string/stamps)
  const isDark = false;
  const displayAgency = config.agencyName || agencyName;

  // Hide bottom subtitle strip when the active beat is a big middle-screen pen/pencil typography draw
  const activePayload = activeScene ? ((activeScene.data ?? activeScene) as ScenePayload) : undefined;
  let hideBottomCaptions = false;
  if (activeScene && activePayload && (activePayload.type === 'spotlight' || activePayload.type === 'hook')) {
    const relSec = currentSec - activeScene.startSec;
    if (activePayload.beats && activePayload.beats.length > 0) {
      const activeBeat = activePayload.beats.find(
        (b) => relSec >= b.offsetSec && relSec < b.offsetSec + b.durationSec,
      );
      if (activeBeat && (activeBeat.variant === 'typography' || !activeBeat.illustration)) {
        hideBottomCaptions = true;
      }
    } else if (activePayload.type === 'spotlight' && activePayload.variant === 'typography') {
      hideBottomCaptions = true;
    }
  }

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <PaperBackground mode={isDark ? 'dark' : 'light'} />

      {hasVoiceover ? <Audio src={staticFile(audioFile)} volume={1} /> : null}
      {hasBgMusic && bgMusicFile ? (
        <Audio src={staticFile(bgMusicFile)} volume={getDynamicBgVolume} loop />
      ) : null}

      {/* Top editorial masthead — lowered into Reels/Shorts safe zone */}
      <div
        style={{
          position: 'absolute',
          top: 138,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 14,
          borderBottom: isDark
            ? '2px solid rgba(255,255,255,0.22)'
            : `2px solid ${PAPER_VOX_TOKENS.ink}`,
          zIndex: 20,
        }}
      >
        <span
          style={{
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: isDark ? '#fafaf9' : PAPER_VOX_TOKENS.ink,
          }}
        >
          {displayAgency}
        </span>
        <span
          style={{
            padding: '4px 14px',
            backgroundColor: PAPER_VOX_TOKENS.yellowMarker,
            border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
            borderRadius: 4,
            fontSize: 18,
            fontWeight: 900,
            color: PAPER_VOX_TOKENS.ink,
          }}
        >
          FIELD GUIDE
        </span>
      </div>

      {config.scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const duration = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        const payload = (scene.data ?? scene) as ScenePayload;
        const sceneDark = false;
        const sceneKey = scene.id ?? `scene-${idx + 1}`;
        const styleAssetPath = resolvedStyleAssets[sceneKey];

        return (
          <Sequence key={scene.id ?? `vox-${idx}`} from={from} durationInFrames={duration}>
            <PaperTransition transition={scene.transition}>
              <SfxCue sfx={scene.sfx} availableSfx={availableSfx} volume={0.22} />
              <PaperSceneRenderer
                scene={payload}
                isDark={sceneDark}
                project={project}
                styleAssetPath={styleAssetPath}
                availableSfx={availableSfx}
                motionSequence={scene.motionSequence}
              />
            </PaperTransition>
          </Sequence>
        );
      })}

      {/* Bottom subtitles intentionally hidden in paper-vox; key phrases are pencil-sketched in the center */}
    </AbsoluteFill>
  );
};
