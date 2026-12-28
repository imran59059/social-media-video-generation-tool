import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { Caption } from '@remotion/captions';
import type {
  BackgroundMood,
  MoodKind,
  ScenePayload,
  TransitionKind,
} from '../../../types/project';
import { STORY_2D_TOKENS } from '../config';
import { generateSceneCast, type PuppetMotionChoreo } from '../utils/castGenerator';
import { Puppet2D } from './Puppet2D';
import {
  Bench2D,
  FloatingInfoCard2D,
  MapPinFloat2D,
  StoryWorldBackdrop,
  Suitcase2D,
  TeaCupSteam2D,
  resolveEnvironment,
} from './StoryWorlds2D';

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
  bgHint?: BackgroundMood;
}> = ({ mood = 'solution', bgHint = 'auto' }) => {
  const env = resolveEnvironment(mood, bgHint);
  return <StoryWorldBackdrop env={env} />;
};

/**
 * Signature white corner L-brackets + centered letter-spaced masthead (matching reference video).
 */
export const ViewfinderFrame: React.FC<{
  agencyName: string;
}> = ({ agencyName }) => {
  const bracketStyle: React.CSSProperties = {
    position: 'absolute',
    width: 38,
    height: 38,
    borderColor: 'rgba(255, 255, 255, 0.78)',
    borderStyle: 'solid',
    pointerEvents: 'none',
  };

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 30 }}>
      <div style={{ ...bracketStyle, top: 68, left: 48, borderWidth: '3px 0 0 3px' }} />
      <div style={{ ...bracketStyle, top: 68, right: 48, borderWidth: '3px 3px 0 0' }} />
      <div style={{ ...bracketStyle, bottom: 68, left: 48, borderWidth: '0 0 3px 3px' }} />
      <div style={{ ...bracketStyle, bottom: 68, right: 48, borderWidth: '0 3px 3px 0' }} />

      <div
        style={{
          position: 'absolute',
          top: 94,
          left: 110,
          right: 110,
          textAlign: 'center',
          fontSize: 23,
          fontWeight: 600,
          letterSpacing: 7,
          textTransform: 'uppercase',
          color: 'rgba(248, 250, 252, 0.88)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {agencyName}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Top-Third 2-Line Narrative Captions + Pill Tag (matching reference video).
 * Strictly contained in y: 150 -> 470 so it NEVER collides with the puppet stage below.
 */
export const TopNarrativeCaptions: React.FC<{
  captions: Caption[];
  accentColor: string;
  pillText?: string;
}> = ({ captions, accentColor, pillText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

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
    if (prev && c.startMs - prev.endMs > 340) flush();
    buf.push(c);
    if (buf.length >= 6 || /[।?!]$/.test(c.text.trim())) flush();
  }
  flush();

  const activePage = pages.find((p, i) => {
    const next = pages[i + 1];
    const end = next ? Math.min(next.startMs, p.endMs + 480) : p.endMs + 450;
    return currentMs >= p.startMs && currentMs < end;
  });

  if (!activePage && !pillText) return null;

  const words = activePage ? activePage.words.map((w) => w.text.trim()) : [];
  const splitIdx = Math.max(1, Math.floor(words.length * 0.42));
  const setupLine = words.length > 2 ? words.slice(0, splitIdx).join(' ') : '';
  const highlightLine = words.length > 2 ? words.slice(splitIdx).join(' ') : words.join(' ');

  const pageStartFrame = activePage ? Math.round((activePage.startMs / 1000) * fps) : 0;
  const anim = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 18, stiffness: 190 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 158,
        left: 72,
        right: 72,
        height: 310,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        pointerEvents: 'none',
        zIndex: 25,
        overflow: 'hidden',
      }}
    >
      {activePage ? (
        <div
          style={{
            textAlign: 'center',
            opacity: Math.min(1, anim * 1.25),
            transform: `translateY(${interpolate(anim, [0, 1], [12, 0])}px)`,
            width: '100%',
          }}
        >
          {setupLine ? (
            <div
              style={{
                fontSize: 33,
                fontWeight: 700,
                color: 'rgba(248, 250, 252, 0.94)',
                lineHeight: 1.32,
                marginBottom: 8,
                textShadow: '0 2px 12px rgba(0,0,0,0.65)',
              }}
            >
              {setupLine}
            </div>
          ) : null}
          <div
            style={{
              fontSize: 50,
              fontWeight: 900,
              color: accentColor,
              lineHeight: 1.24,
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
            marginTop: 22,
            padding: '9px 28px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.56)',
            border: `2px solid ${accentColor}`,
            color: accentColor,
            fontSize: 24,
            fontWeight: 800,
            maxWidth: '86%',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            boxShadow: '0 8px 20px rgba(0,0,0,0.4)',
          }}
        >
          {pillText}
        </div>
      ) : null}
    </div>
  );
};

