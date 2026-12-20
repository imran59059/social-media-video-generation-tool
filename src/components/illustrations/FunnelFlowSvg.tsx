import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { IllustrationProps } from './WebLayoutSvg';

export const FunnelFlowSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const funnelSpring = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const dropProgress = (frame % 36) / 36;

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Incoming lead dots */}
      {[105, 160, 215].map((x, idx) => {
        const y = interpolate((dropProgress + idx * 0.25) % 1, [0, 1], [24, 92]);
        return <circle key={idx} cx={x} cy={y} r="8" fill={accentColor} opacity={funnelSpring} />;
      })}

      {/* Funnel trapezoid */}
      <path
        d="M 52 72 H 268 L 194 166 V 202 L 126 218 V 166 Z"
        fill="rgba(15, 23, 42, 0.9)"
        stroke={accentColor}
        strokeWidth={3.5}
        strokeLinejoin="round"
        opacity={funnelSpring}
      />

      {/* Funnel stages */}
      <line x1="88" y1="118" x2="232" y2="118" stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
      <line x1="120" y1="160" x2="200" y2="160" stroke="rgba(255,255,255,0.2)" strokeWidth={2} />

      {/* Converted client badge at bottom */}
      <g transform="translate(160, 232)" opacity={funnelSpring}>
        <circle cx="0" cy="0" r="18" fill="#10b981" />
        <path d="M -7 0 L -2 5 L 8 -5" stroke="#060913" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};
