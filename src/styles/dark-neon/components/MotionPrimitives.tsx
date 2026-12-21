import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TransitionKind } from '../../../types/project';

/**
 * Wraps a hero element with deterministic continuous subtle motion:
 * - gentle float + micro 3D tilt
 * - calm breathing rhythm (no harsh bouncing or shaking)
 */
export const FloatingStage: React.FC<{
  children: React.ReactNode;
  floatAmplitude?: number;
  tiltDeg?: number;
}> = ({ children, floatAmplitude = 6, tiltDeg = 1.6 }) => {
  const frame = useCurrentFrame();

  // Gentle sine wave (~2.5s cycle at 30fps)
  const phase = frame / 22;
  const floatY = Math.sin(phase) * floatAmplitude;
  const rotateY = Math.sin(phase * 0.7) * tiltDeg;
  const rotateX = Math.cos(phase * 0.5) * (tiltDeg * 0.6);

  return (
    <div
      style={{
        transform: `perspective(1200px) translateY(${floatY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
};

/**
 * Slow cinematic camera drift (1.0 -> 1.035) across a scene or beat.
 */
export const CameraDrift: React.FC<{
  children: React.ReactNode;
  maxScale?: number;
}> = ({ children, maxScale = 1.035 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1, maxScale], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ transform: `scale(${scale})` }}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Staggered kinetic text reveal (word-by-word) with optional highlight word.
 */
export const KineticHeadline: React.FC<{
  text: string;
  highlightWord?: string;
  accentColor: string;
  fontSize?: number;
  delayFrames?: number;
}> = ({ text, highlightWord, accentColor, fontSize = 68, delayFrames = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(' ').filter(Boolean);

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '8px 16px',
        fontSize,
        fontWeight: 900,
        lineHeight: 1.18,
        color: '#ffffff',
        textAlign: 'center',
      }}
    >
      {words.map((word, idx) => {
        const wordAnim = spring({
          frame: Math.max(0, frame - delayFrames - idx * 2),
          fps,
          config: { damping: 16, stiffness: 180 },
        });
        const isHighlighted = highlightWord
          ? word.toLowerCase().includes(highlightWord.toLowerCase())
          : false;

        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              opacity: wordAnim,
              transform: `translateY(${interpolate(wordAnim, [0, 1], [22, 0])}px)`,
              color: isHighlighted ? accentColor : '#ffffff',
              textDecoration: isHighlighted ? 'underline' : 'none',
              textDecorationThickness: isHighlighted ? '5px' : undefined,
              textUnderlineOffset: isHighlighted ? '8px' : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Varied enter/exit transitions for scenes so not every scene uses the same fade.
 */
export const TransitionWrapper: React.FC<{
  children: React.ReactNode;
  kind?: TransitionKind;
}> = ({ children, kind = 'scale-pop' }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  const exitProgress = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const opacity = Math.min(enter, 1 - exitProgress);
  let transform = 'none';
  let filter = 'none';

  switch (kind) {
    case 'scale-pop': {
      const scale = interpolate(enter, [0, 1], [0.92, 1]) - exitProgress * 0.04;
      transform = `scale(${scale})`;
      break;
    }
    case 'slide-up': {
      const y = interpolate(enter, [0, 1], [48, 0]) - exitProgress * 28;
      transform = `translateY(${y}px)`;
      break;
    }
    case 'slide-left': {
      const x = interpolate(enter, [0, 1], [60, 0]) - exitProgress * 40;
      transform = `translateX(${x}px)`;
      break;
    }
    case 'blur-in': {
      const blur = interpolate(enter, [0, 1], [8, 0]) + exitProgress * 4;
      const scale = interpolate(enter, [0, 1], [0.97, 1]);
      transform = `scale(${scale})`;
      filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      break;
    }
    case 'fade':
    default:
      break;
  }

  return (
    <AbsoluteFill style={{ opacity, transform, filter }}>
      {children}
    </AbsoluteFill>
  );
};
