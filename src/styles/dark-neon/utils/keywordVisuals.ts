import type { Caption } from '@remotion/captions';
import type { IllustrationRef } from '../../../types/project';

export type KeywordVisualEvent = {
  startMs: number;
  keyword: string;
  illustration: IllustrationRef;
};

type KeywordRule = {
  match: string[];
  illustration: IllustrationRef;
};

const KEYWORD_RULES: KeywordRule[] = [
  { match: ['google'], illustration: 'icon:logos:google-icon' },
  { match: ['search', 'খুঁজছে', 'খুঁজছেন'], illustration: 'seo-radar' },
  { match: ['coffee', 'কফি'], illustration: 'icon:noto:hot-beverage' },
  { match: ['shop', 'দোকান'], illustration: 'icon:lucide:store' },
  { match: ['customer', 'কাস্টমার'], illustration: 'icon:lucide:users' },
  { match: ['business', 'বিজনেস'], illustration: 'icon:lucide:briefcase' },
  { match: ['seo'], illustration: 'search-to-profile' },
  { match: ['visibility', 'দেখা'], illustration: 'icon:lucide:eye' },
  { match: ['category'], illustration: 'icon:lucide:tags' },
  { match: ['location', 'address', 'area', 'আশেপাশেই'], illustration: 'icon:lucide:map-pin' },
  { match: ['website', 'ওয়েবসাইট', 'ওয়েবসাইট'], illustration: 'web-layout' },
  { match: ['social', 'media'], illustration: 'icon:lucide:share-2' },
  { match: ['name', 'নাম'], illustration: 'icon:lucide:badge-check' },
  { match: ['বন্ধ', 'closed'], illustration: 'icon:lucide:door-closed' },
  { match: ['opening', 'closing', 'hours', 'time'], illustration: 'icon:lucide:clock' },
  { match: ['holiday'], illustration: 'icon:lucide:calendar' },
  { match: ['review', 'reviews'], illustration: 'icon:noto:star' },
  { match: ['reply'], illustration: 'icon:lucide:message-circle' },
  { match: ['photo', 'photos', 'ছবি'], illustration: 'icon:lucide:camera' },
  { match: ['video', 'ভিডিও'], illustration: 'icon:lucide:video' },
  { match: ['team'], illustration: 'icon:lucide:users-round' },
  { match: ['stock'], illustration: 'icon:lucide:image-off' },
  { match: ['page'], illustration: 'icon:lucide:layout-template' },
  { match: ['service'], illustration: 'funnel-flow' },
  { match: ['fake', 'ক্ষতিকর', 'stuffing', 'ভুল'], illustration: 'icon:lucide:shield-alert' },
  { match: ['ranking'], illustration: 'growth-chart' },
  { match: ['trustworthy', 'বিশ্বাস'], illustration: 'icon:lucide:shield-check' },
  { match: ['strategy'], illustration: 'ai-automation' },
  { match: ['growth', 'বাড়ানোর', 'বাড়ানোর'], illustration: 'growth-chart' },
  { match: ['whatsapp'], illustration: 'whatsapp-quote' },
  { match: ['alixia', 'agency'], illustration: 'icon:lucide:rocket' },
];

function cleanWord(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[।?!,.:;"'()]/g, '');
}

/**
 * Scans word-level captions and emits millisecond-accurate visual trigger events
 * whenever a meaningful keyword is spoken (throttled by >=450ms to prevent flicker).
 */
export function extractKeywordEvents(captions: Caption[]): KeywordVisualEvent[] {
  const events: KeywordVisualEvent[] = [];

  for (const cap of captions) {
    const word = cleanWord(cap.text);
    if (!word) continue;

    const rule = KEYWORD_RULES.find((r) =>
      r.match.some((m) => word === m || word.includes(m)),
    );
    if (!rule) continue;

    const last = events[events.length - 1];
    if (last && last.illustration === rule.illustration) {
      continue;
    }
    if (last && cap.startMs - last.startMs < 450) {
      continue;
    }

    events.push({
      startMs: cap.startMs,
      keyword: cap.text.trim(),
      illustration: rule.illustration,
    });
  }

  return events;
}
