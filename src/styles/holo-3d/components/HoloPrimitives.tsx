import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { HOLO_3D_TOKENS } from '../config';

/**
 * Deep atmospheric 3D holographic projector stage with:
 * - Scrolling perspective grid floor
 * - Upward projector cone glow
 * - Floating light particles
 * - Subtle HUD scanlines
 */
export const HoloStageBackground: React.FC<{ isProblem?: boolean }> = ({
  isProblem = false,
}) => {
  const frame = useCurrentFrame();
  const accent = isProblem ? HOLO_3D_TOKENS.coral : HOLO_3D_TOKENS.cyan;
  const secondary = isProblem ? HOLO_3D_TOKENS.gold : HOLO_3D_TOKENS.teal;
  const gridShift = (frame * 2.4) % 90;

  const particles = Array.from({ length: 24 }).map((_, i) => {
    const seedX = ((i * 197) % 1000) + 40;
    const speed = 1.1 + (i % 5) * 0.45;
    const y = 1920 - (((frame * speed + i * 163) % 2100));
    const size = 3 + (i % 4) * 2;
    const opacity = interpolate(y, [100, 500, 1500, 1900], [0, 0.75, 0.85, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const color = i % 3 === 0 ? HOLO_3D_TOKENS.gold : accent;
    return { x: seedX, y, size, opacity, color };
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 78%, ${accent}2e 0%, ${HOLO_3D_TOKENS.bgMid} 42%, ${HOLO_3D_TOKENS.bgDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Projector glow orb at bottom center */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: -140,
          width: 960,
          height: 560,
          transform: 'translateX(-50%)',
          background: `radial-gradient(ellipse at center, ${accent}55 0%, ${secondary}22 38%, transparent 72%)`,
          filter: 'blur(36px)',
        }}
      />

      {/* Ambient top glow */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: -120,
          width: 820,
          height: 420,
          transform: 'translateX(-50%)',
          background: `radial-gradient(ellipse at center, ${HOLO_3D_TOKENS.gold}1f 0%, transparent 68%)`,
          filter: 'blur(42px)',
        }}
      />

      {/* True 3D perspective floor grid */}
      <div
        style={{
          position: 'absolute',
          left: -260,
          right: -260,
          bottom: -120,
          height: 760,
          perspective: 720,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: 'rotateX(68deg)',
            transformOrigin: 'center bottom',
            backgroundImage: `
              linear-gradient(${accent}38 1.5px, transparent 1.5px),
              linear-gradient(90deg, ${accent}38 1.5px, transparent 1.5px)
            `,
            backgroundSize: '90px 90px',
            backgroundPosition: `0px ${gridShift}px`,
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 88%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, transparent 88%)',
          }}
        />
      </div>

      {/* Subtle floating light dust particles */}
      {particles.map((p, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            backgroundColor: p.color,
            boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
            opacity: p.opacity * 0.75,
          }}
        />
      ))}

      {/* Subtle scanline texture */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 1px, transparent 1px, transparent 5px)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 3D floating holographic glass card with HUD corner brackets and light shimmer.
 */
