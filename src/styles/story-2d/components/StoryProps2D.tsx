import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const ShopFront2D: React.FC<{
  signText?: string;
  accentColor?: string;
  status?: 'normal' | 'locked' | 'open';
}> = ({ signText = 'MY BUSINESS', accentColor = '#38bdf8', status = 'normal' }) => {
  const frame = useCurrentFrame();
  const swing = Math.sin(frame / 20) * 2.5;

  return (
    <div style={{ position: 'relative', width: 340, height: 340 }}>
      <svg width="340" height="340" viewBox="0 0 340 340" fill="none">
        {/* Shop building */}
        <rect x="20" y="90" width="300" height="240" rx="10" fill="#2d2620" stroke="#44382f" strokeWidth="4" />
        {/* Roof awning */}
        <path d="M 10 90 L 330 90 L 315 130 L 25 130 Z" fill="#991b1b" />
        {/* Awning stripes */}
        <rect x="55" y="90" width="34" height="40" fill="#fef3c7" opacity="0.9" />
        <rect x="125" y="90" width="34" height="40" fill="#fef3c7" opacity="0.9" />
        <rect x="195" y="90" width="34" height="40" fill="#fef3c7" opacity="0.9" />
        <rect x="265" y="90" width="34" height="40" fill="#fef3c7" opacity="0.9" />

        {/* Signboard */}
        <rect
          x="46"
          y="24"
          width="248"
          height="54"
          rx="10"
          fill="#0f172a"
          stroke={status === 'locked' ? '#fb7185' : accentColor}
          strokeWidth="3"
        />
        <text
          x="170"
          y="58"
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="22"
          fontWeight="800"
        >
          {signText.slice(0, 18)}
        </text>

        {/* Window */}
        <rect x="44" y="160" width="120" height="96" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
        <rect x="52" y="168" width="104" height="80" rx="4" fill={status === 'locked' ? '#450a0a' : '#fef08a'} opacity="0.24" />

        {/* Door */}
        <rect x="192" y="160" width="96" height="170" rx="6" fill="#475569" stroke="#94a3b8" strokeWidth="3" />
        {/* Hanging Open/Closed sign */}
        <g transform={`rotate(${swing} 240 205)`}>
          <rect
            x="206"
            y="202"
            width="68"
            height="32"
            rx="6"
            fill={status === 'locked' ? '#e11d48' : '#10b981'}
          />
          <text x="240" y="224" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">
            {status === 'locked' ? 'LOCKED' : 'OPEN'}
          </text>
        </g>

        {/* Hanging warm bulb */}
        <line x1="104" y1="130" x2="104" y2="152" stroke="#f8fafc" strokeWidth="2" />
        <circle cx="104" cy="156" r="7" fill="#fde047" />
        <circle cx="104" cy="156" r="20" fill="#fde047" opacity="0.2" />
      </svg>
    </div>
  );
};

export const DeskSetup2D: React.FC<{
  screenTitle?: string;
  accentColor?: string;
}> = ({ screenTitle = 'WEBSITE LIVE ✓', accentColor = '#34d399' }) => {
  const frame = useCurrentFrame();
  const glow = 0.75 + Math.sin(frame / 12) * 0.25;

  return (
    <svg width="340" height="230" viewBox="0 0 340 230" fill="none">
      {/* Desk */}
      <rect x="16" y="150" width="308" height="18" rx="6" fill="#78350f" />
      <rect x="34" y="168" width="18" height="62" fill="#451a03" />
      <rect x="288" y="168" width="18" height="62" fill="#451a03" />

      {/* Monitor / Laptop */}
      <rect x="84" y="42" width="172" height="104" rx="10" fill="#0f172a" stroke={accentColor} strokeWidth="3" />
      <rect x="94" y="52" width="152" height="84" rx="6" fill="#1e293b" />
      <rect x="158" y="146" width="24" height="4" fill="#94a3b8" />

      {/* Glowing UI bars on screen */}
      <rect x="108" y="68" width="90" height="12" rx="4" fill={accentColor} opacity={glow} />
      <rect x="108" y="90" width="124" height="10" rx="4" fill="#94a3b8" opacity="0.55" />
      <rect x="108" y="108" width="104" height="10" rx="4" fill="#94a3b8" opacity="0.4" />
      <text x="170" y="30" textAnchor="middle" fill={accentColor} fontSize="18" fontWeight="900">
        {screenTitle.slice(0, 22)}
      </text>
    </svg>
  );
};

export const GiantPhone2D: React.FC<{
  title: string;
  items: { label: string; status: string; isBad?: boolean }[];
  accentColor: string;
}> = ({ title, items, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 165 } });

  return (
    <div
      style={{
        width: 440,
        padding: '24px 26px',
        borderRadius: 34,
        backgroundColor: '#0f172a',
        border: `3.5px solid ${accentColor}`,
        boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
        transform: `scale(${0.88 + pop * 0.12})`,
        opacity: pop,
      }}
    >
      <div
        style={{
          fontSize: 22,
          fontWeight: 900,
          color: accentColor,
          marginBottom: 16,
          textAlign: 'center',
          letterSpacing: 0.5,
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((it, idx) => {
          const rAnim = spring({
            frame: Math.max(0, frame - idx * 10),
            fps,
            config: { damping: 15, stiffness: 170 },
          });
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 16px',
                borderRadius: 16,
                backgroundColor: it.isBad ? 'rgba(244,63,94,0.14)' : 'rgba(255,255,255,0.08)',
                border: `1.5px solid ${it.isBad ? '#fb7185' : 'rgba(255,255,255,0.14)'}`,
                opacity: rAnim,
                transform: `translateX(${interpolate(rAnim, [0, 1], [20, 0])}px)`,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, color: '#f8fafc' }}>{it.label}</span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: it.isBad ? '#fb7185' : '#34d399',
                }}
              >
                {it.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
