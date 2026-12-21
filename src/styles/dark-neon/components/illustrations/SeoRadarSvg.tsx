import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { IllustrationProps } from './WebLayoutSvg';

export const SeoRadarSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const baseSpring = spring({ frame, fps, config: { damping: 15, stiffness: 150 } });
  const radarRadius = interpolate(frame % 45, [0, 45], [22, 110]);
  const radarOpacity = interpolate(frame % 45, [0, 45], [0.7, 0]);

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Pulsing radar rings */}
      <circle
        cx="160"
        cy="135"
        r={radarRadius}
        stroke={accentColor}
        strokeWidth={2.5}
        opacity={radarOpacity}
      />
      <circle
        cx="160"
        cy="135"
        r="76"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={1.5}
        strokeDasharray="5 5"
      />

      {/* Search bar */}
      <g transform={`translate(34, 40)`} opacity={baseSpring}>
        <rect
          x="0"
          y="0"
          width="252"
          height="48"
          rx="24"
          fill="rgba(15, 23, 42, 0.92)"
          stroke={accentColor}
          strokeWidth={2.5}
        />
        <circle cx="30" cy="24" r="9" stroke={accentColor} strokeWidth={2.5} />
        <line x1="37" y1="31" x2="43" y2="37" stroke={accentColor} strokeWidth={2.5} strokeLinecap="round" />
        <rect x="56" y="18" width="132" height="12" rx="6" fill="rgba(255,255,255,0.75)" />
      </g>

      {/* #1 Ranked Result Card */}
      <g
        transform={`translate(48, ${interpolate(baseSpring, [0, 1], [140, 110])})`}
        opacity={baseSpring}
      >
        <rect
          x="0"
          y="0"
          width="224"
          height="92"
          rx="18"
          fill="rgba(15, 23, 42, 0.95)"
          stroke="#10b981"
          strokeWidth={2.5}
        />
        <rect x="18" y="18" width="64" height="24" rx="12" fill="rgba(16, 185, 129, 0.2)" />
        <text x="50" y="35" textAnchor="middle" fill="#10b981" fontSize="13" fontWeight="800">
          #1 RANK
        </text>
        <rect x="18" y="54" width="160" height="10" rx="5" fill="#ffffff" />
        <rect x="18" y="72" width="110" height="8" rx="4" fill="rgba(203, 213, 225, 0.5)" />
      </g>
    </svg>
  );
};
