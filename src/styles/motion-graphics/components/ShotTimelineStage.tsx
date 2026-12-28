import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { MoodKind } from '../../../types/project';
import { MG_TOKENS, getMoodAccent } from '../config';
import {
  DynamicCameraRig,
  ParticleBurst,
  StampOverlay,
  type CameraBeat,
} from './MotionOverlays';

export type HighlightKind =
  | 'corner-bracket'
  | 'spotlight-beam'
  | 'laser-scan'
  | 'callout-arrow'
  | 'loupe-zoom'
  | 'stat-slam'
  | 'stamp-hit'
  | 'none';

export type ShotHighlight = {
  kind: HighlightKind;
  /** Center X in % of the stage (0–100) */
  xPct?: number;
  /** Center Y in % of the stage (0–100) */
  yPct?: number;
  /** Width/size in px */
  size?: number;
  /** Short 1–2 word label or stat value */
  label?: string;
  /** Highlight accent override */
  color?: string;
  /** Optional delay in seconds from shot start */
  delaySec?: number;
};

export type ShotTransitionKind =
  | 'whip-pan'
  | 'zoom-morph'
  | 'flash-cut'
  | 'blur-swap'
  | 'slide-snap';

export type LayerEnterKind =
  | 'pop-in'
  | 'slide-left'
  | 'slide-right'
  | 'rise-up'
  | 'drop-in'
  | 'zoom-snap';

export type ShotLayer = {
  /** Filename inside assets/motion-graphics/ */
  asset: string;
  /** Offset from stage center in px */
  x?: number;
  y?: number;
  /** Max display dimension in px (width/height box) */
  size?: number;
  scale?: number;
  rotate?: number;
  zIndex?: number;
  /** Entrance delay in seconds relative to shot start (synced to exact SRT word!) */
  delaySec?: number;
  /** Entrance animation variety */
  enter?: LayerEnterKind;
  /** Optional project-local SFX filename inside assets/sfx/ triggered on layer entrance */
  sfxFile?: string;
  /** Optional volume override (default 0.20) */
  sfxVolume?: number;
};

export type MotionShot = {
  id: string;
  /** Primary filename inside assets/motion-graphics/ (used when layers[] is omitted) */
  asset?: string;
  /** Multi-object layered buildup: 2–4 3D PNGs animating together inside the same screen */
  layers?: ShotLayer[];
  /** Start time in seconds relative to scene start */
  atSec: number;
  /** End time in seconds relative to scene start */
  endSec: number;
  mood?: MoodKind;
  accentColor?: string;
  transition?: ShotTransitionKind;
  cameraBeats?: CameraBeat[];
  highlight?: ShotHighlight;
  /** Optional giant stat punch (e.g. "53%", "+123%", "+8.4%") */
  heroStat?: string;
  /** Optional short stamp text */
  stampLabel?: string;
  /** Optional project-local SFX filename inside assets/sfx/ triggered on shot start */
  sfxFile?: string;
  /** Optional volume override (default 0.26) */
  sfxVolume?: number;
};

