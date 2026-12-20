import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import type { IllustrationProps } from './WebLayoutSvg';

export const AiAutomationSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const nodeSpring = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const linkProgress = interpolate(frame, [4, 24], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const spin = frame * 1.6;

  const link1 = 'M 72 130 H 138';
  const link2 = 'M 182 130 H 248';
  const e1 = evolvePath(linkProgress, link1);
  const e2 = evolvePath(linkProgress, link2);

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Connecting lines */}
      <path d={link1} stroke={accentColor} strokeWidth={4} strokeDasharray={e1.strokeDasharray} strokeDashoffset={e1.strokeDashoffset} />
      <path d={link2} stroke="#10b981" strokeWidth={4} strokeDasharray={e2.strokeDasharray} strokeDashoffset={e2.strokeDashoffset} />

      {/* Left Node */}
      <g transform="translate(52, 130)" opacity={nodeSpring}>
        <circle cx="0" cy="0" r="28" fill="rgba(15, 23, 42, 0.95)" stroke={accentColor} strokeWidth={3} />
        <text x="0" y="5" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800">
          LEAD
        </text>
      </g>

      {/* Center Rotating AI Core */}
      <g transform={`translate(160, 130)`} opacity={nodeSpring}>
        <circle
          cx="0"
          cy="0"
          r="42"
          stroke={accentColor}
          strokeWidth={2.5}
          strokeDasharray="8 6"
          transform={`rotate(${spin})`}
        />
        <circle cx="0" cy="0" r="30" fill={accentColor} />
        <text x="0" y="6" textAnchor="middle" fill="#060913" fontSize="16" fontWeight="900">
          AI
        </text>
      </g>

      {/* Right Node */}
      <g transform="translate(268, 130)" opacity={nodeSpring}>
        <circle cx="0" cy="0" r="28" fill="rgba(15, 23, 42, 0.95)" stroke="#10b981" strokeWidth={3} />
        <text x="0" y="5" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="800">
          CRM
        </text>
      </g>
    </svg>
  );
};
