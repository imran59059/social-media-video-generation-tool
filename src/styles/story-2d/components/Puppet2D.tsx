import React from 'react';
import { useCurrentFrame } from 'remotion';

export type PuppetExpression = 'neutral' | 'happy' | 'worried' | 'shocked' | 'sad';
export type PuppetPose =
  | 'standing'
  | 'sitting'
  | 'walking'
  | 'talking'
  | 'pointing'
  | 'waving'
  | 'holding-phone'
  | 'holding-cup';
export type PuppetHairStyle = 'short' | 'tupi' | 'bald' | 'helmet';
export type PuppetBottomType = 'pants' | 'lungi';

export type Puppet2DProps = {
  height?: number;
  facing?: 'right' | 'left';
  expression?: PuppetExpression;
  pose?: PuppetPose;
  talking?: boolean;
  skinColor?: string;
  shirtColor?: string;
  bottomType?: PuppetBottomType;
  bottomColor?: string;
  hairStyle?: PuppetHairStyle;
  hairColor?: string;
  hasGlasses?: boolean;
  hasBeard?: boolean;
  blinkOffset?: number;
};

/**
 * Minimalist flat-vector 2D puppet rig inspired by flat editorial Bengali storytelling.
 * Sizes itself via SVG width/height (NOT CSS transform: scale) so layout boxes never overlap.
 */