export const HoloGlassCard: React.FC<{
  children: React.ReactNode;
  accent?: string;
  rotateX?: number;
  rotateY?: number;
  floatPhase?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  accent = HOLO_3D_TOKENS.cyan,
  rotateX = 0,
  rotateY = 0,
  floatPhase = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const driftY = Math.sin(frame / 22 + floatPhase) * 7;
  const driftRotY = rotateY + Math.sin(frame / 36 + floatPhase) * 2.2;
  const shimmerX = ((frame * 1.6 + floatPhase * 50) % 240) - 70;

  const bracket = (pos: React.CSSProperties) => (
    <div
      style={{
        position: 'absolute',
        width: 22,
        height: 22,
        borderColor: accent,
        pointerEvents: 'none',
        ...pos,
      }}
    />
  );

  return (
    <div
      style={{
        position: 'relative',
        backgroundColor: HOLO_3D_TOKENS.glassBg,
        border: `1.5px solid ${accent}99`,
        borderRadius: 18,
        boxShadow: `0 0 28px ${accent}33, inset 0 0 26px ${accent}1a, 0 24px 50px rgba(0,0,0,0.55)`,
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        transform: `perspective(1200px) translateY(${driftY}px) rotateX(${rotateX}deg) rotateY(${driftRotY}deg)`,
        transformStyle: 'preserve-3d',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Sweeping hologram shimmer */}
      <div
        style={{
          position: 'absolute',
          top: -60,
          bottom: -60,
          left: `${shimmerX}%`,
          width: 110,
          background: `linear-gradient(90deg, transparent, ${accent}22, transparent)`,
          transform: 'skewX(-20deg)',
          pointerEvents: 'none',
        }}
      />
      {/* HUD corner brackets */}
      {bracket({ top: 0, left: 0, borderTop: `3.5px solid ${accent}`, borderLeft: `3.5px solid ${accent}`, borderTopLeftRadius: 14 })}
      {bracket({ top: 0, right: 0, borderTop: `3.5px solid ${accent}`, borderRight: `3.5px solid ${accent}`, borderTopRightRadius: 14 })}
      {bracket({ bottom: 0, left: 0, borderBottom: `3.5px solid ${accent}`, borderLeft: `3.5px solid ${accent}`, borderBottomLeftRadius: 14 })}
      {bracket({ bottom: 0, right: 0, borderBottom: `3.5px solid ${accent}`, borderRight: `3.5px solid ${accent}`, borderBottomRightRadius: 14 })}

      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
};

/**
 * Animated energy beams converging from bottom projector hub to upper target coordinates.
 */
export const HoloEnergyBeams: React.FC<{
  targets: { x: number; y: number }[];
  accent?: string;
  startX?: number;
  startY?: number;
}> = ({ targets, accent = HOLO_3D_TOKENS.cyan, startX = 540, startY = 1280 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
    >
      <defs>
        <filter id="holoBeamGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {targets.map((t, i) => {
        const cx1 = startX;
        const cy1 = startY - 220;
        const cx2 = t.x;
        const cy2 = t.y + 180;
        const d = `M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${t.x} ${t.y}`;
        const dashOffset = interpolate(reveal, [0, 1], [900, 0]);
        const pulsePos = (frame * 0.018 + i * 0.27) % 1;
        const px =
          Math.pow(1 - pulsePos, 3) * startX +
          3 * Math.pow(1 - pulsePos, 2) * pulsePos * cx1 +
          3 * (1 - pulsePos) * Math.pow(pulsePos, 2) * cx2 +
          Math.pow(pulsePos, 3) * t.x;
        const py =
          Math.pow(1 - pulsePos, 3) * startY +
          3 * Math.pow(1 - pulsePos, 2) * pulsePos * cy1 +
          3 * (1 - pulsePos) * Math.pow(pulsePos, 2) * cy2 +
          Math.pow(pulsePos, 3) * t.y;
        const beamColor = i % 2 === 1 ? HOLO_3D_TOKENS.gold : accent;

        return (
          <g key={i} filter="url(#holoBeamGlow)">
            <path
              d={d}
              fill="none"
              stroke={beamColor}
              strokeWidth={3}
              strokeOpacity={0.65}
              strokeDasharray={900}
              strokeDashoffset={dashOffset}
            />
            <circle cx={px} cy={py} r={7} fill="#ffffff" />
            <circle cx={px} cy={py} r={14} fill={beamColor} fillOpacity={0.45} />
            <circle cx={t.x} cy={t.y} r={8} fill={beamColor} fillOpacity={0.9} />
          </g>
        );
      })}

      {/* Core emitter node */}
      <circle cx={startX} cy={startY} r={18} fill={accent} fillOpacity={0.35} filter="url(#holoBeamGlow)" />
      <circle cx={startX} cy={startY} r={8} fill="#ffffff" />
    </svg>
  );
};

/**
 * Animated circular HUD Ring Gauge (like the 87% Signal Weight ring in Ref Video 2).
 */
