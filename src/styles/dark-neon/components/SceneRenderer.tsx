import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { ScenePayload, SfxKind, TransitionKind } from '../../../types/project';
import type { KeywordVisualEvent } from '../utils/keywordVisuals';
import { TransitionWrapper } from './MotionPrimitives';
import { SfxCue } from '../../../shared/sfx/SfxCue';
import { HookScene } from './scenes/HookScene';
import { SpotlightScene } from './scenes/SpotlightScene';
import { ComposedScene } from './scenes/ComposedScene';
import { StockBlock, type StockManifestEntry } from './blocks/StockBlock';
import { DynamicUiBlock } from './blocks/DynamicUiBlock';
import { ComparisonScene } from './scenes/ComparisonScene';
import { FlowScene } from './scenes/FlowScene';
import { StatsScene } from './scenes/StatsScene';
import { MockupScene } from './scenes/MockupScene';
import { CtaScene } from './scenes/CtaScene';

export const SceneRenderer: React.FC<{
  scene: ScenePayload;
  accentColor: string;
  transition?: TransitionKind;
  sfx?: SfxKind;
  availableSfx?: Record<string, boolean>;
  keywordEvents?: KeywordVisualEvent[];
  stockManifest?: Record<string, StockManifestEntry>;
}> = ({ scene, accentColor, transition = 'scale-pop', sfx, availableSfx, keywordEvents, stockManifest }) => {
  const renderInner = () => {
    if (!scene || !scene.type) {
      return null;
    }
    switch (scene.type) {
      case 'hook':
        return <HookScene data={scene} accentColor={accentColor} />;
      case 'spotlight':
        return (
          <SpotlightScene
            data={scene}
            accentColor={accentColor}
            availableSfx={availableSfx}
            keywordEvents={keywordEvents}
          />
        );
      case 'composed':
        return <ComposedScene data={scene} accentColor={accentColor} stockManifest={stockManifest} />;
      case 'stock':
        return <StockBlock data={scene} accentColor={accentColor} stockManifest={stockManifest} fullBleed />;
      case 'ui':
        return (
          <AbsoluteFill style={{ padding: '170px 56px 400px', justifyContent: 'center', alignItems: 'center' }}>
            <DynamicUiBlock data={scene} accentColor={accentColor} />
          </AbsoluteFill>
        );
      case 'comparison':
        return <ComparisonScene data={scene} accentColor={accentColor} />;
      case 'flow':
        return <FlowScene data={scene} accentColor={accentColor} />;
      case 'stats':
        return <StatsScene data={scene} accentColor={accentColor} />;
      case 'mockup':
        return <MockupScene data={scene} accentColor={accentColor} />;
      case 'cta':
        return <CtaScene data={scene} accentColor={accentColor} />;
    }
  };

  return (
    <TransitionWrapper kind={transition}>
      <SfxCue sfx={sfx} availableSfx={availableSfx} />
      {renderInner()}
    </TransitionWrapper>
  );
};
