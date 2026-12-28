import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { MG_TOKENS } from '../config';

export type CameraBeat = {
  /** Start time in seconds relative to scene start */
  atSec: number;
  /** Duration of the camera move in seconds */
  durationSec?: number;
  /** Zoom scale (e.g. 1.0 to 1.65) */
  scale?: number;
  /** Pan X offset in px (positive moves camera right -> shifts image left) */
  x?: number;
  /** Pan Y offset in px (positive moves camera down -> shifts image up) */
  y?: number;
  /** 3D camera tilt angles in degrees */
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  /** Optional brief impact shake / flash hit */
  shake?: boolean;
  flash?: boolean;
};

export type FocusHighlight = {
  /** Start time in seconds relative to scene start */
  atSec: number;
  /** End time in seconds relative to scene start */
  endSec?: number;
  /** Highlight center X in percentage of the hero container (0–100) */
  xPct: number;
  /** Highlight center Y in percentage of the hero container (0–100) */
  yPct: number;
  /** Ring radius in px */
  radius?: number;
  /** Optional tiny 1–2 word callout badge (keep ultra-short!) */
  label?: string;
  /** Accent color override */
  color?: string;
};

/**
 * Multi-beat 3D camera rig with smooth spring interpolation between beats,
 * dynamic zoom in/out, coordinate pan, 3D angle sweep, impact shake & glow flash.
 */
export const DynamicCameraRig: React.FC<{
  beats?: CameraBeat[];
  accent?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ beats, accent = MG_TOKENS.solution, style, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Default lively 3-beat motion when a scene doesn't specify custom beats
  const activeBeats: CameraBeat[] =
    beats && beats.length > 0
      ? beats
      : [
          { atSec: 0, durationSec: 0.55, scale: 1.04, x: 0, y: 0, rotateX: 8, rotateY: -6, rotateZ: -1 },
          {
            atSec: Math.max(0.8, (durationInFrames / fps) * 0.36),
            durationSec: 0.5,
            scale: 1.32,
            x: 0,
            y: -14,
            rotateX: 2,
            rotateY: 5,
            rotateZ: 1,
            flash: true,
          },
          {
            atSec: Math.max(1.8, (durationInFrames / fps) * 0.72),
            durationSec: 0.55,
            scale: 1.02,
            x: 0,
            y: 8,
            rotateX: -3,
            rotateY: -4,
            rotateZ: 0,
          },
        ];

  let curScale = 1.0;
  let curX = 0;
  let curY = 0;
  let curRX = 0;
  let curRY = 0;
  let curRZ = 0;
  let shakeAmp = 0;
  let flashOpacity = 0;

  // Start from subtle wide opening
  const initScale = 0.92;
  const initRX = 12;
  const initRY = -8;
  curScale = initScale;
  curRX = initRX;
  curRY = initRY;

  for (let i = 0; i < activeBeats.length; i++) {
    const b = activeBeats[i];
    const startF = Math.round(b.atSec * fps);
    if (frame < startF) continue;

    const durF = Math.max(8, Math.round((b.durationSec ?? 0.5) * fps));
    const progress = spring({
      frame: frame - startF,
      fps,
      durationInFrames: durF,
      config: { damping: 16, stiffness: 160, mass: 0.85 },
    });
    const t = Math.min(1, Math.max(0, progress));

    if (b.scale !== undefined) curScale = interpolate(t, [0, 1], [curScale, b.scale]);
    if (b.x !== undefined) curX = interpolate(t, [0, 1], [curX, b.x]);
    if (b.y !== undefined) curY = interpolate(t, [0, 1], [curY, b.y]);
    if (b.rotateX !== undefined) curRX = interpolate(t, [0, 1], [curRX, b.rotateX]);
    if (b.rotateY !== undefined) curRY = interpolate(t, [0, 1], [curRY, b.rotateY]);
    if (b.rotateZ !== undefined) curRZ = interpolate(t, [0, 1], [curRZ, b.rotateZ]);

    const sinceBeat = frame - startF;
    if (b.shake && sinceBeat >= 0 && sinceBeat < 12) {
      shakeAmp = Math.max(shakeAmp, (1 - sinceBeat / 12) * 14);
    }
    if (b.flash && sinceBeat >= 0 && sinceBeat < 10) {
      flashOpacity = Math.max(flashOpacity, (1 - sinceBeat / 10) * 0.28);
    }
  }

  // Continuous alive breathing drift so no frame ever feels frozen
  const breathY = Math.sin(frame * 0.045) * 6;
  const breathRY = Math.cos(frame * 0.03) * 1.8;
  const shakeX = shakeAmp > 0 ? Math.sin(frame * 3.1) * shakeAmp : 0;
  const shakeY = shakeAmp > 0 ? Math.cos(frame * 3.7) * shakeAmp : 0;

  return (
    <div
      style={{
        perspective: '1300px',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: `translate3d(${curX + shakeX}px, ${curY + breathY + shakeY}px, 0) scale(${curScale}) rotateX(${curRX}deg) rotateY(${curRY + breathRY}deg) rotateZ(${curRZ}deg)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>

      {flashOpacity > 0.01 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 48%, ${accent} 0%, transparent 65%)`,
            opacity: flashOpacity,
            pointerEvents: 'none',
            mixBlendMode: 'screen',
          }}
        />
      ) : null}
    </div>
  );
};

