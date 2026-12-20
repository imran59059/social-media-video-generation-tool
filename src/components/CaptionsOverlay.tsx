import React, { useMemo } from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Caption } from '@remotion/captions';

type CaptionPage = {
  startMs: number;
  endMs: number;
  tokens: { text: string; fromMs: number; toMs: number }[];
};

function buildCleanCaptionPages(captions: Caption[], maxWordsPerPage = 4): CaptionPage[] {
  if (!captions.length) {
    return [];
  }

  const pages: CaptionPage[] = [];
  let currentTokens: CaptionPage['tokens'] = [];

  const flush = () => {
    if (!currentTokens.length) return;
    pages.push({
      startMs: currentTokens[0].fromMs,
      endMs: currentTokens[currentTokens.length - 1].toMs,
      tokens: currentTokens,
    });
    currentTokens = [];
  };

  for (let i = 0; i < captions.length; i++) {
    const cap = captions[i];
    const wordText = cap.text.trim();
    if (!wordText) continue;

    const prevToken = currentTokens[currentTokens.length - 1];
    const hasLongPause = prevToken && cap.startMs - prevToken.toMs > 350;
    if (hasLongPause) {
      flush();
    }

    currentTokens.push({
      text: wordText,
      fromMs: cap.startMs,
      toMs: cap.endMs,
    });

    const endsSentence = /[।?!]$/.test(wordText);
    if (currentTokens.length >= maxWordsPerPage || (endsSentence && currentTokens.length >= 2)) {
      flush();
    }
  }
  flush();

  // Merge a 1-word trailing orphan page into the previous page
  if (pages.length >= 2) {
    const last = pages[pages.length - 1];
    const prev = pages[pages.length - 2];
    if (last.tokens.length === 1 && prev.tokens.length <= 4) {
      prev.tokens = [...prev.tokens, ...last.tokens];
      prev.endMs = last.endMs;
      pages.pop();
    }
  }

  return pages;
}

export const CaptionsOverlay: React.FC<{
  captions: Caption[];
  accentColor: string;
}> = ({ captions, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const pages = useMemo(() => buildCleanCaptionPages(captions, 4), [captions]);

  const activePage = pages.find((page, index) => {
    const nextPage = pages[index + 1];
    const pageEndMs = nextPage ? nextPage.startMs : page.endMs + 400;
    return currentMs >= page.startMs && currentMs < pageEndMs;
  });

  if (!activePage) {
    return null;
  }

  const pageStartFrame = Math.round((activePage.startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 16, stiffness: 220 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 200,
        paddingLeft: 56,
        paddingRight: 56,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          transform: `scale(${0.92 + pop * 0.08})`,
          backgroundColor: 'rgba(10, 15, 30, 0.84)',
          border: `1.5px solid ${accentColor}44`,
          borderRadius: 24,
          padding: '18px 28px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
          textAlign: 'center',
          maxWidth: 940,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '6px 10px',
            lineHeight: 1.25,
          }}
        >
          {activePage.tokens.map((token, idx) => {
            const isActive = currentMs >= token.fromMs && currentMs <= token.toMs;
            const isPast = currentMs > token.toMs;
            return (
              <span
                key={`${token.fromMs}-${idx}`}
                style={{
                  fontSize: 44,
                  fontWeight: 800,
                  letterSpacing: -0.3,
                  color: isActive ? '#060913' : isPast ? '#f8fafc' : 'rgba(248, 250, 252, 0.7)',
                  backgroundColor: isActive ? accentColor : 'transparent',
                  padding: isActive ? '2px 12px' : '2px 4px',
                  borderRadius: 12,
                  textShadow: isActive ? 'none' : '0 2px 10px rgba(0,0,0,0.6)',
                }}
              >
                {token.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
