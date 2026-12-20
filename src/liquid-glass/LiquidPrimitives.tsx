import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const LG_GRADIENT = 'linear-gradient(90deg, #7c3aed 0%, #ec4899 52%, #f97316 100%)';
export const LG_GRADIENT_SOFT = 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 55%, #fb923c 100%)';
export const LG_INK = '#111827';
export const LG_MUTED = '#475569';
export const LG_DARK_BG = '#0b061d';

/**
 * Pastel mesh gradient background (Light) or deep contrast violet-navy (Dark),
 * matching the reference Apple / Liquid Glass motion graphics aesthetic.
 */
export const MeshBackground: React.FC<{
  mode?: 'light' | 'dark';
}> = ({ mode = 'light' }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / Math.max(1, durationInFrames);

  if (mode === 'dark') {
    const pulse = 0.22 + Math.sin(frame / 18) * 0.05;
    return (
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 42%, #1d1145 0%, #0b061d 68%, #05020f 100%)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '20%',
            left: '-18%',
            width: 780,
            height: 780,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(124, 58, 237, ${pulse}) 0%, transparent 68%)`,
            filter: 'blur(90px)',
            transform: `translate(${Math.sin(t * Math.PI * 2) * 50}px, ${Math.cos(t * Math.PI * 2) * 40}px)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '10%',
            right: '-16%',
            width: 720,
            height: 720,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(244, 63, 94, 0.22) 0%, transparent 68%)',
            filter: 'blur(95px)',
            transform: `translate(${Math.cos(t * Math.PI * 2) * -40}px, ${Math.sin(t * Math.PI * 2) * 35}px)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  // Light pastel mesh orbs (soft lavender, sky blue, pink, peach)
  const drift1X = Math.sin(frame / 36) * 45;
  const drift1Y = Math.cos(frame / 42) * 35;
  const drift2X = Math.cos(frame / 38) * 40;
  const drift2Y = Math.sin(frame / 32) * 45;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f6f5ff',
        overflow: 'hidden',
      }}
    >
      {/* Top-left lavender orb */}
      <div
        style={{
          position: 'absolute',
          top: -120 + drift1Y,
          left: -140 + drift1X,
          width: 820,
          height: 820,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.52) 0%, rgba(139, 92, 246, 0) 68%)',
          filter: 'blur(65px)',
        }}
      />
      {/* Top-right warm peach orb */}
      <div
        style={{
          position: 'absolute',
          top: -60 - drift2Y * 0.6,
          right: -180 + drift2X,
          width: 680,
          height: 680,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(251, 146, 60, 0.36) 0%, rgba(251, 146, 60, 0) 70%)',
          filter: 'blur(70px)',
        }}
      />
      {/* Mid-right soft pink orb */}
      <div
        style={{
          position: 'absolute',
          top: '36%',
          right: -160 - drift1X * 0.7,
          width: 780,
          height: 780,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244, 114, 182, 0.44) 0%, rgba(244, 114, 182, 0) 68%)',
          filter: 'blur(72px)',
        }}
      />
      {/* Bottom-left sky blue orb */}
      <div
        style={{
          position: 'absolute',
          bottom: -140 + drift2Y,
          left: -160 - drift2X * 0.6,
          width: 860,
          height: 860,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(96, 165, 250, 0.48) 0%, rgba(96, 165, 250, 0) 68%)',
          filter: 'blur(75px)',
        }}
      />
      {/* Subtle inner luminous vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 72%)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Liquid Glass / Frosted card matching the reference UI cards.
 */
export const GlassCard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  dark?: boolean;
}> = ({ children, style, dark = false }) => {
  return (
    <div
      style={{
        background: dark
          ? 'rgba(20, 14, 46, 0.78)'
          : 'linear-gradient(155deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.52) 100%)',
        border: dark
          ? '1.5px solid rgba(167, 139, 250, 0.35)'
          : '2px solid rgba(255, 255, 255, 0.88)',
        boxShadow: dark
          ? '0 28px 70px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.12)'
          : '0 26px 65px rgba(109, 40, 217, 0.14), 0 8px 24px rgba(15, 23, 42, 0.06), inset 0 1.5px 0 rgba(255,255,255,0.95)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRadius: 38,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Signature blur-in + upward stagger headline with optional gradient word.
 */
export const BlurHeadline: React.FC<{
  lines: { text: string; gradient?: boolean }[];
  delayFrames?: number;
  fontSize?: number;
  dark?: boolean;
  align?: 'center' | 'left';
  maxWidth?: number;
}> = ({
  lines,
  delayFrames = 0,
  fontSize = 66,
  dark = false,
  align = 'center',
  maxWidth = 920,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let wordCounter = 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        gap: 6,
        maxWidth,
        textAlign: align,
      }}
    >
      {lines.map((line, lineIdx) => {
        const words = line.text.split(' ').filter(Boolean);
        return (
          <div
            key={lineIdx}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: align === 'center' ? 'center' : 'flex-start',
              gap: '0px 14px',
              lineHeight: 1.24,
            }}
          >
            {words.map((word, wIdx) => {
              const idx = wordCounter++;
              const local = Math.max(0, frame - delayFrames - idx * 3);
              const anim = spring({
                frame: local,
                fps,
                config: { damping: 18, stiffness: 170 },
              });
              const blurPx = interpolate(anim, [0, 1], [12, 0], {
                extrapolateRight: 'clamp',
              });
              const y = interpolate(anim, [0, 1], [26, 0]);
              return (
                <span
                  key={`${lineIdx}-${wIdx}`}
                  style={{
                    display: 'inline-block',
                    fontSize,
                    fontWeight: 800,
                    letterSpacing: -0.6,
                    opacity: Math.min(1, anim * 1.15),
                    transform: `translateY(${y}px)`,
                    filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
                    ...(line.gradient
                      ? {
                          background: LG_GRADIENT,
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          color: 'transparent',
                        }
                      : {
                          color: dark ? '#f8fafc' : LG_INK,
                        }),
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Scene enter/exit wrapper with soft blur dissolve (like the reference video).
 */
export const LiquidTransition: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 19, stiffness: 160 },
  });
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const blurIn = interpolate(enter, [0, 1], [10, 0]);
  const blurOut = exit * 8;
  const blur = blurIn + blurOut;
  const scale = interpolate(enter, [0, 1], [0.96, 1]) - exit * 0.02;
  const opacity = Math.min(enter * 1.2, 1 - exit);

  return (
    <AbsoluteFill
      style={{
        opacity: Math.max(0, Math.min(1, opacity)),
        transform: `scale(${scale})`,
        filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Animated macOS-style pointer cursor that glides to a target and clicks.
 */
export const CursorPointer: React.FC<{
  startFrame: number;
  clickFrame: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}> = ({ startFrame, clickFrame, fromX, fromY, toX, toY }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;

  const move = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  const x = interpolate(move, [0, 1], [fromX, toX]);
  const y = interpolate(move, [0, 1], [fromY, toY]);

  const clickDelta = frame - clickFrame;
  const clickScale =
    clickDelta >= 0 && clickDelta < 10
      ? interpolate(clickDelta, [0, 4, 10], [1, 0.78, 1])
      : 1;
  const rippleOpacity =
    clickDelta >= 0 && clickDelta < 18
      ? interpolate(clickDelta, [0, 18], [0.65, 0])
      : 0;
  const rippleScale =
    clickDelta >= 0 && clickDelta < 18
      ? interpolate(clickDelta, [0, 18], [0.4, 2.2])
      : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${clickScale})`,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {rippleOpacity > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: -18,
            top: -18,
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '3px solid #7c3aed',
            opacity: rippleOpacity,
            transform: `scale(${rippleScale})`,
          }}
        />
      ) : null}
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 3L19 10.5L12.5 12.8L9.8 19.5L5 3Z"
          fill="#ffffff"
          stroke="#111827"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * Tactile iOS/Liquid Glass Toggle Switch.
 */
