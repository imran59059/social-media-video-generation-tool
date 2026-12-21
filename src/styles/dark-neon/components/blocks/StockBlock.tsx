import React, { useState } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { StockBlockData } from '../../../../types/project';
import { useProjectPaths } from '../../../../shared/audio/ProjectPathsContext';

export type StockManifestEntry = {
  file: string;
  mediaType: 'video' | 'image';
};

export const StockBlock: React.FC<{
  data: Omit<StockBlockData, 'kind'>;
  accentColor: string;
  stockManifest?: Record<string, StockManifestEntry>;
  fullBleed?: boolean;
}> = ({ data, accentColor, stockManifest = {}, fullBleed = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const [mediaError, setMediaError] = useState(false);
  const { stockBase } = useProjectPaths();

  const manifestEntry = data.stockQuery ? stockManifest[data.stockQuery] : undefined;
  const resolvedFile = data.stockFile ?? manifestEntry?.file;
  const mediaType = data.mediaType ?? manifestEntry?.mediaType ?? (resolvedFile?.endsWith('.mp4') ? 'video' : 'image');

  const progress = Math.min(1, frame / Math.max(1, durationInFrames));
  const motionType = data.motion?.type ?? 'slow-zoom';
  const scaleFrom = data.motion?.scaleFrom ?? 1;
  const scaleTo = data.motion?.scaleTo ?? 1.08;

  let scale = 1;
  let translateX = 0;

  if (motionType === 'slow-zoom') {
    scale = interpolate(progress, [0, 1], [scaleFrom, scaleTo]);
  } else if (motionType === 'pan-left') {
    scale = 1.08;
    translateX = interpolate(progress, [0, 1], [24, -24]);
  } else if (motionType === 'pan-right') {
    scale = 1.08;
    translateX = interpolate(progress, [0, 1], [-24, 24]);
  }

  const blurPx = data.treatment?.blur ?? 0;
  const saturation = data.treatment?.saturation ?? 0.9;
  const overlayOpacity = data.treatment?.overlayOpacity ?? 0.42;
  const overlayKind = data.treatment?.overlay ?? 'gradient';

  const mediaStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: data.fit ?? 'cover',
    transform: `scale(${scale}) translateX(${translateX}px)`,
    filter: `saturate(${saturation})${blurPx > 0 ? ` blur(${blurPx}px)` : ''}`,
  };

  const titlePos = data.position ?? 'bottom';
  const titleAlignStyle: React.CSSProperties =
    titlePos === 'top'
      ? { top: 170, bottom: 'auto' }
      : titlePos === 'center'
        ? { top: '50%', transform: 'translateY(-50%)' }
        : { bottom: 380, top: 'auto' };

  return (
    <div
      style={{
        position: fullBleed ? 'absolute' : 'relative',
        inset: fullBleed ? 0 : undefined,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        borderRadius: fullBleed ? 0 : 32,
        backgroundColor: '#060913',
      }}
    >
      {resolvedFile && !mediaError ? (
        mediaType === 'video' ? (
          <OffthreadVideo
            src={staticFile(`${stockBase}/${resolvedFile}`)}
            muted
            style={mediaStyle}
            onError={() => setMediaError(true)}
          />
        ) : (
          <Img
            src={staticFile(`${stockBase}/${resolvedFile}`)}
            style={mediaStyle}
            onError={() => setMediaError(true)}
          />
        )
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at center, ${accentColor}22 0%, #060913 70%)`,
          }}
        />
      )}

      {overlayKind !== 'none' ? (
        <AbsoluteFill
          style={{
            background:
              overlayKind === 'gradient'
                ? `linear-gradient(180deg, rgba(6,9,19,${overlayOpacity + 0.2}) 0%, rgba(6,9,19,${overlayOpacity * 0.7}) 45%, rgba(6,9,19,${overlayOpacity + 0.35}) 100%)`
                : `rgba(6, 9, 19, ${overlayOpacity})`,
          }}
        />
      ) : null}

      {data.title ? (
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            textAlign: 'center',
            ...titleAlignStyle,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              padding: '14px 28px',
              borderRadius: 20,
              backgroundColor: 'rgba(10, 15, 30, 0.78)',
              border: `1.5px solid ${accentColor}55`,
              color: '#ffffff',
              fontSize: 40,
              fontWeight: 800,
              boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
            }}
          >
            {data.title}
          </div>
        </div>
      ) : null}
    </div>
  );
};
