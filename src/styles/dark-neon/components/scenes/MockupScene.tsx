import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, Globe, Smartphone } from 'lucide-react';
import type { MockupSceneData } from '../../../../types/project';
import { FloatingStage } from '../MotionPrimitives';

export const MockupScene: React.FC<{
  data: MockupSceneData;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const frameSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 140 } });
  const activeBulletIdx = Math.min(
    Math.max(0, data.bullets.length - 1),
    Math.floor((frame / Math.max(1, durationInFrames)) * data.bullets.length),
  );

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
          margin: '0 0 36px',
          fontSize: 52,
          fontWeight: 900,
          color: '#ffffff',
          textAlign: 'center',
          lineHeight: 1.15,
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        {data.title}
      </h2>

      <FloatingStage floatAmplitude={5} tiltDeg={1.5}>
        <div
          style={{
            width: data.device === 'phone' ? 680 : 940,
            backgroundColor: '#0f172a',
            border: `2px solid ${accentColor}55`,
            borderRadius: data.device === 'phone' ? 48 : 30,
            overflow: 'hidden',
            boxShadow: `0 25px 70px ${accentColor}22`,
            opacity: frameSpring,
            transform: `scale(${0.9 + frameSpring * 0.1}) translateY(${interpolate(frameSpring, [0, 1], [40, 0])}px)`,
          }}
        >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '20px 26px',
            backgroundColor: 'rgba(255,255,255,0.05)',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {data.device === 'browser' ? (
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#ef4444' }} />
              <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#f59e0b' }} />
              <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#10b981' }} />
            </div>
          ) : (
            <Smartphone size={26} color={accentColor} />
          )}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: 'rgba(0,0,0,0.35)',
              padding: '10px 18px',
              borderRadius: 12,
              color: 'rgba(226, 232, 240, 0.85)',
              fontSize: 24,
              fontWeight: 500,
            }}
          >
            <Globe size={20} color={accentColor} />
            <span>{data.urlOrHeader}</span>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '38px 34px' }}>
          {data.metricBadge ? (
            <div
              style={{
                display: 'inline-block',
                padding: '8px 18px',
                borderRadius: 999,
                backgroundColor: 'rgba(16, 185, 129, 0.18)',
                color: '#10b981',
                fontSize: 24,
                fontWeight: 700,
                marginBottom: 20,
              }}
            >
              {data.metricBadge}
            </div>
          ) : null}

          <div style={{ fontSize: 40, fontWeight: 800, color: '#ffffff', lineHeight: 1.2, marginBottom: 26 }}>
            {data.headline}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {data.bullets.map((bullet, idx) => {
              const itemAnim = spring({
                frame: Math.max(0, frame - (idx * 6 + 12)),
                fps,
                config: { damping: 16, stiffness: 160 },
              });
              const isActive = idx === activeBulletIdx;
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    fontSize: 30,
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? '#ffffff' : 'rgba(226, 232, 240, 0.45)',
                    opacity: itemAnim,
                    transform: `translateX(${interpolate(itemAnim, [0, 1], [24, 0])}px) scale(${isActive ? 1.02 : 1})`,
                  }}
                >
                  <CheckCircle2 size={30} color={isActive ? accentColor : 'rgba(226, 232, 240, 0.4)'} />
                  <span>{bullet}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      </FloatingStage>
    </AbsoluteFill>
  );
};
