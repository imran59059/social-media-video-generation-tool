import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  Bookmark,
  Check,
  Heart,
  MapPin,
  PhoneCall,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import type { MotionSequence, ScenePayload, SfxKind, SpotlightVariant } from '../../../types/project';
import { SfxCue } from '../../../shared/sfx/SfxCue';
import { PAPER_VOX_TOKENS } from '../config';
import { MotionSequenceStage } from '../motion/MotionSequenceStage';

const PAPER_VOX_SFX_ROTATION: SfxKind[] = [
  'paper-flip',
  'shutter',
  'tape-stick',
  'marker-sweep',
  'stamp',
  'slide-whoosh',
];

function pickBeatSfx(explicitSfx: SfxKind | undefined, idx: number, isDark: boolean): SfxKind {
  if (explicitSfx) return explicitSfx;
  if (isDark && idx % 3 === 0) return 'paper-tear';
  return PAPER_VOX_SFX_ROTATION[idx % PAPER_VOX_SFX_ROTATION.length];
}
import {
  HighlighterSpan,
  PaperCutoutCard,
  PaperHeadline,
} from '../components/PaperPrimitives';

function splitPaperHeadline(
  text: string,
  highlightWord?: string,
): { text: string; highlight?: string }[] {
  if (!highlightWord) return [{ text }];
  const idx = text.toLowerCase().indexOf(highlightWord.toLowerCase());
  if (idx === -1) return [{ text }];
  const before = text.slice(0, idx).trim();
  const match = text.slice(idx, idx + highlightWord.length);
  const after = text.slice(idx + highlightWord.length).trim();

  const lines: { text: string; highlight?: string }[] = [];
  if (before) lines.push({ text: before });
  lines.push({ text: match, highlight: 'yellow' });
  if (after) lines.push({ text: after });
  return lines;
}

function slugifyAutoQuery(query: string): string {
  return query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'icon';
}

function resolvePaperAsset(ref?: string, project?: string): { src: string; isVector: boolean } | null {
  if (!ref) return null;
  if (ref.startsWith('asset:')) {
    const rel = ref.slice('asset:'.length).replace(/^\/+/, '');
    const isVector = rel.toLowerCase().endsWith('.svg');
    return {
      src: staticFile(project ? `projects/${project}/assets/${rel}` : `assets/${rel}`),
      isVector,
    };
  }
  if (ref.startsWith('auto:')) {
    const query = ref.slice('auto:'.length).trim();
    const filename = `auto-${slugifyAutoQuery(query)}.svg`;
    return {
      src: staticFile(project ? `projects/${project}/assets/${filename}` : `assets/${filename}`),
      isVector: true,
    };
  }
  return null;
}

