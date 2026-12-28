import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { BackgroundMood, MoodKind } from '../../../types/project';

const CardIcon2D: React.FC<{ name: string }> = ({ name }) => {
  const stroke = '#0f172a';
  const common = { stroke, strokeWidth: 2.3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      {name === 'lucide:sparkles' ? (
        <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3zm6 12l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9L18 15z" {...common} />
      ) : name === 'lucide:trending-up' ? (
        <>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" {...common} />
          <polyline points="16 7 22 7 22 13" {...common} />
        </>
      ) : name === 'lucide:message-circle' ? (
        <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 20l1-5.6A8.5 8.5 0 1 1 21 11.5z" {...common} />
      ) : name === 'lucide:bookmark-check' ? (
        <>
          <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" {...common} />
          <polyline points="9 10 11 12 15 8" {...common} />
        </>
      ) : name === 'lucide:bell-ring' ? (
        <>
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" {...common} />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" {...common} />
        </>
      ) : name === 'lucide:scale' ? (
        <>
          <line x1="12" y1="3" x2="12" y2="21" {...common} />
          <line x1="4" y1="7" x2="20" y2="7" {...common} />
          <path d="M4 7l-2 6h4l-2-6zm16 0l-2 6h4l-2-6z" {...common} />
        </>
      ) : (
        <>
          <line x1="9" y1="6" x2="20" y2="6" {...common} />
          <line x1="9" y1="12" x2="20" y2="12" {...common} />
          <line x1="9" y1="18" x2="20" y2="18" {...common} />
          <circle cx="4.5" cy="6" r="1.2" fill={stroke} />
          <circle cx="4.5" cy="12" r="1.2" fill={stroke} />
          <circle cx="4.5" cy="18" r="1.2" fill={stroke} />
        </>
      )}
    </svg>
  );
};

export type WorldEnvironment = 'night-village' | 'sunset-city' | 'indoor-room' | 'day-street';

const STARS = [
  { x: 90, y: 120, r: 2.0 },
  { x: 210, y: 260, r: 1.7 },
  { x: 350, y: 150, r: 2.2 },
  { x: 490, y: 310, r: 1.6 },
  { x: 640, y: 140, r: 2.3 },
  { x: 780, y: 240, r: 1.8 },
  { x: 920, y: 180, r: 2.1 },
  { x: 160, y: 440, r: 1.7 },
  { x: 420, y: 510, r: 1.9 },
  { x: 690, y: 430, r: 1.6 },
  { x: 940, y: 490, r: 1.8 },
  { x: 290, y: 690, r: 1.5 },
  { x: 830, y: 670, r: 1.7 },
];

export function resolveEnvironment(mood?: MoodKind, bgHint?: BackgroundMood): WorldEnvironment {
  if (bgHint === 'indoor') return 'indoor-room';
  if (bgHint === 'sunset' || bgHint === 'warm') return 'sunset-city';
  if (bgHint === 'light') return 'day-street';
  if (bgHint === 'night' || bgHint === 'dark') return 'night-village';
  switch (mood) {
    case 'problem':
      return 'sunset-city';
    case 'brand':
      return 'indoor-room';
    case 'growth':
      return 'day-street';
    case 'solution':
    default:
      return 'night-village';
  }
}

const PalmSilhouette: React.FC<{ x: number; scale?: number; opacity?: number }> = ({
  x,
  scale = 1,
  opacity = 0.35,
}) => (
  <g transform={`translate(${x}, 1630) scale(${scale})`} opacity={opacity}>
    <path d="M -8 0 Q -20 -180 6 -360 L 18 -360 Q -4 -180 10 0 Z" fill="#0d261f" />
    <path d="M 10 -356 Q -55 -400 -108 -340 Q -48 -350 10 -344 Z" fill="#133a2e" />
    <path d="M 12 -356 Q 72 -410 124 -345 Q 68 -352 12 -344 Z" fill="#133a2e" />
    <path d="M 10 -358 Q -28 -440 -78 -432 Q -34 -398 8 -348 Z" fill="#164638" />
    <path d="M 12 -358 Q 52 -442 102 -426 Q 58 -394 14 -348 Z" fill="#164638" />
    <path d="M 10 -354 Q -52 -328 -88 -268 Q -42 -308 10 -340 Z" fill="#0f2f25" />
    <path d="M 12 -354 Q 68 -324 96 -260 Q 56 -304 12 -340 Z" fill="#0f2f25" />
  </g>
);

