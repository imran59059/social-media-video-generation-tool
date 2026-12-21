import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ComposedBlock, ComposedSceneData } from '../../../../types/project';
import { FloatingStage, KineticHeadline } from '../MotionPrimitives';
import { IllustrationRenderer } from '../illustrations/IllustrationRenderer';
import { DynamicUiBlock } from '../blocks/DynamicUiBlock';
import { StockBlock, type StockManifestEntry } from '../blocks/StockBlock';

export const ComposedScene: React.FC<{
  data: ComposedSceneData;
  accentColor: string;
  stockManifest?: Record<string, StockManifestEntry>;
}> = ({ data, accentColor, stockManifest }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
  const layout = data.layout ?? 'center-stage';

  const renderBlock = (block: ComposedBlock, idx: number, fullBleedStock = false) => {
    switch (block.kind) {
      case 'stock':
        return (
          <StockBlock
            key={idx}
            data={block}
            accentColor={accentColor}
            stockManifest={stockManifest}
            fullBleed={fullBleedStock}
          />
        );
      case 'ui':
        return <DynamicUiBlock key={idx} data={block} accentColor={accentColor} />;
      case 'illustration':
        return (
          <FloatingStage key={idx} floatAmplitude={6} tiltDeg={1.6}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
              <IllustrationRenderer
                name={block.illustration}
                diagram={block.diagram}
                layers={block.layers}
                svg={block.svg}
                accentColor={accentColor}
                size={520}
              />
              {block.label ? (
                <div
                  style={{
                    padding: '10px 26px',
                    borderRadius: 999,
                    backgroundColor: `${accentColor}20`,
                    border: `1.5px solid ${accentColor}55`,
                    color: '#f8fafc',
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                >
                  {block.label}
                </div>
              ) : null}
            </div>
          </FloatingStage>
        );
      case 'text':
        return (
          <div key={idx} style={{ maxWidth: 900, textAlign: 'center' }}>
            <KineticHeadline
              text={block.headline}
              highlightWord={block.highlightWord}
              accentColor={accentColor}
              fontSize={58}
            />
            {block.subtext ? (
              <p style={{ marginTop: 18, fontSize: 30, color: 'rgba(226,232,240,0.85)' }}>
                {block.subtext}
              </p>
            ) : null}
          </div>
        );
    }
  };

  if (layout === 'full-stock') {
    const stockBlock = data.blocks.find((b) => b.kind === 'stock');
    const foregroundBlocks = data.blocks.filter((b) => b.kind !== 'stock');
    return (
      <AbsoluteFill>
        {stockBlock ? renderBlock(stockBlock, 0, true) : null}
        <AbsoluteFill
          style={{
            padding: '170px 56px 400px',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 32,
          }}
        >
          {foregroundBlocks.map((b, i) => renderBlock(b, i + 1, false))}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill
      style={{
        padding: '170px 56px 400px',
        justifyContent: 'center',
        alignItems: 'center',
        gap: layout === 'split-vertical' ? 36 : 28,
      }}
    >
      {data.title ? (
        <h2
          style={{
            margin: 0,
            fontSize: 50,
            fontWeight: 900,
            color: '#ffffff',
            textAlign: 'center',
            opacity: titleSpring,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [20, 0])}px)`,
          }}
        >
          {data.title}
        </h2>
      ) : null}

      {data.blocks.map((block, idx) => (
        <div
          key={idx}
          style={{
            width: block.kind === 'stock' ? '100%' : 'auto',
            height: block.kind === 'stock' ? 460 : 'auto',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {renderBlock(block, idx, false)}
        </div>
      ))}
    </AbsoluteFill>
  );
};
