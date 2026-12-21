import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';

export type IllustrationProps = {
  accentColor: string;
  size?: number;
};

export const WebLayoutSvg: React.FC<IllustrationProps> = ({ accentColor, size = 340 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawProgress = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: 'clamp' });
  const cardSpring = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 160 } });
  const cursorSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 140 } });

  const framePath = 'M 24 36 H 296 A 16 16 0 0 1 312 52 V 224 A 16 16 0 0 1 296 240 H 24 A 16 16 0 0 1 8 224 V 52 A 16 16 0 0 1 24 36 Z';
  const evolvedFrame = evolvePath(drawProgress, framePath);

  const cursorX = interpolate(cursorSpring, [0, 1], [250, 148]);
  const cursorY = interpolate(cursorSpring, [0, 1], [205, 165]);

  return (
    <svg width={size} height={(size * 260) / 320} viewBox="0 0 320 260" fill="none">
      {/* Browser outer outline */}
      <path
        d={framePath}
        stroke={accentColor}
        strokeWidth={3.5}
        fill="rgba(15, 23, 42, 0.85)"
        strokeDasharray={evolvedFrame.strokeDasharray}
        strokeDashoffset={evolvedFrame.strokeDashoffset}
      />

      {/* Top bar divider */}
      <line
        x1="8"
        y1="72"
        x2={8 + 304 * drawProgress}
        y2="72"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth={2}
      />

      {/* Window dots */}
      <circle cx="30" cy="54" r="5" fill="#ef4444" opacity={drawProgress} />
      <circle cx="48" cy="54" r="5" fill="#f59e0b" opacity={drawProgress} />
      <circle cx="66" cy="54" r="5" fill="#10b981" opacity={drawProgress} />

      {/* Wireframe hero block */}
      <rect
        x="28"
        y="92"
        width={150 * cardSpring}
        height="16"
        rx="8"
        fill="#ffffff"
        opacity={cardSpring}
      />
      <rect
        x="28"
        y="118"
        width={110 * cardSpring}
        height="10"
        rx="5"
        fill="rgba(226, 232, 240, 0.55)"
        opacity={cardSpring}
      />

      {/* CTA button */}
      <rect
        x="28"
        y="148"
        width="96"
        height="32"
        rx="16"
        fill={accentColor}
        opacity={cardSpring}
      />

      {/* Right side image/card wireframe */}
      <rect
        x="198"
        y="92"
        width="92"
        height="92"
        rx="16"
        fill={`${accentColor}25`}
        stroke={accentColor}
        strokeWidth={2}
        opacity={cardSpring}
      />

      {/* Bottom 3 mini feature cards */}
      {[0, 1, 2].map((idx) => (
        <rect
          key={idx}
          x={28 + idx * 92}
          y="200"
          width="78"
          height="22"
          rx="8"
          fill="rgba(255,255,255,0.08)"
          opacity={cardSpring}
        />
      ))}

      {/* Animated cursor */}
      <g transform={`translate(${cursorX}, ${cursorY})`} opacity={cursorSpring}>
        <circle cx="0" cy="0" r={16 * cursorSpring} fill={`${accentColor}33`} />
        <path
          d="M 0 0 L 6 22 L 11 14 L 20 14 Z"
          fill="#ffffff"
          stroke="#060913"
          strokeWidth={1.5}
        />
      </g>
    </svg>
  );
};