export const StoryWorldBackdrop: React.FC<{ env: WorldEnvironment }> = ({ env }) => {
  const frame = useCurrentFrame();

  const bgGradient =
    env === 'sunset-city'
      ? 'linear-gradient(180deg, #1f1722 0%, #5c2e1f 52%, #a15226 84%, #1e1816 84%)'
      : env === 'indoor-room'
        ? 'linear-gradient(180deg, #1f1916 0%, #2c231f 74%, #18120f 74%)'
        : env === 'day-street'
          ? 'linear-gradient(180deg, #0d1626 0%, #1a2942 60%, #243b55 84%, #131c1a 84%)'
          : 'linear-gradient(180deg, #090d1a 0%, #121a30 62%, #192238 84%, #141c17 84%)';

  return (
    <AbsoluteFill style={{ background: bgGradient, overflow: 'hidden' }}>
      {env === 'indoor-room' ? (
        <>
          {/* Vertical subtle wooden plank wall lines */}
          <AbsoluteFill
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.22) 2px, transparent 2px)',
              backgroundSize: '96px 100%',
              opacity: 0.5,
            }}
          />
          {/* Night window with moon */}
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{ position: 'absolute', inset: 0 }}
          >
            <rect x="86" y="840" width="170" height="170" rx="6" fill="#0d1324" stroke="#44382f" strokeWidth="10" />
            <line x1="171" y1="840" x2="171" y2="1010" stroke="#44382f" strokeWidth="7" />
            <line x1="86" y1="925" x2="256" y2="925" stroke="#44382f" strokeWidth="7" />
            <circle cx="212" cy="895" r="24" fill="#fef3c7" opacity="0.92" />
          </svg>
        </>
      ) : (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Twinkling stars */}
          {env === 'night-village' || env === 'day-street'
            ? STARS.map((st, idx) => {
                const tw = 0.3 + Math.abs(Math.sin((frame + idx * 19) / 22)) * 0.7;
                return <circle key={idx} cx={st.x} cy={st.y} r={st.r} fill="#f8fafc" opacity={tw} />;
              })
            : null}

          {/* Sunset sun & city skyline */}
          {env === 'sunset-city' ? (
            <g>
              <circle cx="880" cy="1120" r="88" fill="#fde68a" opacity="0.32" />
              <circle cx="880" cy="1120" r="56" fill="#fbbf24" opacity="0.55" />
              <rect x="40" y="1320" width="110" height="300" fill="#2c1914" />
              <rect x="170" y="1220" width="140" height="400" fill="#351e18" />
              <rect x="330" y="1360" width="120" height="260" fill="#291713" />
              <rect x="520" y="1270" width="150" height="350" fill="#321d17" />
              <rect x="700" y="1340" width="120" height="280" fill="#2b1914" />
              <rect x="850" y="1210" width="180" height="410" fill="#38211a" />
              {/* Tiny lit windows */}
              {[195, 235, 275, 550, 590, 630, 880, 920, 960].map((wx, i) => (
                <React.Fragment key={i}>
                  <rect x={wx} y={1290 + (i % 3) * 38} width="14" height="18" fill="#fcd34d" opacity="0.38" />
                  <rect x={wx} y={1380 + (i % 2) * 34} width="14" height="18" fill="#fcd34d" opacity="0.28" />
                </React.Fragment>
              ))}
            </g>
          ) : null}

          {/* Palm tree silhouettes for night village */}
          {env === 'night-village' ? (
            <g>
              <PalmSilhouette x={150} scale={1.15} opacity={0.48} />
              <PalmSilhouette x={390} scale={0.95} opacity={0.35} />
              <PalmSilhouette x={900} scale={1.08} opacity={0.42} />
            </g>
          ) : null}
        </svg>
      )}

      {/* Ground strip — puppets stand cleanly right on top of this */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 300,
          background:
            env === 'indoor-room'
              ? 'linear-gradient(180deg, #271b14 0%, #140d0a 100%)'
              : 'linear-gradient(180deg, #1b241e 0%, #0f1411 100%)',
          borderTop: '3px solid rgba(255,255,255,0.08)',
        }}
      />
    </AbsoluteFill>
  );
};

export const Bench2D: React.FC<{ width?: number }> = ({ width = 260 }) => (
  <svg width={width} height="130" viewBox="0 0 260 130" fill="none" style={{ flexShrink: 0 }}>
    <rect x="8" y="34" width="244" height="20" rx="6" fill="#925e32" />
    <rect x="28" y="54" width="18" height="76" rx="4" fill="#6b4222" />
    <rect x="214" y="54" width="18" height="76" rx="4" fill="#6b4222" />
  </svg>
);

export const TeaCupSteam2D: React.FC = () => {
  const frame = useCurrentFrame();
  const s1 = interpolate((frame % 48) / 48, [0, 1], [0, -28]);
  const o1 = interpolate((frame % 48) / 48, [0, 0.4, 1], [0, 0.65, 0]);
  return (
    <svg width="72" height="90" viewBox="0 0 72 90" fill="none">
      <path
        d={`M 28 ${48 + s1} Q 22 ${32 + s1} 30 ${20 + s1}`}
        stroke="#f8fafc"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={o1}
      />
      <path
        d={`M 42 ${46 + s1 * 0.85} Q 48 ${30 + s1 * 0.85} 40 ${18 + s1 * 0.85}`}
        stroke="#f8fafc"
        strokeWidth="3"
        strokeLinecap="round"
        opacity={o1 * 0.8}
      />
      <rect x="18" y="48" width="36" height="36" rx="6" fill="#fefce8" />
      <rect x="22" y="52" width="28" height="7" rx="2" fill="#b45309" />
    </svg>
  );
};

