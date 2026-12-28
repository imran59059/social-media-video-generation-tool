import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { ScenePayload } from '../../types/project';
import type { StyleRuntimeProps } from '../../types/style';
import { FONT_FAMILY_BENGALI_FIRST } from '../../shared/typography/fonts';
import { SfxCue } from '../../shared/sfx/SfxCue';
import { getMoodAccent } from './config';
import {
  MotionStageBackground,
  MotionTransition,
  PersistentHud,
} from './components/MotionStage';
import { KineticCaptions } from './components/KineticCaptions';
import type { CameraBeat, FocusHighlight } from './components/MotionOverlays';
import { ShotTimelineStage, type MotionShot } from './components/ShotTimelineStage';
import { MotionSceneRenderer } from './scenes/MotionSceneRenderer';

export const MotionGraphicsReel: React.FC<StyleRuntimeProps> = ({
  project,
  config,
  captions,
  hasVoiceover,
  hasBgMusic,
  audioFile,
  bgMusicFile,
  agencyName,
  availableSfx,
  availableProjectSfx,
  resolvedStyleAssets,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeIdx = Math.max(
    0,
    config.scenes.findIndex((s) => currentSec >= s.startSec && currentSec < s.endSec),
  );
  const activeScene = config.scenes[activeIdx] ?? config.scenes[0];
  const activeAccent = getMoodAccent(activeScene?.mood, activeScene?.accentColor ?? config.accentColor);
  const ghostNumber = String(activeIdx + 1).padStart(2, '0');
  const displayBrand = agencyName ?? config.agencyName ?? '';

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT_FAMILY_BENGALI_FIRST,
        overflow: 'hidden',
      }}
    >
      <MotionStageBackground accent={activeAccent} ghostNumber={ghostNumber} />

      {hasVoiceover && audioFile ? <Audio src={staticFile(audioFile)} /> : null}
      {hasBgMusic && bgMusicFile ? (
        <Audio src={staticFile(bgMusicFile)} volume={config.bgMusicVolume ?? 0.06} loop />
      ) : null}

      <PersistentHud
        currentIndex={activeIdx}
        totalCount={config.scenes.length}
        accent={activeAccent}
        brandLabel={displayBrand}
      />

      {config.scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startSec * fps));
        const duration = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
        const payload = (scene.data ?? scene) as ScenePayload;
        const sceneKey = scene.id ?? `scene-${idx + 1}`;
        const assetPath = resolvedStyleAssets?.[sceneKey];
        const extras = scene as unknown as {
          shots?: MotionShot[];
          cameraBeats?: CameraBeat[];
          focusHighlights?: FocusHighlight[];
          stampLabel?: string;
          heroStat?: string;
        };

        return (
          <Sequence key={scene.id ?? `mg-${idx}`} from={from} durationInFrames={duration}>
            <MotionTransition kind={scene.transition ?? 'scale-pop'}>
              {extras.shots && extras.shots.length > 0 ? (
                <ShotTimelineStage
                  project={project}
                  shots={extras.shots}
                  fallbackAsset={assetPath}
                  defaultMood={scene.mood}
                  accentOverride={scene.accentColor ?? config.accentColor}
                  availableProjectSfx={availableProjectSfx}
                />
              ) : (
                <>
                  <SfxCue sfx={scene.sfx} availableSfx={availableSfx} volume={0.22} />
                  <MotionSceneRenderer
                    scene={payload}
                    mood={scene.mood}
                    accentOverride={scene.accentColor ?? config.accentColor}
                    assetPath={assetPath}
                    cameraBeats={extras.cameraBeats}
                    focusHighlights={extras.focusHighlights}
                    stampLabel={extras.stampLabel}
                    heroStat={extras.heroStat}
                  />
                </>
              )}
            </MotionTransition>
          </Sequence>
        );
      })}

      <KineticCaptions
        captions={captions}
        mood={activeScene?.mood}
        accentOverride={activeScene?.accentColor ?? config.accentColor}
      />
    </AbsoluteFill>
  );
};