const PaperPenDrawText: React.FC<{
  text: string;
  isDark: boolean;
  idx: number;
}> = ({ text, isDark, idx }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 155, mass: 0.9 },
  });
  const words = text.trim().split(/\s+/).filter(Boolean);
  const writeSpan = Math.min(durationInFrames * 0.55, Math.max(18, words.length * 9));
  const drawProgress = interpolate(frame, [4, Math.min(durationInFrames * 0.65, Math.max(20, writeSpan + 10))], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitFrames = Math.min(8, Math.max(4, Math.floor(durationInFrames * 0.16)));
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - exitFrames), durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Authentic graphite/pencil look on paper
  const pencilColor = isDark ? 'rgba(245, 245, 244, 0.94)' : 'rgba(28, 25, 23, 0.88)';
  const accentColor = isDark ? PAPER_VOX_TOKENS.yellowMarker : PAPER_VOX_TOKENS.redInk;
  const tilt = idx % 2 === 0 ? -1.1 : 1.0;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: '380px 68px 180px',
        opacity: Math.min(1, enter * 1.3) * (1 - exit),
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `rotate(${tilt}deg) translateY(${interpolate(enter, [0, 1], [24, 0])}px) scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
          maxWidth: 920,
        }}
      >
        {/* Ruled sketch paper sheet with progressive pencil-drawn border */}
        <div
          style={{
            position: 'relative',
            padding: '56px 56px 64px',
            backgroundColor: isDark ? 'rgba(38,34,32,0.95)' : '#fffdf6',
            borderRadius: 10,
            boxShadow: isDark
              ? '12px 12px 0px rgba(0,0,0,0.68)'
              : '10px 10px 0px rgba(28,25,23,0.88)',
            backgroundImage: isDark
              ? 'repeating-linear-gradient(to bottom, transparent 0px, transparent 58px, rgba(255,255,255,0.06) 59px)'
              : 'repeating-linear-gradient(to bottom, transparent 0px, transparent 58px, rgba(37,99,235,0.13) 59px)',
            textAlign: 'center',
          }}
        >
          {/* Animated hand-sketched border outline */}
          <svg
            style={{
              position: 'absolute',
              inset: -2,
              width: 'calc(100% + 4px)',
              height: 'calc(100% + 4px)',
              pointerEvents: 'none',
              overflow: 'visible',
            }}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <rect
              x="1"
              y="1"
              width="98"
              height="98"
              rx="2"
              fill="none"
              stroke={pencilColor}
              strokeWidth="1.2"
              strokeDasharray="400"
              strokeDashoffset={400 * (1 - drawProgress)}
              vectorEffect="non-scaling-stroke"
              style={{ strokeWidth: 3 }}
            />
          </svg>

          {/* Progressive word-by-word pencil write-on reveal */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '8px 18px',
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.42,
              letterSpacing: -0.4,
              position: 'relative',
              zIndex: 2,
            }}
          >
            {words.map((word, wIdx) => {
              const wordStart = (wIdx / Math.max(1, words.length)) * writeSpan;
              const wordProgress = interpolate(frame, [wordStart, wordStart + 8], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              // Slight organic pencil sketch slant & texture shadow
              return (
                <span
                  key={`${wIdx}-${word}`}
                  style={{
                    color: pencilColor,
                    opacity: wordProgress,
                    transform: `translateY(${interpolate(wordProgress, [0, 1], [10, 0])}px) rotate(${wIdx % 2 === 0 ? -0.8 : 0.7}deg)`,
                    clipPath: `inset(0 ${(1 - wordProgress) * 100}% 0 0)`,
                    padding: '4px 6px',
                    background:
                      wordProgress > 0.7
                        ? isDark
                          ? 'linear-gradient(transparent 66%, rgba(253,224,71,0.22) 66%)'
                          : 'linear-gradient(transparent 66%, rgba(253,224,71,0.65) 66%)'
                        : 'transparent',
                    textShadow: isDark
                      ? '0 0 1px rgba(255,255,255,0.25)'
                      : '1px 1px 0px rgba(28,25,23,0.12)',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>

          {/* Hand-drawn pencil/marker SVG double underline */}
          <svg
            width="620"
            height="42"
            viewBox="0 0 620 42"
            style={{ marginTop: 18, overflow: 'visible' }}
          >
            <path
              d="M 18 18 Q 165 6, 310 18 T 602 15"
              fill="none"
              stroke={accentColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="640"
              strokeDashoffset={640 * (1 - drawProgress)}
            />
            <path
              d="M 64 31 Q 220 22, 360 32 T 558 28"
              fill="none"
              stroke={pencilColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity={0.75}
              strokeDasharray="520"
              strokeDashoffset={520 * (1 - Math.max(0, (drawProgress - 0.25) / 0.75))}
            />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PaperFullScreenBeat: React.FC<{
  asset: { src: string; isVector: boolean };
  label?: string;
  idx: number;
  isDark: boolean;
}> = ({ asset, idx, isDark }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isFastBeat = durationInFrames < fps * 1.8;

  const enter = spring({
    frame,
    fps,
    config: isFastBeat
      ? { damping: 14, stiffness: 260, mass: 0.8 }
      : { damping: 18, stiffness: 150, mass: 0.9 },
  });

  const exitFrames = Math.min(7, Math.max(4, Math.floor(durationInFrames * 0.16)));
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - exitFrames), durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const opacity = Math.min(1, enter * 1.4) * (1 - exit);
  const scale = interpolate(
    frame,
    [0, Math.max(1, durationInFrames)],
    idx % 2 === 0 ? [1.0, 1.09] : [1.08, 1.01],
    { extrapolateRight: 'clamp' },
  );
  const panX = interpolate(
    frame,
    [0, Math.max(1, durationInFrames)],
    idx % 2 === 0 ? [-14, 14] : [14, -14],
    { extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill
      style={{
        opacity,
        overflow: 'hidden',
        zIndex: 1,
        pointerEvents: 'none',
      }}
    >
      <Img
        src={asset.src}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translateX(${panX}px) scale(${scale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: isDark
            ? 'linear-gradient(180deg, rgba(28,25,23,0.78) 0%, rgba(28,25,23,0.1) 26%, rgba(28,25,23,0.08) 66%, rgba(28,25,23,0.8) 100%)'
            : 'linear-gradient(180deg, rgba(244,239,230,0.82) 0%, rgba(244,239,230,0.12) 26%, rgba(244,239,230,0.06) 66%, rgba(244,239,230,0.82) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const PaperBeatAssetFrame: React.FC<{
  asset: { src: string; isVector: boolean };
  label?: string;
  idx: number;
  variant?: SpotlightVariant;
  isDark?: boolean;
}> = ({ asset, label, idx, variant, isDark = false }) => {
  // Default AI-generated images to centered editorial print card; only full-screen when explicitly set to 'borderless'
  if (!asset.isVector && variant === 'borderless') {
    return <PaperFullScreenBeat asset={asset} label={label} idx={idx} isDark={isDark} />;
  }

  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isFastBeat = durationInFrames < fps * 1.8;

  const pop = spring({
    frame,
    fps,
    config: isFastBeat
      ? { damping: 13, stiffness: 300, mass: 0.7 }
      : { damping: 15, stiffness: 185, mass: 0.85 },
  });

  // Smooth beat-level exit so consecutive beats never hard-cut abruptly
  const exitFrames = Math.min(7, Math.max(4, Math.floor(durationInFrames * 0.16)));
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - exitFrames), durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Rotate 5 distinct editorial entrance choreographies
  const choreo = idx % 5;
  const tiltAngles = [-1.6, 1.3, -0.9, 1.6, -1.2];
  const baseTilt = tiltAngles[idx % tiltAngles.length];

  let enterTransform = '';
  switch (choreo) {
    case 0: // slam-drop (scale down slightly + drop into place)
      enterTransform = `translateY(${interpolate(pop, [0, 1], [-42, 0])}px) scale(${interpolate(pop, [0, 1], [1.1, 1])})`;
      break;
    case 1: // slide-left (tactile card swept in from right)
      enterTransform = `translateX(${interpolate(pop, [0, 1], [95, 0])}px) rotate(${interpolate(pop, [0, 1], [2.4, 0])}deg)`;
      break;
    case 2: // slide-right (tactile card swept in from left)
      enterTransform = `translateX(${interpolate(pop, [0, 1], [-95, 0])}px) rotate(${interpolate(pop, [0, 1], [-2.4, 0])}deg)`;
      break;
    case 3: // zoom-reveal (snap scale up)
      enterTransform = `scale(${interpolate(pop, [0, 1], [0.8, 1])})`;
      break;
    case 4: // tape-rise (classic pinned rise)
    default:
      enterTransform = `translateY(${interpolate(pop, [0, 1], [44, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`;
      break;
  }

  const exitTransform = `translateY(${-exit * 18}px) scale(${1 - exit * 0.04})`;
  const opacity = Math.min(1, pop * 1.45) * (1 - exit);

  // Continuous alive Ken Burns motion on the media inside the frame
  const mediaScale = interpolate(
    frame,
    [0, Math.max(1, durationInFrames)],
    asset.isVector ? [0.94, isFastBeat ? 1.08 : 1.04] : [1.0, isFastBeat ? 1.07 : 1.085],
    { extrapolateRight: 'clamp' },
  );
  const mediaPanX = asset.isVector
    ? 0
    : interpolate(
        frame,
        [0, Math.max(1, durationInFrames)],
        idx % 2 === 0 ? [-10, 10] : [10, -10],
        { extrapolateRight: 'clamp' },
      );

  return (
    <PaperCutoutCard
      tiltDeg={baseTilt}
      tape
      kraft={asset.isVector}
      style={{
        padding: asset.isVector ? '38px 40px 30px' : '20px 22px 28px',
        opacity,
        transform: `rotate(${baseTilt}deg) ${enterTransform} ${exitTransform}`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: asset.isVector ? 24 : 18 }}>
        {asset.isVector ? (
          <div
            style={{
              width: 286,
              height: 286,
              borderRadius: 24,
              backgroundColor: PAPER_VOX_TOKENS.whiteCard,
              border: `3px solid ${PAPER_VOX_TOKENS.ink}`,
              boxShadow: `6px 6px 0px ${PAPER_VOX_TOKENS.ink}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 36,
              overflow: 'hidden',
            }}
          >
            <Img
              src={asset.src}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                transform: `scale(${mediaScale})`,
              }}
            />
          </div>
        ) : (
          <div
            style={{
              width: 900,
              height: 640,
              borderRadius: 10,
              border: `3px solid ${PAPER_VOX_TOKENS.ink}`,
              overflow: 'hidden',
              backgroundColor: PAPER_VOX_TOKENS.paperBg,
            }}
          >
            <Img
              src={asset.src}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `translateX(${mediaPanX}px) scale(${mediaScale})`,
              }}
            />
          </div>
        )}
        {label ? (
          <div
            style={{
              padding: asset.isVector ? '8px 20px' : '6px 18px',
              backgroundColor: asset.isVector ? PAPER_VOX_TOKENS.yellowMarker : 'rgba(253, 224, 71, 0.88)',
              border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
              borderRadius: 6,
              boxShadow: `3px 3px 0px ${PAPER_VOX_TOKENS.ink}`,
              fontSize: asset.isVector ? 34 : 30,
              fontWeight: 900,
              color: PAPER_VOX_TOKENS.ink,
              textAlign: 'center',
              lineHeight: 1.25,
              transform: `rotate(${idx % 2 === 0 ? -0.5 : 0.5}deg)`,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </PaperCutoutCard>
  );
};

function resolveStyleAssetFallback(styleAssetPath?: string): { src: string; isVector: boolean } | null {
  if (!styleAssetPath) return null;
  const isVector = styleAssetPath.toLowerCase().endsWith('.svg');
  return {
    src: staticFile(styleAssetPath),
    isVector,
  };
}

export const PaperSceneRenderer: React.FC<{
  scene: ScenePayload;
  isDark: boolean;
  project?: string;
  styleAssetPath?: string;
  availableSfx?: Record<string, boolean>;
  motionSequence?: MotionSequence;
}> = ({ scene, isDark, project, styleAssetPath, availableSfx = {}, motionSequence }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // If scene defines a 6-layer composable motionSequence, delegate deterministically to MotionSequenceStage
  if (motionSequence?.composition && motionSequence.composition.length > 0) {
    return (
      <MotionSequenceStage
        sequence={motionSequence}
        isDark={isDark}
        project={project}
      />
    );
  }

  switch (scene.type) {
    case 'hook': {
      const cardPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 170 } });
      const hasBeats = Boolean(scene.beats && scene.beats.length > 0);
      const assetSrc = resolvePaperAsset(scene.illustration, project) ?? resolveStyleAssetFallback(styleAssetPath);
      const slowZoom = interpolate(frame, [0, Math.max(1, durationInFrames)], [0.97, 1.05], {
        extrapolateRight: 'clamp',
      });
      if (hasBeats) {
        return (
          <AbsoluteFill>
            {scene.beats!.map((beat, idx) => {
              const from = Math.max(0, Math.round(beat.offsetSec * fps));
              const dur = Math.max(1, Math.round(beat.durationSec * fps));
              const isTextDraw = beat.variant === 'typography' || !beat.illustration;
              const beatAsset = isTextDraw
                ? null
                : resolvePaperAsset(beat.illustration, project) ??
                  (idx === 0 ? resolveStyleAssetFallback(styleAssetPath) : null);
              const beatSfx = pickBeatSfx(beat.sfx ?? (isTextDraw ? 'marker-sweep' : undefined), idx, isDark);
              const isFull = Boolean(beatAsset && !beatAsset.isVector && beat.variant === 'borderless');
              return (
                <Sequence key={idx} from={from} durationInFrames={dur} layout="none">
                  <SfxCue sfx={beatSfx} availableSfx={availableSfx} volume={0.22} />
                  {beat.motionSequence?.composition?.length ? (
                    <MotionSequenceStage sequence={beat.motionSequence} isDark={isDark} project={project} />
                  ) : isTextDraw ? (
                    <PaperPenDrawText
                      text={beat.label ?? scene.headline}
                      isDark={isDark}
                      idx={idx}
                    />
                  ) : beatAsset && isFull ? (
                    <PaperFullScreenBeat asset={beatAsset} idx={idx} isDark={isDark} />
                  ) : (
                    <AbsoluteFill
                      style={{
                        padding: '320px 44px 250px',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {beatAsset ? (
                        <PaperBeatAssetFrame
                          asset={beatAsset}
                          label={undefined}
                          idx={idx}
                          variant={beat.variant}
                          isDark={isDark}
                        />
                      ) : null}
                    </AbsoluteFill>
                  )}
                </Sequence>
              );
            })}
            <div
              style={{
                position: 'absolute',
                top: 300,
                left: 52,
                right: 52,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 18,
                zIndex: 12,
                pointerEvents: 'none',
              }}
            >
              {scene.badge ? (
                <div
                  style={{
                    padding: '8px 24px',
                    backgroundColor: PAPER_VOX_TOKENS.ink,
                    color: PAPER_VOX_TOKENS.yellowMarker,
                    fontSize: 22,
                    fontWeight: 900,
                    borderRadius: 6,
                    boxShadow: `4px 4px 0px ${PAPER_VOX_TOKENS.yellowMarker}`,
                  }}
                >
                  {scene.badge}
                </div>
              ) : null}
              <PaperHeadline
                dark={isDark}
                lines={splitPaperHeadline(scene.headline, scene.highlightWord)}
                fontSize={56}
              />
            </div>
          </AbsoluteFill>
        );
      }

      return (
        <AbsoluteFill
          style={{
            padding: '205px 60px 265px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
          }}
        >
          {scene.badge ? (
            <div
              style={{
                padding: '8px 24px',
                backgroundColor: PAPER_VOX_TOKENS.ink,
                color: PAPER_VOX_TOKENS.yellowMarker,
                fontSize: 24,
                fontWeight: 900,
                borderRadius: 6,
              }}
            >
              {scene.badge}
            </div>
          ) : null}

          <PaperHeadline
            dark={isDark}
            lines={splitPaperHeadline(scene.headline, scene.highlightWord)}
            fontSize={60}
          />

          <>
              {assetSrc ? (
                <PaperCutoutCard
                  tiltDeg={0.6}
                  tape
                  dark={isDark}
                  style={{
                    width: assetSrc.isVector ? 360 : 760,
                    padding: assetSrc.isVector ? 28 : 18,
                    opacity: cardPop,
                    transform: `rotate(0.6deg) scale(${interpolate(cardPop, [0, 1], [0.92, 1])})`,
                  }}
                >
                  <div style={{ overflow: 'hidden', borderRadius: 6, border: assetSrc.isVector ? 'none' : `2px solid ${PAPER_VOX_TOKENS.ink}` }}>
                    <Img
                      src={assetSrc.src}
                      style={{
                        width: '100%',
                        height: assetSrc.isVector ? 280 : 420,
                        objectFit: assetSrc.isVector ? 'contain' : 'cover',
                        transform: `scale(${slowZoom})`,
                      }}
                    />
                  </div>
                </PaperCutoutCard>
              ) : null}

              <PaperCutoutCard
                tiltDeg={-0.8}
                tape={!assetSrc}
                dark={isDark}
                style={{
                  width: 880,
                  padding: '22px 28px',
                  opacity: cardPop,
                  transform: `rotate(-0.8deg) translateY(${interpolate(cardPop, [0, 1], [24, 0])}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <div
                    style={{
                      padding: 14,
                      backgroundColor: PAPER_VOX_TOKENS.yellowMarker,
                      border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
                      borderRadius: 8,
                    }}
                  >
                    <Search size={30} color={PAPER_VOX_TOKENS.ink} strokeWidth={2.6} />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: isDark ? '#fafaf9' : PAPER_VOX_TOKENS.ink }}>
                    {scene.subtext ?? scene.headline}
                  </div>
                </div>
              </PaperCutoutCard>
          </>
        </AbsoluteFill>
      );
    }

    case 'comparison': {
      const leftAnim = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 170 } });
      const rightStart = Math.max(18, Math.round(durationInFrames * 0.36));
      const rightAnim = spring({ frame: Math.max(0, frame - rightStart), fps, config: { damping: 14, stiffness: 170 } });

      return (
        <AbsoluteFill
          style={{
            padding: '210px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 32,
          }}
        >
          <PaperHeadline dark={isDark} lines={[{ text: scene.title, highlight: 'yellow' }]} fontSize={58} />

          <div style={{ width: 880, display: 'flex', flexDirection: 'column', gap: 24 }}>
            {[
              { item: scene.left, anim: leftAnim, tilt: -1.0, isBad: scene.left.accent === 'red' },
              { item: scene.right, anim: rightAnim, tilt: 0.9, isBad: scene.right.accent === 'red' },
            ].map(({ item, anim, tilt, isBad }, idx) => (
              <PaperCutoutCard
                key={idx}
                tiltDeg={tilt}
                dark={isDark}
                style={{
                  padding: '26px 30px',
                  opacity: anim,
                  backgroundColor: isBad ? '#fee2e2' : '#dcfce7',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {isBad ? (
                      <X size={30} color={PAPER_VOX_TOKENS.redInk} strokeWidth={3} />
                    ) : (
                      <Check size={30} color={PAPER_VOX_TOKENS.greenInk} strokeWidth={3} />
                    )}
                    <span style={{ fontSize: 32, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>
                      {item.title}
                    </span>
                  </div>
                  {item.badge ? (
                    <span
                      style={{
                        padding: '4px 14px',
                        backgroundColor: PAPER_VOX_TOKENS.whiteCard,
                        border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
                        borderRadius: 6,
                        fontSize: 22,
                        fontWeight: 900,
                        color: isBad ? PAPER_VOX_TOKENS.redInk : PAPER_VOX_TOKENS.greenInk,
                      }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                {item.points.map((pt, pIdx) => (
                  <div key={pIdx} style={{ fontSize: 26, fontWeight: 700, color: PAPER_VOX_TOKENS.ink, marginTop: 6 }}>
                    • {pt}
                  </div>
                ))}
              </PaperCutoutCard>
            ))}
          </div>
        </AbsoluteFill>
      );
    }

    case 'spotlight': {
      const hasBeats = Boolean(scene.beats && scene.beats.length > 0);
      const sceneAsset = resolvePaperAsset(scene.illustration, project) ?? resolveStyleAssetFallback(styleAssetPath);
      const totalBeats = hasBeats ? scene.beats!.length : 0;
      return (
        <AbsoluteFill>
          {hasBeats ? (
            scene.beats!.map((beat, idx) => {
              const from = Math.max(0, Math.round(beat.offsetSec * fps));
              const dur = Math.max(1, Math.round(beat.durationSec * fps));
              const isTextDraw = beat.variant === 'typography' || (!beat.illustration && !beat.diagram?.nodes);
              const beatAsset = isTextDraw
                ? null
                : resolvePaperAsset(beat.illustration, project) ??
                  (idx === 0 ? resolveStyleAssetFallback(styleAssetPath) : null);
              const beatSfx = pickBeatSfx(beat.sfx ?? (isTextDraw ? 'marker-sweep' : undefined), idx, isDark);
              const isFull = Boolean(beatAsset && !beatAsset.isVector && beat.variant === 'borderless');
              return (
                <Sequence key={idx} from={from} durationInFrames={dur} layout="none">
                  <SfxCue sfx={beatSfx} availableSfx={availableSfx} volume={0.22} />
                  {beat.motionSequence?.composition?.length ? (
                    <MotionSequenceStage sequence={beat.motionSequence} isDark={isDark} project={project} />
                  ) : isTextDraw ? (
                    <PaperPenDrawText
                      text={beat.label ?? scene.subtitle ?? scene.title ?? ''}
                      isDark={isDark}
                      idx={idx}
                    />
                  ) : beatAsset && isFull ? (
                    <PaperFullScreenBeat asset={beatAsset} idx={idx} isDark={isDark} />
                  ) : (
                    <AbsoluteFill
                      style={{
                        padding: '295px 44px 250px',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 18,
                      }}
                    >
                      {beatAsset ? (
                        <PaperBeatAssetFrame
                          asset={beatAsset}
                          label={undefined}
                          idx={idx}
                          variant={beat.variant}
                          isDark={isDark}
                        />
                      ) : beat.diagram?.nodes ? (
                        <PaperCutoutCard tiltDeg={idx % 2 === 0 ? -0.8 : 0.8} tape kraft style={{ width: 900, padding: '32px 34px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                            {beat.diagram.nodes.map((n, nIdx) => (
                              <div
                                key={nIdx}
                                style={{
                                  padding: '20px 22px',
                                  backgroundColor: PAPER_VOX_TOKENS.whiteCard,
                                  border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
                                  borderRadius: 8,
                                }}
                              >
                                <div style={{ fontSize: 26, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>
                                  {n.label}
                                </div>
                                {n.sublabel ? (
                                  <div style={{ fontSize: 20, fontWeight: 700, color: PAPER_VOX_TOKENS.mutedInk, marginTop: 4 }}>
                                    {n.sublabel}
                                  </div>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        </PaperCutoutCard>
                      ) : null}
                    </AbsoluteFill>
                  )}
                </Sequence>
              );
            })
          ) : sceneAsset ? (
            sceneAsset.isVector || scene.variant === 'card' ? (
              <AbsoluteFill style={{ padding: '310px 44px 265px', alignItems: 'center', justifyContent: 'center' }}>
                <PaperBeatAssetFrame asset={sceneAsset} label={scene.subtitle ?? scene.title} idx={0} variant={scene.variant} isDark={isDark} />
              </AbsoluteFill>
            ) : (
              <PaperFullScreenBeat asset={sceneAsset} label={scene.subtitle ?? scene.title} idx={0} isDark={isDark} />
            )
          ) : (
            <AbsoluteFill style={{ padding: '310px 44px 265px', alignItems: 'center', justifyContent: 'center' }}>
              <PaperCutoutCard tiltDeg={-0.6} tape style={{ padding: 36, textAlign: 'center' }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>
                  {scene.subtitle ?? scene.title}
                </div>
              </PaperCutoutCard>
            </AbsoluteFill>
          )}

          {/* Scene headline positioned directly above the centered middle card */}
          {scene.title ? (
            <div
              style={{
                position: 'absolute',
                top: 390,
                left: 52,
                right: 52,
                display: 'flex',
                justifyContent: 'center',
                zIndex: 12,
                pointerEvents: 'none',
              }}
            >
              <PaperHeadline dark={isDark} lines={[{ text: scene.title, highlight: 'yellow' }]} fontSize={52} />
            </div>
          ) : null}

          {totalBeats > 1 ? (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 240,
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 12,
                pointerEvents: 'none',
              }}
            >
              {Array.from({ length: Math.min(totalBeats, 12) }).map((_, dotIdx) => {
                const beatActiveIdx = Math.min(
                  totalBeats - 1,
                  Math.max(
                    0,
                    scene.beats!.findIndex(
                      (b) => frame / fps >= b.offsetSec && frame / fps < b.offsetSec + b.durationSec,
                    ),
                  ),
                );
                const activeDot = beatActiveIdx % 12 === dotIdx;
                return (
                  <div
                    key={dotIdx}
                    style={{
                      width: activeDot ? 28 : 10,
                      height: 10,
                      borderRadius: 99,
                      backgroundColor: activeDot
                        ? PAPER_VOX_TOKENS.yellowMarker
                        : isDark
                          ? 'rgba(255,255,255,0.28)'
                          : 'rgba(28,25,23,0.22)',
                      border: `1.5px solid ${isDark ? '#fafaf9' : PAPER_VOX_TOKENS.ink}`,
                    }}
                  />
                );
              })}
            </div>
          ) : null}
        </AbsoluteFill>
      );
    }

    case 'ui': {
      const half = frame >= durationInFrames * 0.45;
      return (
        <AbsoluteFill
          style={{
            padding: '215px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 34,
          }}
        >
          <PaperHeadline
            dark={isDark}
            lines={[{ text: scene.header ?? scene.title ?? 'Details', highlight: 'yellow' }]}
            fontSize={58}
          />

          <PaperCutoutCard tiltDeg={0.6} tape dark={isDark} style={{ width: 900, padding: '32px 34px' }}>
            {scene.uiType === 'crm' && scene.rows ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {scene.rows.map((row, idx) => {
                  const done = half && Boolean(row.nextStatus);
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '18px 22px',
                        backgroundColor: done ? '#dcfce7' : PAPER_VOX_TOKENS.kraftCard,
                        border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
                        borderRadius: 8,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 29, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>{row.name}</div>
                        <div style={{ fontSize: 21, fontWeight: 700, color: PAPER_VOX_TOKENS.mutedInk }}>{row.detail}</div>
                      </div>
                      <span
                        style={{
                          padding: '6px 14px',
                          backgroundColor: PAPER_VOX_TOKENS.whiteCard,
                          border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
                          borderRadius: 6,
                          fontSize: 22,
                          fontWeight: 900,
                          color: done ? PAPER_VOX_TOKENS.greenInk : PAPER_VOX_TOKENS.ink,
                        }}
                      >
                        {done ? row.nextStatus : row.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : null}

            {scene.uiType === 'chat' && scene.messages ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {scene.messages.map((m, idx) => {
                  const anim = spring({ frame: Math.max(0, frame - idx * 18), fps, config: { damping: 14, stiffness: 170 } });
                  const isBot = m.sender === 'bot';
                  return (
                    <div
                      key={idx}
                      style={{
                        alignSelf: isBot ? 'flex-end' : 'flex-start',
                        maxWidth: '84%',
                        padding: '16px 22px',
                        backgroundColor: isBot ? PAPER_VOX_TOKENS.yellowMarker : PAPER_VOX_TOKENS.kraftCard,
                        border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
                        borderRadius: 8,
                        fontSize: 26,
                        fontWeight: 800,
                        color: PAPER_VOX_TOKENS.ink,
                        opacity: anim,
                      }}
                    >
                      {m.text}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {scene.uiType === 'dashboard' && scene.metrics ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {scene.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 20,
                      backgroundColor: PAPER_VOX_TOKENS.kraftCard,
                      border: `2px solid ${PAPER_VOX_TOKENS.ink}`,
                      borderRadius: 8,
                    }}
                  >
                    <div style={{ fontSize: 22, fontWeight: 700, color: PAPER_VOX_TOKENS.mutedInk }}>{m.label}</div>
                    <div style={{ fontSize: 40, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>{m.value}</div>
                  </div>
                ))}
              </div>
            ) : null}
          </PaperCutoutCard>
        </AbsoluteFill>
      );
    }

    case 'flow': {
      return (
        <AbsoluteFill
          style={{
            padding: '215px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 34,
          }}
        >
          <PaperHeadline dark={isDark} lines={[{ text: scene.title, highlight: 'yellow' }]} fontSize={60} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 880 }}>
            {scene.steps.map((step, idx) => {
              const stepSpan = Math.max(12, Math.floor((durationInFrames * 0.72) / Math.max(1, scene.steps.length)));
              const anim = spring({ frame: Math.max(0, frame - idx * stepSpan), fps, config: { damping: 14, stiffness: 170 } });
              const tilt = idx % 2 === 0 ? -0.8 : 0.8;
              return (
                <PaperCutoutCard
                  key={idx}
                  tiltDeg={tilt}
                  dark={isDark}
                  style={{
                    padding: '20px 28px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    opacity: anim,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: PAPER_VOX_TOKENS.redInk }}>
                      STEP 0{idx + 1}
                    </div>
                    <div style={{ fontSize: 29, fontWeight: 900, color: isDark ? '#fafaf9' : PAPER_VOX_TOKENS.ink }}>
                      {step.label}
                    </div>
                    {step.description ? (
                      <div style={{ fontSize: 22, fontWeight: 700, color: PAPER_VOX_TOKENS.mutedInk }}>
                        {step.description}
                      </div>
                    ) : null}
                  </div>
                  <Check size={32} color={PAPER_VOX_TOKENS.greenInk} strokeWidth={3} />
                </PaperCutoutCard>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }

    case 'stats': {
      const bars = scene.chartBars ?? [];
      return (
        <AbsoluteFill
          style={{
            padding: '215px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 40,
          }}
        >
          <PaperHeadline dark={isDark} lines={[{ text: scene.title, highlight: 'yellow' }]} fontSize={62} />

          {bars.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 36, height: 470 }}>
              {bars.slice(0, 2).map((b, idx) => {
                const grow = spring({ frame: Math.max(0, frame - 14 - idx * 12), fps, config: { damping: 16, stiffness: 100 } });
                return (
                  <PaperCutoutCard
                    key={idx}
                    tiltDeg={idx === 0 ? -1.0 : 1.0}
                    style={{
                      width: 280,
                      height: 440,
                      padding: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: `${Math.max(15, b.percent * grow)}%`,
                        backgroundColor: idx === 0 ? PAPER_VOX_TOKENS.yellowMarker : '#93c5fd',
                        border: `2.5px solid ${PAPER_VOX_TOKENS.ink}`,
                        borderRadius: 8,
                        display: 'flex',
                        justifyContent: 'center',
                        paddingTop: 20,
                      }}
                    >
                      {idx === 0 ? (
                        <PhoneCall size={38} color={PAPER_VOX_TOKENS.ink} />
                      ) : (
                        <MapPin size={38} color={PAPER_VOX_TOKENS.ink} />
                      )}
                    </div>
                    <div style={{ textAlign: 'center', fontSize: 26, fontWeight: 900, marginTop: 12 }}>
                      {b.label}
                    </div>
                  </PaperCutoutCard>
                );
              })}
            </div>
          ) : (
            <PaperCutoutCard style={{ width: 880, padding: 34 }}>
              {scene.stats.map((st, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span style={{ fontSize: 30, fontWeight: 900 }}>{st.label}</span>
                  <HighlighterSpan>{st.value}</HighlighterSpan>
                </div>
              ))}
            </PaperCutoutCard>
          )}
        </AbsoluteFill>
      );
    }

    case 'mockup': {
      return (
        <AbsoluteFill
          style={{
            padding: '215px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
          }}
        >
          <PaperHeadline dark={isDark} lines={[{ text: scene.title, highlight: 'yellow' }]} fontSize={62} />
          <PaperCutoutCard tiltDeg={-0.8} tape style={{ width: 880, padding: '32px 36px' }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: PAPER_VOX_TOKENS.ink, marginBottom: 18 }}>
              {scene.headline}
            </div>
            {scene.bullets.map((b, idx) => {
              const bulletSpan = Math.max(12, Math.floor((durationInFrames * 0.65) / Math.max(1, scene.bullets.length)));
              const bAnim = spring({ frame: Math.max(0, frame - 8 - idx * bulletSpan), fps, config: { damping: 15, stiffness: 180 } });
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    fontSize: 27,
                    fontWeight: 800,
                    marginBottom: 10,
                    opacity: Math.min(1, bAnim * 1.2),
                    transform: `translateX(${interpolate(bAnim, [0, 1], [-18, 0])}px)`,
                  }}
                >
                  <Check size={28} color={PAPER_VOX_TOKENS.greenInk} strokeWidth={3} />
                  <span>{b}</span>
                </div>
              );
            })}
          </PaperCutoutCard>
        </AbsoluteFill>
      );
    }

    case 'cta': {
      const done = frame >= Math.round(durationInFrames * 0.55);
      return (
        <AbsoluteFill
          style={{
            padding: '215px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 40,
          }}
        >
          <PaperHeadline dark={isDark} lines={[{ text: scene.headline, highlight: 'yellow' }]} fontSize={62} />
          <PaperCutoutCard tiltDeg={0.8} tape style={{ width: 860, padding: '34px 40px', textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: PAPER_VOX_TOKENS.mutedInk, marginBottom: 24 }}>
              {scene.subtext}
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '18px 44px',
                backgroundColor: done ? '#dcfce7' : PAPER_VOX_TOKENS.yellowMarker,
                border: `2.5px solid ${PAPER_VOX_TOKENS.ink}`,
                boxShadow: `6px 6px 0px ${PAPER_VOX_TOKENS.ink}`,
                borderRadius: 8,
                fontSize: 34,
                fontWeight: 900,
                color: done ? PAPER_VOX_TOKENS.greenInk : PAPER_VOX_TOKENS.ink,
              }}
            >
              {done ? <Heart size={30} fill={PAPER_VOX_TOKENS.greenInk} /> : <Bookmark size={30} />}
              <span>{done ? `${scene.buttonText} ✓` : scene.buttonText}</span>
            </div>
          </PaperCutoutCard>
        </AbsoluteFill>
      );
    }

    default:
      return (
        <AbsoluteFill style={{ padding: '215px 60px 270px', alignItems: 'center', justifyContent: 'center' }}>
          <PaperCutoutCard style={{ padding: 36, textAlign: 'center' }}>
            <TrendingUp size={44} color={PAPER_VOX_TOKENS.ink} />
            <div style={{ fontSize: 34, fontWeight: 900, marginTop: 12 }}>
              {'title' in scene && scene.title ? scene.title : 'Alixia Field Notes'}
            </div>
          </PaperCutoutCard>
        </AbsoluteFill>
      );
  }
};
