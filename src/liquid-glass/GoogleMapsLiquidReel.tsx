import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { loadFont as loadLatinFont } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadBengaliFont } from '@remotion/google-fonts/NotoSansBengali';
import {
  Bookmark,
  Check,
  CheckCircle2,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  PhoneCall,
  Search,
  Sparkles,
  Star,
  Store,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react';
import type { Caption } from '@remotion/captions';
import {
  BlurHeadline,
  CursorPointer,
  GlassCard,
  GlassToggle,
  LG_GRADIENT,
  LG_GRADIENT_SOFT,
  LG_INK,
  LG_MUTED,
  LiquidTransition,
  MeshBackground,
  SoftFloat,
} from './LiquidPrimitives';

const { fontFamily: latinFont } = loadLatinFont();
const { fontFamily: bengaliFont } = loadBengaliFont();
const FONT_FAMILY = `${bengaliFont}, ${latinFont}, sans-serif`;

export type GoogleMapsLiquidProps = {
  captions: Caption[];
  hasVoiceover: boolean;
  audioFile?: string;
  agencyName?: string;
  availableSfx?: Record<string, boolean>;
};

const SoftSfx: React.FC<{
  name: 'pop' | 'whoosh' | 'click' | 'notification' | 'success';
  availableSfx?: Record<string, boolean>;
  volume?: number;
}> = ({ name, availableSfx, volume = 0.2 }) => {
  if (!availableSfx?.[name]) return null;
  return <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />;
};

/**
 * Minimal frosted glass floating caption line (NO heavy black box),
 * matching the clean Apple/Liquid Glass aesthetic while keeping Bengali words crisp.
 */
const LiquidCaptions: React.FC<{
  captions: Caption[];
  isDark: boolean;
}> = ({ captions, isDark }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  if (!captions.length) return null;

  // Group into clean 3-4 word chunks respecting pauses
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
    if (prev && c.startMs - prev.endMs > 260) flush();
    buf.push(c);
    if (buf.length >= 4 || /[।?!]$/.test(c.text.trim())) flush();
  }
  flush();

  const activePage = pages.find((p, i) => {
    const next = pages[i + 1];
    const end = next ? Math.min(next.startMs, p.endMs + 500) : p.endMs + 450;
    return currentMs >= p.startMs && currentMs < end;
  });

  if (!activePage) return null;

  const pageStartFrame = Math.round((activePage.startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 18, stiffness: 200 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 155,
        paddingLeft: 56,
        paddingRight: 56,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px) scale(${0.96 + pop * 0.04})`,
          opacity: Math.min(1, pop * 1.2),
          padding: '14px 28px',
          borderRadius: 999,
          background: isDark
            ? 'rgba(255, 255, 255, 0.12)'
            : 'rgba(255, 255, 255, 0.68)',
          border: isDark
            ? '1.5px solid rgba(255, 255, 255, 0.22)'
            : '1.5px solid rgba(255, 255, 255, 0.92)',
          boxShadow: isDark
            ? '0 18px 40px rgba(0,0,0,0.35)'
            : '0 14px 36px rgba(109,40,217,0.12)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '4px 12px',
          maxWidth: 940,
        }}
      >
        {activePage.words.map((w, idx) => {
          const active = currentMs >= w.startMs && currentMs <= w.endMs;
          return (
            <span
              key={`${w.startMs}-${idx}`}
              style={{
                fontSize: 38,
                fontWeight: active ? 800 : 600,
                ...(active
                  ? {
                      background: LG_GRADIENT,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      color: 'transparent',
                    }
                  : {
                      color: isDark
                        ? 'rgba(248,250,252,0.82)'
                        : 'rgba(17,24,39,0.72)',
                    }),
              }}
            >
              {w.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 1 (0.0 - 8.0s): HOOK — Search bar + cursor + Top 3 missing
   ================================================================ */
const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 0.0) * fps);

  const query = 'best salon near me...';
  const typedLen = Math.floor(
    interpolate(frame, [at(1.72), at(3.6)], [0, query.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const showResults = frame >= at(5.16);
  const resultAnim = spring({
    frame: Math.max(0, frame - at(5.16)),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const missingStamp = spring({
    frame: Math.max(0, frame - at(6.34)),
    fps,
    config: { damping: 12, stiffness: 210 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 44,
      }}
    >
      <BlurHeadline
        lines={[
          { text: 'Google Maps-এ', gradient: true },
          { text: 'আপনার দোকান কি Top 3?' },
        ]}
        fontSize={68}
      />

      <SoftFloat amplitude={6}>
        <div style={{ position: 'relative', width: 900 }}>
          {/* Search bar glass pill */}
          <GlassCard
            style={{
              padding: '22px 26px',
              borderRadius: 999,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #ede9fe, #fce7f3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MapPin size={30} color="#7c3aed" strokeWidth={2.5} />
            </div>
            <div
              style={{
                flex: 1,
                fontSize: 34,
                fontWeight: 600,
                color: typedLen > 0 ? LG_INK : '#94a3b8',
              }}
            >
              {typedLen > 0 ? query.slice(0, typedLen) : 'সার্ভিস লিখে সার্চ করুন...'}
              {frame >= 16 && frame < 76 ? (
                <span style={{ color: '#7c3aed', marginLeft: 2 }}>|</span>
              ) : null}
            </div>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                background: LG_GRADIENT_SOFT,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 26px rgba(124,58,237,0.35)',
                transform:
                  frame >= 74 && frame < 84 ? 'scale(0.88)' : 'scale(1)',
              }}
            >
              <Search size={30} color="#ffffff" strokeWidth={2.6} />
            </div>
          </GlassCard>

          {/* Animated cursor clicks search right as voice says "লিখে সার্চ করেন" (3.60s–4.16s) */}
          <CursorPointer
            startFrame={at(3.1)}
            clickFrame={at(4.16)}
            fromX={620}
            fromY={240}
            toX={825}
            toY={54}
          />

          {/* Result card */}
          {showResults ? (
            <GlassCard
              style={{
                marginTop: 28,
                padding: 32,
                opacity: resultAnim,
                transform: `translateY(${interpolate(resultAnim, [0, 1], [34, 0])}px) scale(${0.94 + resultAnim * 0.06})`,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 20,
                }}
              >
                <span style={{ fontSize: 26, fontWeight: 700, color: LG_MUTED }}>
                  Google Maps Top 3
                </span>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    padding: '6px 16px',
                    borderRadius: 999,
                    background: 'rgba(124,58,237,0.1)',
                    color: '#7c3aed',
                  }}
                >
                  Live Result
                </span>
              </div>

              {[
                { rank: '#1', name: 'Competitor A', rating: '4.9' },
                { rank: '#2', name: 'Competitor B', rating: '4.8' },
                { rank: '#3', name: 'Competitor C', rating: '4.7' },
              ].map((item, i) => {
                const rowA = spring({
                  frame: Math.max(0, frame - at(5.35) - i * 8),
                  fps,
                  config: { damping: 16, stiffness: 170 },
                });
                return (
                  <div
                    key={item.rank}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '18px 22px',
                      borderRadius: 22,
                      background: 'rgba(255,255,255,0.72)',
                      border: '1.5px solid rgba(15,23,42,0.06)',
                      marginBottom: 14,
                      opacity: rowA,
                      transform: `translateX(${interpolate(rowA, [0, 1], [-24, 0])}px)`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <span
                        style={{
                          fontSize: 26,
                          fontWeight: 900,
                          color: '#7c3aed',
                          width: 48,
                        }}
                      >
                        {item.rank}
                      </span>
                      <span style={{ fontSize: 30, fontWeight: 700, color: LG_INK }}>
                        {item.name}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Star size={24} fill="#f59e0b" color="#f59e0b" />
                      <span style={{ fontSize: 26, fontWeight: 700, color: LG_INK }}>
                        {item.rating}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Your shop missing row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '18px 22px',
                  borderRadius: 22,
                  background: 'rgba(244,63,94,0.08)',
                  border: '2px dashed rgba(244,63,94,0.45)',
                  opacity: Math.min(1, missingStamp * 1.2),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 26, fontWeight: 900, color: '#e11d48', width: 48 }}>
                    #9+
                  </span>
                  <span style={{ fontSize: 30, fontWeight: 700, color: '#be123c' }}>
                    আপনার দোকান বা অফিস?
                  </span>
                </div>
                <X size={30} color="#e11d48" strokeWidth={3} />
              </div>
            </GlassCard>
          ) : null}
        </div>
      </SoftFloat>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 2 (8.0 - 20.7s): PROBLEM — Dark Contrast Switch + Pill Chain
   ================================================================ */
const Scene2ProblemDark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 8.3) * fps);

  const showBars = frame >= at(17.58);

  const pills = [
    { text: 'আপনার', bg: '#f8fafc', fg: '#0f172a', icon: '→', delay: at(11.7) },
    { text: 'নতুন কাস্টমার', bg: LG_GRADIENT, fg: '#ffffff', delay: at(14.06) },
    { text: 'না পেয়ে', bg: 'rgba(255,255,255,0.14)', fg: '#e2e8f0', delay: at(14.66) },
    { text: 'চলে যাচ্ছেন', bg: '#f8fafc', fg: '#0f172a', delay: at(15.46) },
    { text: 'কম্পিটিটরের কাছে ❌', bg: 'linear-gradient(90deg, #f43f5e, #fb7185)', fg: '#ffffff', delay: at(15.76) },
  ];

  const stampAnim = spring({
    frame: Math.max(0, frame - at(16.82)),
    fps,
    config: { damping: 10, stiffness: 220 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 44,
      }}
    >
      {!showBars ? (
        <>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '22px 18px',
              maxWidth: 880,
            }}
          >
            {pills.map((p, idx) => {
              const anim = spring({
                frame: Math.max(0, frame - p.delay),
                fps,
                config: { damping: 14, stiffness: 190 },
              });
              const blur = interpolate(anim, [0, 1], [10, 0]);
              return (
                <div
                  key={idx}
                  style={{
                    padding: '20px 36px',
                    borderRadius: 28,
                    background: p.bg,
                    color: p.fg,
                    fontSize: 44,
                    fontWeight: 800,
                    boxShadow: '0 18px 45px rgba(0,0,0,0.42)',
                    border: '1.5px solid rgba(255,255,255,0.18)',
                    opacity: Math.min(1, anim * 1.2),
                    transform: `translateY(${interpolate(anim, [0, 1], [28, 0])}px) scale(${0.86 + anim * 0.14})`,
                    filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
                  }}
                >
                  {p.icon ? <span style={{ marginRight: 14, color: '#7c3aed' }}>{p.icon}</span> : null}
                  {p.text}
                </div>
              );
            })}
          </div>

          {frame >= at(16.82) ? (
            <div
              style={{
                marginTop: 28,
                padding: '18px 42px',
                borderRadius: 18,
                border: '5px solid #f43f5e',
                color: '#fda4af',
                fontSize: 48,
                fontWeight: 900,
                letterSpacing: 3,
                textTransform: 'uppercase',
                transform: `rotate(-7deg) scale(${interpolate(stampAnim, [0, 1], [2.1, 1])})`,
                opacity: Math.min(1, stampAnim * 1.3),
                boxShadow: '0 0 50px rgba(244,63,94,0.35)',
              }}
            >
              MISSED LEADS
            </div>
          ) : null}
        </>
      ) : (
        <>
          <BlurHeadline
            dark
            lines={[
              { text: 'প্রথম ৩টি রেজাল্টেই', gradient: true },
              { text: 'বেশিরভাগ কল যায়!' },
            ]}
            delayFrames={at(17.58)}
            fontSize={64}
          />
          <GlassCard dark style={{ width: 900, padding: '40px 38px' }}>
            {[
              { label: 'Top 3 Results', pct: 78, color: 'linear-gradient(90deg, #8b5cf6, #ec4899, #f97316)' },
              { label: '#4 – #10 Results', pct: 17, color: 'rgba(148,163,184,0.45)' },
              { label: 'Page 2+', pct: 5, color: 'rgba(148,163,184,0.28)' },
            ].map((b, i) => {
              const grow = spring({
                frame: Math.max(0, frame - at(18.78) - i * 12),
                fps,
                config: { damping: 16, stiffness: 120 },
              });
              return (
                <div key={b.label} style={{ marginBottom: i < 2 ? 28 : 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 12,
                      fontSize: 30,
                      fontWeight: 700,
                      color: '#f8fafc',
                    }}
                  >
                    <span>{b.label}</span>
                    <span>{Math.round(b.pct * grow)}% Calls</span>
                  </div>
                  <div
                    style={{
                      height: 28,
                      borderRadius: 999,
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${b.pct * grow}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: b.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </GlassCard>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 3 (20.7 - 32.4s): SOLUTION INTRO — Toggle Switch + 4 Chips
   ================================================================ */
const Scene3SolutionIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 21.9) * fps);

  const toggleProgress = spring({
    frame: Math.max(0, frame - at(26.18)),
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  const chips = [
    { num: '#1', label: 'Primary Category', icon: Tag, delay: at(29.4) },
    { num: '#2', label: 'Photos & Posts', icon: ImageIcon, delay: at(29.85) },
    { num: '#3', label: 'Reviews & Reply', icon: MessageSquare, delay: at(30.3) },
    { num: '#4', label: 'NAP Consistency', icon: CheckCircle2, delay: at(30.75) },
  ];

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 48,
      }}
    >
      <BlurHeadline
        lines={[
          { text: 'Paid Ads ছাড়াই', gradient: true },
          { text: '৪টি বাস্তব উপায়' },
        ]}
        fontSize={68}
      />

      {/* Toggle Card */}
      <SoftFloat amplitude={5}>
        <GlassCard style={{ width: 880, padding: '36px 42px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 26,
              borderBottom: '1.5px solid rgba(15,23,42,0.08)',
            }}
          >
            <div>
              <div style={{ fontSize: 34, fontWeight: 800, color: LG_INK }}>Paid Ads</div>
              <div style={{ fontSize: 24, color: LG_MUTED }}>কোনো টাকা খরচ নয়</div>
            </div>
            <GlassToggle on={false} progress={1} size={0.85} />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 26,
            }}
          >
            <div>
              <div style={{ fontSize: 34, fontWeight: 800, color: LG_INK }}>Organic Top 3</div>
              <div style={{ fontSize: 24, color: '#059669', fontWeight: 700 }}>
                {toggleProgress > 0.5 ? 'সক্রিয় করা হয়েছে ✓' : 'শুরু করতে প্রস্তুত'}
              </div>
            </div>
            <GlassToggle on={true} progress={toggleProgress} activeColor="#10b981" size={0.85} />
          </div>
        </GlassCard>
      </SoftFloat>

      {/* 4 Roadmap Chips */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
          width: 880,
        }}
      >
        {chips.map((c) => {
          const anim = spring({
            frame: Math.max(0, frame - c.delay),
            fps,
            config: { damping: 14, stiffness: 170 },
          });
          const Icon = c.icon;
          return (
            <GlassCard
              key={c.num}
              style={{
                padding: '24px 26px',
                borderRadius: 28,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                opacity: anim,
                transform: `translateY(${interpolate(anim, [0, 1], [24, 0])}px) scale(${0.92 + anim * 0.08})`,
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  background: LG_GRADIENT_SOFT,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={28} color="#ffffff" strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#7c3aed' }}>{c.num}</div>
                <div style={{ fontSize: 26, fontWeight: 800, color: LG_INK }}>{c.label}</div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 4 (32.4 - 49.3s): TIP #1 — Primary Category Selector
   ================================================================ */
const Scene4Category: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 33.58) * fps);

  const items = [
    { name: 'Beauty Salon', note: 'সঠিক Primary Category', ok: true, delay: at(43.8) },
    { name: 'Dental Clinic', note: 'সঠিক Primary Category', ok: true, delay: at(44.8) },
    { name: 'Interior Designer', note: 'সঠিক Primary Category', ok: true, delay: at(46.42) },
  ];

  const wrongFade = interpolate(frame, [at(37.46), at(40.24)], [1, 0.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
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
      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          background: 'rgba(124,58,237,0.12)',
          color: '#7c3aed',
          fontSize: 26,
          fontWeight: 800,
        }}
      >
        উপায় #1
      </div>

      <BlurHeadline
        lines={[
          { text: 'Primary Category', gradient: true },
          { text: 'সঠিক রাখুন' },
        ]}
        fontSize={66}
      />

      <SoftFloat amplitude={6}>
        <GlassCard style={{ width: 900, padding: '36px 38px' }}>
          {/* Wrong noisy tags */}
          <div style={{ marginBottom: 28, opacity: wrongFade }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#e11d48', marginBottom: 14 }}>
              ✕ একসাথে অনেক ভুল Category দেবেন না
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {['General Store', 'Best Service', 'All Work', 'Shop'].map((bad) => (
                <span
                  key={bad}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 999,
                    background: 'rgba(244,63,94,0.1)',
                    border: '1.5px solid rgba(244,63,94,0.35)',
                    color: '#be123c',
                    fontSize: 24,
                    fontWeight: 700,
                    textDecoration: frame >= at(37.98) ? 'line-through' : 'none',
                  }}
                >
                  {bad}
                </span>
              ))}
            </div>
          </div>

          <div
            style={{
              height: 1.5,
              background: 'rgba(15,23,42,0.08)',
              marginBottom: 26,
            }}
          />

          {/* Exact Primary Categories */}
          <div style={{ fontSize: 24, fontWeight: 700, color: '#059669', marginBottom: 16 }}>
            ✓ আপনার মূল কাজটাই সেট করুন
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {items.map((it) => {
              const anim = spring({
                frame: Math.max(0, frame - it.delay),
                fps,
                config: { damping: 14, stiffness: 170 },
              });
              return (
                <div
                  key={it.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px 24px',
                    borderRadius: 24,
                    background: anim > 0.2 ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.65)',
                    border:
                      anim > 0.2
                        ? '2px solid rgba(16,185,129,0.5)'
                        : '1.5px solid rgba(15,23,42,0.07)',
                    transform: `translateX(${interpolate(anim, [0, 1], [-18, 0])}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <Store size={28} color={anim > 0.2 ? '#059669' : '#64748b'} />
                    <div>
                      <div style={{ fontSize: 30, fontWeight: 800, color: LG_INK }}>
                        {it.name}
                      </div>
                      <div style={{ fontSize: 21, color: LG_MUTED }}>{it.note}</div>
                    </div>
                  </div>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: anim > 0.2 ? '#10b981' : '#e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Check size={26} color="#ffffff" strokeWidth={3} />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </SoftFloat>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 5 (49.3 - 66.0s): TIP #2 — Regular Photos & Posts
   ================================================================ */
const Scene5Photos: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 50.74) * fps);

  const barProgress = interpolate(frame, [at(57.68), at(66.62)], [18, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cards = [
    { label: 'কাজের আসল ছবি', sub: 'Real Work Photos', icon: ImageIcon, delay: at(61.22), grad: 'linear-gradient(135deg, #a78bfa, #60a5fa)' },
    { label: 'বাইরের সাইনবোর্ড', sub: 'Storefront Photo', icon: Store, delay: at(63.54), grad: 'linear-gradient(135deg, #f472b6, #fb923c)' },
    { label: 'অফার পোস্ট', sub: 'Weekly Update', icon: Sparkles, delay: at(65.2), grad: 'linear-gradient(135deg, #34d399, #38bdf8)' },
  ];

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 40,
      }}
    >
      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          background: 'rgba(236,72,153,0.12)',
          color: '#db2777',
          fontSize: 26,
          fontWeight: 800,
        }}
      >
        উপায় #2
      </div>

      <BlurHeadline
        lines={[
          { text: 'নিয়মিত আসল ছবি', gradient: true },
          { text: 'ও আপডেট দিন' },
        ]}
        fontSize={66}
      />

      <SoftFloat amplitude={6}>
        <GlassCard style={{ width: 900, padding: '34px 36px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 14px #10b981',
                }}
              />
              <span style={{ fontSize: 28, fontWeight: 800, color: LG_INK }}>
                Active Profile Score
              </span>
            </div>
            <span style={{ fontSize: 30, fontWeight: 900, color: '#7c3aed' }}>
              {Math.round(barProgress)}%
            </span>
          </div>

          <div
            style={{
              height: 22,
              borderRadius: 999,
              background: 'rgba(124,58,237,0.1)',
              overflow: 'hidden',
              marginBottom: 30,
            }}
          >
            <div
              style={{
                width: `${barProgress}%`,
                height: '100%',
                borderRadius: 999,
                background: LG_GRADIENT,
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {cards.map((c) => {
              const anim = spring({
                frame: Math.max(0, frame - c.delay),
                fps,
                config: { damping: 14, stiffness: 165 },
              });
              const Icon = c.icon;
              return (
                <div
                  key={c.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    padding: '20px 22px',
                    borderRadius: 24,
                    background: 'rgba(255,255,255,0.78)',
                    border: '1.5px solid rgba(255,255,255,0.95)',
                    boxShadow: '0 10px 28px rgba(109,40,217,0.08)',
                    opacity: Math.max(0.28, anim),
                    transform: `translateY(${interpolate(anim, [0, 1], [18, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 20,
                      background: c.grad,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={34} color="#ffffff" strokeWidth={2.3} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 30, fontWeight: 800, color: LG_INK }}>
                      {c.label}
                    </div>
                    <div style={{ fontSize: 22, color: LG_MUTED }}>{c.sub}</div>
                  </div>
                  <div
                    style={{
                      padding: '8px 18px',
                      borderRadius: 999,
                      background: 'rgba(124,58,237,0.1)',
                      color: '#7c3aed',
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    2x / সপ্তাহ
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </SoftFloat>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 6 (66.0 - 83.9s): TIP #3 — Reviews + Reply + Ring Gauge
   ================================================================ */
const Scene6Reviews: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 67.34) * fps);

  const replyText = 'ধন্যবাদ! Salt Lake-এর সেরা Salon service দিতে পেরে আমরা খুশি।';
  const typedCount = Math.floor(
    interpolate(frame, [at(75.64), at(79.6)], [0, replyText.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const matchPct = Math.round(
    interpolate(frame, [at(80.1), at(84.0)], [42, 96], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const ringR = 54;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - matchPct / 100);

  return (
    <AbsoluteFill
      style={{
        padding: '210px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
      }}
    >
      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          background: 'rgba(245,158,11,0.14)',
          color: '#d97706',
          fontSize: 26,
          fontWeight: 800,
        }}
      >
        উপায় #3
      </div>

      <BlurHeadline
        lines={[
          { text: 'Review + Reply', gradient: true },
          { text: 'এলাকা ও কাজের নামসহ' },
        ]}
        fontSize={64}
      />

      <SoftFloat amplitude={5}>
        <GlassCard style={{ width: 900, padding: '32px 34px' }}>
          {/* Customer Review */}
          <div
            style={{
              padding: '22px 24px',
              borderRadius: 24,
              background: 'rgba(255,255,255,0.8)',
              border: '1.5px solid rgba(15,23,42,0.06)',
              marginBottom: 20,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: LG_INK }}>
                Riya Sen
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={22} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>
            </div>
            <div style={{ fontSize: 26, color: LG_MUTED }}>
              দারুণ সার্ভিস, ব্যবহারও খুব ভালো!
            </div>
          </div>

          {/* Owner auto-typing reply */}
          <div
            style={{
              marginLeft: 48,
              padding: '22px 26px',
              borderRadius: 24,
              background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(236,72,153,0.1))',
              border: '2px solid rgba(124,58,237,0.35)',
              marginBottom: 26,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800, color: '#7c3aed', marginBottom: 8 }}>
              Owner Reply
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: LG_INK, lineHeight: 1.38 }}>
              {typedCount > 0 ? replyText.slice(0, typedCount) : 'Reply লিখুন...'}
              {frame >= at(75.64) && frame < at(79.8) ? (
                <span style={{ color: '#ec4899' }}>|</span>
              ) : null}
            </div>
          </div>

          {/* Algorithm Match Ring Card (inspired by 00:37 Style Match!) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              padding: '20px 28px',
              borderRadius: 26,
              background: 'rgba(255,255,255,0.75)',
              border: '1.5px solid rgba(255,255,255,0.95)',
            }}
          >
            <div style={{ position: 'relative', width: 132, height: 132, flexShrink: 0 }}>
              <svg width="132" height="132" viewBox="0 0 132 132">
                <defs>
                  <linearGradient id="lgRing" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="55%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#f97316" />
                  </linearGradient>
                </defs>
                <circle
                  cx="66"
                  cy="66"
                  r={ringR}
                  fill="none"
                  stroke="rgba(124,58,237,0.14)"
                  strokeWidth="12"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={ringR}
                  fill="none"
                  stroke="url(#lgRing)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 32,
                  fontWeight: 900,
                  color: LG_INK,
                }}
              >
                {matchPct}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, color: LG_INK }}>
                Google Algorithm Match
              </div>
              <div style={{ fontSize: 24, color: LG_MUTED, marginTop: 4 }}>
                এলাকার নাম + কাজের নাম = হাই র‍্যাঙ্কিং!
              </div>
            </div>
          </div>
        </GlassCard>
      </SoftFloat>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 7 (83.9 - 95.9s): TIP #4 — NAP Consistency (100% Match)
   ================================================================ */
const Scene7Nap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 84.7) * fps);

  const platforms = [
    { name: 'Website', detail: 'Alixia Salon · +91 98XXX XXXXX', delay: at(90.0) },
    { name: 'Facebook Page', detail: 'Alixia Salon · +91 98XXX XXXXX', delay: at(90.62) },
    { name: 'Google Profile', detail: 'Alixia Salon · +91 98XXX XXXXX', delay: at(91.86) },
  ];

  const badgePop = spring({
    frame: Math.max(0, frame - at(95.82)),
    fps,
    config: { damping: 12, stiffness: 190 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 38,
      }}
    >
      <div
        style={{
          padding: '10px 26px',
          borderRadius: 999,
          background: 'rgba(16,185,129,0.14)',
          color: '#059669',
          fontSize: 26,
          fontWeight: 800,
        }}
      >
        উপায় #4
      </div>

      <BlurHeadline
        lines={[
          { text: 'নাম, ঠিকানা ও নম্বর', gradient: true },
          { text: 'সব জায়গায় এক রাখুন' },
        ]}
        fontSize={64}
      />

      <SoftFloat amplitude={5}>
        <GlassCard style={{ width: 900, padding: '36px 38px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {platforms.map((p) => {
            const anim = spring({
              frame: Math.max(0, frame - p.delay),
              fps,
              config: { damping: 14, stiffness: 170 },
            });
            return (
              <div
                key={p.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '22px 26px',
                  borderRadius: 24,
                  background: 'rgba(255,255,255,0.82)',
                  border: '2px solid rgba(16,185,129,0.35)',
                  opacity: Math.max(0.28, anim),
                  transform: `translateY(${interpolate(anim, [0, 1], [16, 0])}px)`,
                }}
              >
                <div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: LG_INK }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: 23, color: LG_MUTED, marginTop: 4 }}>
                    {p.detail}
                  </div>
                </div>
                <CheckCircle2 size={38} color="#10b981" strokeWidth={2.4} />
              </div>
            );
          })}

          <div
            style={{
              alignSelf: 'center',
              marginTop: 8,
              padding: '16px 38px',
              borderRadius: 999,
              background: 'linear-gradient(90deg, #10b981, #06b6d4)',
              color: '#ffffff',
              fontSize: 32,
              fontWeight: 900,
              boxShadow: '0 14px 35px rgba(16,185,129,0.35)',
              transform: `scale(${0.7 + badgePop * 0.3})`,
              opacity: Math.min(1, badgePop * 1.2),
            }}
          >
            100% Exact Match ✓
          </div>
        </GlassCard>
      </SoftFloat>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 8 (95.9 - 104.1s): GROWTH — Dual Vertical Gradient Bars
   (Inspired by reference ending at 00:50!)
   ================================================================ */
const Scene8Growth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 97.1) * fps);

  const bar1 = spring({
    frame: Math.max(0, frame - at(102.54)),
    fps,
    config: { damping: 18, stiffness: 90 },
  });
  const bar2 = spring({
    frame: Math.max(0, frame - at(103.12)),
    fps,
    config: { damping: 18, stiffness: 90 },
  });

  const eqPop = spring({
    frame: Math.max(0, frame - at(103.98)),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 48,
      }}
    >
      <BlurHeadline
        lines={[
          { text: 'কয়েক সপ্তাহেই বাড়বে', gradient: true },
          { text: 'Call ও Direction!' },
        ]}
        fontSize={66}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 36,
          height: 520,
          position: 'relative',
        }}
      >
        {/* Left Glass Tube: Calls */}
        <GlassCard style={{ width: 290, height: 480, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <div
            style={{
              width: '100%',
              height: `${Math.max(12, bar1 * 88)}%`,
              borderRadius: 26,
              background: 'linear-gradient(180deg, #8b5cf6 0%, #6366f1 100%)',
              boxShadow: '0 14px 35px rgba(124,58,237,0.35)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              paddingTop: 22,
            }}
          >
            <PhoneCall size={40} color="#ffffff" />
          </div>
          <div
            style={{
              marginTop: 14,
              padding: '12px 16px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.85)',
              textAlign: 'center',
              fontSize: 26,
              fontWeight: 800,
              color: LG_INK,
            }}
          >
            Calls ↑
          </div>
        </GlassCard>

        {/* Floating arrow/growth badge */}
        <div
          style={{
            position: 'absolute',
            top: 190,
            transform: `scale(${0.6 + eqPop * 0.4})`,
            opacity: eqPop,
            width: 78,
            height: 78,
            borderRadius: '50%',
            background: '#ffffff',
            boxShadow: '0 14px 32px rgba(124,58,237,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 5,
          }}
        >
          <TrendingUp size={38} color="#ec4899" strokeWidth={2.8} />
        </div>

        {/* Right Glass Tube: Directions */}
        <GlassCard style={{ width: 290, height: 480, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <div
            style={{
              width: '100%',
              height: `${Math.max(12, bar2 * 88)}%`,
              borderRadius: 26,
              background: 'linear-gradient(180deg, #ec4899 0%, #f97316 100%)',
              boxShadow: '0 14px 35px rgba(236,72,153,0.35)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              paddingTop: 22,
            }}
          >
            <MapPin size={40} color="#ffffff" />
          </div>
          <div
            style={{
              marginTop: 14,
              padding: '12px 16px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.85)',
              textAlign: 'center',
              fontSize: 26,
              fontWeight: 800,
              color: LG_INK,
            }}
          >
            Directions ↑
          </div>
        </GlassCard>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 9 (104.1 - 109.4s): SAVE CTA — Bookmark click
   ================================================================ */
const Scene9Save: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 105.26) * fps);
  const saved = frame >= at(106.1);

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 48,
      }}
    >
      <BlurHeadline
        lines={[
          { text: 'ভিডিওটা Save', gradient: true },
          { text: 'করে রাখুন!' },
        ]}
        fontSize={72}
      />

      <SoftFloat amplitude={6}>
        <div style={{ position: 'relative', width: 820 }}>
          <GlassCard style={{ padding: '38px 42px', textAlign: 'center' }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: LG_MUTED, marginBottom: 28 }}>
              সেটআপ করার সময় দেখে দেখে মিলিয়ে নিন
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 16,
                padding: '22px 54px',
                borderRadius: 999,
                background: saved ? '#10b981' : LG_GRADIENT_SOFT,
                color: '#ffffff',
                fontSize: 38,
                fontWeight: 900,
                boxShadow: saved
                  ? '0 16px 38px rgba(16,185,129,0.4)'
                  : '0 16px 38px rgba(124,58,237,0.35)',
                transform: frame >= 70 && frame < 80 ? 'scale(0.92)' : 'scale(1)',
              }}
            >
              <Bookmark
                size={36}
                fill={saved ? '#ffffff' : 'none'}
                color="#ffffff"
                strokeWidth={2.6}
              />
              <span>{saved ? 'Saved ✓' : 'Save Video'}</span>
            </div>
          </GlassCard>

          <CursorPointer
            startFrame={at(105.35)}
            clickFrame={at(106.0)}
            fromX={640}
            fromY={280}
            toX={430}
            toY={165}
          />
        </div>
      </SoftFloat>
    </AbsoluteFill>
  );
};

/* ================================================================
   SCENE 10 (109.4 - 115.0s): FOLLOW CTA — Profile Bar + Click
   ================================================================ */
const Scene10Follow: React.FC<{ agencyName: string }> = ({ agencyName }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (absSec: number) => Math.round((absSec - 109.74) * fps);
  const followed = frame >= at(113.8);

  return (
    <AbsoluteFill
      style={{
        padding: '220px 64px 280px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 48,
      }}
    >
      <BlurHeadline
        lines={[
          { text: 'এমন বাস্তব আইডিয়া পেতে', gradient: false },
          { text: 'Page-টি Follow করুন!', gradient: true },
        ]}
        fontSize={64}
      />

      <SoftFloat amplitude={6}>
        <div style={{ position: 'relative', width: 900 }}>
          <GlassCard
            style={{
              padding: '32px 36px',
              borderRadius: 999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  background: LG_GRADIENT_SOFT,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontSize: 38,
                  fontWeight: 900,
                }}
              >
                A
              </div>
              <div>
                <div style={{ fontSize: 32, fontWeight: 900, color: LG_INK }}>
                  {agencyName}
                </div>
                <div style={{ fontSize: 24, color: LG_MUTED }}>
                  Small Business Growth & Tech
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '18px 36px',
                borderRadius: 999,
                background: followed ? '#10b981' : LG_GRADIENT_SOFT,
                color: '#ffffff',
                fontSize: 30,
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                boxShadow: followed
                  ? '0 12px 30px rgba(16,185,129,0.4)'
                  : '0 12px 30px rgba(124,58,237,0.35)',
                transform: frame >= 74 && frame < 84 ? 'scale(0.92)' : 'scale(1)',
              }}
            >
              {followed ? <Heart size={26} fill="#ffffff" color="#ffffff" /> : null}
              <span>{followed ? 'Following ✓' : 'Follow'}</span>
            </div>
          </GlassCard>

          <CursorPointer
            startFrame={at(112.5)}
            clickFrame={at(113.7)}
            fromX={560}
            fromY={260}
            toX={775}
            toY={86}
          />
        </div>
      </SoftFloat>
    </AbsoluteFill>
  );
};

/* ================================================================
   MAIN COMPOSITION — Synced to public/voiceover.mp3 & subtitles.srt
   ================================================================ */
export const GoogleMapsLiquidReel: React.FC<GoogleMapsLiquidProps> = ({
  captions,
  hasVoiceover,
  audioFile = 'voiceover.mp3',
  agencyName = 'Alixia Software Agency',
  availableSfx = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  // Dark contrast switch during Scene 2 (8.3s - 21.9s)
  const isDark = currentSec >= 8.3 && currentSec < 21.9;

  const s = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <MeshBackground mode={isDark ? 'dark' : 'light'} />

      {hasVoiceover ? <Audio src={staticFile(audioFile)} volume={1} /> : null}

      {/* Top subtle agency badge */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 60,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 22px',
          borderRadius: 999,
          background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.65)',
          border: isDark
            ? '1px solid rgba(255,255,255,0.2)'
            : '1.5px solid rgba(255,255,255,0.9)',
          backdropFilter: 'blur(14px)',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: LG_GRADIENT,
          }}
        />
        <span
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: isDark ? '#f8fafc' : LG_INK,
          }}
        >
          {agencyName}
        </span>
      </div>

      {/* Top progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 60,
          right: 60,
          height: 6,
          borderRadius: 999,
          background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(124,58,237,0.14)',
          overflow: 'hidden',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (currentSec / 115) * 100)}%`,
            height: '100%',
            borderRadius: 999,
            background: LG_GRADIENT,
          }}
        />
      </div>

      <Sequence from={s(0.0)} durationInFrames={s(8.3)}>
        <LiquidTransition>
          <SoftSfx name="whoosh" availableSfx={availableSfx} />
          <Scene1Hook />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(8.3)} durationInFrames={s(13.6)}>
        <LiquidTransition>
          <SoftSfx name="pop" availableSfx={availableSfx} />
          <Scene2ProblemDark />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(21.9)} durationInFrames={s(11.68)}>
        <LiquidTransition>
          <SoftSfx name="notification" availableSfx={availableSfx} />
          <Scene3SolutionIntro />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(33.58)} durationInFrames={s(17.16)}>
        <LiquidTransition>
          <SoftSfx name="click" availableSfx={availableSfx} />
          <Scene4Category />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(50.74)} durationInFrames={s(16.6)}>
        <LiquidTransition>
          <SoftSfx name="pop" availableSfx={availableSfx} />
          <Scene5Photos />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(67.34)} durationInFrames={s(17.36)}>
        <LiquidTransition>
          <SoftSfx name="notification" availableSfx={availableSfx} />
          <Scene6Reviews />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(84.7)} durationInFrames={s(12.4)}>
        <LiquidTransition>
          <SoftSfx name="success" availableSfx={availableSfx} />
          <Scene7Nap />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(97.1)} durationInFrames={s(8.16)}>
        <LiquidTransition>
          <SoftSfx name="whoosh" availableSfx={availableSfx} />
          <Scene8Growth />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(105.26)} durationInFrames={s(4.48)}>
        <LiquidTransition>
          <SoftSfx name="click" availableSfx={availableSfx} />
          <Scene9Save />
        </LiquidTransition>
      </Sequence>

      <Sequence from={s(109.74)} durationInFrames={s(5.26)}>
        <LiquidTransition>
          <SoftSfx name="success" availableSfx={availableSfx} />
          <Scene10Follow agencyName={agencyName} />
        </LiquidTransition>
      </Sequence>

      <LiquidCaptions captions={captions} isDark={isDark} />
    </AbsoluteFill>
  );
};
