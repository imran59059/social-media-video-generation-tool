import React from 'react';
import { Composition, getInputProps, type CalculateMetadataFunction } from 'remotion';
import type { StylePlugin, StyleRuntimeProps } from '../types/style';
import { loadProjectRuntime } from './ProjectLoader';
import { STYLE_PLUGINS } from './registry';

type RootCliInputProps = {
  style?: string;
  project?: string;
};

function createCalculateMetadata(
  plugin: StylePlugin,
  defaultProject?: string,
): CalculateMetadataFunction<StyleRuntimeProps> {
  return async ({ props }) => {
    const loaded = await loadProjectRuntime(plugin.meta, props?.project ?? defaultProject);
    return {
      durationInFrames: loaded.durationInFrames,
      fps: plugin.meta.fps,
      width: plugin.meta.width,
      height: plugin.meta.height,
      props: loaded.props,
    };
  };
}

export const RemotionRoot: React.FC = () => {
  const inputProps = getInputProps() as RootCliInputProps;
  const preferredStyle = inputProps?.style?.toLowerCase();

  // Put the requested style first so Remotion Studio opens directly on it
  const orderedPlugins = preferredStyle
    ? [
        ...STYLE_PLUGINS.filter(
          (p) =>
            p.meta.id.toLowerCase() === preferredStyle ||
            p.meta.compositionId.toLowerCase() === preferredStyle,
        ),
        ...STYLE_PLUGINS.filter(
          (p) =>
            p.meta.id.toLowerCase() !== preferredStyle &&
            p.meta.compositionId.toLowerCase() !== preferredStyle,
        ),
      ]
    : STYLE_PLUGINS;

  return (
    <>
      {orderedPlugins.map((plugin) => (
        <Composition
          key={plugin.meta.id}
          id={plugin.meta.compositionId}
          component={plugin.component}
          durationInFrames={plugin.meta.fps * plugin.meta.defaultDurationSec}
          fps={plugin.meta.fps}
          width={plugin.meta.width}
          height={plugin.meta.height}
          calculateMetadata={createCalculateMetadata(plugin, inputProps?.project)}
          defaultProps={{
            project: inputProps?.project,
            config: {
              agencyName: 'Alixia Software Agency',
              accentColor: '#38bdf8',
              scenes: [],
            },
            captions: [],
            hasVoiceover: false,
            hasBgMusic: false,
            audioFile: 'voiceover.mp3',
            agencyName: 'Alixia Software Agency',
            availableSfx: {},
            stockManifest: {},
          }}
        />
      ))}
    </>
  );
};
