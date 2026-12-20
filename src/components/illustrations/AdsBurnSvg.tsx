import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { IllustrationProps } from './WebLayoutSvg';

export const AdsBurnSvg: React.FC<IllustrationProps> = ({ size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({ frame, fps, config: { damping: 15, stiffness: 150 } });
  const drainWidth = interpolate(frame, [6, 42], [180, 26], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Ad budget card */}
      <g opacity={cardSpring}>
        <rect
          x="36"
          y="46"
          width="248"
          height="168"
          rx="26"
          fill="rgba(15, 23, 42, 0.92)"
          stroke="#f43f5e"
          strokeWidth={3}
        />
        <text x="60" y="88" fill="#f43f5e" fontSize="16" fontWeight="800">
          AD BUDGET DRAIN
        </text>
        {/* Progress bar */}
        <rect x="60" y="110" width="200" height="22" rx="11" fill="rgba(255,255,255,0.1)" />
        <rect x="60" y="110" width={drainWidth} height="22" rx="11" fill="#f43f5e" />

        {/* Warning */}
        <text x="60" y="176" fill="rgba(248, 250, 252, 0.85)" fontSize="16" fontWeight="700">
          Budget = 0 ➔ Leads = 0
        </text>
      </g>
    </svg>
  );
};
