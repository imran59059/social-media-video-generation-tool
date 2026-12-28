import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PAPER_VOX_TOKENS } from '../config';

/**
 * Textured newsprint / graph-paper background (Light) or dark editorial charcoal (Dark).
 */
export const PaperBackground: React.FC<{
  mode?: 'light' | 'dark';
}> = ({ mode = 'light' }) => {
  const frame = useCurrentFrame();
  // Subtle 6-fps stop-motion texture shift for authentic paper feel
  const jitterStep = Math.floor(frame / 5);
  const bgX = (jitterStep % 3) * 1.5;
  const bgY = ((jitterStep + 1) % 3) * 1.5;

  const isDark = mode === 'dark';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isDark ? PAPER_VOX_TOKENS.darkPaperBg : PAPER_VOX_TOKENS.paperBg,
        overflow: 'hidden',
      }}
    >
      {/* Graph-paper lines */}
      <AbsoluteFill
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(28,25,23,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(28,25,23,0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          transform: `translate(${bgX}px, ${bgY}px)`,
        }}
      />

      {/* Subtle paper grain overlay */}
      <svg
        width="1080"
        height="1920"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: isDark ? 0.08 : 0.12,
          pointerEvents: 'none',
        }}
      >
        <filter id="voxPaperNoise">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="1080" height="1920" filter="url(#voxPaperNoise)" />
      </svg>

      {/* Soft editorial vignette */}
      <AbsoluteFill
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 45%, transparent 48%, rgba(0,0,0,0.45) 100%)'
            : 'radial-gradient(circle at 50% 45%, transparent 55%, rgba(168,148,120,0.22) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Masking tape strip for pinning paper cutouts.
 */
export const TapeStrip: React.FC<{
  rotate?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({ rotate = -3, width = 160, style }) => (
  <div
    style={{
      width,
      height: 36,
      background: PAPER_VOX_TOKENS.tapeBg,
      borderLeft: '2px dashed rgba(120, 113, 108, 0.35)',
      borderRight: '2px dashed rgba(120, 113, 108, 0.35)',
      boxShadow: '0 3px 8px rgba(28, 25, 23, 0.12)',
      transform: `rotate(${rotate}deg)`,
      ...style,
    }}
  />
);

/**
 * Tactile paper cutout card with hard ink border and offset editorial shadow.
 */
export const PaperCutoutCard: React.FC<{
  children: React.ReactNode;
  tiltDeg?: number;
  tape?: boolean;
  kraft?: boolean;
  dark?: boolean;
  style?: React.CSSProperties;
}> = ({ children, tiltDeg = 0, tape = false, kraft = false, dark = false, style }) => {
  return (
    <div
      style={{
        position: 'relative',
        backgroundColor: dark
          ? '#292524'
          : kraft
            ? PAPER_VOX_TOKENS.kraftCard
            : PAPER_VOX_TOKENS.whiteCard,
        border: dark ? '2.5px solid #e7e5e4' : `2.5px solid ${PAPER_VOX_TOKENS.ink}`,
        boxShadow: dark
          ? '10px 10px 0px rgba(0,0,0,0.65)'
          : `10px 10px 0px ${PAPER_VOX_TOKENS.ink}`,
        borderRadius: 12,
        transform: `rotate(${tiltDeg}deg)`,
        ...style,
      }}
    >
      {tape ? (
        <TapeStrip
          rotate={tiltDeg >= 0 ? -4 : 4}
          style={{
            position: 'absolute',
            top: -18,
            left: '50%',
            marginLeft: -80,
            zIndex: 5,
          }}
        />
      ) : null}
      {children}
    </div>
  );
};

/**
 * Marker-pen highlight sweep behind key words (Vox signature).
 */
export const HighlighterSpan: React.FC<{
  children: React.ReactNode;
  color?: string;
  delayFrames?: number;
  textColor?: string;
}> = ({
  children,
  color = PAPER_VOX_TOKENS.yellowMarker,
  delayFrames = 6,
  textColor = PAPER_VOX_TOKENS.ink,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sweep = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 18, stiffness: 150 },
  });

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        padding: '10px 18px 8px',
        color: textColor,
        lineHeight: 1.4,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: 0,
          top: '4%',
          bottom: '4%',
          width: `${Math.min(100, sweep * 100)}%`,
          backgroundColor: color,
          borderRadius: 8,
          zIndex: 0,
          transform: 'rotate(-0.6deg)',
        }}
      />
      <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
    </span>
  );
};

/**
 * Bold editorial headline with optional highlighter sweep.
 */
export const PaperHeadline: React.FC<{
  lines: { text: string; highlight?: string; highlightColor?: string }[];
  fontSize?: number;
  dark?: boolean;
  delayFrames?: number;
}> = ({ lines, fontSize = 64, dark = false, delayFrames = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping: 16, stiffness: 170 },
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        textAlign: 'center',
        maxWidth: 920,
        opacity: Math.min(1, enter * 1.2),
        transform: `translateY(${interpolate(enter, [0, 1], [22, 0])}px)`,
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontSize,
            fontWeight: 900,
            lineHeight: 1.22,
            letterSpacing: -0.5,
            color: dark ? '#fafaf9' : PAPER_VOX_TOKENS.ink,
          }}
        >
          {line.highlight ? (
            <HighlighterSpan
              color={line.highlightColor ?? PAPER_VOX_TOKENS.yellowMarker}
              delayFrames={delayFrames + 8 + i * 6}
              textColor={PAPER_VOX_TOKENS.ink}
            >
              {line.text}
            </HighlighterSpan>
          ) : (
            line.text
          )}
        </div>
      ))}
    </div>
  );
};

/**
 * Tactile paper scene transition supporting multiple TransitionKind presets.
 */
export const PaperTransition: React.FC<{
  children: React.ReactNode;
  transition?: 'scale-pop' | 'slide-up' | 'slide-left' | 'blur-in' | 'fade';
}> = ({ children, transition = 'slide-up' }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 195 } });
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const opacity = Math.min(enter * 1.25, 1 - exit);

  let transform = '';
  let filter: string | undefined;

  switch (transition) {
    case 'scale-pop':
      transform = `scale(${interpolate(enter, [0, 1], [0.88, 1]) - exit * 0.04}) rotate(${interpolate(enter, [0, 1], [-1.2, 0])}deg)`;
      break;
    case 'slide-left':
      transform = `translateX(${interpolate(enter, [0, 1], [90, 0]) - exit * 50}px) rotate(${interpolate(enter, [0, 1], [1.4, 0])}deg)`;
      break;
    case 'blur-in':
      transform = `scale(${interpolate(enter, [0, 1], [1.05, 1])})`;
      filter = `blur(${interpolate(enter, [0, 1], [10, 0]) + exit * 4}px)`;
      break;
    case 'fade':
      transform = `scale(${1 - exit * 0.02})`;
      break;
    case 'slide-up':
    default:
      transform = `translateY(${interpolate(enter, [0, 1], [34, 0]) - exit * 22}px)`;
      break;
  }

  // Subtle torn archival paper wipe across the frame on scene entrances
  const wipeX = interpolate(enter, [0, 1], [0, 118]);

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform,
        filter,
      }}
    >
      {children}
      {enter < 0.96 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${wipeX}%`,
            width: '100%',
            backgroundColor: '#efe6d3',
            boxShadow: '-14px 0 32px rgba(45, 34, 20, 0.25)',
            borderLeft: '6px dashed rgba(120, 102, 74, 0.22)',
            pointerEvents: 'none',
            zIndex: 60,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
