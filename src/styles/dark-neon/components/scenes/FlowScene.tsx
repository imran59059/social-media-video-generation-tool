import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowDown } from 'lucide-react';
import type { FlowSceneData } from '../../../../types/project';
import { IconBadge } from '../IconBadge';

export const FlowScene: React.FC<{
  data: FlowSceneData;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const activeStepIndex = Math.min(
    Math.max(0, data.steps.length - 1),
    Math.floor((frame / Math.max(1, durationInFrames)) * data.steps.length),
  );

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
          marginBottom: 40,
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [25, 0])}px)`,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 54, fontWeight: 900, color: '#ffffff', lineHeight: 1.15 }}>
          {data.title}
        </h2>
        {data.subtitle ? (
          <p style={{ margin: '14px 0 0', fontSize: 30, color: 'rgba(203, 213, 225, 0.85)' }}>
            {data.subtitle}
          </p>
        ) : null}
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        {data.steps.map((step, index) => {
          const stepAnim = spring({
            frame: Math.max(0, frame - (index * 8 + 4)),
            fps,
            config: { damping: 15, stiffness: 160 },
          });
          const isActive = index === activeStepIndex;
          return (
            <React.Fragment key={index}>
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  backgroundColor: isActive ? 'rgba(15, 23, 42, 0.96)' : 'rgba(15, 23, 42, 0.65)',
                  border: `2px solid ${isActive ? accentColor : 'rgba(255,255,255,0.1)'}`,
                  boxShadow: isActive ? `0 18px 45px ${accentColor}28` : 'none',
                  borderRadius: 28,
                  padding: '24px 28px',
                  opacity: stepAnim * (isActive ? 1 : 0.45),
                  transform: `translateX(${interpolate(stepAnim, [0, 1], [-36, 0])}px) scale(${isActive ? 1.02 : 0.97})`,
                }}
              >
                <IconBadge
                  name={step.icon ?? 'check'}
                  size={34}
                  boxSize={68}
                  color={accentColor}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: accentColor, marginBottom: 4 }}>
                    STEP {index + 1}
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 800, color: '#ffffff' }}>{step.label}</div>
                  {step.description ? (
                    <div style={{ fontSize: 26, color: 'rgba(203, 213, 225, 0.85)', marginTop: 4 }}>
                      {step.description}
                    </div>
                  ) : null}
                </div>
              </div>
              {index < data.steps.length - 1 ? (
                <div style={{ opacity: stepAnim }}>
                  <ArrowDown size={34} color={accentColor} strokeWidth={2.5} />
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
