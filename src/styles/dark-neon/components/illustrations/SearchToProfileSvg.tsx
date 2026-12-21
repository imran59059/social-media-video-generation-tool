import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { IllustrationProps } from './WebLayoutSvg';

/**
 * Storytelling transformation:
 * Google Search Bar -> expands smoothly into a Google Business Profile Card.
 */
export const SearchToProfileSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const searchSpring = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const expandSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 140 } });

  const cardTop = interpolate(expandSpring, [0, 1], [104, 34]);
  const cardHeight = interpolate(expandSpring, [0, 1], [52, 192]);
  const cardRadius = interpolate(expandSpring, [0, 1], [26, 24]);

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Morphing Search Bar -> Business Profile Card */}
      <rect
        x="26"
        y={cardTop}
        width="268"
        height={cardHeight}
        rx={cardRadius}
        fill="rgba(15, 23, 42, 0.94)"
        stroke={accentColor}
        strokeWidth={3}
        opacity={searchSpring}
      />

      {/* Search icon + query bar */}
      <g transform={`translate(46, ${cardTop + 16})`} opacity={searchSpring}>
        <circle cx="10" cy="10" r="8" stroke={accentColor} strokeWidth={2.5} />
        <line x1="16" y1="16" x2="22" y2="22" stroke={accentColor} strokeWidth={2.5} strokeLinecap="round" />
        <rect x="34" y="4" width="142" height="12" rx="6" fill="rgba(255,255,255,0.8)" />
      </g>

      {/* Profile details revealed when expanded */}
      <g opacity={expandSpring}>
        <line x1="26" y1={cardTop + 52} x2="294" y2={cardTop + 52} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />

        {/* Map pin badge */}
        <circle cx="62" cy={cardTop + 96} r="20" fill={`${accentColor}26`} />
        <path
          d={`M 62 ${cardTop + 84} C 56 ${cardTop + 84} 52 ${cardTop + 89} 52 ${cardTop + 94} C 52 ${cardTop + 102} 62 ${cardTop + 110} 62 ${cardTop + 110} C 62 ${cardTop + 110} 72 ${cardTop + 102} 72 ${cardTop + 94} C 72 ${cardTop + 89} 68 ${cardTop + 84} 62 ${cardTop + 84} Z`}
          fill={accentColor}
        />

        {/* Business Title + 5 Stars */}
        <rect x="96" y={cardTop + 78} width="150" height="14" rx="7" fill="#ffffff" />
        <text x="96" y={cardTop + 112} fill="#fbbf24" fontSize="16" fontWeight="900">
          ★★★★★ 4.9 (120+)
        </text>

        {/* Action pills */}
        <rect x="44" y={cardTop + 138} width="104" height="32" rx="16" fill={accentColor} />
        <text x="96" y={cardTop + 159} textAnchor="middle" fill="#060913" fontSize="13" fontWeight="900">
          CALL NOW
        </text>
        <rect x="162" y={cardTop + 138} width="112" height="32" rx="16" fill="#10b981" />
        <text x="218" y={cardTop + 159} textAnchor="middle" fill="#060913" fontSize="13" fontWeight="900">
          WHATSAPP
        </text>
      </g>
    </svg>
  );
};