export const Suitcase2D: React.FC = () => (
  <svg width="96" height="150" viewBox="0 0 96 150" fill="none" style={{ flexShrink: 0 }}>
    <rect x="34" y="10" width="28" height="28" rx="6" stroke="#94a3b8" strokeWidth="5" />
    <rect x="12" y="34" width="72" height="106" rx="14" fill="#9f2a3e" stroke="#be3b52" strokeWidth="3" />
    <line x1="30" y1="48" x2="30" y2="126" stroke="rgba(255,255,255,0.22)" strokeWidth="4" strokeLinecap="round" />
    <line x1="66" y1="48" x2="66" y2="126" stroke="rgba(255,255,255,0.22)" strokeWidth="4" strokeLinecap="round" />
    <circle cx="28" cy="144" r="6" fill="#0f172a" />
    <circle cx="68" cy="144" r="6" fill="#0f172a" />
  </svg>
);

export const MapPinFloat2D: React.FC<{ color?: string; size?: number }> = ({
  color = '#fb7185',
  size = 110,
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 14) * 10;
  return (
    <div style={{ transform: `translateY(${bob}px)`, flexShrink: 0 }}>
      <svg width={size} height={size * 1.2} viewBox="0 0 100 120" fill="none">
        <path
          d="M 50 112 C 50 112 14 74 14 44 C 14 23 30 8 50 8 C 70 8 86 23 86 44 C 86 74 50 112 50 112 Z"
          fill={color}
        />
        <circle cx="50" cy="44" r="16" fill="#fffdf8" />
      </svg>
    </div>
  );
};

/**
 * Clean cream editorial floating card matching the reference video's pie-chart / thermometer cards.
 * Never truncates Bengali text with `.slice()`.
 */
export const FloatingInfoCard2D: React.FC<{
  title?: string;
  accentColor: string;
  badge?: string;
  icon?: string;
  rows?: { label: string; value?: string; bad?: boolean }[];
  bars?: { label: string; percent: number }[];
  width?: number;
}> = ({ title, accentColor, badge, icon, rows, bars, width = 760 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 17, stiffness: 165 } });

  return (
    <div
      style={{
        width,
        maxWidth: '100%',
        padding: '28px 34px',
        borderRadius: 26,
        backgroundColor: '#f8f5ec',
        color: '#1e293b',
        boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        border: `3px solid ${accentColor}`,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          marginBottom: rows?.length || bars?.length ? 18 : 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          {icon ? (
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: `${accentColor}26`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <CardIcon2D name={icon} />
              </div>
          ) : null}
          {title ? (
            <div
              style={{
                fontSize: 30,
                fontWeight: 900,
                color: '#0f172a',
                lineHeight: 1.28,
              }}
            >
              {title}
            </div>
          ) : null}
        </div>
        {badge ? (
          <div
            style={{
              padding: '6px 16px',
              borderRadius: 999,
              backgroundColor: accentColor,
              color: '#0f172a',
              fontSize: 20,
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            {badge}
          </div>
        ) : null}
      </div>

      {rows && rows.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {rows.slice(0, 4).map((r, idx) => {
            const rowAnim = spring({
              frame: Math.max(0, frame - idx * 8),
              fps,
              config: { damping: 16, stiffness: 170 },
            });
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: r.bad ? 'rgba(244,63,94,0.12)' : 'rgba(15,23,42,0.06)',
                  opacity: rowAnim,
                  transform: `translateX(${interpolate(rowAnim, [0, 1], [16, 0])}px)`,
                }}
              >
                <span style={{ fontSize: 25, fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>
                  {r.label}
                </span>
                {r.value ? (
                  <span
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: r.bad ? '#e11d48' : '#047857',
                      flexShrink: 0,
                    }}
                  >
                    {r.value}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {bars && bars.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: rows?.length ? 16 : 0 }}>
          {bars.map((b, idx) => {
            const pct = Math.min(100, Math.max(0, b.percent)) * enter;
            return (
              <div key={idx}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 23,
                    fontWeight: 800,
                    color: '#0f172a',
                    marginBottom: 6,
                  }}
                >
                  <span>{b.label}</span>
                  <span style={{ color: '#047857' }}>{b.percent}%</span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 18,
                    borderRadius: 999,
                    backgroundColor: 'rgba(15,23,42,0.12)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: 999,
                      backgroundColor: '#10b981',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