export const Puppet2D: React.FC<Puppet2DProps> = ({
  height = 380,
  facing = 'right',
  expression = 'neutral',
  pose = 'standing',
  talking = false,
  skinColor = '#c58b59',
  shirtColor = '#3b82f6',
  bottomType = 'pants',
  bottomColor = '#334155',
  hairStyle = 'short',
  hairColor = '#1f1b18',
  hasGlasses = false,
  hasBeard = false,
  blinkOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const isSitting = pose === 'sitting';
  const isWalking = pose === 'walking';

  // Exact aspect ratio matching viewBox 0 0 220 380
  const width = Math.round((height * 220) / 380);

  // Natural blink every ~3 seconds, staggered by blinkOffset
  const blinkMod = (frame + blinkOffset) % 94;
  const isBlinking = blinkMod >= 88 && blinkMod <= 92;
  const eyeScaleY = isBlinking ? 0.12 : 1;

  // Talking mouth animation
  const talkOpen = talking ? Math.abs(Math.sin((frame + blinkOffset) / 3.4)) : 0;

  // Subtle alive breathing & walk cycle
  const breathY = isWalking ? Math.abs(Math.sin(frame / 4.2)) * -7 : Math.sin((frame + blinkOffset) / 18) * 2;
  const headBob = talking ? Math.sin(frame / 7) * 1.6 : Math.sin((frame + blinkOffset) / 22) * 0.9;
  const legSwing = isWalking ? Math.sin(frame / 4.2) * 16 : 0;

  // Arm angle (pointing forward/right in local coordinates)
  let frontArmDeg = Math.sin((frame + blinkOffset) / 20) * 3;
  if (pose === 'pointing') frontArmDeg = -58 + Math.sin(frame / 10) * 4;
  if (pose === 'waving') frontArmDeg = -112 + Math.sin(frame / 5) * 18;
  if (pose === 'talking') frontArmDeg = -28 + Math.sin(frame / 6.5) * 12;
  if (pose === 'holding-phone') frontArmDeg = -48 + Math.sin(frame / 16) * 2;
  if (pose === 'holding-cup') frontArmDeg = -44 + Math.sin(frame / 18) * 2;
  if (pose === 'sitting') frontArmDeg = -16 + (talking ? Math.sin(frame / 6) * 8 : 0);

  const browYOffset =
    expression === 'worried' || expression === 'sad' ? -2 : expression === 'shocked' ? -6 : 0;
  const browTilt = expression === 'worried' || expression === 'sad' ? -12 : 0;

  const renderMouth = () => {
    if (talking && talkOpen > 0.35) {
      return (
        <ellipse
          cx="126"
          cy="104"
          rx="9"
          ry={3.5 + talkOpen * 5}
          fill="#451a03"
        />
      );
    }
    if (expression === 'happy') {
      return (
        <path
          d="M 114 99 Q 126 111 138 99"
          fill="none"
          stroke="#3b1d0d"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      );
    }
    if (expression === 'worried' || expression === 'sad') {
      return (
        <path
          d="M 115 107 Q 126 98 137 107"
          fill="none"
          stroke="#3b1d0d"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      );
    }
    if (expression === 'shocked') {
      return <ellipse cx="126" cy="104" rx="7" ry="9" fill="#3b1d0d" />;
    }
    return (
      <path
        d="M 116 102 Q 126 105 136 102"
        fill="none"
        stroke="#3b1d0d"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    );
  };

  return (
    <div
      style={{
        width,
        height,
        flexShrink: 0,
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 220 380"
        fill="none"
        style={{
          display: 'block',
          transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        }}
      >
        <g transform={`translate(0, ${breathY})`}>
          {/* Ground shadow */}
          <ellipse cx="110" cy={isSitting ? 356 : 368} rx="52" ry="8" fill="rgba(0,0,0,0.28)" />

          {/* Legs / Lungi */}
          {isSitting ? (
            <g>
              {bottomType === 'lungi' ? (
                <path
                  d="M 78 232 L 154 232 L 166 286 L 140 342 L 106 342 L 116 282 L 78 282 Z"
                  fill={bottomColor}
                />
              ) : (
                <>
                  <rect x="82" y="232" width="76" height="24" rx="12" fill={bottomColor} />
                  <rect x="134" y="242" width="22" height="100" rx="10" fill={bottomColor} />
                </>
              )}
              <ellipse cx="152" cy="348" rx="18" ry="8" fill="#1e293b" />
            </g>
          ) : bottomType === 'lungi' ? (
            <g>
              <rect x="76" y="230" width="68" height="122" rx="12" fill={bottomColor} />
              {/* Subtle lungi plaid lines */}
              <line x1="94" y1="230" x2="94" y2="352" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
              <line x1="122" y1="230" x2="122" y2="352" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
              <line x1="76" y1="274" x2="144" y2="274" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
              <line x1="76" y1="316" x2="144" y2="316" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
              <ellipse cx="98" cy="360" rx="16" ry="7" fill="#334155" />
              <ellipse cx="128" cy="360" rx="16" ry="7" fill="#1e293b" />
            </g>
          ) : (
            <g>
              <g transform={`rotate(${legSwing} 98 238)`}>
                <rect x="86" y="234" width="22" height="122" rx="11" fill={bottomColor} />
                <ellipse cx="102" cy="360" rx="17" ry="8" fill="#1e293b" />
              </g>
              <g transform={`rotate(${-legSwing} 122 238)`}>
                <rect x="112" y="234" width="22" height="122" rx="11" fill={bottomColor} />
                <ellipse cx="128" cy="360" rx="17" ry="8" fill="#0f172a" />
              </g>
            </g>
          )}

          {/* Back Arm */}
          <g transform={`rotate(${isWalking ? -legSwing : 6} 88 152)`}>
            <rect x="78" y="146" width="18" height="84" rx="9" fill={shirtColor} opacity="0.88" />
            <circle cx="87" cy="232" r="10" fill={skinColor} />
          </g>

          {/* Torso */}
          <rect x="76" y="138" width="68" height="104" rx="22" fill={shirtColor} />
          <path d="M 96 138 L 112 158 L 128 138 Z" fill="rgba(255,255,255,0.2)" />
          <line x1="112" y1="158" x2="112" y2="236" stroke="rgba(0,0,0,0.08)" strokeWidth="2" />

          {/* Neck & Head */}
          <g transform={`translate(0, ${headBob})`}>
            <rect x="100" y="118" width="22" height="26" rx="8" fill={skinColor} />
            <ellipse cx="114" cy="82" rx="40" ry="43" fill={skinColor} />
            {/* Ear */}
            <circle cx="76" cy="84" r="8" fill={skinColor} />

            {/* Hair / Cap */}
            {hairStyle === 'tupi' ? (
              <path d="M 75 66 C 74 26, 152 26, 153 66 Z" fill="#f8fafc" />
            ) : hairStyle === 'helmet' ? (
              <g>
                <path d="M 72 68 C 70 22, 158 22, 156 68 Z" fill="#facc15" />
                <rect x="70" y="64" width="90" height="8" rx="4" fill="#eab308" />
              </g>
            ) : hairStyle === 'short' ? (
              <path
                d="M 74 78 C 72 22, 156 22, 154 74 C 142 54, 86 52, 74 78 Z"
                fill={hairColor}
              />
            ) : null}

            {/* Beard */}
            {hasBeard ? (
              <path
                d="M 88 102 C 92 130, 142 130, 150 98 C 142 112, 102 112, 88 102 Z"
                fill="#e2e8f0"
              />
            ) : null}

            {/* Eyes */}
            <g transform={`translate(0, ${80 * (1 - eyeScaleY)}) scale(1, ${eyeScaleY})`}>
              <circle cx="112" cy="80" r="8" fill="#ffffff" />
              <circle cx="136" cy="80" r="8" fill="#ffffff" />
              <circle cx="115" cy="80" r="4" fill="#0f172a" />
              <circle cx="139" cy="80" r="4" fill="#0f172a" />
            </g>

            {/* Glasses */}
            {hasGlasses ? (
              <g stroke="#0f172a" strokeWidth="3" fill="none">
                <circle cx="112" cy="80" r="12" />
                <circle cx="136" cy="80" r="12" />
                <line x1="124" y1="80" x2="124" y2="80" />
                <line x1="100" y1="79" x2="78" y2="79" strokeWidth="2.5" />
              </g>
            ) : null}

            {/* Brows */}
            <path
              d={`M 102 ${66 + browYOffset} Q 112 ${62 + browYOffset} 122 ${66 + browYOffset}`}
              stroke={hairStyle === 'tupi' ? '#cbd5e1' : hairColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${browTilt} 112 66)`}
            />
            <path
              d={`M 127 ${66 + browYOffset} Q 136 ${62 + browYOffset} 145 ${66 + browYOffset}`}
              stroke={hairStyle === 'tupi' ? '#cbd5e1' : hairColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${-browTilt} 136 66)`}
            />

            {/* Mouth */}
            {renderMouth()}

            {/* Sweat drop on worried/shocked */}
            {expression === 'worried' || expression === 'shocked' ? (
              <path
                d="M 88 54 C 93 62, 93 68, 88 70 C 83 68, 83 62, 88 54 Z"
                fill="#38bdf8"
                opacity={0.7 + Math.sin(frame / 6) * 0.3}
              />
            ) : null}
          </g>

          {/* Front Arm + Held Props */}
          <g transform={`rotate(${frontArmDeg} 118 152)`}>
            <rect x="110" y="144" width="18" height="82" rx="9" fill={shirtColor} />
            <circle cx="119" cy="228" r="10" fill={skinColor} />
            {pose === 'holding-phone' ? (
              <rect
                x="114"
                y="214"
                width="20"
                height="34"
                rx="4"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="2.2"
              />
            ) : null}
            {pose === 'holding-cup' ? (
              <g transform="translate(112, 212)">
                <rect x="0" y="6" width="18" height="22" rx="3" fill="#fefce8" />
                <rect x="2" y="8" width="14" height="5" rx="1" fill="#b45309" />
              </g>
            ) : null}
          </g>
        </g>
      </svg>
    </div>
  );
};
