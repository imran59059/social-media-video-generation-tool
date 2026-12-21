import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { IllustrationProps } from './WebLayoutSvg';

/**
 * Storytelling transformation:
 * WhatsApp message bubble -> generates a Quotation & Site Visit card.
 */
export const WhatsappQuoteSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const msgSpring = spring({ frame, fps, config: { damping: 14, stiffness: 165 } });
  const quoteSpring = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 150 } });

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* WhatsApp incoming message */}
      <g
        transform={`translate(28, ${interpolate(msgSpring, [0, 1], [60, 26])})`}
        opacity={msgSpring}
      >
        <rect x="0" y="0" width="210" height="58" rx="20" fill="#10b981" />
        <circle cx="28" cy="29" r="14" fill="#060913" opacity="0.2" />
        <text x="52" y="34" fill="#060913" fontSize="15" fontWeight="900">
          "Price & Site Visit?"
        </text>
      </g>

      {/* Generated Quotation Card */}
      <g
        transform={`translate(56, ${interpolate(quoteSpring, [0, 1], [140, 108])}) scale(${0.9 + quoteSpring * 0.1})`}
        opacity={quoteSpring}
      >
        <rect
          x="0"
          y="0"
          width="236"
          height="122"
          rx="22"
          fill="rgba(15, 23, 42, 0.95)"
          stroke={accentColor}
          strokeWidth={3}
        />
        <rect x="20" y="20" width="110" height="12" rx="6" fill="#ffffff" />
        <rect x="20" y="42" width="160" height="10" rx="5" fill="rgba(226,232,240,0.5)" />
        <rect x="20" y="72" width="196" height="32" rx="16" fill={`${accentColor}25`} stroke={accentColor} strokeWidth={1.5} />
        <text x="118" y="93" textAnchor="middle" fill={accentColor} fontSize="13" fontWeight="900">
          QUOTATION SENT ✓
        </text>
      </g>
    </svg>
  );
};
