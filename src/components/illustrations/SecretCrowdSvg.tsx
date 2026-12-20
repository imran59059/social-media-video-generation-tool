import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { IllustrationProps } from './WebLayoutSvg';

export const SecretCrowdSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const crowdSpring = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const highlightSpring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 12, stiffness: 170 } });
  const pulse = 1 + Math.sin(frame / 5) * 0.08;

  const people = [
    { x: 64, y: 112 },
    { x: 112, y: 102 },
    { x: 208, y: 102 },
    { x: 256, y: 112 },
    { x: 84, y: 168 },
    { x: 236, y: 168 },
  ];

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Dimmed crowd silhouettes */}
      {people.map((p, i) => (
        <g key={i} transform={`translate(${p.x}, ${p.y})`} opacity={crowdSpring * 0.35}>
          <circle cx="0" cy="-16" r="12" fill="#94a3b8" />
          <path d="M -20 22 C -20 4, 20 4, 20 22 Z" fill="#94a3b8" />
        </g>
      ))}

      {/* Glowing rings around the 1 highlighted person */}
      <circle
        cx="160"
        cy="132"
        r={52 * pulse * highlightSpring}
        stroke={accentColor}
        strokeWidth={2}
        strokeDasharray="6 6"
        opacity={0.6}
      />
      <circle
        cx="160"
        cy="132"
        r={38 * highlightSpring}
        fill={`${accentColor}22`}
      />

      {/* Highlighted central person */}
      <g
        transform={`translate(160, 138) scale(${0.6 + highlightSpring * 0.4})`}
        opacity={highlightSpring}
      >
        <circle cx="0" cy="-22" r="17" fill={accentColor} />
        <path d="M -28 28 C -28 2, 28 2, 28 28 Z" fill={accentColor} />
      </g>

      {/* Lightbulb / Secret spark above head */}
      <g
        transform={`translate(160, ${interpolate(highlightSpring, [0, 1], [82, 54])})`}
        opacity={highlightSpring}
      >
        <circle cx="0" cy="0" r="20" fill="#fbbf24" />
        <path d="M -6 -2 L 0 -10 L 6 -2 L 2 -2 L 2 8 L -2 8 L -2 -2 Z" fill="#060913" />
      </g>
    </svg>
  );
};
