import React from 'react';
import { Icon } from '@iconify/react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { Caption } from '@remotion/captions';
import type { AssetLayer, MoodKind, ScenePayload } from '../../../types/project';
import { useProjectPaths } from '../../../shared/audio/ProjectPathsContext';
import { STORY_2D_TOKENS } from '../config';
import { Character2D } from './Character2D';
import { DeskSetup2D, GiantPhone2D, ShopFront2D } from './StoryProps2D';

const STARS = [
  { x: 110, y: 180, r: 2.2 },
  { x: 240, y: 310, r: 1.8 },
  { x: 420, y: 140, r: 2.5 },
  { x: 610, y: 260, r: 1.6 },
  { x: 780, y: 150, r: 2.4 },
  { x: 930, y: 290, r: 2.0 },
  { x: 180, y: 520, r: 1.8 },
  { x: 520, y: 430, r: 2.1 },
  { x: 860, y: 490, r: 1.7 },
  { x: 340, y: 660, r: 2.0 },
  { x: 710, y: 620, r: 1.9 },
];

export function resolveStoryHighlightColor(mood?: MoodKind): string {
  switch (mood) {
    case 'problem':
      return STORY_2D_TOKENS.highlightCoral;
    case 'growth':
      return STORY_2D_TOKENS.highlightEmerald;
    case 'brand':
      return STORY_2D_TOKENS.highlightAmber;
    case 'solution':
    default:
      return STORY_2D_TOKENS.highlightCyan;
  }
}

export const StoryBackdrop: React.FC<{
  mood?: MoodKind;
}> = ({ mood = 'solution' }) => {
  const frame = useCurrentFrame();

  const bg =
    mood === 'problem'
      ? STORY_2D_TOKENS.sunsetBg
      : mood === 'brand'
        ? STORY_2D_TOKENS.indoorBg
        : mood === 'growth'
          ? STORY_2D_TOKENS.dayBg
          : STORY_2D_TOKENS.nightBg;

  const isIndoor = mood === 'brand';

  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
      {isIndoor ? (
        /* Subtle vertical wooden plank lines for indoor room vibe */
        <AbsoluteFill
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(0,0,0,0.22) 2px, transparent 2px)',
            backgroundSize: '108px 100%',
            opacity: 0.45,
          }}
        />
      ) : (
        /* Twinkling stars + subtle moon/horizon */
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          {STARS.map((st, idx) => {
            const tw = 0.35 + Math.abs(Math.sin((frame + idx * 17) / 20)) * 0.65;
            return (
              <circle
                key={idx}
                cx={st.x}
                cy={st.y}
                r={st.r}
                fill="#ffffff"
                opacity={tw}
              />
            );
          })}
          <circle cx="880" cy="420" r="46" fill="#fef3c7" opacity={0.18} />
        </svg>
      )}

      {/* Ground / floor horizon strip */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 290,
          background: isIndoor
            ? 'linear-gradient(180deg, #271b15 0%, #17100c 100%)'
            : 'linear-gradient(180deg, #1b2a22 0%, #0f1713 100%)',
          borderTop: '3px solid rgba(255,255,255,0.08)',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Signature Story2D Camera Viewfinder L-Brackets + centered masthead.
 */
export const ViewfinderFrame: React.FC<{
  agencyName: string;
}> = ({ agencyName }) => {
  const bracketStyle: React.CSSProperties = {
    position: 'absolute',
    width: 42,
    height: 42,
    borderColor: 'rgba(255, 255, 255, 0.72)',
    borderStyle: 'solid',
    pointerEvents: 'none',
  };

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 30 }}>
      {/* Top-left */}
      <div style={{ ...bracketStyle, top: 68, left: 54, borderWidth: '3px 0 0 3px' }} />
      {/* Top-right */}
      <div style={{ ...bracketStyle, top: 68, right: 54, borderWidth: '3px 3px 0 0' }} />
      {/* Bottom-left */}
      <div style={{ ...bracketStyle, bottom: 88, left: 54, borderWidth: '0 0 3px 3px' }} />
      {/* Bottom-right */}
      <div style={{ ...bracketStyle, bottom: 88, right: 54, borderWidth: '0 3px 3px 0' }} />

      {/* Centered letter-spaced masthead */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: 110,
          right: 110,
          textAlign: 'center',
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 6,
          textTransform: 'uppercase',
          color: 'rgba(248, 250, 252, 0.78)',
        }}
      >
        {agencyName}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Top-Third Narrative Captions (2 lines: smaller white setup + bold colored highlight).
 * Replaces bottom caption boxes so the bottom 68% stays open for 2D scenes.
 */
