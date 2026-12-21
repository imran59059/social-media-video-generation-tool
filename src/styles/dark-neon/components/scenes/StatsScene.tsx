import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { StatsSceneData } from '../../../../types/project';
import { IconBadge } from '../IconBadge';

export const StatsScene: React.FC<{
  data: StatsSceneData;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });

  return (
    <AbsoluteFill
      style={{
        padding: '170px 56px 400px',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          marginBottom: 38,
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 54, fontWeight: 900, color: '#ffffff', lineHeight: 1.15 }}>
          {data.title}
        </h2>
        {data.subtitle ? (
          <p style={{ margin: '12px 0 0', fontSize: 30, color: 'rgba(203, 213, 225, 0.85)' }}>
            {data.subtitle}
          </p>
        ) : null}
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {data.stats.map((stat, idx) => {
          const cardAnim = spring({
            frame: Math.max(0, frame - (idx * 8 + 6)),
            fps,
            config: { damping: 15, stiffness: 160 },
          });
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'rgba(15, 23, 42, 0.88)',
                border: '1.5px solid rgba(255,255,255,0.12)',
                borderRadius: 28,
                padding: '26px 32px',
                opacity: cardAnim,
                transform: `scale(${0.92 + cardAnim * 0.08})`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                <IconBadge name={stat.icon ?? 'trendingUp'} size={34} boxSize={68} color={accentColor} />
                <div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: '#ffffff', lineHeight: 1.05 }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: 28, color: 'rgba(203, 213, 225, 0.85)', marginTop: 4 }}>
                    {stat.label}
                  </div>
                </div>
              </div>
              {stat.delta ? (
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 800,
                    color: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.16)',
                    padding: '10px 18px',
                    borderRadius: 999,
                  }}
                >
                  {stat.delta}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {data.chartBars && data.chartBars.length > 0 ? (
        <div
          style={{
            width: '100%',
            marginTop: 28,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: '1.5px solid rgba(255,255,255,0.12)',
            borderRadius: 28,
            padding: '28px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {data.chartBars.map((bar, idx) => {
            const barAnim = spring({
              frame: Math.max(0, frame - (idx * 6 + 16)),
              fps,
              config: { damping: 18, stiffness: 120 },
            });
            return (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 26, fontWeight: 600, color: '#e2e8f0' }}>{bar.label}</span>
                  <span style={{ fontSize: 26, fontWeight: 800, color: accentColor }}>
                    {Math.round(bar.percent * barAnim)}%
                  </span>
                </div>
                <div
                  style={{
                    height: 18,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${bar.percent * barAnim}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${accentColor}, #a78bfa)`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
