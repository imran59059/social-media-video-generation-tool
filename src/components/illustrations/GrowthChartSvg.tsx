import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import type { IllustrationProps } from './WebLayoutSvg';

export const GrowthChartSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barSpring = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const lineProgress = interpolate(frame, [6, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const trendPath = 'M 38 182 L 106 150 L 174 116 L 268 48';
  const evolvedLine = evolvePath(lineProgress, trendPath);

  const bars = [
    { x: 46, h: 48 },
    { x: 108, h: 82 },
    { x: 170, h: 118 },
    { x: 232, h: 162 },
  ];

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Grid baseline */}
      <line x1="28" y1="220" x2="292" y2="220" stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
      <line x1="28" y1="155" x2="292" y2="155" stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} strokeDasharray="4 4" />
      <line x1="28" y1="90" x2="292" y2="90" stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} strokeDasharray="4 4" />

      {/* Bars */}
      {bars.map((b, idx) => {
        const height = b.h * barSpring;
        return (
          <rect
            key={idx}
            x={b.x}
            y={220 - height}
            width="38"
            height={height}
            rx="10"
            fill={idx === bars.length - 1 ? accentColor : `${accentColor}44`}
          />
        );
      })}

      {/* Rising trend line */}
      <path
        d={trendPath}
        stroke="#10b981"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={evolvedLine.strokeDasharray}
        strokeDashoffset={evolvedLine.strokeDashoffset}
      />

      {/* Glowing endpoint */}
      <circle
        cx="268"
        cy="48"
        r={10 * lineProgress}
        fill="#10b981"
        stroke="#ffffff"
        strokeWidth={3}
      />
    </svg>
  );
};
