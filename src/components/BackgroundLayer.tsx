import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export const BackgroundLayer: React.FC<{
  agencyName: string;
  accentColor: string;
}> = ({ agencyName, accentColor }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const orbY1 = interpolate(frame, [0, durationInFrames], [-120, 180]);
  const orbY2 = interpolate(frame, [0, durationInFrames], [150, -140]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#060913',
        overflow: 'hidden',
      }}
    >
      {/* Subtle tech grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          transform: `translateY(${(frame * 0.4) % 72}px)`,
        }}
      />

      {/* Glowing ambient orbs */}
      <div
        style={{
          position: 'absolute',
          top: 120 + orbY1,
          left: -140,
          width: 620,
          height: 620,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}30 0%, transparent 70%)`,
          filter: 'blur(40px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 140 + orbY2,
          right: -140,
          width: 640,
          height: 640,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.24) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />

      {/* Floating geometric shapes */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        fill="none"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.45 }}
      >
        <circle
          cx="920"
          cy="340"
          r="95"
          stroke={accentColor}
          strokeWidth="2"
          strokeDasharray="10 10"
          transform={`rotate(${frame * 0.6} 920 340)`}
        />
        <circle
          cx="150"
          cy="1480"
          r="70"
          stroke="#a78bfa"
          strokeWidth="2"
          strokeDasharray="8 8"
          transform={`rotate(${-frame * 0.5} 150 1480)`}
        />
      </svg>

      {/* Top progress bar */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 56,
          right: 56,
          height: 6,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.1)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${accentColor}, #a78bfa)`,
          }}
        />
      </div>

      {/* Top agency pill */}
      <div
        style={{
          position: 'absolute',
          top: 74,
          left: 56,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 20px',
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: accentColor,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
        <span
          style={{
            color: 'rgba(248, 250, 252, 0.88)',
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: 0.4,
          }}
        >
          {agencyName}
        </span>
      </div>
    </AbsoluteFill>
  );
};