function computeTransitionStyle(
  transition: TransitionKind | undefined,
  frame: number,
  fps: number,
): React.CSSProperties {
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 165 } });
  switch (transition) {
    case 'scale-pop':
      return {
        opacity: Math.min(1, enter * 1.25),
        transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
      };
    case 'slide-up':
      return {
        opacity: Math.min(1, enter * 1.25),
        transform: `translateY(${interpolate(enter, [0, 1], [44, 0])}px)`,
      };
    case 'slide-left':
      return {
        opacity: Math.min(1, enter * 1.25),
        transform: `translateX(${interpolate(enter, [0, 1], [52, 0])}px)`,
      };
    case 'blur-in':
      return {
        opacity: Math.min(1, enter * 1.2),
        filter: `blur(${interpolate(enter, [0, 1], [8, 0])}px)`,
      };
    case 'fade':
    default:
      return {
        opacity: Math.min(1, enter * 1.25),
      };
  }
}

function computePuppetChoreoStyle(
  choreo: PuppetMotionChoreo,
  frame: number,
  fps: number,
  progress: number,
): React.CSSProperties {
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  switch (choreo) {
    case 'enter-left':
      return { transform: `translateX(${interpolate(enter, [0, 1], [-85, 0])}px)` };
    case 'enter-right':
      return { transform: `translateX(${interpolate(enter, [0, 1], [85, 0])}px)` };
    case 'patrol':
      return { transform: `translateX(${Math.sin(progress * Math.PI * 2) * 28}px)` };
    case 'celebrate-hop':
      return { transform: `translateY(${Math.abs(Math.sin(frame / 8)) * -10}px)` };
    case 'gentle-sway':
      return { transform: `translateX(${Math.sin(frame / 26) * 8}px)` };
    case 'steady':
    default:
      return {};
  }
}

/**
 * Full-canvas flat-vector puppet world with dynamic topic-generated characters,
 * choreography, cream info cards, and strict non-overlapping spacing.
 */