/**
 * Spotlight dim + pulsing glowing reticle ring + ultra-short callout tag
 * locked onto an important part of the hero 3D image.
 */
export const FocusHighlightOverlay: React.FC<{
  highlights?: FocusHighlight[];
  accent?: string;
}> = ({ highlights, accent = MG_TOKENS.solution }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!highlights || highlights.length === 0) return null;

  const currentSec = frame / fps;
  const active = highlights.find((h) => {
    const end = h.endSec ?? h.atSec + 2.2;
    return currentSec >= h.atSec && currentSec < end;
  });
  if (!active) return null;

  const startF = Math.round(active.atSec * fps);
  const endF = Math.round((active.endSec ?? active.atSec + 2.2) * fps);
  const pop = spring({ frame: Math.max(0, frame - startF), fps, config: { damping: 14, stiffness: 260 } });
  const fadeOut = interpolate(frame, [Math.max(startF, endF - 8), endF], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const vis = Math.min(1, pop * 1.4) * fadeOut;

  const color = active.color ?? accent;
  const r = active.radius ?? 96;
  const pulse = 1 + 0.08 * Math.sin((frame - startF) * 0.25);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 25,
        opacity: vis,
      }}
    >
      {/* Dim everything outside the spotlight hole */}
      <div
        style={{
          position: 'absolute',
          inset: -60,
          background: `radial-gradient(circle ${r * 1.45}px at ${active.xPct}% ${active.yPct}%, transparent 0%, transparent 56%, rgba(2, 6, 5, 0.58) 100%)`,
        }}
      />

      {/* Pulsing glowing reticle ring */}
      <div
        style={{
          position: 'absolute',
          left: `${active.xPct}%`,
          top: `${active.yPct}%`,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          border: `4px solid ${color}`,
          boxShadow: `0 0 28px ${color}, inset 0 0 22px ${color}55`,
          transform: `translate(-50%, -50%) scale(${interpolate(pop, [0, 1], [1.6, 1]) * pulse})`,
        }}
      />

      {/* Outer scanning dashed ring */}
      <div
        style={{
          position: 'absolute',
          left: `${active.xPct}%`,
          top: `${active.yPct}%`,
          width: r * 2.42,
          height: r * 2.42,
          borderRadius: '50%',
          border: `2px dashed ${color}aa`,
          transform: `translate(-50%, -50%) rotate(${(frame - startF) * 1.8}deg)`,
        }}
      />

      {/* Ultra-short floating callout pill */}
      {active.label ? (
        <div
          style={{
            position: 'absolute',
            left: `${active.xPct}%`,
            top: `calc(${active.yPct}% - ${r + 36}px)`,
            transform: `translate(-50%, -100%) scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
            padding: '8px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(6, 12, 10, 0.92)',
            border: `2.5px solid ${color}`,
            color: '#ffffff',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1,
            whiteSpace: 'nowrap',
            boxShadow: `0 0 22px ${color}66`,
          }}
        >
          {active.label}
        </div>
      ) : null}
    </div>
  );
};

/**
 * Generic CSS 3D perspective stage with subtle animated sheen sweep.
 */
export const Tilt3DStage: React.FC<{
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  perspective?: number;
  sheen?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  rotateX = 9,
  rotateY = -4,
  rotateZ = 0,
  perspective = 1200,
  sheen = true,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const floatY = Math.sin(frame * 0.045) * 6;
  const microX = rotateX + Math.sin(frame * 0.03) * 1.6;
  const microY = rotateY + Math.cos(frame * 0.028) * 1.8;
  const sheenPos = interpolate(frame % 120, [0, 120], [-120, 220]);

  return (
    <div
      style={{
        perspective: `${perspective}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          transform: `translateY(${floatY}px) rotateX(${microX}deg) rotateY(${microY}deg) rotateZ(${rotateZ}deg)`,
          transformStyle: 'preserve-3d',
          overflow: 'hidden',
        }}
      >
        {children}
        {sheen ? (
          <div
            style={{
              position: 'absolute',
              top: '-40%',
              bottom: '-40%',
              left: `${sheenPos}%`,
              width: '28%',
              background:
                'linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.10) 50%, transparent 100%)',
              pointerEvents: 'none',
            }}
          />
        ) : null}
      </div>
    </div>
  );
};

/**
 * Tilted kinetic stamp overlay (e.g. "WRONG", "FREE", "FIXED") or slash/ban sign.
 */
