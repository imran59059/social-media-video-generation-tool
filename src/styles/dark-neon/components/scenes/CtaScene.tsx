import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowRight } from 'lucide-react';
import type { CtaSceneData } from '../../../../types/project';
import { IconBadge } from '../IconBadge';

export const CtaScene: React.FC<{
  data: CtaSceneData;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const btnPulse = 1 + Math.sin(frame / 6) * 0.03;

  return (
    <AbsoluteFill
      style={{
        padding: '170px 56px 400px',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: `2px solid ${accentColor}66`,
          borderRadius: 40,
          padding: '56px 42px',
          boxShadow: `0 30px 90px ${accentColor}26`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: cardSpring,
          transform: `scale(${0.9 + cardSpring * 0.1}) translateY(${interpolate(cardSpring, [0, 1], [40, 0])}px)`,
        }}
      >
        <IconBadge name="rocket" size={48} boxSize={96} color={accentColor} />

        <div
          style={{
            marginTop: 26,
            fontSize: 28,
            fontWeight: 700,
            color: accentColor,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          {data.agencyName}
        </div>

        <h2
          style={{
            margin: '16px 0 0',
            fontSize: 58,
            fontWeight: 900,
            color: '#ffffff',
            lineHeight: 1.15,
          }}
        >
          {data.headline}
        </h2>

        <p
          style={{
            margin: '20px 0 38px',
            fontSize: 32,
            color: 'rgba(226, 232, 240, 0.86)',
            lineHeight: 1.4,
            maxWidth: 760,
          }}
        >
          {data.subtext}
        </p>

        <div
          style={{
            transform: `scale(${btnPulse})`,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            padding: '22px 44px',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${accentColor}, #8b5cf6)`,
            color: '#060913',
            fontSize: 34,
            fontWeight: 900,
            boxShadow: `0 12px 35px ${accentColor}55`,
          }}
        >
          <span>{data.buttonText}</span>
          <ArrowRight size={34} strokeWidth={3} />
        </div>

        {data.handle ? (
          <div style={{ marginTop: 26, fontSize: 28, fontWeight: 600, color: 'rgba(203, 213, 225, 0.8)' }}>
            {data.handle}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