export const TopNarrativeCaptions: React.FC<{
  captions: Caption[];
  accentColor: string;
  pillText?: string;
}> = ({ captions, accentColor, pillText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  // Group into 5-7 word narrative phrases
  const pages: { startMs: number; endMs: number; words: Caption[] }[] = [];
  let buf: Caption[] = [];
  const flush = () => {
    if (!buf.length) return;
    pages.push({
      startMs: buf[0].startMs,
      endMs: buf[buf.length - 1].endMs,
      words: buf,
    });
    buf = [];
  };

  for (let i = 0; i < captions.length; i++) {
    const c = captions[i];
    const prev = buf[buf.length - 1];
    if (prev && c.startMs - prev.endMs > 350) flush();
    buf.push(c);
    if (buf.length >= 6 || /[।?!]$/.test(c.text.trim())) flush();
  }
  flush();

  const activePage = pages.find((p, i) => {
    const next = pages[i + 1];
    const end = next ? Math.min(next.startMs, p.endMs + 500) : p.endMs + 450;
    return currentMs >= p.startMs && currentMs < end;
  });

  if (!activePage && !pillText) return null;

  const words = activePage ? activePage.words.map((w) => w.text.trim()) : [];
  const splitIdx = Math.max(1, Math.floor(words.length * 0.45));
  const setupLine = words.length > 2 ? words.slice(0, splitIdx).join(' ') : '';
  const highlightLine = words.length > 2 ? words.slice(splitIdx).join(' ') : words.join(' ');

  const pageStartFrame = activePage ? Math.round((activePage.startMs / 1000) * fps) : 0;
  const anim = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 18, stiffness: 190 },
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 150,
        paddingLeft: 80,
        paddingRight: 80,
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      {activePage ? (
        <div
          style={{
            textAlign: 'center',
            opacity: Math.min(1, anim * 1.2),
            transform: `translateY(${interpolate(anim, [0, 1], [12, 0])}px)`,
            maxWidth: 900,
          }}
        >
          {setupLine ? (
            <div
              style={{
                fontSize: 32,
                fontWeight: 700,
                color: 'rgba(248, 250, 252, 0.92)',
                lineHeight: 1.3,
                marginBottom: 8,
                textShadow: '0 2px 12px rgba(0,0,0,0.65)',
              }}
            >
              {setupLine}
            </div>
          ) : null}
          <div
            style={{
              fontSize: 52,
              fontWeight: 900,
              color: accentColor,
              lineHeight: 1.22,
              textShadow: '0 4px 18px rgba(0,0,0,0.75)',
            }}
          >
            {highlightLine}
          </div>
        </div>
      ) : null}

      {pillText ? (
        <div
          style={{
            marginTop: 28,
            padding: '10px 28px',
            borderRadius: 999,
            backgroundColor: STORY_2D_TOKENS.pillBg,
            border: `2px solid ${accentColor}`,
            color: accentColor,
            fontSize: 24,
            fontWeight: 800,
            boxShadow: '0 10px 24px rgba(0,0,0,0.45)',
          }}
        >
          {pillText}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const StoryLayerItem: React.FC<{
  layer: AssetLayer;
  accentColor: string;
}> = ({ layer, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { assetBase } = useProjectPaths();

  const delayFrames = Math.round((layer.delaySec ?? 0) * fps);
  const localFrame = Math.max(0, frame - delayFrames);
  const activeDuration = Math.max(1, durationInFrames - delayFrames);
  const progress = Math.min(1, localFrame / activeDuration);
  const enter = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 155 } });

  let dx = layer.x ?? 0;
  let dy = layer.y ?? 0;
  let scale = layer.scale ?? 1;

  switch (layer.motion ?? 'float') {
    case 'walk-across':
      dx += interpolate(progress, [0, 1], [-180, 180]);
      dy += Math.abs(Math.sin(localFrame / 4)) * -10;
      break;
    case 'slide-up':
      dy += interpolate(enter, [0, 1], [70, 0]);
      break;
    case 'zoom-in':
      scale *= interpolate(progress, [0, 1], [1, 1.1]);
      break;
    case 'pan-left':
      dx += interpolate(progress, [0, 1], [50, -50]);
      break;
    case 'pan-right':
      dx += interpolate(progress, [0, 1], [-50, 50]);
      break;
    case 'float':
      dy += Math.sin(localFrame / 18) * 8;
      break;
    case 'static':
    default:
      break;
  }

  const renderAsset = () => {
    const src = layer.src;
    if (src.startsWith('asset:')) {
      return (
        <Img
          src={staticFile(`${assetBase}/${src.slice('asset:'.length)}`)}
          style={{ maxWidth: 720, maxHeight: 720, objectFit: 'contain' }}
        />
      );
    }
    if (src.startsWith('auto:')) {
      const slug =
        src
          .slice('auto:'.length)
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'icon';
      return (
        <Img
          src={staticFile(`${assetBase}/auto-${slug}.svg`)}
          style={{ width: 320, height: 320, objectFit: 'contain' }}
        />
      );
    }
    if (src.startsWith('icon:')) {
      return <Icon icon={src.slice('icon:'.length)} width={260} height={260} color={accentColor} />;
    }
    return null;
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enter,
        transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
      }}
    >
      {renderAsset()}
    </div>
  );
};