export const StampOverlay: React.FC<{
  label: string;
  color?: string;
  delayFrames?: number;
  rotate?: number;
  variant?: 'stamp' | 'slash' | 'ban';
  style?: React.CSSProperties;
}> = ({
  label,
  color = MG_TOKENS.problem,
  delayFrames = 14,
  rotate = -11,
  variant = 'stamp',
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slam = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 12, stiffness: 280, mass: 0.7 },
  });

  if (frame < delayFrames) return null;

  if (variant === 'ban') {
    return (
      <div
        style={{
          position: 'relative',
          width: 112,
          height: 112,
          borderRadius: '50%',
          border: `10px solid ${color}`,
          boxShadow: `0 0 28px ${color}66`,
          transform: `scale(${interpolate(slam, [0, 1], [2.2, 1])})`,
          opacity: Math.min(1, slam * 1.6),
          pointerEvents: 'none',
          ...style,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '-10%',
            right: '-10%',
            height: 10,
            backgroundColor: color,
            transform: 'translateY(-50%) rotate(-45deg)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 28px',
        border: `4px solid ${color}`,
        borderRadius: 12,
        color,
        backgroundColor: 'rgba(10, 12, 14, 0.88)',
        boxShadow: `0 0 32px ${color}66`,
        fontSize: 40,
        fontWeight: 900,
        letterSpacing: 4,
        textTransform: 'uppercase',
        transform: `rotate(${rotate}deg) scale(${interpolate(slam, [0, 1], [2.0, 1])})`,
        opacity: Math.min(1, slam * 1.5),
        pointerEvents: 'none',
        ...style,
      }}
    >
      {label}
      {variant === 'slash' ? (
        <div
          style={{
            position: 'absolute',
            left: -8,
            right: -8,
            top: '50%',
            height: 5,
            backgroundColor: color,
            transform: 'translateY(-50%) rotate(-8deg)',
          }}
        />
      ) : null}
    </div>
  );
};

/**
 * Animated SVG pointer cursor with an optional click ripple at clickFrame.
 */
export const AnimatedCursor: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  moveStartFrame?: number;
  moveDurationFrames?: number;
  clickFrame?: number;
  accent?: string;
}> = ({
  fromX,
  fromY,
  toX,
  toY,
  moveStartFrame = 8,
  moveDurationFrames = 26,
  clickFrame = 36,
  accent = MG_TOKENS.solution,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [moveStartFrame, moveStartFrame + moveDurationFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const eased = 1 - Math.pow(1 - progress, 3);
  const x = interpolate(eased, [0, 1], [fromX, toX]);
  const y = interpolate(eased, [0, 1], [fromY, toY]);

  const rippleActive = frame >= clickFrame && frame <= clickFrame + 18;
  const rippleProgress = rippleActive ? (frame - clickFrame) / 18 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        zIndex: 35,
      }}
    >
      {rippleActive ? (
        <div
          style={{
            position: 'absolute',
            left: -24,
            top: -24,
            width: 48,
            height: 48,
            borderRadius: '50%',
            border: `3px solid ${accent}`,
            transform: `scale(${interpolate(rippleProgress, [0, 1], [0.3, 1.9])})`,
            opacity: 1 - rippleProgress,
          }}
        />
      ) : null}
      <svg width={38} height={42} viewBox="0 0 24 28" fill="none">
        <path
          d="M2 2L20 13.5L11.5 15.2L15.8 24.5L12.6 26L8.2 16.8L2 22V2Z"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

const BURST_ANGLES = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);

/**
 * Deterministic radial particle burst (e.g. on delete / success / impact).
 */
export const ParticleBurst: React.FC<{
  triggerFrame: number;
  color?: string;
  radius?: number;
  style?: React.CSSProperties;
}> = ({ triggerFrame, color = MG_TOKENS.solution, radius = 96, style }) => {
  const frame = useCurrentFrame();
  const elapsed = frame - triggerFrame;
  if (elapsed < 0 || elapsed > 26) return null;

  const t = elapsed / 26;
  const eased = 1 - Math.pow(1 - t, 3);

  return (
    <div
      style={{
        position: 'relative',
        width: 0,
        height: 0,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {BURST_ANGLES.map((angle, idx) => {
        const dist = radius * eased * (0.7 + (idx % 3) * 0.22);
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist;
        const size = idx % 2 === 0 ? 10 : 7;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: px - size / 2,
              top: py - size / 2,
              width: size,
              height: size,
              borderRadius: idx % 3 === 0 ? 2 : '50%',
              backgroundColor: idx % 3 === 0 ? MG_TOKENS.warning : color,
              opacity: 1 - t,
              transform: `rotate(${elapsed * 12}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * Floating counter badge (e.g. "-2", "-5", "+100%").
 */
export const CounterBadge: React.FC<{
  value: string;
  color?: string;
  delayFrames?: number;
  style?: React.CSSProperties;
}> = ({ value, color = MG_TOKENS.warning, delayFrames = 10, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < delayFrames) return null;

  const pop = spring({
    frame: frame - delayFrames,
    fps,
    config: { damping: 14, stiffness: 220 },
  });

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8px 18px',
        borderRadius: 999,
        backgroundColor: `${color}22`,
        border: `2px solid ${color}`,
        color,
        fontSize: 28,
        fontWeight: 900,
        boxShadow: `0 0 18px ${color}44`,
        transform: `scale(${interpolate(pop, [0, 1], [0.4, 1])})`,
        opacity: Math.min(1, pop * 1.4),
        ...style,
      }}
    >
      {value}
    </div>
  );
};
