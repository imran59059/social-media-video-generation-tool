import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Icon } from '@iconify/react';
import {
  ArrowRight,
  Bookmark,
  Check,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  DynamicDiagramData,
  DynamicUiData,
  MoodKind,
  ScenePayload,
} from '../../../types/project';
import { MG_TOKENS, getMoodAccent } from '../config';
import {
  AnimatedCursor,
  CounterBadge,
  DynamicCameraRig,
  FocusHighlightOverlay,
  ParticleBurst,
  StampOverlay,
  Tilt3DStage,
  type CameraBeat,
  type FocusHighlight,
} from '../components/MotionOverlays';

const PanelShell: React.FC<{
  accent: string;
  title?: string;
  badge?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ accent, title, badge, style, children }) => (
  <div
    style={{
      backgroundColor: MG_TOKENS.surface,
      border: `1.5px solid ${accent}55`,
      borderRadius: 22,
      boxShadow: `0 24px 64px rgba(0,0,0,0.58), 0 0 36px ${accent}22`,
      overflow: 'hidden',
      ...style,
    }}
  >
    {(title || badge) && (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 26px',
          backgroundColor: 'rgba(255,255,255,0.03)',
          borderBottom: `1px solid ${MG_TOKENS.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#ef4444' }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#f59e0b' }} />
          <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#22c55e' }} />
          {title ? (
            <span
              style={{
                marginLeft: 14,
                fontSize: 20,
                fontWeight: 700,
                color: MG_TOKENS.textMuted,
              }}
            >
              {title}
            </span>
          ) : null}
        </div>
        {badge ? (
          <span
            style={{
              padding: '4px 14px',
              borderRadius: 999,
              backgroundColor: `${accent}22`,
              border: `1px solid ${accent}88`,
              color: accent,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: 1,
            }}
          >
            {badge}
          </span>
        ) : null}
      </div>
    )}
    <div style={{ padding: 30 }}>{children}</div>
  </div>
);

const DynamicDiagramView: React.FC<{ diagram: DynamicDiagramData; accent: string }> = ({
  diagram,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // In 9:16 portrait, stack diagrams vertically so nodes never clip or crowd
  const isRow = diagram.layout === 'row' && diagram.nodes.length <= 2;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isRow ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        width: '100%',
      }}
    >
      {diagram.nodes.map((node, idx) => {
        const pop = spring({
          frame: Math.max(0, frame - idx * 8),
          fps,
          config: { damping: 16, stiffness: 210 },
        });
        const nodeColor = node.color ?? accent;
        return (
          <React.Fragment key={`${node.label}-${idx}`}>
            <div
              style={{
                width: isRow ? 340 : 620,
                padding: isRow ? '22px 24px' : '20px 26px',
                borderRadius: 18,
                backgroundColor: MG_TOKENS.surfaceElevated,
                border: `1.5px solid ${nodeColor}88`,
                boxShadow: `0 12px 32px rgba(0,0,0,0.45), 0 0 22px ${nodeColor}25`,
                display: 'flex',
                flexDirection: isRow ? 'column' : 'row',
                alignItems: 'center',
                gap: isRow ? 10 : 20,
                transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])})`,
                opacity: Math.min(1, pop * 1.4),
              }}
            >
              {node.icon ? (
                <Icon icon={node.icon} width={44} height={44} color={nodeColor} />
              ) : null}
              <div style={{ textAlign: isRow ? 'center' : 'left' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: MG_TOKENS.textMain }}>
                  {node.label}
                </div>
                {node.sublabel ? (
                  <div style={{ fontSize: 20, color: MG_TOKENS.textMuted }}>
                    {node.sublabel}
                  </div>
                ) : null}
              </div>
            </div>
            {idx < diagram.nodes.length - 1 ? (
              <ArrowRight
                size={28}
                color={accent}
                style={{
                  transform: isRow ? 'none' : 'rotate(90deg)',
                  opacity: Math.min(1, pop * 1.2),
                }}
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const DynamicUiView: React.FC<{ data: DynamicUiData; accent: string }> = ({ data, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <Tilt3DStage rotateX={5} rotateY={-2}>
      <PanelShell
        accent={accent}
        title={data.header ?? data.uiType.toUpperCase()}
        badge={data.badge}
        style={{ width: 920 }}
      >
        {data.metrics && data.metrics.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 22 }}>
            {data.metrics.map((m, idx) => {
              const pop = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 16 } });
              return (
                <div
                  key={m.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '18px 22px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    border: `1px solid ${MG_TOKENS.border}`,
                    transform: `translateY(${interpolate(pop, [0, 1], [16, 0])}px)`,
                    opacity: Math.min(1, pop * 1.4),
                  }}
                >
                  <div>
                    <div style={{ fontSize: 18, color: MG_TOKENS.textMuted }}>{m.label}</div>
                    <div style={{ fontSize: 36, fontWeight: 900, color: MG_TOKENS.textMain, marginTop: 2 }}>
                      {m.value}
                    </div>
                  </div>
                  {m.delta ? (
                    <div style={{ fontSize: 18, fontWeight: 800, color: accent }}>
                      {m.delta}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}

        {data.rows && data.rows.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data.rows.map((r, idx) => {
              const pop = spring({ frame: Math.max(0, frame - 8 - idx * 6), fps, config: { damping: 18 } });
              return (
                <div
                  key={`${r.name}-${idx}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 20px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${MG_TOKENS.border}`,
                    opacity: Math.min(1, pop * 1.4),
                  }}
                >
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: MG_TOKENS.textMain }}>
                      {r.name}
                    </div>
                    <div style={{ fontSize: 17, color: MG_TOKENS.textMuted }}>{r.detail}</div>
                  </div>
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      backgroundColor: `${accent}22`,
                      color: accent,
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                  >
                    {frame > 42 && r.nextStatus ? r.nextStatus : r.status}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        {data.messages && data.messages.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {data.messages.map((msg, idx) => {
              const isBot = msg.sender === 'bot';
              return (
                <div
                  key={idx}
                  style={{
                    alignSelf: isBot ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                    padding: '14px 20px',
                    borderRadius: 16,
                    backgroundColor: isBot ? `${accent}26` : 'rgba(255,255,255,0.08)',
                    border: `1px solid ${isBot ? `${accent}88` : MG_TOKENS.border}`,
                    color: MG_TOKENS.textMain,
                    fontSize: 22,
                    fontWeight: 600,
                  }}
                >
                  {msg.text}
                </div>
              );
            })}
          </div>
        ) : null}

        {data.items && data.items.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {data.items.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: `1px dashed ${MG_TOKENS.border}`,
                  fontSize: 22,
                  color: MG_TOKENS.textMain,
                }}
              >
                <span>{item.name}</span>
                <span style={{ fontWeight: 800, color: accent }}>{item.amount}</span>
              </div>
            ))}
            {data.total ? (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 14,
                  fontSize: 28,
                  fontWeight: 900,
                  color: MG_TOKENS.textMain,
                }}
              >
                <span>Total</span>
                <span style={{ color: accent }}>{data.total}</span>
              </div>
            ) : null}
          </div>
        ) : null}
      </PanelShell>
    </Tilt3DStage>
  );
};