const HighlightFx: React.FC<{
  highlight: ShotHighlight;
  imageSrc: string;
  accent: string;
  shotFrame: number;
  shotDurationFrames: number;
  fps: number;
}> = ({ highlight, imageSrc, accent, shotFrame, shotDurationFrames, fps }) => {
  if (highlight.kind === 'none') return null;

  const delayF = Math.round((highlight.delaySec ?? 0.25) * fps);
  if (shotFrame < delayF) return null;

  const localF = shotFrame - delayF;
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 14, stiffness: 250, mass: 0.75 },
  });
  const fadeOut = interpolate(
    shotFrame,
    [Math.max(delayF, shotDurationFrames - 7), shotDurationFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const vis = Math.min(1, pop * 1.45) * fadeOut;

  const x = highlight.xPct ?? 50;
  const y = highlight.yPct ?? 50;
  const size = highlight.size ?? 260;
  const color = highlight.color ?? accent;

  switch (highlight.kind) {
    case 'corner-bracket': {
      const spread = interpolate(pop, [0, 1], [1.45, 1]);
      const arm = 36;
      const bw = 6;
      const cornerStyle = (top: boolean, left: boolean): React.CSSProperties => ({
        position: 'absolute',
        width: arm,
        height: arm,
        ...(top ? { top: 0, borderTop: `${bw}px solid ${color}` } : { bottom: 0, borderBottom: `${bw}px solid ${color}` }),
        ...(left ? { left: 0, borderLeft: `${bw}px solid ${color}` } : { right: 0, borderRight: `${bw}px solid ${color}` }),
        boxShadow: `0 0 18px ${color}aa`,
      });
      return (
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            width: size,
            height: size,
            transform: `translate(-50%, -50%) scale(${spread})`,
            opacity: vis,
            pointerEvents: 'none',
            zIndex: 28,
          }}
        >
          <div style={cornerStyle(true, true)} />
          <div style={cornerStyle(true, false)} />
          <div style={cornerStyle(false, true)} />
          <div style={cornerStyle(false, false)} />
          {highlight.label ? (
            <div
              style={{
                position: 'absolute',
                top: -54,
                left: '50%',
                transform: 'translateX(-50%)',
                padding: '6px 18px',
                borderRadius: 8,
                backgroundColor: color,
                color: '#050a08',
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: 1.2,
                whiteSpace: 'nowrap',
                boxShadow: `0 0 24px ${color}88`,
              }}
            >
              {highlight.label}
            </div>
          ) : null}
        </div>
      );
    }

    case 'spotlight-beam': {
      const sweep = interpolate(pop, [0, 1], [-14, 0]);
      return (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 24, opacity: vis }}>
          {/* Dim edges softly */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(ellipse 38% 30% at ${x}% ${y}%, transparent 0%, rgba(2, 6, 5, 0.62) 100%)`,
            }}
          />
          {/* Volumetric angled top beam */}
          <div
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: '-10%',
              width: size * 1.4,
              height: '82%',
              transform: `translateX(-50%) rotate(${sweep}deg)`,
              background: `linear-gradient(180deg, ${color}55 0%, ${color}1a 55%, transparent 100%)`,
              clipPath: 'polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)',
              mixBlendMode: 'screen',
            }}
          />
          {highlight.label ? (
            <div
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `calc(${y}% + ${size * 0.48}px)`,
                transform: `translate(-50%, 0) scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
                padding: '8px 22px',
                borderRadius: 999,
                backgroundColor: 'rgba(6, 12, 10, 0.9)',
                border: `2px solid ${color}`,
                color: '#ffffff',
                fontSize: 28,
                fontWeight: 900,
                whiteSpace: 'nowrap',
                boxShadow: `0 0 24px ${color}66`,
              }}
            >
              {highlight.label}
            </div>
          ) : null}
        </AbsoluteFill>
      );
    }

    case 'laser-scan': {
      const scanPct = interpolate(localF % 44, [0, 44], [18, 82]);
      return (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 27, opacity: vis }}>
          <div
            style={{
              position: 'absolute',
              left: '8%',
              right: '8%',
              top: `${scanPct}%`,
              height: 5,
              borderRadius: 4,
              backgroundColor: color,
              boxShadow: `0 0 26px 6px ${color}aa, 0 0 8px 2px #ffffff`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '8%',
              right: '8%',
              top: `calc(${scanPct}% - 54px)`,
              height: 54,
              background: `linear-gradient(180deg, transparent 0%, ${color}33 100%)`,
            }}
          />
          {highlight.label ? (
            <div
              style={{
                position: 'absolute',
                right: 76,
                top: `calc(${scanPct}% - 44px)`,
                padding: '6px 16px',
                borderRadius: 8,
                backgroundColor: 'rgba(6, 12, 10, 0.92)',
                border: `2px solid ${color}`,
                color,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 1.4,
              }}
            >
              {highlight.label}
            </div>
          ) : null}
        </AbsoluteFill>
      );
    }

    case 'callout-arrow': {
      const arrowOffset = interpolate(pop, [0, 1], [34, 0]);
      const isRight = x >= 50;
      const lineLen = 110;
      return (
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 28,
            opacity: vis,
          }}
        >
          {/* Dot anchor */}
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              backgroundColor: color,
              border: '3px solid #ffffff',
              boxShadow: `0 0 20px ${color}`,
            }}
          />
          {/* Angled connector line */}
          <div
            style={{
              position: 'absolute',
              top: -2,
              left: isRight ? 18 : -lineLen,
              width: lineLen,
              height: 4,
              backgroundColor: color,
              transform: `rotate(${isRight ? -24 : 24}deg) translateX(${isRight ? arrowOffset : -arrowOffset}px)`,
              transformOrigin: isRight ? 'left center' : 'right center',
              boxShadow: `0 0 14px ${color}`,
            }}
          />
          {/* Crisp label pill */}
          {highlight.label ? (
            <div
              style={{
                position: 'absolute',
                top: -78,
                left: isRight ? lineLen - 16 : -lineLen - 160,
                padding: '8px 20px',
                borderRadius: 10,
                backgroundColor: 'rgba(6, 12, 10, 0.94)',
                border: `2.5px solid ${color}`,
                color: '#ffffff',
                fontSize: 28,
                fontWeight: 900,
                whiteSpace: 'nowrap',
                boxShadow: `0 0 22px ${color}66`,
              }}
            >
              {highlight.label}
            </div>
          ) : null}
        </div>
      );
    }

    case 'loupe-zoom': {
      const r = size / 2;
      return (
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            width: size,
            height: size,
            borderRadius: '50%',
            overflow: 'hidden',
            border: `5px solid ${color}`,
            boxShadow: `0 0 38px ${color}88, 0 24px 60px rgba(0,0,0,0.8)`,
            transform: `translate(-50%, -50%) scale(${interpolate(pop, [0, 1], [0.35, 1])})`,
            opacity: vis,
            pointerEvents: 'none',
            zIndex: 30,
            backgroundColor: MG_TOKENS.bgDeep,
          }}
        >
          <Img
            src={staticFile(imageSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: 'scale(2.15)',
              transformOrigin: `${x}% ${y}%`,
            }}
          />
          {highlight.label ? (
            <div
              style={{
                position: 'absolute',
                bottom: 14,
                left: '50%',
                transform: 'translateX(-50%)',
                padding: '4px 14px',
                borderRadius: 999,
                backgroundColor: color,
                color: '#050a08',
                fontSize: 20,
                fontWeight: 900,
                whiteSpace: 'nowrap',
              }}
            >
              {highlight.label}
            </div>
          ) : null}
        </div>
      );
    }

    case 'stat-slam': {
      return (
        <div
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            transform: `translate(-50%, -50%) scale(${interpolate(pop, [0, 1], [2.1, 1])})`,
            opacity: vis,
            fontSize: 120,
            fontWeight: 900,
            color,
            letterSpacing: -3,
            textShadow: `0 0 42px ${color}, 0 14px 34px rgba(0,0,0,0.9)`,
            pointerEvents: 'none',
            zIndex: 34,
            whiteSpace: 'nowrap',
          }}
        >
          {highlight.label ?? ''}
        </div>
      );
    }

    case 'stamp-hit':
      return (
        <div style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%, -50%)', zIndex: 34 }}>
          <StampOverlay label={highlight.label ?? 'ALERT'} color={color} delayFrames={delayF} rotate={-11} />
        </div>
      );

    default:
      return null;
  }
};

