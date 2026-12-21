import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export type CharacterExpression = 'neutral' | 'worried' | 'shocked' | 'happy';
export type CharacterPose = 'idle' | 'pointing' | 'thinking' | 'waving' | 'holding-phone';

export const Character2D: React.FC<{
  expression?: CharacterExpression;
  pose?: CharacterPose;
  talking?: boolean;
  walking?: boolean;
  shirtColor?: string;
  pantsColor?: string;
  skinColor?: string;
  scale?: number;
  flipX?: boolean;
}> = ({
  expression = 'neutral',
  pose = 'idle',
  talking = false,
  walking = false,
  shirtColor = '#3b82f6',
  pantsColor = '#334155',
  skinColor = '#c68b59',
  scale = 1,
  flipX = false,
}) => {
  const frame = useCurrentFrame();

  // Natural eye blink every ~90 frames (3s)
  const blinkMod = frame % 92;
  const isBlinking = blinkMod >= 86 && blinkMod <= 90;
  const eyeScaleY = isBlinking ? 0.12 : 1;

  // Talking mouth animation
  const talkCycle = talking ? Math.abs(Math.sin(frame / 3.5)) : 0;

  // Subtle breathing & walking bounce
  const breathY = Math.sin(frame / 16) * 2.5;
  const walkBounce = walking ? Math.abs(Math.sin(frame / 4.5)) * -12 : 0;
  const legSwing = walking ? Math.sin(frame / 4.5) * 14 : 0;

  // Arm rotation based on pose
  let rightArmDeg = Math.sin(frame / 18) * 3;
  if (pose === 'pointing') rightArmDeg = -48 + Math.sin(frame / 10) * 5;
  if (pose === 'waving') rightArmDeg = -115 + Math.sin(frame / 5) * 18;
  if (pose === 'thinking') rightArmDeg = -75 + Math.sin(frame / 14) * 3;
  if (pose === 'holding-phone') rightArmDeg = -42;

  const browOffset =
    expression === 'worried' ? -3 : expression === 'shocked' ? -6 : expression === 'happy' ? -2 : 0;
  const browTilt = expression === 'worried' ? -10 : 0;

  const renderMouth = () => {
    if (talking && talkCycle > 0.35) {
      return (
        <ellipse
          cx="100"
          cy="104"
          rx="10"
          ry={4 + talkCycle * 6}
          fill="#451a03"
        />
      );
    }
    if (expression === 'happy') {
      return (
        <path
          d="M 86 100 Q 100 115 114 100"
          fill="none"
          stroke="#451a03"
          strokeWidth="4"
          strokeLinecap="round"
        />
      );
    }
    if (expression === 'worried') {
      return (
        <path
          d="M 88 108 Q 100 99 112 108"
          fill="none"
          stroke="#451a03"
          strokeWidth="4"
          strokeLinecap="round"
        />
      );
    }
    if (expression === 'shocked') {
      return <ellipse cx="100" cy="105" rx="8" ry="10" fill="#451a03" />;
    }
    return (
      <path
        d="M 90 104 Q 100 107 110 104"
        fill="none"
        stroke="#451a03"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    );
  };

  return (
    <div
      style={{
        transform: `translateY(${breathY + walkBounce}px) scale(${flipX ? -scale : scale}, ${scale})`,
        transformOrigin: 'bottom center',
      }}
    >
      <svg width="200" height="360" viewBox="0 0 200 360" fill="none">
        {/* Ground shadow */}
        <ellipse cx="100" cy="348" rx="46" ry="8" fill="rgba(0,0,0,0.32)" />

        {/* Left Leg */}
        <g transform={`rotate(${legSwing} 84 235)`}>
          <rect x="74" y="232" width="20" height="106" rx="10" fill={pantsColor} />
          <ellipse cx="84" cy="340" rx="14" ry="7" fill="#1e293b" />
        </g>

        {/* Right Leg */}
        <g transform={`rotate(${-legSwing} 116 235)`}>
          <rect x="106" y="232" width="20" height="106" rx="10" fill={pantsColor} />
          <ellipse cx="116" cy="340" rx="14" ry="7" fill="#1e293b" />
        </g>

        {/* Left Arm (back) */}
        <g transform={`rotate(${walking ? -legSwing : 6} 64 148)`}>
          <rect x="52" y="142" width="18" height="82" rx="9" fill={shirtColor} />
          <circle cx="61" cy="226" r="10" fill={skinColor} />
        </g>

        {/* Torso */}
        <rect x="64" y="136" width="72" height="104" rx="20" fill={shirtColor} />
        {/* Shirt collar */}
        <path d="M 84 136 L 100 154 L 116 136 Z" fill="rgba(255,255,255,0.22)" />

        {/* Neck */}
        <rect x="90" y="118" width="20" height="24" rx="8" fill={skinColor} />

        {/* Head */}
        <ellipse cx="100" cy="82" rx="38" ry="42" fill={skinColor} />
        {/* Hair */}
        <path
          d="M 62 76 C 62 36, 138 36, 138 76 C 132 56, 68 56, 62 76 Z"
          fill="#1e1b18"
        />
        {/* Ears */}
        <circle cx="61" cy="84" r="7" fill={skinColor} />
        <circle cx="139" cy="84" r="7" fill={skinColor} />

        {/* Eyes */}
        <g transform={`translate(0, ${80 * (1 - eyeScaleY)}) scale(1, ${eyeScaleY})`}>
          <circle cx="84" cy="80" r="7.5" fill="#ffffff" />
          <circle cx="116" cy="80" r="7.5" fill="#ffffff" />
          <circle cx="86" cy="80" r="4" fill="#0f172a" />
          <circle cx="118" cy="80" r="4" fill="#0f172a" />
        </g>

        {/* Eyebrows */}
        <path
          d={`M 74 ${68 + browOffset} Q 84 ${64 + browOffset} 94 ${68 + browOffset}`}
          stroke="#1e1b18"
          strokeWidth="3.5"
          strokeLinecap="round"
          transform={`rotate(${browTilt} 84 68)`}
        />
        <path
          d={`M 106 ${68 + browOffset} Q 116 ${64 + browOffset} 126 ${68 + browOffset}`}
          stroke="#1e1b18"
          strokeWidth="3.5"
          strokeLinecap="round"
          transform={`rotate(${-browTilt} 116 68)`}
        />

        {/* Mouth */}
        {renderMouth()}

        {/* Sweat drop when worried or shocked */}
        {expression === 'worried' || expression === 'shocked' ? (
          <path
            d="M 130 58 C 135 66, 135 72, 130 74 C 125 72, 125 66, 130 58 Z"
            fill="#38bdf8"
            opacity={0.75 + Math.sin(frame / 6) * 0.25}
          />
        ) : null}

        {/* Right Arm (animated pose) */}
        <g transform={`rotate(${rightArmDeg} 136 148)`}>
          <rect x="128" y="142" width="18" height="82" rx="9" fill={shirtColor} />
          <circle cx="137" cy="226" r="10" fill={skinColor} />
          {pose === 'holding-phone' ? (
            <rect
              x="126"
              y="214"
              width="24"
              height="40"
              rx="4"
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="2"
            />
          ) : null}
        </g>
      </svg>
    </div>
  );
};