/**
 * Renders topic-specific 2D layers/inline SVGs from scenes.json,
 * or falls back cleanly to flat-vector narrative cards for any standard scene type.
 */
export const DynamicStoryStage: React.FC<{
  scene: ScenePayload;
  mood?: MoodKind;
  accentColor: string;
}> = ({ scene, mood = 'solution', accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const layers = 'layers' in scene ? scene.layers : undefined;
  const inlineSvg = 'svg' in scene ? scene.svg : undefined;

  if (layers && layers.length > 0) {
    return (
      <AbsoluteFill style={{ top: 440, bottom: 130 }}>
        {layers.map((layer, idx) => (
          <StoryLayerItem key={idx} layer={layer} accentColor={accentColor} />
        ))}
      </AbsoluteFill>
    );
  }

  if (inlineSvg) {
    return (
      <AbsoluteFill
        style={{
          top: 440,
          bottom: 130,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{ width: 880, display: 'flex', justifyContent: 'center' }}
          dangerouslySetInnerHTML={{ __html: inlineSvg }}
        />
      </AbsoluteFill>
    );
  }

  // Automatic 2D Character + Environment + Prop Translator for ANY scenes.json!
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 155 } });
  const isProblem = mood === 'problem';
  const progress = Math.min(1, frame / Math.max(1, durationInFrames));

  const renderAnimated2dWorld = () => {
    switch (scene.type) {
      case 'hook': {
        return (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 28, width: '100%' }}>
            <div style={{ transform: `translateX(${interpolate(enter, [0, 1], [-40, 0])}px)` }}>
              <Character2D
                expression="neutral"
                pose="holding-phone"
                talking
                shirtColor="#3b82f6"
                scale={1.42}
              />
            </div>
            <ShopFront2D
              signText={scene.badge ?? 'MY BUSINESS'}
              accentColor={accentColor}
              status="normal"
            />
          </div>
        );
      }

      case 'spotlight': {
        const half = frame >= durationInFrames * 0.45;
        const activeBeat =
          scene.beats && scene.beats.length > 0
            ? scene.beats.find(
                (b) => frame / fps >= b.offsetSec && frame / fps < b.offsetSec + b.durationSec,
              ) ?? scene.beats[0]
            : undefined;
        const phoneItems = [
          {
            label: activeBeat?.label ?? scene.title ?? 'Status',
            status: isProblem ? (half ? 'RISK ✕' : 'CHECK') : 'ACTIVE ✓',
            isBad: isProblem && half,
          },
          {
            label: scene.subtitle ?? 'Business Presence',
            status: isProblem ? 'WARNING !' : 'READY ✓',
            isBad: isProblem,
          },
        ];

        return (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 36, width: '100%' }}>
            <Character2D
              expression={isProblem ? 'worried' : 'happy'}
              pose={isProblem ? 'thinking' : 'pointing'}
              talking
              shirtColor={isProblem ? '#64748b' : '#2563eb'}
              scale={1.38}
            />
            <div style={{ marginBottom: 40 }}>
              <GiantPhone2D
                title={scene.badge ?? (isProblem ? 'ALERT' : 'SOLUTION')}
                items={phoneItems}
                accentColor={accentColor}
              />
            </div>
          </div>
        );
      }

      case 'ui': {
        const half = frame >= durationInFrames * 0.45;
        const items = scene.rows
          ? scene.rows.map((r) => ({
              label: r.name,
              status: half && r.nextStatus ? r.nextStatus : r.status,
              isBad: isProblem && half,
            }))
          : scene.messages
            ? scene.messages.map((m) => ({
                label: m.text.slice(0, 26),
                status: m.sender === 'bot' ? 'REPLY ✓' : 'USER',
              }))
            : [{ label: scene.header ?? 'System', status: 'LIVE' }];

        return (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 24, width: '100%' }}>
            <Character2D
              expression={isProblem && half ? 'shocked' : isProblem ? 'worried' : 'happy'}
              pose={isProblem ? 'thinking' : 'pointing'}
              shirtColor="#3b82f6"
              scale={1.35}
            />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, marginBottom: 30 }}>
              <GiantPhone2D
                title={scene.header ?? 'SYSTEM STATUS'}
                items={items}
                accentColor={accentColor}
              />
              {isProblem && half ? (
                <ShopFront2D signText="FACEBOOK PAGE" accentColor="#fb7185" status="locked" />
              ) : null}
            </div>
          </div>
        );
      }

      case 'comparison': {
        // Customer walks from left toward right (competitor/better option)
        const walkX = interpolate(progress, [0, 1], [-120, 140]);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%' }}>
            <div style={{ display: 'flex', gap: 20, width: '100%', padding: '0 40px' }}>
              {[scene.left, scene.right].map((col, idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    padding: '20px 22px',
                    borderRadius: 20,
                    backgroundColor: 'rgba(15,23,42,0.78)',
                    border: `2.5px solid ${col.accent === 'red' ? '#fb7185' : '#34d399'}`,
                  }}
                >
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#ffffff', marginBottom: 8 }}>
                    {col.title}
                  </div>
                  {col.points.map((pt, pIdx) => (
                    <div key={pIdx} style={{ fontSize: 21, color: '#cbd5e1', marginTop: 4 }}>
                      • {pt}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 40 }}>
              <Character2D
                expression="worried"
                pose="idle"
                shirtColor="#475569"
                scale={1.2}
              />
              <div style={{ transform: `translateX(${walkX}px)` }}>
                <Character2D
                  expression="neutral"
                  pose="holding-phone"
                  walking
                  shirtColor="#f59e0b"
                  scale={1.22}
                />
              </div>
            </div>
          </div>
        );
      }

      case 'flow': {
        const activeIdx = Math.min(
          Math.max(0, scene.steps.length - 1),
          Math.floor(progress * scene.steps.length),
        );
        const phoneItems = scene.steps.map((st, idx) => ({
          label: st.label,
          status: idx <= activeIdx ? 'DONE ✓' : 'NEXT',
          isBad: false,
        }));

        return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: '100%' }}>
            <GiantPhone2D title={scene.title} items={phoneItems} accentColor={accentColor} />
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 16 }}>
              <Character2D
                expression="happy"
                pose="pointing"
                talking
                shirtColor="#10b981"
                scale={1.25}
              />
              <DeskSetup2D screenTitle={scene.steps[activeIdx]?.label ?? 'LIVE'} accentColor={accentColor} />
            </div>
          </div>
        );
      }

      case 'mockup':
      case 'stats': {
        const items =
          scene.type === 'mockup'
            ? scene.bullets.map((b) => ({ label: b, status: '✓' }))
            : (scene.chartBars ?? []).map((b) => ({ label: b.label, status: `${b.percent}% ↑` }));

        return (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 30, width: '100%' }}>
            <Character2D
              expression="happy"
              pose="pointing"
              shirtColor="#8b5cf6"
              scale={1.36}
            />
            <div style={{ marginBottom: 30 }}>
              <GiantPhone2D
                title={scene.type === 'mockup' ? scene.urlOrHeader : scene.title}
                items={items.length ? items : [{ label: scene.title, status: '100% ✓' }]}
                accentColor={accentColor}
              />
            </div>
          </div>
        );
      }

      case 'cta':
      default: {
        return (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 28, width: '100%' }}>
            <Character2D
              expression="happy"
              pose="waving"
              talking
              shirtColor="#3b82f6"
              scale={1.42}
            />
            <ShopFront2D
              signText={scene.type === 'cta' ? scene.buttonText : 'FOLLOW US'}
              accentColor={accentColor}
              status="open"
            />
          </div>
        );
      }
    }
  };

  return (
    <AbsoluteFill
      style={{
        top: 430,
        bottom: 130,
        padding: '0 44px',
        alignItems: 'center',
        justifyContent: 'flex-end',
        opacity: enter,
      }}
    >
      {renderAnimated2dWorld()}
    </AbsoluteFill>
  );
};
