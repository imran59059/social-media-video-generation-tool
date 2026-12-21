import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { HookSceneData } from '../../../../types/project';
import { CameraDrift, FloatingStage, KineticHeadline } from '../MotionPrimitives';
import { IconBadge } from '../IconBadge';
import { IllustrationRenderer } from '../illustrations/IllustrationRenderer';

export const HookScene: React.FC<{
  data: HookSceneData;
  accentColor: string;
}> = ({ data, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeSpring = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const subSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 18, stiffness: 140 } });

  return (
    <CameraDrift maxScale={1.03}>
      <AbsoluteFill
        style={{
          padding: '170px 64px 400px',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            transform: `scale(${0.75 + badgeSpring * 0.25}) translateY(${interpolate(badgeSpring, [0, 1], [30, 0])}px)`,
            opacity: badgeSpring,
            marginBottom: 32,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <FloatingStage floatAmplitude={5} tiltDeg={1.5}>
            {data.illustration || data.diagram || data.layers || data.svg ? (
              <IllustrationRenderer
                name={data.illustration}
                diagram={data.diagram}
                layers={data.layers}
                svg={data.svg}
                accentColor={accentColor}
                size={420}
              />
            ) : (
              <IconBadge name={data.icon ?? 'zap'} size={52} boxSize={108} color={accentColor} />
            )}
          </FloatingStage>
          {data.badge ? (
            <div
              style={{
                padding: '10px 26px',
                borderRadius: 999,
                backgroundColor: `${accentColor}22`,
                border: `1.5px solid ${accentColor}66`,
                color: accentColor,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
              }}
            >
              {data.badge}
            </div>
          ) : null}
        </div>

        <KineticHeadline
          text={data.headline}
          highlightWord={data.highlightWord}
          accentColor={accentColor}
          fontSize={72}
          delayFrames={4}
        />

        {data.subtext ? (
          <p
            style={{
              marginTop: 32,
              marginBottom: 0,
              fontSize: 34,
              fontWeight: 500,
              lineHeight: 1.4,
              color: 'rgba(226, 232, 240, 0.85)',
              maxWidth: 860,
              transform: `translateY(${interpolate(subSpring, [0, 1], [30, 0])}px)`,
              opacity: subSpring,
            }}
          >
            {data.subtext}
          </p>
        ) : null}
      </AbsoluteFill>
    </CameraDrift>
  );
};
