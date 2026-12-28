import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { Caption } from '@remotion/captions';
import type { MoodKind } from '../../../types/project';
import { MG_TOKENS, getMoodAccent } from '../config';

/**
 * Word-level kinetic Bengali subtitle bar inspired by Dark Tech UI explainers.
 * Highlights the active spoken word inside a colored rounded pill/outline.
 */
export const KineticCaptions: React.FC<{
  captions: Caption[];
  mood?: MoodKind;
  accentOverride?: string;
}> = ({ captions, mood, accentOverride }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  if (!captions.length) return null;

  const accent = getMoodAccent(mood, accentOverride);

  // Group words into concise vertical-friendly pages (up to 4 words for 9:16 readability)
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
    if (prev && c.startMs - prev.endMs > 280) flush();
    buf.push(c);
    if (buf.length >= 4 || /[।?!]$/.test(c.text.trim())) flush();
  }
  flush();

  const activePage = pages.find((p, i) => {
    const next = pages[i + 1];
    const end = next ? Math.min(next.startMs, p.endMs + 480) : p.endMs + 450;
    return currentMs >= p.startMs && currentMs < end;
  });

  if (!activePage) return null;

  const pageStartFrame = Math.round((activePage.startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 20, stiffness: 260 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 150,
        paddingLeft: 52,
        paddingRight: 52,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(pop, [0, 1], [16, 0])}px)`,
          opacity: Math.min(1, pop * 1.4),
          padding: '14px 26px',
          backgroundColor: 'rgba(6, 12, 10, 0.88)',
          border: `1.5px solid ${MG_TOKENS.border}`,
          borderRadius: 16,
          boxShadow: '0 14px 40px rgba(0, 0, 0, 0.55)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '6px 12px',
          maxWidth: 940,
        }}
      >
        {activePage.words.map((w, idx) => {
          const isActive = currentMs >= w.startMs && currentMs <= w.endMs + 90;
          const wordStartFrame = Math.round((w.startMs / 1000) * fps);
          const wordPop = isActive
            ? spring({
                frame: Math.max(0, frame - wordStartFrame),
                fps,
                config: { damping: 14, stiffness: 320 },
              })
            : 0;

          return (
            <span
              key={`${w.startMs}-${idx}`}
              style={{
                display: 'inline-block',
                fontSize: 40,
                fontWeight: isActive ? 900 : 700,
                lineHeight: 1.25,
                padding: isActive ? '2px 14px' : '2px 4px',
                borderRadius: 10,
                backgroundColor: isActive ? `${accent}2b` : 'transparent',
                border: isActive ? `2.5px solid ${accent}` : '2.5px solid transparent',
                color: isActive ? '#ffffff' : 'rgba(241, 245, 249, 0.86)',
                boxShadow: isActive ? `0 0 18px ${accent}55` : 'none',
                transform: isActive ? `scale(${interpolate(wordPop, [0, 1], [0.92, 1.04])})` : 'none',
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