const HeadlineBlock: React.FC<{
  text: string;
  highlightWord?: string;
  accent: string;
  fontSize?: number;
}> = ({ text, highlightWord, accent, fontSize = 64 }) => {
  if (!highlightWord) {
    return (
      <div
        style={{
          fontSize,
          fontWeight: 900,
          lineHeight: 1.18,
          color: MG_TOKENS.textMain,
          textAlign: 'center',
          textShadow: '0 8px 30px rgba(0,0,0,0.6)',
        }}
      >
        {text}
      </div>
    );
  }

  const idx = text.toLowerCase().indexOf(highlightWord.toLowerCase());
  if (idx === -1) {
    return (
      <div
        style={{
          fontSize,
          fontWeight: 900,
          lineHeight: 1.18,
          color: MG_TOKENS.textMain,
          textAlign: 'center',
        }}
      >
        {text}
      </div>
    );
  }

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlightWord.length);
  const after = text.slice(idx + highlightWord.length);

  return (
    <div
      style={{
        fontSize,
        fontWeight: 900,
        lineHeight: 1.18,
        color: MG_TOKENS.textMain,
        textAlign: 'center',
      }}
    >
      {before}
      <span
        style={{
          color: accent,
          padding: '0 14px',
          borderRadius: 12,
          backgroundColor: `${accent}20`,
          border: `2px solid ${accent}88`,
          boxShadow: `0 0 24px ${accent}44`,
        }}
      >
        {match}
      </span>
      {after}
    </div>
  );
};