const LayerObject: React.FC<{
  layer: ShotLayer;
  project?: string;
  accent: string;
  shotFrame: number;
  fps: number;
  index: number;
}> = ({ layer, project, accent, shotFrame, fps, index }) => {
  const delayF = Math.round((layer.delaySec ?? 0) * fps);
  if (shotFrame < delayF) return null;

  const localF = shotFrame - delayF;
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.78 },
  });

  let enterTransform = '';
  switch (layer.enter ?? 'pop-in') {
    case 'slide-left':
      enterTransform = `translateX(${interpolate(pop, [0, 1], [-180, 0])}px)`;
      break;
    case 'slide-right':
      enterTransform = `translateX(${interpolate(pop, [0, 1], [180, 0])}px)`;
      break;
    case 'rise-up':
      enterTransform = `translateY(${interpolate(pop, [0, 1], [170, 0])}px)`;
      break;
    case 'drop-in':
      enterTransform = `translateY(${interpolate(pop, [0, 1], [-180, 0])}px)`;
      break;
    case 'zoom-snap':
      enterTransform = `scale(${interpolate(pop, [0, 1], [1.65, 1])})`;
      break;
    case 'pop-in':
    default:
      enterTransform = `scale(${interpolate(pop, [0, 1], [0.35, 1])})`;
      break;
  }

  const floatY = Math.sin(shotFrame * 0.045 + index * 1.4) * 6;
  const src = project
    ? `projects/${project}/assets/motion-graphics/${layer.asset}`
    : layer.asset;
  const size = layer.size ?? 440;
  const scale = layer.scale ?? 1;
  const rot = layer.rotate ?? 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: `translate(-50%, -50%) translate3d(${layer.x ?? 0}px, ${(layer.y ?? 0) + floatY}px, 0) ${enterTransform} rotate(${rot}deg) scale(${scale})`,
        opacity: Math.min(1, pop * 1.5),
        zIndex: layer.zIndex ?? 10 + index,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: size * 0.72,
          height: size * 0.56,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}44 0%, transparent 72%)`,
          filter: 'blur(26px)',
        }}
      />
      <Img
        src={staticFile(src)}
        style={{
          maxWidth: size,
          maxHeight: size,
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          filter: `drop-shadow(0 26px 44px rgba(0,0,0,0.75)) drop-shadow(0 0 22px ${accent}38)`,
        }}
      />
    </div>
  );
};

export const ShotTimelineStage: React.FC<{
  project?: string;
  shots: MotionShot[];
  fallbackAsset?: string;
  defaultMood?: MoodKind;
  accentOverride?: string;
  availableProjectSfx?: Record<string, boolean>;
}> = ({
  project,
  shots,
  fallbackAsset,
  defaultMood,
  accentOverride,
  availableProjectSfx,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeShot =
    shots.find((s) => currentSec >= s.atSec && currentSec < s.endSec) ?? shots[shots.length - 1];

  if (!activeShot) return null;

  const startF = Math.round(activeShot.atSec * fps);
  const endF = Math.round(activeShot.endSec * fps);
  const shotFrame = Math.max(0, frame - startF);
  const shotDurF = Math.max(12, endF - startF);

  const shotAccent = getMoodAccent(activeShot.mood ?? defaultMood, activeShot.accentColor ?? accentOverride);

  const primaryAsset = activeShot.asset ?? activeShot.layers?.[0]?.asset ?? '';
  const resolvedSrc =
    primaryAsset && project
      ? `projects/${project}/assets/motion-graphics/${primaryAsset}`
      : primaryAsset;
  const imgSrc = resolvedSrc || (fallbackAsset ?? '');

  // Shot entrance transition variety
  const enter = spring({ frame: shotFrame, fps, config: { damping: 16, stiffness: 240, mass: 0.7 } });
  let shotTransform = 'none';
  let shotFilter = 'none';
  let flashOp = 0;

  switch (activeShot.transition ?? 'zoom-morph') {
    case 'whip-pan':
      shotTransform = `translateX(${interpolate(enter, [0, 1], [140, 0])}px)`;
      shotFilter = enter < 0.85 ? `blur(${interpolate(enter, [0, 0.85], [10, 0])}px)` : 'none';
      break;
    case 'slide-snap':
      shotTransform = `translateY(${interpolate(enter, [0, 1], [90, 0])}px) scale(${interpolate(enter, [0, 1], [0.94, 1])})`;
      break;
    case 'blur-swap':
      shotTransform = `scale(${interpolate(enter, [0, 1], [1.14, 1])})`;
      shotFilter = enter < 0.9 ? `blur(${interpolate(enter, [0, 0.9], [14, 0])}px)` : 'none';
      break;
    case 'flash-cut':
      shotTransform = `scale(${interpolate(enter, [0, 1], [1.08, 1])})`;
      flashOp = shotFrame < 6 ? (1 - shotFrame / 6) * 0.42 : 0;
      break;
    case 'zoom-morph':
    default:
      shotTransform = `scale(${interpolate(enter, [0, 1], [0.82, 1])})`;
      break;
  }

  return (
    <AbsoluteFill
      style={{
        padding: '130px 44px 270px',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        transform: shotTransform,
        filter: shotFilter,
      }}
    >
      {/* Optional minimal giant stat */}
      {activeShot.heroStat ? (
        <div
          style={{
            position: 'absolute',
            top: 136,
            left: '50%',
            transform: `translateX(-50%) scale(${interpolate(enter, [0, 1], [0.7, 1])})`,
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1,
            color: shotAccent,
            letterSpacing: -2,
            textShadow: `0 0 38px ${shotAccent}88, 0 12px 30px rgba(0,0,0,0.8)`,
            zIndex: 32,
            pointerEvents: 'none',
          }}
        >
          {activeShot.heroStat}
        </div>
      ) : null}

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: activeShot.heroStat ? 880 : 980,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DynamicCameraRig beats={activeShot.cameraBeats} accent={shotAccent}>
          {activeShot.layers && activeShot.layers.length > 0 ? (
            <div style={{ position: 'relative', width: 960, height: 920 }}>
              {activeShot.layers.map((layer, idx) => (
                <LayerObject
                  key={`${layer.asset}-${idx}`}
                  layer={layer}
                  project={project}
                  accent={shotAccent}
                  shotFrame={shotFrame}
                  fps={fps}
                  index={idx}
                />
              ))}
            </div>
          ) : (
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div
                style={{
                  position: 'absolute',
                  width: '78%',
                  height: '66%',
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${shotAccent}52 0%, transparent 72%)`,
                  filter: 'blur(34px)',
                  pointerEvents: 'none',
                }}
              />
              {imgSrc ? (
                <Img
                  src={staticFile(imgSrc)}
                  style={{
                    maxWidth: 920,
                    maxHeight: activeShot.heroStat ? 860 : 960,
                    width: 'auto',
                    height: 'auto',
                    objectFit: 'contain',
                    filter: `drop-shadow(0 32px 54px rgba(0,0,0,0.75)) drop-shadow(0 0 28px ${shotAccent}44)`,
                  }}
                />
              ) : null}
            </div>
          )}
        </DynamicCameraRig>

        {activeShot.highlight ? (
          <HighlightFx
            highlight={activeShot.highlight}
            imageSrc={imgSrc}
            accent={shotAccent}
            shotFrame={shotFrame}
            shotDurationFrames={shotDurF}
            fps={fps}
          />
        ) : null}
      </div>

      {activeShot.stampLabel ? (
        <div style={{ position: 'absolute', right: 64, top: 240, zIndex: 35 }}>
          <StampOverlay label={activeShot.stampLabel} color={shotAccent} delayFrames={8} rotate={-11} />
        </div>
      ) : null}

      <ParticleBurst
        triggerFrame={startF + 10}
        color={shotAccent}
        radius={130}
        style={{ position: 'absolute', left: '50%', top: '48%', zIndex: 32 }}
      />

      {flashOp > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: '#ffffff',
            opacity: flashOp,
            pointerEvents: 'none',
            zIndex: 45,
          }}
        />
      ) : null}

      {/* Project-local synced SFX cues (rendered ONLY when file exists on disk) */}
      {shots.map((sh) => {
        const sfxBase = project ? `projects/${project}/assets/sfx/` : 'assets/sfx/';
        const shStartF = Math.max(0, Math.round(sh.atSec * fps));
        return (
          <React.Fragment key={`sfx-${sh.id}`}>
            {sh.sfxFile && availableProjectSfx?.[sh.sfxFile] ? (
              <Sequence from={shStartF}>
                <Audio
                  src={staticFile(`${sfxBase}${sh.sfxFile}`)}
                  volume={sh.sfxVolume ?? 0.26}
                />
              </Sequence>
            ) : null}
            {sh.layers?.map((layer, lIdx) => {
              if (!layer.sfxFile || !availableProjectSfx?.[layer.sfxFile]) return null;
              const lStartF = Math.max(0, Math.round((sh.atSec + (layer.delaySec ?? 0)) * fps));
              return (
                <Sequence key={`sfx-${sh.id}-l${lIdx}`} from={lStartF}>
                  <Audio
                    src={staticFile(`${sfxBase}${layer.sfxFile}`)}
                    volume={layer.sfxVolume ?? 0.2}
                  />
                </Sequence>
              );
            })}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
