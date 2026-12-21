import type { Caption } from '@remotion/captions';

const TIME_PATTERN = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/;

function parseTimestampToMs(raw: string): number {
  const match = TIME_PATTERN.exec(raw.trim());
  if (!match) {
    return 0;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const ms = Number(match[4]);
  return (hours * 3600 + minutes * 60 + seconds) * 1000 + ms;
}

/**
 * Parses an SRT file into per-word Caption[] items so caption overlays
 * can render word-by-word highlighting synced to the SRT block.
 */
export function parseSrtToCaptions(srtContent: string): Caption[] {
  const normalized = srtContent.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const blocks = normalized.split(/\n{2,}/);
  const captions: Caption[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      continue;
    }

    const timingLineIndex = lines.findIndex((l) => l.includes('-->'));
    if (timingLineIndex === -1) {
      continue;
    }

    const [startRaw, endRaw] = lines[timingLineIndex].split('-->');
    const startMs = parseTimestampToMs(startRaw);
    const endMs = parseTimestampToMs(endRaw);
    const text = lines
      .slice(timingLineIndex + 1)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!text || endMs <= startMs) {
      continue;
    }

    const words = text.split(' ').filter(Boolean);
    const totalDuration = endMs - startMs;
    const totalChars = words.reduce((sum, w) => sum + w.length, 0) || 1;

    let cursorMs = startMs;
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const weight = word.length / totalChars;
      const wordDuration =
        i === words.length - 1
          ? endMs - cursorMs
          : Math.max(80, Math.round(totalDuration * weight));
      const wordEndMs = Math.min(endMs, cursorMs + wordDuration);

      captions.push({
        text: i === 0 ? word : ` ${word}`,
        startMs: cursorMs,
        endMs: wordEndMs,
        timestampMs: Math.round((cursorMs + wordEndMs) / 2),
        confidence: 1,
      });

      cursorMs = wordEndMs;
    }
  }

  return captions;
}
