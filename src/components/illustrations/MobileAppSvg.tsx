import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { IllustrationProps } from './WebLayoutSvg';

export const MobileAppSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneSpring = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const notifSpring = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 12, stiffness: 170 } });

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Phone body */}
      <g transform={`translate(100, 18) scale(${0.85 + phoneSpring * 0.15})`} opacity={phoneSpring}>
        <rect
          x="0"
          y="0"
          width="120"
          height="224"
          rx="24"
          fill="rgba(15, 23, 42, 0.95)"
          stroke={accentColor}
          strokeWidth={3.5}
        />
        {/* Notch */}
        <rect x="38" y="10" width="44" height="8" rx="4" fill="rgba(255,255,255,0.2)" />
        {/* App blocks */}
        <rect x="14" y="34" width="92" height="52" rx="12" fill={`${accentColor}28`} />
        <rect x="14" y="98" width="42" height="42" rx="10" fill="rgba(255,255,255,0.1)" />
        <rect x="64" y="98" width="42" height="42" rx="10" fill="rgba(255,255,255,0.1)" />
        <rect x="14" y="152" width="92" height="48" rx="12" fill="rgba(255,255,255,0.08)" />
      </g>

      {/* Pop-up notification */}
      <g
        transform={`translate(${interpolate(notifSpring, [0, 1], [190, 165])}, 52)`}
        opacity={notifSpring}
      >
        <rect
          x="0"
          y="0"
          width="132"
          height="48"
          rx="14"
          fill="#10b981"
          stroke="#ffffff"
          strokeWidth={2}
        />
        <text x="66" y="29" textAnchor="middle" fill="#060913" fontSize="14" fontWeight="900">
          +1 New Lead!
        </text>
      </g>
    </svg>
  );
};
