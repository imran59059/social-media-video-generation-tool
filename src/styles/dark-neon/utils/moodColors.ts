import { interpolateColors } from 'remotion';
import type { MoodKind, TimedScene } from '../../../types/project';

export const MOOD_COLORS: Record<MoodKind, string> = {
  problem: '#f43f5e',
  solution: '#38bdf8',
  growth: '#10b981',
  brand: '#8b5cf6',
};

export function resolveSceneAccentColor(scene: TimedScene | undefined, defaultColor: string): string {
  if (!scene) {
    return defaultColor;
  }
  if (scene.accentColor) {
    return scene.accentColor;
  }
  if (scene.mood && MOOD_COLORS[scene.mood]) {
    return MOOD_COLORS[scene.mood];
  }
  return defaultColor;
}

/**
 * Smoothly blends accent color across scene boundaries over a 0.5s window
 * so background themes never flash abruptly.
 */
export function resolveSmoothAccentColor(
  scenes: TimedScene[],
  currentSec: number,
  defaultColor: string,
): string {
  if (!scenes.length) {
    return defaultColor;
  }

  const activeIdx = scenes.findIndex(
    (s) => currentSec >= s.startSec && currentSec < s.endSec,
  );
  if (activeIdx === -1) {
    return resolveSceneAccentColor(scenes[scenes.length - 1], defaultColor);
  }

  const currentScene = scenes[activeIdx];
  const targetColor = resolveSceneAccentColor(currentScene, defaultColor);

  if (activeIdx === 0) {
    return targetColor;
  }

  const prevColor = resolveSceneAccentColor(scenes[activeIdx - 1], defaultColor);
  if (prevColor === targetColor) {
    return targetColor;
  }

  const transitionSec = 0.5;
  const elapsed = currentSec - currentScene.startSec;
  if (elapsed < transitionSec) {
    const t = Math.max(0, Math.min(1, elapsed / transitionSec));
    return interpolateColors(t, [0, 1], [prevColor, targetColor]);
  }

  return targetColor;
}
