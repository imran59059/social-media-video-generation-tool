import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import type { IllustrationProps } from './WebLayoutSvg';

/**
 * Storytelling transformation:
 * Paint brush draws a colorful stroke -> stroke expands into a Website Hero section.
 */
export const PaintToWebSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const strokeDraw = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  const morphSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 140 } });

  const brushStroke = 'M 40 130 Q 110 75 170 130 T 282 125';
  const evolvedStroke = evolvePath(strokeDraw, brushStroke);

  const brushX = interpolate(strokeDraw, [0, 1], [38, 282]);
  const brushY = 125 - Math.sin(strokeDraw * Math.PI * 2) * 28;
  const brushOpacity = interpolate(frame, [18, 26], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Morphing container: starts as thin stroke, expands into browser website */}
      <rect
        x={interpolate(morphSpring, [0, 1], [32, 18])}
        y={interpolate(morphSpring, [0, 1], [116, 30])}
        width={interpolate(morphSpring, [0, 1], [256, 284])}
        height={interpolate(morphSpring, [0, 1], [24, 200])}
        rx={interpolate(morphSpring, [0, 1], [12, 20])}
        fill="rgba(15, 23, 42, 0.92)"
        stroke={accentColor}
        strokeWidth={3}
        opacity={morphSpring}
      />

      {/* Initial paint stroke */}
      <path
        d={brushStroke}
        stroke={accentColor}
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={evolvedStroke.strokeDasharray}
        strokeDashoffset={evolvedStroke.strokeDashoffset}
        opacity={1 - morphSpring * 0.85}
      />

      {/* Paint brush tip */}
      <g transform={`translate(${brushX}, ${brushY - 26}) rotate(-28)`} opacity={brushOpacity}>
        <rect x="-6" y="-28" width="12" height="28" rx="4" fill="#e2e8f0" />
        <path d="M -8 0 L 8 0 L 4 16 L -4 16 Z" fill={accentColor} />
      </g>

      {/* Website Hero elements revealed inside */}
      <g opacity={morphSpring}>
        <circle cx="40" cy="50" r="5" fill="#ef4444" />
        <circle cx="56" cy="50" r="5" fill="#f59e0b" />
        <circle cx="72" cy="50" r="5" fill="#10b981" />
        <line x1="18" y1="68" x2="302" y2="68" stroke="rgba(255,255,255,0.14)" strokeWidth={2} />

        {/* Website Hero */}
        <rect x="36" y="88" width="136" height="16" rx="8" fill="#ffffff" />
        <rect x="36" y="114" width="102" height="10" rx="5" fill="rgba(226,232,240,0.55)" />
        <rect x="36" y="142" width="94" height="32" rx="16" fill={accentColor} />
        <rect x="194" y="88" width="90" height="90" rx="14" fill={`${accentColor}28`} stroke={accentColor} strokeWidth={2} />
      </g>
    </svg>
  );
};
