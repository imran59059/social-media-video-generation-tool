import React from 'react';
import { Audio, staticFile } from 'remotion';
import type { SfxKind } from '../../types/project';

export const SFX_FILES: Record<SfxKind, string> = {
  pop: 'sfx/pop.wav',
  whoosh: 'sfx/whoosh.wav',
  click: 'sfx/click.wav',
  notification: 'sfx/notification.wav',
  success: 'sfx/success.wav',
};

export const SfxCue: React.FC<{
  sfx?: SfxKind;
  availableSfx?: Record<string, boolean>;
  volume?: number;
}> = ({ sfx, availableSfx, volume = 0.4 }) => {
  if (!sfx || !availableSfx?.[sfx]) {
    return null;
  }

  return <Audio src={staticFile(SFX_FILES[sfx])} volume={volume} />;
};