export const DynamicStoryStage: React.FC<{
  scene: ScenePayload;
  sceneKey: string;
  sceneIndex: number;
  projectSeed: string;
  mood?: MoodKind;
  bgHint?: BackgroundMood;
  keywords?: string[];
  accentColor: string;
  transition?: TransitionKind;
}> = ({
  scene,
  sceneKey,
  sceneIndex,
  projectSeed,
  mood = 'solution',
  bgHint = 'auto',
  keywords = [],
  accentColor,
  transition = 'fade',
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const progress = Math.min(1, frame / Math.max(1, durationInFrames));
  const isProblem = mood === 'problem';
  const secondHalf = progress >= 0.48;
  const transStyle = computeTransitionStyle(transition, frame, fps);

  const castPlan = generateSceneCast({
    projectSeed,
    sceneKey,
    sceneIndex,
    scene,
    mood,
    bgHint,
    keywords,
    secondHalf,
  });

  // Subtle cinematic camera push-in (matches reference video wide -> closer framing)
  const camScale = interpolate(progress, [0, 1], [1.0, 1.06]);

  const renderFloatingCard = () => {
    switch (scene.type) {
      case 'hook': {
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            {castPlan.showMapPin ? <MapPinFloat2D color={accentColor} size={86} /> : null}
            <FloatingInfoCard2D
              title={scene.headline}
              badge={scene.badge}
              accentColor={accentColor}
              icon={castPlan.showIconInCard ? 'lucide:sparkles' : undefined}
              width={castPlan.showMapPin ? 660 : 800}
              rows={scene.subtext ? [{ label: scene.subtext }] : undefined}
            />
          </div>
        );
      }

      case 'comparison':
        return (
          <FloatingInfoCard2D
            title={scene.title}
            accentColor={accentColor}
            icon="lucide:scale"
            width={820}
            rows={[
              {
                label: scene.left.title,
                value: scene.left.badge ?? '✕',
                bad: scene.left.accent === 'red',
              },
              {
                label: scene.right.title,
                value: scene.right.badge ?? '✓',
                bad: scene.right.accent === 'red',
              },
            ]}
          />
        );

      case 'spotlight': {
        const nodes = scene.diagram?.nodes ?? scene.beats?.find((b) => b.diagram)?.diagram?.nodes;
        return (
          <FloatingInfoCard2D
            title={scene.title ?? 'Key Takeaways'}
            badge={scene.badge}
            accentColor={accentColor}
            icon="lucide:sparkles"
            width={820}
            rows={
              nodes && nodes.length > 0
                ? nodes.map((n) => ({ label: n.label, value: '✓' }))
                : scene.subtitle
                  ? [{ label: scene.subtitle }]
                  : undefined
            }
          />
        );
      }

      case 'ui':
        return (
          <FloatingInfoCard2D
            title={scene.header ?? scene.title ?? 'Overview'}
            badge={scene.badge}
            accentColor={accentColor}
            icon={scene.uiType === 'chat' ? 'lucide:message-circle' : 'lucide:layout-list'}
            width={820}
            rows={
              scene.rows
                ? scene.rows.map((r) => ({
                    label: r.name,
                    value: secondHalf && r.nextStatus ? r.nextStatus : r.status,
                    bad: isProblem && !secondHalf,
                  }))
                : scene.messages
                  ? scene.messages.map((m) => ({
                      label: m.text,
                      value: m.sender === 'bot' ? 'Reply' : 'Customer',
                    }))
                  : undefined
            }
          />
        );

      case 'flow':
        return (
          <FloatingInfoCard2D
            title={scene.title}
            accentColor={accentColor}
            icon="lucide:list-checks"
            width={820}
            rows={scene.steps.map((st, idx) => {
              const active = idx <= Math.floor(progress * scene.steps.length);
              return {
                label: `${idx + 1}. ${st.label}`,
                value: active ? 'DONE ✓' : 'NEXT',
              };
            })}
          />
        );

      case 'stats':
        return (
          <FloatingInfoCard2D
            title={scene.title}
            accentColor={accentColor}
            icon="lucide:trending-up"
            width={820}
            rows={scene.stats.map((st) => ({
              label: st.label,
              value: `${st.value}${st.delta ? ` (${st.delta})` : ''}`,
            }))}
            bars={scene.chartBars}
          />
        );

      case 'mockup':
        return (
          <FloatingInfoCard2D
            title={scene.headline}
            badge={scene.metricBadge ?? scene.urlOrHeader}
            accentColor={accentColor}
            icon="lucide:bookmark-check"
            width={820}
            rows={scene.bullets.map((b) => ({ label: b, value: '✓' }))}
          />
        );

      case 'cta':
        return (
          <FloatingInfoCard2D
            title={scene.headline}
            badge={scene.buttonText}
            accentColor={accentColor}
            icon="lucide:bell-ring"
            width={820}
            rows={[{ label: scene.subtext }]}
          />
        );

      case 'composed':
      case 'stock':
      default:
        return (
          <FloatingInfoCard2D
            title={'title' in scene && scene.title ? scene.title : 'Story Highlight'}
            accentColor={accentColor}
            width={780}
          />
        );
    }
  };

  /**
   * Topic-driven dynamic cast standing cleanly on the ground strip (bottom: 245).
   * Characters, outfits, poses, and choreographed entrance/idle animations vary by topic & scene.
   */
  const renderPuppets = () => (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 58 }}>
      {castPlan.showSuitcase ? <Suitcase2D /> : null}
      {castPlan.puppets.map(({ id, choreo, ...puppetProps }) => (
        <div key={id} style={computePuppetChoreoStyle(choreo, frame, fps, progress)}>
          <Puppet2D {...puppetProps} />
        </div>
      ))}
      {castPlan.showTeaBench ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
          <div style={{ marginBottom: -40, zIndex: 2 }}>
            <TeaCupSteam2D />
          </div>
          <Bench2D width={220} />
        </div>
      ) : null}
    </div>
  );

  return (
    <div
      style={{
        position: 'absolute',
        top: 475,
        bottom: 0,
        left: 0,
        right: 0,
        overflow: 'hidden',
        ...transStyle,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transform: `scale(${camScale})`,
          transformOrigin: 'center bottom',
        }}
      >
        {/* Floating Cream Info Card (upper area of stage, NEVER touches puppets) */}
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 72,
            right: 72,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 10,
          }}
        >
          {renderFloatingCard()}
        </div>

        {/* Puppet & Prop World standing cleanly on the ground strip */}
        <div
          style={{
            position: 'absolute',
            bottom: 245,
            left: 40,
            right: 40,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            zIndex: 8,
          }}
        >
          {renderPuppets()}
        </div>
      </div>
    </div>
  );
};