const Hero3DAsset: React.FC<{
  assetPath: string;
  accent: string;
  maxHeight?: number;
  cameraBeats?: CameraBeat[];
  focusHighlights?: FocusHighlight[];
}> = ({ assetPath, accent, maxHeight = 820, cameraBeats, focusHighlights }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 190 } });

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: maxHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: Math.min(1, enter * 1.4),
      }}
    >
      <DynamicCameraRig beats={cameraBeats} accent={accent}>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Ambient glow halo behind the 3D object */}
          <div
            style={{
              position: 'absolute',
              width: '78%',
              height: '66%',
              borderRadius: '50%',
              background: `radial-gradient(circle, ${accent}52 0%, transparent 72%)`,
              filter: 'blur(34px)',
              pointerEvents: 'none',
            }}
          />
          <Img
            src={staticFile(assetPath)}
            style={{
              maxWidth: 920,
              maxHeight,
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              filter: `drop-shadow(0 32px 54px rgba(0,0,0,0.75)) drop-shadow(0 0 28px ${accent}44)`,
            }}
          />
          <FocusHighlightOverlay highlights={focusHighlights} accent={accent} />
        </div>
      </DynamicCameraRig>
    </div>
  );
};

export const MotionSceneRenderer: React.FC<{
  scene: ScenePayload;
  mood?: MoodKind;
  accentOverride?: string;
  assetPath?: string;
  cameraBeats?: CameraBeat[];
  focusHighlights?: FocusHighlight[];
  stampLabel?: string;
  heroStat?: string;
}> = ({
  scene,
  mood,
  accentOverride,
  assetPath,
  cameraBeats,
  focusHighlights,
  stampLabel,
  heroStat,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = getMoodAccent(mood, accentOverride);

  // ULTRA-CLEAN VISUAL-FIRST STAGE whenever a 3D PNG is present:
  // Big dynamic 3D hero object + camera zoom/angle/focus highlight + minimal pill/stat.
  // No walls of text, no redundant bullet lists!
  if (assetPath) {
    const statPop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 220 } });
    return (
      <AbsoluteFill
        style={{
          padding: '130px 44px 270px',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          overflow: 'hidden',
        }}
      >
        {/* Optional ultra-short stat punch (e.g. "53%", "+123%", "+8.4%", "10s") */}
        {heroStat ? (
          <div
            style={{
              position: 'absolute',
              top: 132,
              left: '50%',
              transform: `translateX(-50%) scale(${interpolate(statPop, [0, 1], [0.65, 1])})`,
              opacity: Math.min(1, statPop * 1.4),
              fontSize: 96,
              fontWeight: 900,
              lineHeight: 1,
              color: accent,
              letterSpacing: -2,
              textShadow: `0 0 38px ${accent}88, 0 12px 30px rgba(0,0,0,0.8)`,
              zIndex: 30,
              pointerEvents: 'none',
            }}
          >
            {heroStat}
          </div>
        ) : null}

        <Hero3DAsset
          assetPath={assetPath}
          accent={accent}
          maxHeight={heroStat ? 880 : 980}
          cameraBeats={cameraBeats}
          focusHighlights={focusHighlights}
        />

        {stampLabel ? (
          <div style={{ position: 'absolute', right: 64, top: 240, zIndex: 35 }}>
            <StampOverlay label={stampLabel} color={accent} delayFrames={16} rotate={-11} />
          </div>
        ) : null}

        <ParticleBurst
          triggerFrame={Math.round((cameraBeats?.[1]?.atSec ?? 1.4) * fps)}
          color={accent}
          radius={140}
          style={{ position: 'absolute', left: '50%', top: '48%', zIndex: 32 }}
        />
      </AbsoluteFill>
    );
  }

  const stagePad: React.CSSProperties = {
    padding: '155px 64px 290px',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  };

  switch (scene.type) {
    case 'hook': {
      const hasVisual = Boolean(scene.svg || scene.diagram);
      return (
        <AbsoluteFill style={stagePad}>
          {scene.badge ? (
            <div
              style={{
                padding: '8px 22px',
                borderRadius: 999,
                backgroundColor: `${accent}22`,
                border: `1.5px solid ${accent}`,
                color: accent,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 1.8,
                textTransform: 'uppercase',
              }}
            >
              {scene.badge}
            </div>
          ) : null}

          <div style={{ maxWidth: 920 }}>
            <HeadlineBlock
              text={scene.headline}
              highlightWord={scene.highlightWord}
              accent={accent}
              fontSize={66}
            />
          </div>

          {scene.subtext ? (
            <div
              style={{
                fontSize: 28,
                fontWeight: 600,
                color: MG_TOKENS.textMuted,
                textAlign: 'center',
                maxWidth: 860,
              }}
            >
              {scene.subtext}
            </div>
          ) : null}

          {assetPath ? (
            <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={540} />
          ) : hasVisual ? (
            <Tilt3DStage rotateX={7} rotateY={-2} style={{ marginTop: 10 }}>
              <PanelShell accent={accent} style={{ width: 900 }}>
                {scene.svg ? (
                  <div
                    style={{ display: 'flex', justifyContent: 'center', width: '100%' }}
                    dangerouslySetInnerHTML={{ __html: scene.svg }}
                  />
                ) : scene.diagram ? (
                  <DynamicDiagramView diagram={scene.diagram} accent={accent} />
                ) : null}
              </PanelShell>
            </Tilt3DStage>
          ) : null}

          {mood === 'problem' ? (
            <div style={{ position: 'absolute', right: 76, top: 210 }}>
              <StampOverlay label="WRONG" color={MG_TOKENS.problem} delayFrames={14} rotate={-12} />
            </div>
          ) : null}
        </AbsoluteFill>
      );
    }

    case 'spotlight': {
      return (
        <AbsoluteFill style={stagePad}>
          {scene.title ? (
            <HeadlineBlock text={scene.title} accent={accent} fontSize={54} />
          ) : null}
          {scene.subtitle ? (
            <div style={{ fontSize: 26, color: MG_TOKENS.textMuted, textAlign: 'center', maxWidth: 860 }}>
              {scene.subtitle}
            </div>
          ) : null}
          {assetPath ? (
            <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={640} />
          ) : (
            <Tilt3DStage rotateX={6} rotateY={-2}>
              <PanelShell accent={accent} badge={scene.badge} style={{ width: 920 }}>
                {scene.svg ? (
                  <div
                    style={{ display: 'flex', justifyContent: 'center', overflow: 'hidden' }}
                    dangerouslySetInnerHTML={{ __html: scene.svg }}
                  />
                ) : scene.diagram ? (
                  <DynamicDiagramView diagram={scene.diagram} accent={accent} />
                ) : (
                  <div style={{ fontSize: 28, fontWeight: 700, color: MG_TOKENS.textMain, textAlign: 'center' }}>
                    {scene.title ?? 'Dynamic Visual Stage'}
                  </div>
                )}
              </PanelShell>
            </Tilt3DStage>
          )}
          <ParticleBurst
            triggerFrame={18}
            color={accent}
            style={{ position: 'absolute', left: '50%', top: '52%' }}
          />
        </AbsoluteFill>
      );
    }

    case 'comparison': {
      const renderSide = (item: typeof scene.left, delay: number) => {
        const pop = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16 } });
        const sideColor =
          item.accent === 'red'
            ? MG_TOKENS.problem
            : item.accent === 'green'
              ? MG_TOKENS.solution
              : accent;
        return (
          <div
            style={{
              width: '100%',
              transform: `translateY(${interpolate(pop, [0, 1], [34, 0])}px)`,
              opacity: Math.min(1, pop * 1.4),
            }}
          >
            <PanelShell accent={sideColor} title={item.title} badge={item.badge}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {item.points.map((pt, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      fontSize: 26,
                      fontWeight: 700,
                      color: MG_TOKENS.textMain,
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        backgroundColor: `${sideColor}22`,
                        border: `2px solid ${sideColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {item.accent === 'red' ? (
                        <X size={20} color={sideColor} strokeWidth={3} />
                      ) : (
                        <Check size={20} color={sideColor} strokeWidth={3} />
                      )}
                    </div>
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </PanelShell>
          </div>
        );
      };

      return (
        <AbsoluteFill style={stagePad}>
          <HeadlineBlock text={scene.title} accent={accent} fontSize={52} />
          {assetPath ? <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={340} /> : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: '100%', maxWidth: 920 }}>
            {renderSide(scene.left, 4)}
            {renderSide(scene.right, 16)}
          </div>
        </AbsoluteFill>
      );
    }

    case 'flow': {
      return (
        <AbsoluteFill style={stagePad}>
          <HeadlineBlock text={scene.title} accent={accent} fontSize={52} />
          {assetPath ? <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={360} /> : null}
          {scene.subtitle ? (
            <div style={{ fontSize: 24, color: MG_TOKENS.textMuted, textAlign: 'center', maxWidth: 860 }}>
              {scene.subtitle}
            </div>
          ) : null}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              width: '100%',
              maxWidth: 880,
            }}
          >
            {scene.steps.map((step, idx) => {
              const pop = spring({
                frame: Math.max(0, frame - idx * 10),
                fps,
                config: { damping: 16, stiffness: 220 },
              });
              return (
                <React.Fragment key={idx}>
                  <PanelShell
                    accent={accent}
                    badge={`0${idx + 1}`}
                    style={{
                      width: '100%',
                      transform: `translateY(${interpolate(pop, [0, 1], [30, 0])}px)`,
                      opacity: Math.min(1, pop * 1.4),
                    }}
                  >
                    <div style={{ fontSize: 30, fontWeight: 900, color: MG_TOKENS.textMain }}>
                      {step.label}
                    </div>
                    {step.description ? (
                      <div style={{ fontSize: 22, color: MG_TOKENS.textMuted, marginTop: 8 }}>
                        {step.description}
                      </div>
                    ) : null}
                  </PanelShell>
                  {idx < scene.steps.length - 1 ? (
                    <ArrowRight
                      size={30}
                      color={accent}
                      style={{ transform: 'rotate(90deg)', opacity: Math.min(1, pop) }}
                    />
                  ) : null}
                </React.Fragment>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }

    case 'stats': {
      return (
        <AbsoluteFill style={stagePad}>
          <HeadlineBlock text={scene.title} accent={accent} fontSize={52} />
          {assetPath ? <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={420} /> : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%', maxWidth: 900 }}>
            {scene.stats.map((st, idx) => {
              const pop = spring({
                frame: Math.max(0, frame - idx * 8),
                fps,
                config: { damping: 15 },
              });
              return (
                <PanelShell
                  key={idx}
                  accent={accent}
                  style={{
                    width: '100%',
                    transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
                    opacity: Math.min(1, pop * 1.4),
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                      <TrendingUp size={38} color={accent} />
                      <div>
                        <div style={{ fontSize: 58, fontWeight: 900, color: MG_TOKENS.textMain, lineHeight: 1.05 }}>
                          {st.value}
                        </div>
                        <div style={{ fontSize: 22, color: MG_TOKENS.textMuted, marginTop: 6 }}>
                          {st.label}
                        </div>
                      </div>
                    </div>
                    {st.delta ? <CounterBadge value={st.delta} color={accent} delayFrames={idx * 8 + 8} /> : null}
                  </div>
                </PanelShell>
              );
            })}
          </div>
        </AbsoluteFill>
      );
    }

    case 'mockup': {
      return (
        <AbsoluteFill style={stagePad}>
          <HeadlineBlock text={scene.title} accent={accent} fontSize={50} />
          {assetPath ? (
            <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={460} />
          ) : (
            <Tilt3DStage rotateX={5} rotateY={-2}>
              <PanelShell
                accent={accent}
                title={scene.urlOrHeader}
                badge={scene.metricBadge}
                style={{ width: 920 }}
              >
                <div style={{ fontSize: 38, fontWeight: 900, color: MG_TOKENS.textMain, marginBottom: 20 }}>
                  {scene.headline}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {scene.bullets.map((b, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        fontSize: 24,
                        color: MG_TOKENS.textMuted,
                      }}
                    >
                      <Check size={22} color={accent} strokeWidth={3} />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </PanelShell>
            </Tilt3DStage>
          )}
          <AnimatedCursor fromX={240} fromY={1180} toX={680} toY={860} accent={accent} />
        </AbsoluteFill>
      );
    }

    case 'ui': {
      return (
        <AbsoluteFill style={stagePad}>
          {scene.title ? (
            <HeadlineBlock text={scene.title} accent={accent} fontSize={52} />
          ) : null}
          {assetPath ? <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={340} /> : null}
          <DynamicUiView data={{ ...scene, kind: 'ui' }} accent={accent} />
        </AbsoluteFill>
      );
    }

    case 'composed': {
      return (
        <AbsoluteFill style={stagePad}>
          {scene.title ? (
            <HeadlineBlock text={scene.title} accent={accent} fontSize={52} />
          ) : null}
          <div style={{ display: 'flex', gap: 28, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
            {scene.blocks.map((block, idx) => {
              if (block.kind === 'ui') {
                return <DynamicUiView key={idx} data={block} accent={accent} />;
              }
              if (block.kind === 'illustration') {
                return (
                  <Tilt3DStage key={idx} rotateX={7} rotateY={-3}>
                    <PanelShell accent={accent} badge={block.label}>
                      {block.svg ? (
                        <div dangerouslySetInnerHTML={{ __html: block.svg }} />
                      ) : block.diagram ? (
                        <DynamicDiagramView diagram={block.diagram} accent={accent} />
                      ) : null}
                    </PanelShell>
                  </Tilt3DStage>
                );
              }
              if (block.kind === 'text') {
                return (
                  <div key={idx} style={{ maxWidth: 680 }}>
                    <HeadlineBlock
                      text={block.headline}
                      highlightWord={block.highlightWord}
                      accent={accent}
                      fontSize={48}
                    />
                    {block.subtext ? (
                      <div style={{ fontSize: 24, color: MG_TOKENS.textMuted, marginTop: 12, textAlign: 'center' }}>
                        {block.subtext}
                      </div>
                    ) : null}
                  </div>
                );
              }
              return null;
            })}
          </div>
        </AbsoluteFill>
      );
    }

    case 'cta': {
      const pop = spring({ frame, fps, config: { damping: 15, stiffness: 180 } });
      return (
        <AbsoluteFill style={stagePad}>
          <HeadlineBlock text={scene.headline} accent={accent} fontSize={58} />
          {assetPath ? <Hero3DAsset assetPath={assetPath} accent={accent} maxHeight={380} /> : null}
          <div style={{ fontSize: 26, color: MG_TOKENS.textMuted, textAlign: 'center', maxWidth: 860 }}>
            {scene.subtext}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              width: '100%',
              maxWidth: 780,
              marginTop: 12,
              transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
              opacity: Math.min(1, pop * 1.4),
            }}
          >
            <PanelShell accent={MG_TOKENS.warning} style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <Bookmark size={40} color={MG_TOKENS.warning} />
                <div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: MG_TOKENS.textMain }}>
                    Save Post
                  </div>
                  <div style={{ fontSize: 20, color: MG_TOKENS.textMuted }}>
                    Keep for later
                  </div>
                </div>
              </div>
            </PanelShell>

            <PanelShell accent={MG_TOKENS.solution} style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <UserPlus size={40} color={MG_TOKENS.solution} />
                <div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: MG_TOKENS.textMain }}>
                    {scene.buttonText}
                  </div>
                  <div style={{ fontSize: 20, color: MG_TOKENS.textMuted }}>
                    {scene.handle ?? scene.agencyName}
                  </div>
                </div>
              </div>
            </PanelShell>
          </div>
          <ParticleBurst
            triggerFrame={12}
            color={MG_TOKENS.solution}
            style={{ position: 'absolute', left: '50%', top: '66%' }}
          />
        </AbsoluteFill>
      );
    }

    default:
      return null;
  }
};