export const HoloRingGauge: React.FC<{
  value: number;
  label: string;
  size?: number;
  accent?: string;
}> = ({ value, label, size = 250, accent = HOLO_3D_TOKENS.cyan }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 20, stiffness: 90 } });
  const r = size / 2 - 24;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - (Math.min(100, Math.max(0, value)) / 100) * prog);
  const shown = Math.round(value * prog);
  const rot = frame * 0.9;

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
        {/* Rotating outer reticle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r + 14}
          fill="none"
          stroke={HOLO_3D_TOKENS.gold}
          strokeOpacity={0.55}
          strokeWidth={2}
          strokeDasharray="10 14"
          transform={`rotate(${rot} ${size / 2} ${size / 2})`}
        />
        {/* Track */}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`${accent}2a`} strokeWidth={14} />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={accent}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dash}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: `drop-shadow(0 0 12px ${accent})` }}
        />
      </svg>
      <div style={{ textAlign: 'center', zIndex: 2 }}>
        <div style={{ fontSize: size * 0.24, fontWeight: 900, color: '#ffffff', textShadow: `0 0 18px ${accent}` }}>
          {shown}%
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, color: HOLO_3D_TOKENS.textMuted, maxWidth: size * 0.65, lineHeight: 1.2 }}>
          {label}
        </div>
      </div>
    </div>
  );
};

/**
 * Animated 6-axis hexagonal radar chart (inspired by Ref Video 2).
 */
export const HoloRadarChart: React.FC<{
  size?: number;
  accent?: string;
  values?: number[];
  labels?: string[];
}> = ({
  size = 380,
  accent = HOLO_3D_TOKENS.cyan,
  values = [0.85, 0.72, 0.9, 0.64, 0.78, 0.88],
  labels = ['R', 'I', 'A', 'S', 'E', 'C'],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 100 } });
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 48;

  const pt = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / 6 - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const poly = (ratios: number[]) =>
    ratios.map((r, i) => pt(i, r).join(',')).join(' ');

  return (
    <svg width={size} height={size}>
      {[0.33, 0.66, 1].map((ring, rIdx) => (
        <polygon
          key={rIdx}
          points={poly(Array(6).fill(ring))}
          fill="none"
          stroke={HOLO_3D_TOKENS.gold}
          strokeOpacity={0.35}
          strokeWidth={1.5}
        />
      ))}
      {Array.from({ length: 6 }).map((_, i) => {
        const [x, y] = pt(i, 1);
        const [lx, ly] = pt(i, 1.18);
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke={`${accent}66`} strokeWidth={1.5} />
            <text
              x={lx}
              y={ly + 7}
              fill={HOLO_3D_TOKENS.textMain}
              fontSize={22}
              fontWeight={800}
              textAnchor="middle"
            >
              {labels[i]}
            </text>
          </g>
        );
      })}
      <polygon
        points={poly(values.map((v) => v * grow))}
        fill={`${accent}44`}
        stroke={accent}
        strokeWidth={3}
        style={{ filter: `drop-shadow(0 0 14px ${accent})` }}
      />
      {values.map((v, i) => {
        const [x, y] = pt(i, v * grow);
        return <circle key={i} cx={x} cy={y} r={6} fill={HOLO_3D_TOKENS.gold} style={{ filter: `drop-shadow(0 0 8px ${HOLO_3D_TOKENS.gold})` }} />;
      })}
    </svg>
  );
};

export const HoloHeadline: React.FC<{
  text: string;
  accent?: string;
  fontSize?: number;
}> = ({ text, accent = HOLO_3D_TOKENS.cyan, fontSize = 54 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const barW = interpolate(enter, [0, 1], [0, 100]);

  return (
    <div
      style={{
        textAlign: 'center',
        maxWidth: 920,
        opacity: Math.min(1, enter * 1.3),
        transform: `translateY(${interpolate(enter, [0, 1], [22, 0])}px)`,
        zIndex: 5,
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 900,
          lineHeight: 1.24,
          color: '#ffffff',
          textShadow: `0 0 24px ${accent}99, 0 4px 16px rgba(0,0,0,0.8)`,
        }}
      >
        {text}
      </div>
      <div
        style={{
          height: 4,
          width: `${barW * 0.45}%`,
          margin: '14px auto 0',
          borderRadius: 99,
          background: `linear-gradient(90deg, transparent, ${accent}, ${HOLO_3D_TOKENS.gold}, transparent)`,
          boxShadow: `0 0 16px ${accent}`,
        }}
      />
    </div>
  );
};

export const HoloTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const scale = interpolate(enter, [0, 1], [0.92, 1]) * interpolate(exit, [0, 1], [1.04, 1]);

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(enter * 1.3, exit),
        transform: `perspective(1400px) scale(${scale})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
