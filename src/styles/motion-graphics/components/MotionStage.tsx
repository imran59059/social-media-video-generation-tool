import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TransitionKind } from '../../../types/project';
import { MG_TOKENS } from '../config';

const AMBIENT_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: (i * 113 + 71) % 100,
  y: (i * 67 + 23) % 100,
  size: 2 + (i % 4),
  speed: 0.35 + (i % 5) * 0.14,
  phase: i * 1.17,
}));

export const MotionStageBackground: React.FC<{
  accent: string;
  ghostNumber?: string;
}> = ({ accent, ghostNumber }) => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.45) % 80;
  const glowPulse = 0.22 + 0.08 * Math.sin(frame * 0.05);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: MG_TOKENS.bgDeep,
        overflow: 'hidden',
      }}
    >
      {/* Radial charcoal + subtle mood corner glow */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(ellipse 68% 58% at 50% 42%, ${MG_TOKENS.bgCharcoal} 0%, ${MG_TOKENS.bgDeep} 76%),
            radial-gradient(circle at 12% 14%, ${accent}${Math.round(glowPulse * 255)
              .toString(16)
              .padStart(2, '0')} 0%, transparent 46%),
            radial-gradient(circle at 88% 82%, ${accent}22 0%, transparent 44%)
          `,
        }}
      />

      {/* 3D Perspective floor grid */}
      <div
        style={{
          position: 'absolute',
          left: '-35%',
          right: '-35%',
          bottom: '-18%',
          height: '62%',
          perspective: '780px',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: 'rotateX(68deg)',
            transformOrigin: 'center top',
            backgroundImage: `
              linear-gradient(to right, ${accent}26 1px, transparent 1px),
              linear-gradient(to bottom, ${accent}26 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
            backgroundPosition: `0px ${drift}px`,
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 28%, black 85%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 28%, black 85%, transparent 100%)',
          }}
        />
      </div>

      {/* Subtle ambient particles */}
      {AMBIENT_PARTICLES.map((p) => {
        const yOffset = Math.sin(frame * 0.025 * p.speed + p.phase) * 18;
        const opacity = 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(frame * 0.04 + p.phase));
        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              backgroundColor: p.id % 3 === 0 ? accent : '#e2e8f0',
              opacity,
              transform: `translateY(${yOffset}px)`,
              boxShadow: p.id % 3 === 0 ? `0 0 8px ${accent}` : 'none',
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Giant ghost chapter number */}
      {ghostNumber ? (
        <div
          style={{
            position: 'absolute',
            right: 40,
            top: 90,
            fontSize: 280,
            fontWeight: 900,
            lineHeight: 0.85,
            letterSpacing: -10,
            color: 'transparent',
            WebkitTextStroke: `2px ${accent}2a`,
            opacity: 0.85,
            pointerEvents: 'none',
            userSelect: 'none',
            transform: `translateY(${Math.sin(frame * 0.03) * 6}px)`,
          }}
        >
          {ghostNumber}
        </div>
      ) : null}

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 82% 82% at 50% 50%, transparent 58%, rgba(0,0,0,0.68) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

export const PersistentHud: React.FC<{
  currentIndex: number;
  totalCount: number;
  accent: string;
  brandLabel?: string;
}> = ({ currentIndex, totalCount, accent, brandLabel }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));

  const pad = (n: number) => String(Math.max(1, n)).padStart(2, '0');

  return (
    <>
      {/* Top edge thin progress bar (orange -> green) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          backgroundColor: 'rgba(255,255,255,0.08)',
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${MG_TOKENS.warning} 0%, ${MG_TOKENS.solution} 100%)`,
            boxShadow: `0 0 14px ${MG_TOKENS.solution}88`,
          }}
        />
      </div>

      {/* Top-left pill badge: 01 / 03 */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 48,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          zIndex: 40,
        }}
      >
        <div
          style={{
            padding: '8px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(10, 18, 15, 0.85)',
            border: `1.5px solid ${accent}88`,
            boxShadow: `0 0 18px ${accent}33`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 1.5,
            color: MG_TOKENS.textMain,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: accent,
              boxShadow: `0 0 10px ${accent}`,
            }}
          />
          <span>{pad(currentIndex + 1)}</span>
          <span style={{ opacity: 0.45 }}>/</span>
          <span style={{ opacity: 0.65 }}>{pad(Math.max(1, totalCount))}</span>
        </div>

        {brandLabel ? (
          <div
            style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 1.6,
              textTransform: 'uppercase',
              color: MG_TOKENS.textMuted,
            }}
          >
            {brandLabel}
          </div>
        ) : null}
      </div>
    </>
  );
};

export const MotionTransition: React.FC<{
  kind?: TransitionKind;
  children: React.ReactNode;
}> = ({ kind = 'scale-pop', children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 210, mass: 0.7 },
  });

  const exitStart = Math.max(1, durationInFrames - 8);
  const exit = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  let transform = 'none';
  let filter = 'none';

  switch (kind) {
    case 'slide-left':
      transform = `translateX(${interpolate(enter, [0, 1], [68, 0])}px)`;
      break;
    case 'slide-up':
      transform = `translateY(${interpolate(enter, [0, 1], [48, 0])}px)`;
      break;
    case 'blur-in': {
      const blur = interpolate(enter, [0, 1], [12, 0]);
      const sc = interpolate(enter, [0, 1], [1.06, 1]);
      transform = `scale(${sc})`;
      filter = blur > 0.2 ? `blur(${blur}px)` : 'none';
      break;
    }
    case 'fade':
      transform = 'none';
      break;
    case 'scale-pop':
    default:
      transform = `scale(${interpolate(enter, [0, 1], [0.92, 1])})`;
      break;
  }

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, enter * 1.35) * exit,
        transform,
        filter,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