export const GlassToggle: React.FC<{
  on: boolean;
  progress: number;
  activeColor?: string;
  size?: number;
}> = ({ on, progress, activeColor = '#10b981', size = 1 }) => {
  const width = 128 * size;
  const height = 68 * size;
  const knob = 54 * size;
  const pad = 7 * size;
  const maxX = width - knob - pad * 2;
  const x = pad + (on ? progress : 1 - progress) * maxX;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: 999,
        backgroundColor: on && progress > 0.4 ? activeColor : '#cbd5e1',
        boxShadow:
          on && progress > 0.4
            ? `0 10px 28px ${activeColor}55, inset 0 2px 6px rgba(0,0,0,0.12)`
            : 'inset 0 2px 8px rgba(15,23,42,0.18)',
        transition: 'background-color 0.2s',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: pad,
          left: x,
          width: knob,
          height: knob,
          borderRadius: '50%',
          backgroundColor: '#ffffff',
          boxShadow: '0 6px 16px rgba(15,23,42,0.22)',
        }}
      />
    </div>
  );
};

/**
 * Gentle floating wrapper for hero glass cards.
 */
export const SoftFloat: React.FC<{
  children: React.ReactNode;
  amplitude?: number;
}> = ({ children, amplitude = 8 }) => {
  const frame = useCurrentFrame();
  const y = Math.sin(frame / 26) * amplitude;
  return <div style={{ transform: `translateY(${y}px)` }}>{children}</div>;
};
