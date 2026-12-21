import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { AssetLayer, DynamicDiagramData, SpotlightSceneData, SpotlightVariant } from '../../../../types/project';
import type { KeywordVisualEvent } from '../../utils/keywordVisuals';
import { CameraDrift, FloatingStage, KineticHeadline } from '../MotionPrimitives';
import { SfxCue } from '../../../../shared/sfx/SfxCue';
import { IllustrationRenderer } from '../illustrations/IllustrationRenderer';

const BeatStage: React.FC<{
  illustration?: string;
  diagram?: DynamicDiagramData;
  layers?: AssetLayer[];
  svg?: string;
  label?: string;
  variant?: SpotlightVariant;
  beatIndex?: number;
  accentColor: string;
}> = ({ illustration, diagram, layers, svg, label, variant = 'borderless', beatIndex = 0, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
  const slideOffsetX = beatIndex % 2 === 0 ? -32 : 32;

  const renderVisual = () => {
    if (variant === 'typography') {
      return (
        <div
          style={{
            width: 860,
            minHeight: 460,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 32,
          }}
        >
          <FloatingStage floatAmplitude={6} tiltDeg={1.5}>
            <IllustrationRenderer
              name={illustration}
              diagram={diagram}
              layers={layers}
              svg={svg}
              accentColor={accentColor}
              size={300}
            />
          </FloatingStage>
          {label ? (
            <KineticHeadline
              text={label}
              accentColor={accentColor}
              fontSize={58}
              delayFrames={2}
            />
          ) : null}
        </div>
      );
    }

    if (variant === 'borderless') {
      return (
        <FloatingStage floatAmplitude={7} tiltDeg={2.0}>
          <div
            style={{
              width: 820,
              height: 520,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              filter: `drop-shadow(0 28px 60px ${accentColor}30)`,
            }}
          >
            <IllustrationRenderer
              name={illustration}
              diagram={diagram}
              layers={layers}
              svg={svg}
              accentColor={accentColor}
              size={660}
            />
          </div>
        </FloatingStage>
      );
    }

    return (
      <FloatingStage floatAmplitude={6} tiltDeg={1.8}>
        <div
          style={{
            width: 780,
            height: 540,
            borderRadius: 40,
            backgroundColor: 'rgba(15, 23, 42, 0.82)',
            border: `2px solid ${accentColor}48`,
            boxShadow: `0 28px 80px ${accentColor}24, inset 0 1px 0 rgba(255,255,255,0.08)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 36,
          }}
        >
          <IllustrationRenderer
            name={illustration}
            diagram={diagram}
            layers={layers}
            svg={svg}
            accentColor={accentColor}
            size={560}
          />
        </div>
      </FloatingStage>
    );
  };

  return (
    <CameraDrift maxScale={1.035}>
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `translateX(${interpolate(pop, [0, 1], [slideOffsetX, 0])}px) scale(${0.92 + pop * 0.08})`,
          opacity: pop,
        }}
      >
        {renderVisual()}

        {label && variant !== 'typography' ? (
          <div
            style={{
              padding: '12px 28px',
              borderRadius: 999,
              backgroundColor: `${accentColor}20`,
              border: `1.5px solid ${accentColor}55`,
              color: '#f8fafc',
              fontSize: 30,
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </CameraDrift>
  );
};

export const SpotlightScene: React.FC<{
  data: SpotlightSceneData;
  accentColor: string;
  availableSfx?: Record<string, boolean>;
  keywordEvents?: KeywordVisualEvent[];
}> = ({ data, accentColor, availableSfx, keywordEvents }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });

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
          marginBottom: 42,
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        {data.badge ? (
          <div
            style={{
              display: 'inline-block',
              marginBottom: 16,
              padding: '8px 22px',
              borderRadius: 999,
              backgroundColor: `${accentColor}22`,
              border: `1.5px solid ${accentColor}55`,
              color: accentColor,
              fontSize: 24,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 1.2,
            }}
          >
            {data.badge}
          </div>
        ) : null}
        {data.title ? (
          <h2 style={{ margin: 0, fontSize: 52, fontWeight: 900, color: '#ffffff', lineHeight: 1.15 }}>
            {data.title}
          </h2>
        ) : null}
        {data.subtitle ? (
          <p style={{ margin: '14px 0 0', fontSize: 30, color: 'rgba(203, 213, 225, 0.85)' }}>
            {data.subtitle}
          </p>
        ) : null}
      </div>

      <div style={{ position: 'relative', width: 860, height: 640, display: 'flex', justifyContent: 'center' }}>
        {keywordEvents && keywordEvents.length > 0 ? (
          <>
            {Math.round((keywordEvents[0].startMs / 1000) * fps) > 0 ? (
              <Sequence
                from={0}
                durationInFrames={Math.max(1, Math.round((keywordEvents[0].startMs / 1000) * fps))}
                layout="none"
              >
                <BeatStage
                  illustration={data.beats?.[0]?.illustration ?? data.illustration}
                  diagram={data.beats?.[0]?.diagram ?? data.diagram}
                  layers={data.beats?.[0]?.layers ?? data.layers}
                  svg={data.beats?.[0]?.svg ?? data.svg}
                  label={data.beats?.[0]?.label}
                  variant={data.beats?.[0]?.variant ?? data.variant}
                  beatIndex={0}
                  accentColor={accentColor}
                />
              </Sequence>
            ) : null}
            {keywordEvents.map((ev, idx) => {
              const from = Math.max(0, Math.round((ev.startMs / 1000) * fps));
              const nextEv = keywordEvents[idx + 1];
              const nextFrom = nextEv
                ? Math.round((nextEv.startMs / 1000) * fps)
                : durationInFrames;
              const duration = Math.max(1, nextFrom - from);
              return (
                <Sequence key={`kw-${ev.startMs}-${idx}`} from={from} durationInFrames={duration} layout="none">
                  <BeatStage
                    illustration={ev.illustration}
                    label={ev.keyword}
                    variant={data.variant ?? 'borderless'}
                    beatIndex={idx + 1}
                    accentColor={accentColor}
                  />
                </Sequence>
              );
            })}
          </>
        ) : data.beats && data.beats.length > 0 ? (
          data.beats.map((beat, idx) => {
            const from = Math.max(0, Math.round(beat.offsetSec * fps));
            const duration = Math.max(1, Math.round(beat.durationSec * fps));
            return (
              <Sequence key={idx} from={from} durationInFrames={duration} layout="none">
                <SfxCue sfx={beat.sfx} availableSfx={availableSfx} />
                <BeatStage
                  illustration={beat.illustration}
                  diagram={beat.diagram}
                  layers={beat.layers}
                  svg={beat.svg}
                  label={beat.label}
                  variant={beat.variant ?? data.variant}
                  beatIndex={idx}
                  accentColor={accentColor}
                />
              </Sequence>
            );
          })
        ) : (
          <Sequence from={0} durationInFrames={durationInFrames} layout="none">
            <BeatStage
              illustration={data.illustration}
              diagram={data.diagram}
              layers={data.layers}
              svg={data.svg}
              variant={data.variant}
              accentColor={accentColor}
            />
          </Sequence>
        )}
      </div>
    </AbsoluteFill>
  );
};
