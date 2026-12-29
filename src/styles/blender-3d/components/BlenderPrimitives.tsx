import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BLENDER_3D_TOKENS } from '../config';

/**
 * Dark studio cyclorama backdrop with moody 3-point rim glow and perspective floor grid.
 */
export const BlenderStageBackdrop: React.FC<{ accent: string }> = ({ accent }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 75) * 40;
  const driftY = Math.cos(frame / 95) * 28;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 34%, ${BLENDER_3D_TOKENS.bgMid} 0%, ${BLENDER_3D_TOKENS.bgDeep} 72%)`,
        overflow: 'hidden',
      }}
    >
      {/* Key rim light */}
      <div
        style={{
          position: 'absolute',
          top: -180 + driftY,
          left: '50%',
          transform: `translateX(${-50 + driftX * 0.25}%)`,
          width: 980,
          height: 680,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}30 0%, transparent 68%)`,
          filter: 'blur(36px)',
        }}
      />

      {/* Subtle floor bounce light */}
      <div
        style={{
          position: 'absolute',
          bottom: -260,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 1120,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}1f 0%, transparent 70%)`,
          filter: 'blur(42px)',
        }}
      />

      {/* Studio perspective floor grid */}
      <div
        style={{
          position: 'absolute',
          left: '-30%',
          right: '-30%',
          bottom: -140,
          height: 680,
          transform: 'perspective(900px) rotateX(68deg)',
          transformOrigin: 'center bottom',
          backgroundImage: `
            linear-gradient(to right, rgba(148, 163, 184, 0.14) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148, 163, 184, 0.14) 1px, transparent 1px)
          `,
          backgroundSize: '84px 84px',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 10%, transparent 88%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 10%, transparent 88%)',
        }}
      />

      {/* Cinematic vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 52%, rgba(2, 5, 10, 0.72) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Smooth spring-based scene entrance & subtle fade out for transitions between 3D clips.
 */
export const BlenderTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.9 },
  });

  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 8), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const scale = interpolate(enter, [0, 1], [0.96, 1]);
  const opacity = Math.min(1, enter * 1.4) * fadeOut;

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `scale(${scale})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Smoked-glass studio panel for labels, fallbacks, and compact 3D scene callouts.
 */
export const BlenderGlassPanel: React.FC<{
  accent: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ accent, children, style }) => (
  <div
    style={{
      backgroundColor: BLENDER_3D_TOKENS.glassBg,
      border: `1.5px solid ${accent}55`,
      boxShadow: `0 24px 64px rgba(0, 0, 0, 0.52), 0 0 32px ${accent}1f, inset 0 1px 0 rgba(255,255,255,0.08)`,
      backdropFilter: 'blur(18px)',
      borderRadius: 28,
      ...style,
    }}
  >
    {children}
  </div>
);
