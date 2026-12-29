import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Box, Clapperboard } from 'lucide-react';
import type { ScenePayload, TimedScene } from '../../../types/project';
import { BLENDER_3D_TOKENS } from '../config';
import { BlenderGlassPanel } from '../components/BlenderPrimitives';

const VIDEO_EXT_RE = /\.(mp4|webm|mov)$/i;

function extractMotionTexts(scene: TimedScene): string[] {
  const anyScene = scene as unknown as Record<string, unknown>;
  const ms = anyScene.motionSequence as { composition?: Record<string, unknown>[] } | undefined;
  if (!ms || !Array.isArray(ms.composition)) return [];
  const results: string[] = [];
  for (const obj of ms.composition) {
    const raw = typeof obj.text === 'string' ? obj.text : typeof obj.label === 'string' ? obj.label : '';
    const cleaned = raw.replace(/\s*\n\s*/g, ' · ').trim();
    if (cleaned && !results.includes(cleaned)) results.push(cleaned);
  }
  return results;
}

function extractSceneTitle(scene: TimedScene, payload: ScenePayload, index: number): string {
  const anyPayload = payload as unknown as Record<string, unknown>;
  const anyScene = scene as unknown as Record<string, unknown>;
  const motionTexts = extractMotionTexts(scene);
  const candidates = [
    anyPayload.headline,
    anyPayload.title,
    anyScene.headline,
    anyScene.title,
    scene.direction?.visualIntent,
    motionTexts[0],
    scene.id,
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  return `3D Scene ${index + 1}`;
}

function extractSceneSubtext(scene: TimedScene, payload: ScenePayload): string | undefined {
  const anyPayload = payload as unknown as Record<string, unknown>;
  const anyScene = scene as unknown as Record<string, unknown>;
  const motionTexts = extractMotionTexts(scene);
  const candidates = [
    anyPayload.subtext,
    anyPayload.subtitle,
    anyScene.subtext,
    scene.direction?.visualIntent,
    motionTexts[1],
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  return undefined;
}

function extractSceneBullets(scene: TimedScene, payload: ScenePayload): string[] {
  const anyPayload = payload as unknown as Record<string, unknown>;
  if (Array.isArray(anyPayload.bullets)) {
    return anyPayload.bullets.filter((b): b is string => typeof b === 'string').slice(0, 3);
  }
  const motionTexts = extractMotionTexts(scene);
  return motionTexts.length > 2 ? motionTexts.slice(2, 5) : [];
}

export const BlenderSceneRenderer: React.FC<{
  scene: TimedScene;
  payload: ScenePayload;
  index: number;
  accent: string;
  assetPath?: string;
}> = ({ scene, payload, index, accent, assetPath }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const title = extractSceneTitle(scene, payload, index);
  const subtext = extractSceneSubtext(scene, payload);
  const bullets = extractSceneBullets(scene, payload);
  const sceneKey = scene.id ?? `scene-${index + 1}`;
  const anyPayload = payload as unknown as Record<string, unknown>;
  const hasExplicitHeading = Boolean(anyPayload.headline || anyPayload.title);

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  const gentleZoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.06], {
    extrapolateRight: 'clamp',
  });

  // Case 1: Rendered Blender asset exists (.mp4/.webm video OR .png/.jpg/.webp still)
  if (assetPath) {
    const isVideo = VIDEO_EXT_RE.test(assetPath);
    const mediaSrc = staticFile(assetPath);

    return (
      <AbsoluteFill>
        {/* Full-bleed rendered 3D clip or frame */}
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          {isVideo ? (
            <OffthreadVideo
              src={mediaSrc}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${gentleZoom * 0.99})`,
              }}
            />
          ) : (
            <Img
              src={mediaSrc}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${gentleZoom})`,
              }}
            />
          )}

          {/* Subtle top & bottom gradient scrims so HUD & captions stay crisp */}
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(180deg, rgba(5,8,15,0.68) 0%, transparent 24%, transparent 66%, rgba(5,8,15,0.82) 100%)',
              pointerEvents: 'none',
            }}
          />
        </AbsoluteFill>

        {/* Minimal floating headline badge only when scene explicitly provides a headline/title */}
        {hasExplicitHeading && (
          <div
            style={{
              position: 'absolute',
              top: 148,
              left: 60,
              right: 60,
              display: 'flex',
              justifyContent: 'center',
              opacity: Math.min(1, enter * 1.4),
              transform: `translateY(${interpolate(enter, [0, 1], [-18, 0])}px)`,
            }}
          >
            <BlenderGlassPanel
              accent={accent}
              style={{
                padding: '16px 32px',
                borderRadius: 20,
                maxWidth: 920,
              }}
            >
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 900,
                  lineHeight: 1.22,
                  color: BLENDER_3D_TOKENS.textMain,
                  textAlign: 'center',
                }}
              >
                {title}
              </div>
            </BlenderGlassPanel>
          </div>
        )}
      </AbsoluteFill>
    );
  }

  // Case 2: Fallback preview card when the Blender clip hasn't been rendered yet
  const spin = interpolate(frame, [0, Math.max(1, durationInFrames)], [-8, 12]);
  const floatY = Math.sin(frame / 18) * 10;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 64px 280px',
      }}
    >
      <BlenderGlassPanel
        accent={accent}
        style={{
          width: '100%',
          maxWidth: 920,
          padding: '48px 44px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 26,
          opacity: Math.min(1, enter * 1.35),
          transform: `translateY(${interpolate(enter, [0, 1], [28, 0]) + floatY * 0.35}px)`,
        }}
      >
        {/* Procedural pseudo-3D cube badge */}
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 28,
            background: `linear-gradient(145deg, ${accent}38 0%, rgba(15, 23, 42, 0.9) 100%)`,
            border: `2px solid ${accent}`,
            boxShadow: `0 18px 48px ${accent}33`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `perspective(600px) rotateY(${spin}deg) rotateX(10deg)`,
          }}
        >
          <Box size={54} color={accent} strokeWidth={2.2} />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 18px',
            borderRadius: 999,
            backgroundColor: `${accent}20`,
            border: `1px solid ${accent}66`,
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 1.4,
            color: accent,
            textTransform: 'uppercase',
          }}
        >
          <Clapperboard size={18} />
          <span>
            Scene {String(index + 1).padStart(2, '0')} · {(scene.mood ?? 'brand').toUpperCase()}
          </span>
        </div>

        <div
          style={{
            fontSize: 52,
            fontWeight: 900,
            lineHeight: 1.18,
            textAlign: 'center',
            color: BLENDER_3D_TOKENS.textMain,
          }}
        >
          {title}
        </div>

        {subtext && subtext !== title && (
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.42,
              textAlign: 'center',
              color: BLENDER_3D_TOKENS.textMuted,
              maxWidth: 780,
            }}
          >
            {subtext}
          </div>
        )}

        {bullets.length > 0 && (
          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              marginTop: 6,
            }}
          >
            {bullets.map((b, i) => (
              <div
                key={i}
                style={{
                  padding: '14px 20px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(15, 23, 42, 0.72)',
                  borderLeft: `4px solid ${accent}`,
                  fontSize: 26,
                  color: BLENDER_3D_TOKENS.textMain,
                }}
              >
                {b}
              </div>
            ))}
          </div>
        )}

        {/* Expected render path hint */}
        <div
          style={{
            marginTop: 10,
            padding: '10px 20px',
            borderRadius: 12,
            backgroundColor: 'rgba(2, 6, 14, 0.78)',
            border: `1px dashed ${accent}55`,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 19,
            color: BLENDER_3D_TOKENS.textMuted,
            textAlign: 'center',
          }}
        >
          awaiting render: assets/blender-3d/{sceneKey}.mp4
        </div>
      </BlenderGlassPanel>
    </AbsoluteFill>
  );
};
