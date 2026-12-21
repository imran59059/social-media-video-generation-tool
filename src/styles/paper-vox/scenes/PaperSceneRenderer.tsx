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
  Bookmark,
  Check,
  Heart,
  MapPin,
  PhoneCall,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import type { ScenePayload } from '../../../types/project';
import { PAPER_VOX_TOKENS } from '../config';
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

export const PaperSceneRenderer: React.FC<{
  scene: ScenePayload;
  isDark: boolean;
}> = ({ scene, isDark }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  switch (scene.type) {
    case 'hook': {
      const cardPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 170 } });
      return (
        <AbsoluteFill
          style={{
            padding: '215px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 38,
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
            fontSize={64}
          />

          <PaperCutoutCard
            tiltDeg={-0.8}
            tape
            dark={isDark}
            style={{
              width: 880,
              padding: '24px 30px',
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
              <div style={{ fontSize: 30, fontWeight: 800, color: isDark ? '#fafaf9' : PAPER_VOX_TOKENS.ink }}>
                {scene.subtext ?? scene.headline}
              </div>
            </div>
          </PaperCutoutCard>
        </AbsoluteFill>
      );
    }

    case 'comparison': {
      const leftAnim = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 170 } });
      const rightAnim = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 170 } });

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
      return (
        <AbsoluteFill
          style={{
            padding: '215px 60px 270px',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
          }}
        >
          {scene.title ? (
            <PaperHeadline dark={isDark} lines={[{ text: scene.title, highlight: 'yellow' }]} fontSize={60} />
          ) : null}

          <div style={{ position: 'relative', width: 880, minHeight: 420 }}>
            {hasBeats ? (
              scene.beats!.map((beat, idx) => {
                const from = Math.max(0, Math.round(beat.offsetSec * fps));
                const dur = Math.max(1, Math.round(beat.durationSec * fps));
                return (
                  <Sequence key={idx} from={from} durationInFrames={dur} layout="none">
                    <PaperCutoutCard tiltDeg={idx % 2 === 0 ? -0.8 : 0.8} tape kraft style={{ padding: '32px 34px' }}>
                      {beat.diagram?.nodes ? (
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
                      ) : (
                        <div style={{ fontSize: 36, fontWeight: 900, color: PAPER_VOX_TOKENS.ink, textAlign: 'center' }}>
                          {beat.label ?? scene.subtitle ?? scene.title}
                        </div>
                      )}
                    </PaperCutoutCard>
                  </Sequence>
                );
              })
            ) : (
              <PaperCutoutCard tiltDeg={-0.6} tape style={{ padding: 36, textAlign: 'center' }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: PAPER_VOX_TOKENS.ink }}>
                  {scene.subtitle ?? scene.title}
                </div>
              </PaperCutoutCard>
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
              const anim = spring({ frame: Math.max(0, frame - idx * 12), fps, config: { damping: 14, stiffness: 170 } });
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
            {scene.bullets.map((b, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 27, fontWeight: 800, marginBottom: 10 }}>
                <Check size={28} color={PAPER_VOX_TOKENS.greenInk} strokeWidth={3} />
                <span>{b}</span>
              </div>
            ))}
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
