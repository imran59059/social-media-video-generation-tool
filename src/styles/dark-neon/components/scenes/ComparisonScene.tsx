import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ComparisonItem, ComparisonSceneData } from '../../../../types/project';
import { IconBadge } from '../IconBadge';

const ACCENT_MAP: Record<NonNullable<ComparisonItem['accent']>, string> = {
  red: '#f43f5e',
  green: '#10b981',
  blue: '#38bdf8',
};

export const ComparisonScene: React.FC<{
  data: ComparisonSceneData;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const leftSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 150 } });
  const rightSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 150 } });

  const renderCard = (item: ComparisonItem, anim: number, defaultAccent: string) => {
    const color = item.accent ? ACCENT_MAP[item.accent] : defaultAccent;
    return (
      <div
        style={{
          width: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.86)',
          border: `2px solid ${color}55`,
          borderRadius: 32,
          padding: '32px 34px',
          boxShadow: `0 18px 45px ${color}18`,
          transform: `translateY(${interpolate(anim, [0, 1], [48, 0])}px) scale(${0.95 + anim * 0.05})`,
          opacity: anim,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <IconBadge
              name={item.icon ?? 'code'}
              size={34}
              boxSize={64}
              color={color}
              bgColor={`${color}20`}
            />
            <div style={{ fontSize: 38, fontWeight: 800, color: '#ffffff' }}>{item.title}</div>
          </div>
          {item.badge ? (
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                color,
                backgroundColor: `${color}20`,
                padding: '6px 16px',
                borderRadius: 999,
              }}
            >
              {item.badge}
            </span>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {item.points.map((pt, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontSize: 30,
                fontWeight: 500,
                color: 'rgba(241, 245, 249, 0.92)',
              }}
            >
              <span style={{ color, fontWeight: 900, fontSize: 30 }}>•</span>
              <span>{pt}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        padding: '170px 56px 400px',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <h2
        style={{
          margin: '0 0 36px 0',
          fontSize: 54,
          fontWeight: 900,
          color: '#ffffff',
          textAlign: 'center',
          lineHeight: 1.15,
          opacity: headerSpring,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        {data.title}
      </h2>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 28 }}>
        {renderCard(data.left, leftSpring, '#f43f5e')}
        {renderCard(data.right, rightSpring, accentColor)}
      </div>
    </AbsoluteFill>
  );
};
