import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  PhoneCall,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import type { ScenePayload } from '../../../types/project';
import {
  BlurHeadline,
  CursorPointer,
  GlassCard,
  LG_GRADIENT,
  LG_GRADIENT_SOFT,
  LG_INK,
  LG_MUTED,
  SoftFloat,
} from '../components/LiquidPrimitives';

function splitHeadlineLines(
  text: string,
  highlightWord?: string,
): { text: string; gradient?: boolean }[] {
  if (!highlightWord) {
    return [{ text }];
  }
  const idx = text.toLowerCase().indexOf(highlightWord.toLowerCase());
  if (idx === -1) {
    return [{ text }];
  }
  const before = text.slice(0, idx).trim();
  const match = text.slice(idx, idx + highlightWord.length);
  const after = text.slice(idx + highlightWord.length).trim();

  const lines: { text: string; gradient?: boolean }[] = [];
  if (before) lines.push({ text: before });
  lines.push({ text: match, gradient: true });
  if (after) lines.push({ text: after });
  return lines;
}

export const LiquidSceneRenderer: React.FC<{
  scene: ScenePayload;
  isDark: boolean;
}> = ({ scene, isDark }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  switch (scene.type) {
    case 'hook': {
      const cardPop = spring({
        frame: Math.max(0, frame - 8),
        fps,
        config: { damping: 15, stiffness: 165 },
      });
      return (
        <AbsoluteFill
          style={{
            padding: '220px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 40,
          }}
        >
          {scene.badge ? (
            <div
              style={{
                padding: '10px 26px',
                borderRadius: 999,
                background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(124,58,237,0.12)',
                color: isDark ? '#f8fafc' : '#7c3aed',
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              {scene.badge}
            </div>
          ) : null}

          <BlurHeadline
            dark={isDark}
            lines={splitHeadlineLines(scene.headline, scene.highlightWord)}
            fontSize={68}
          />

          <SoftFloat amplitude={6}>
            <GlassCard
              dark={isDark}
              style={{
                width: 880,
                padding: '28px 34px',
                opacity: cardPop,
                transform: `translateY(${interpolate(cardPop, [0, 1], [24, 0])}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: LG_GRADIENT_SOFT,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Search size={30} color="#ffffff" strokeWidth={2.5} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 30, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK }}>
                  {scene.subtext ?? scene.headline}
                </div>
              </div>
            </GlassCard>
          </SoftFloat>
        </AbsoluteFill>
      );
    }

    case 'comparison': {
      const leftAnim = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 165 } });
      const rightAnim = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 165 } });

      return (
        <AbsoluteFill
          style={{
            padding: '210px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 32,
          }}
        >
          <BlurHeadline
            dark={isDark}
            lines={[{ text: scene.title, gradient: true }]}
            fontSize={60}
          />

          <div style={{ width: 900, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {[
              { item: scene.left, anim: leftAnim, isBad: scene.left.accent === 'red' },
              { item: scene.right, anim: rightAnim, isBad: scene.right.accent === 'red' },
            ].map(({ item, anim, isBad }, idx) => (
              <GlassCard
                key={idx}
                dark={isDark}
                style={{
                  padding: '28px 32px',
                  opacity: anim,
                  transform: `translateY(${interpolate(anim, [0, 1], [26, 0])}px)`,
                  borderColor: isBad ? 'rgba(244,63,94,0.5)' : 'rgba(16,185,129,0.45)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    {isBad ? <X size={30} color="#f43f5e" strokeWidth={3} /> : <CheckCircle2 size={30} color="#10b981" />}
                    <span style={{ fontSize: 34, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK }}>
                      {item.title}
                    </span>
                  </div>
                  {item.badge ? (
                    <span
                      style={{
                        padding: '6px 16px',
                        borderRadius: 999,
                        background: isBad ? 'rgba(244,63,94,0.16)' : 'rgba(16,185,129,0.16)',
                        color: isBad ? '#fb7185' : '#10b981',
                        fontSize: 22,
                        fontWeight: 800,
                      }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {item.points.map((pt, pIdx) => (
                    <div
                      key={pIdx}
                      style={{
                        fontSize: 27,
                        fontWeight: 600,
                        color: isDark ? 'rgba(248,250,252,0.85)' : LG_MUTED,
                      }}
                    >
                      • {pt}
                    </div>
                  ))}
                </div>
              </GlassCard>
            ))}
          </div>
        </AbsoluteFill>
      );
    }

    case 'spotlight': {
      const hasBeats = Boolean(scene.beats && scene.beats.length > 0);
      return (
        <AbsoluteFill
          style={{
            padding: '210px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
          }}
        >
          {scene.badge ? (
            <div
              style={{
                padding: '10px 26px',
                borderRadius: 999,
                background: 'rgba(124,58,237,0.12)',
                color: '#7c3aed',
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              {scene.badge}
            </div>
          ) : null}

          {scene.title ? (
            <BlurHeadline dark={isDark} lines={[{ text: scene.title, gradient: true }]} fontSize={62} />
          ) : null}

          <div style={{ position: 'relative', width: 900, minHeight: 460 }}>
            {hasBeats ? (
              scene.beats!.map((beat, idx) => {
                const from = Math.max(0, Math.round(beat.offsetSec * fps));
                const dur = Math.max(1, Math.round(beat.durationSec * fps));
                return (
                  <Sequence key={idx} from={from} durationInFrames={dur} layout="none">
                    <SoftFloat amplitude={5}>
                      <GlassCard dark={isDark} style={{ padding: '36px 38px', textAlign: 'center' }}>
                        {beat.diagram?.nodes ? (
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                            {beat.diagram.nodes.map((n, nIdx) => (
                              <div
                                key={nIdx}
                                style={{
                                  padding: '20px 22px',
                                  borderRadius: 22,
                                  background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.78)',
                                  border: '1.5px solid rgba(124,58,237,0.18)',
                                  textAlign: 'left',
                                }}
                              >
                                <div style={{ fontSize: 26, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK }}>
                                  {n.label}
                                </div>
                                {n.sublabel ? (
                                  <div style={{ fontSize: 20, color: isDark ? '#cbd5e1' : LG_MUTED, marginTop: 4 }}>
                                    {n.sublabel}
                                  </div>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
                            <div
                              style={{
                                width: 84,
                                height: 84,
                                borderRadius: 26,
                                background: LG_GRADIENT_SOFT,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Sparkles size={40} color="#ffffff" />
                            </div>
                            <div style={{ fontSize: 38, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK }}>
                              {beat.label ?? scene.subtitle ?? scene.title}
                            </div>
                          </div>
                        )}
                      </GlassCard>
                    </SoftFloat>
                  </Sequence>
                );
              })
            ) : (
              <SoftFloat amplitude={5}>
                <GlassCard dark={isDark} style={{ padding: '42px 38px', textAlign: 'center' }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK }}>
                    {scene.subtitle ?? scene.title}
                  </div>
                </GlassCard>
              </SoftFloat>
            )}
          </div>
        </AbsoluteFill>
      );
    }

    case 'ui': {
      const half = frame >= durationInFrames * 0.45;
      return (
        <AbsoluteFill
          style={{
            padding: '215px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
          }}
        >
          <BlurHeadline
            dark={isDark}
            lines={[{ text: scene.header ?? scene.title ?? 'Live System', gradient: true }]}
            fontSize={58}
          />

          <SoftFloat amplitude={5}>
            <GlassCard dark={isDark} style={{ width: 900, padding: '34px 36px' }}>
              {scene.badge ? (
                <div style={{ marginBottom: 18 }}>
                  <span
                    style={{
                      padding: '8px 20px',
                      borderRadius: 999,
                      background: 'rgba(124,58,237,0.12)',
                      color: '#7c3aed',
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    {scene.badge}
                  </span>
                </div>
              ) : null}

              {scene.uiType === 'crm' && scene.rows ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {scene.rows.map((row, idx) => {
                    const anim = spring({ frame: Math.max(0, frame - idx * 10), fps, config: { damping: 14, stiffness: 170 } });
                    const done = half && Boolean(row.nextStatus);
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '20px 24px',
                          borderRadius: 22,
                          background: done ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.72)',
                          border: done ? '2px solid rgba(16,185,129,0.45)' : '1.5px solid rgba(15,23,42,0.06)',
                          opacity: anim,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 30, fontWeight: 800, color: LG_INK }}>{row.name}</div>
                          <div style={{ fontSize: 22, color: LG_MUTED }}>{row.detail}</div>
                        </div>
                        <span
                          style={{
                            padding: '8px 18px',
                            borderRadius: 999,
                            background: done ? '#10b981' : 'rgba(124,58,237,0.12)',
                            color: done ? '#ffffff' : '#7c3aed',
                            fontSize: 22,
                            fontWeight: 800,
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {scene.messages.map((m, idx) => {
                    const anim = spring({ frame: Math.max(0, frame - idx * 18), fps, config: { damping: 14, stiffness: 165 } });
                    const isBot = m.sender === 'bot';
                    return (
                      <div
                        key={idx}
                        style={{
                          alignSelf: isBot ? 'flex-end' : 'flex-start',
                          maxWidth: '84%',
                          padding: '18px 24px',
                          borderRadius: 24,
                          background: isBot ? LG_GRADIENT_SOFT : 'rgba(255,255,255,0.85)',
                          color: isBot ? '#ffffff' : LG_INK,
                          fontSize: 27,
                          fontWeight: 700,
                          opacity: anim,
                          transform: `translateY(${interpolate(anim, [0, 1], [16, 0])}px)`,
                        }}
                      >
                        {m.text}
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {scene.uiType === 'dashboard' && scene.metrics ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
                  {scene.metrics.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '24px',
                        borderRadius: 22,
                        background: 'rgba(255,255,255,0.78)',
                      }}
                    >
                      <div style={{ fontSize: 22, color: LG_MUTED }}>{m.label}</div>
                      <div style={{ fontSize: 42, fontWeight: 900, color: LG_INK, marginTop: 6 }}>{m.value}</div>
                      {m.delta ? <div style={{ fontSize: 22, fontWeight: 800, color: '#10b981' }}>{m.delta}</div> : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </GlassCard>
          </SoftFloat>
        </AbsoluteFill>
      );
    }

    case 'flow': {
      const activeIdx = Math.min(
        Math.max(0, scene.steps.length - 1),
        Math.floor((frame / Math.max(1, durationInFrames)) * scene.steps.length),
      );
      return (
        <AbsoluteFill
          style={{
            padding: '215px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
          }}
        >
          <BlurHeadline dark={isDark} lines={[{ text: scene.title, gradient: true }]} fontSize={60} />

          <SoftFloat amplitude={5}>
            <GlassCard dark={isDark} style={{ width: 900, padding: '32px 34px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {scene.steps.map((step, idx) => {
                const anim = spring({ frame: Math.max(0, frame - idx * 12), fps, config: { damping: 14, stiffness: 170 } });
                const isActive = idx === activeIdx;
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '20px 24px',
                      borderRadius: 24,
                      background: isActive ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.75)',
                      border: isActive ? '2px solid rgba(124,58,237,0.45)' : '1.5px solid rgba(255,255,255,0.9)',
                      opacity: anim * (isActive ? 1 : 0.72),
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#7c3aed' }}>STEP {idx + 1}</div>
                      <div style={{ fontSize: 29, fontWeight: 800, color: LG_INK }}>{step.label}</div>
                      {step.description ? (
                        <div style={{ fontSize: 22, color: LG_MUTED, marginTop: 2 }}>{step.description}</div>
                      ) : null}
                    </div>
                    <CheckCircle2 size={32} color={isActive ? '#7c3aed' : '#10b981'} />
                  </div>
                );
              })}
            </GlassCard>
          </SoftFloat>
        </AbsoluteFill>
      );
    }

    case 'stats': {
      const bars = scene.chartBars ?? [];
      return (
        <AbsoluteFill
          style={{
            padding: '215px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 40,
          }}
        >
          <BlurHeadline dark={isDark} lines={[{ text: scene.title, gradient: true }]} fontSize={62} />

          {bars.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32, height: 470 }}>
              {bars.slice(0, 2).map((b, idx) => {
                const grow = spring({ frame: Math.max(0, frame - 18 - idx * 14), fps, config: { damping: 16, stiffness: 100 } });
                return (
                  <GlassCard
                    key={idx}
                    dark={isDark}
                    style={{ width: 290, height: 440, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: `${Math.max(14, b.percent * grow)}%`,
                        borderRadius: 24,
                        background: idx === 0 ? 'linear-gradient(180deg, #8b5cf6, #6366f1)' : 'linear-gradient(180deg, #ec4899, #f97316)',
                        display: 'flex',
                        justifyContent: 'center',
                        paddingTop: 20,
                      }}
                    >
                      {idx === 0 ? <PhoneCall size={38} color="#ffffff" /> : <MapPin size={38} color="#ffffff" />}
                    </div>
                    <div style={{ textAlign: 'center', fontSize: 25, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK, marginTop: 12 }}>
                      {b.label}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          ) : (
            <GlassCard dark={isDark} style={{ width: 900, padding: 34, display: 'flex', flexDirection: 'column', gap: 18 }}>
              {scene.stats.map((st, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 44, fontWeight: 900, color: LG_INK }}>{st.value}</div>
                    <div style={{ fontSize: 24, color: LG_MUTED }}>{st.label}</div>
                  </div>
                  {st.delta ? (
                    <span style={{ fontSize: 26, fontWeight: 800, color: '#10b981' }}>{st.delta}</span>
                  ) : null}
                </div>
              ))}
            </GlassCard>
          )}
        </AbsoluteFill>
      );
    }

    case 'mockup': {
      return (
        <AbsoluteFill
          style={{
            padding: '215px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
          }}
        >
          <BlurHeadline dark={isDark} lines={[{ text: scene.title, gradient: true }]} fontSize={64} />
          <SoftFloat amplitude={5}>
            <GlassCard dark={isDark} style={{ width: 880, padding: '34px 38px' }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK, marginBottom: 20 }}>
                {scene.headline}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {scene.bullets.map((b, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 700, color: isDark ? '#e2e8f0' : LG_MUTED }}>
                    <Check size={28} color="#10b981" strokeWidth={3} />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </SoftFloat>
        </AbsoluteFill>
      );
    }

    case 'cta': {
      const clicked = frame >= Math.round(durationInFrames * 0.55);
      return (
        <AbsoluteFill
          style={{
            padding: '215px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 42,
          }}
        >
          <BlurHeadline dark={isDark} lines={[{ text: scene.headline, gradient: true }]} fontSize={64} />
          <SoftFloat amplitude={6}>
            <div style={{ position: 'relative', width: 860 }}>
              <GlassCard dark={isDark} style={{ padding: '40px 42px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: isDark ? '#cbd5e1' : LG_MUTED, marginBottom: 28 }}>
                  {scene.subtext}
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '20px 48px',
                    borderRadius: 999,
                    background: clicked ? '#10b981' : LG_GRADIENT_SOFT,
                    color: '#ffffff',
                    fontSize: 34,
                    fontWeight: 900,
                    boxShadow: '0 16px 38px rgba(124,58,237,0.35)',
                  }}
                >
                  {clicked ? <Heart size={30} fill="#ffffff" /> : <ArrowRight size={30} />}
                  <span>{clicked ? `${scene.buttonText} ✓` : scene.buttonText}</span>
                </div>
              </GlassCard>
              <CursorPointer
                startFrame={Math.round(durationInFrames * 0.25)}
                clickFrame={Math.round(durationInFrames * 0.52)}
                fromX={620}
                fromY={280}
                toX={430}
                toY={170}
              />
            </div>
          </SoftFloat>
        </AbsoluteFill>
      );
    }

    default: {
      return (
        <AbsoluteFill
          style={{
            padding: '215px 64px 280px',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <GlassCard dark={isDark} style={{ padding: 40, textAlign: 'center' }}>
            <TrendingUp size={48} color="#7c3aed" />
            <div style={{ fontSize: 36, fontWeight: 800, color: isDark ? '#f8fafc' : LG_INK, marginTop: 16 }}>
              {'title' in scene && scene.title ? scene.title : 'Alixia Motion'}
            </div>
          </GlassCard>
        </AbsoluteFill>
      );
    }
  }
};
