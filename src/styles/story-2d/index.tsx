import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ScenePayload } from '../../types/project';
import type { StyleRuntimeProps } from '../../types/style';
import { FONT_FAMILY_BENGALI_FIRST } from '../../shared/typography/fonts';
import { ProjectPathsProvider } from '../../shared/audio/ProjectPathsContext';
import { SfxCue } from '../../shared/sfx/SfxCue';
import {
  DynamicStoryStage,
  StoryBackdrop,
  TopNarrativeCaptions,
  ViewfinderFrame,
  resolveStoryHighlightColor,
} from './components/StoryShellPrimitives';

const FONT_FAMILY = FONT_FAMILY_BENGALI_FIRST;

function resolveScenePill(scene: ScenePayload): string | undefined {
  if ('badge' in scene && scene.badge) return scene.badge;
  if ('title' in scene && scene.title) return scene.title;
  return undefined;
}

export const Story2dReel: React.FC<StyleRuntimeProps> = ({
  project,
  config,
  captions,
  hasVoiceover,
  hasBgMusic,
  audioFile = 'voiceover.mp3',
  bgMusicFile,
  agencyName = 'Alixia Software Agency',
  availableSfx = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeScene = config.scenes.find(
    (sc) => currentSec >= sc.startSec && currentSec < sc.endSec,
  );
  const activePayload = activeScene ? ((activeScene.data ?? activeScene) as ScenePayload) : undefined;
  const activeAccent = resolveStoryHighlightColor(activeScene?.mood);
  const activePill = activePayload ? resolveScenePill(activePayload) : undefined;
  const displayAgency = config.agencyName || agencyName;

  return (
    <ProjectPathsProvider project={project}>
      <AbsoluteFill style={{ fontFamily: FONT_FAMILY, overflow: 'hidden' }}>
        <StoryBackdrop mood={activeScene?.mood} bgHint={activeScene?.direction?.bgHint} />

        {hasVoiceover ? <Audio src={staticFile(audioFile)} volume={1} /> : null}
        {hasBgMusic && bgMusicFile ? (
          <Audio src={staticFile(bgMusicFile)} volume={config.bgMusicVolume ?? 0.08} loop />
        ) : null}

        <ViewfinderFrame agencyName={displayAgency} />

        <TopNarrativeCaptions
          captions={captions}
          accentColor={activeAccent}
          pillText={activePill}
        />

        {config.scenes.map((scene, idx) => {
          const from = Math.max(0, Math.round(scene.startSec * fps));
          const duration = Math.max(1, Math.round((scene.endSec - scene.startSec) * fps));
          const payload = (scene.data ?? scene) as ScenePayload;
          const sceneKey = scene.id ?? `scene-${idx + 1}`;
          const sceneAccent = resolveStoryHighlightColor(scene.mood);
          const projectSeed = `${project ?? 'default'}::${displayAgency}`;

          return (
            <Sequence key={sceneKey} from={from} durationInFrames={duration}>
              <SfxCue sfx={scene.sfx} availableSfx={availableSfx} volume={0.22} />
              <DynamicStoryStage
                scene={payload}
                sceneKey={sceneKey}
                sceneIndex={idx}
                projectSeed={projectSeed}
                mood={scene.mood}
                bgHint={scene.direction?.bgHint}
                keywords={scene.direction?.keywords}
                accentColor={sceneAccent}
                transition={scene.transition}
              />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </ProjectPathsProvider>
  );
};
