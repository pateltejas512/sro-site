// Score Booster: which topics give the most extra marks in the next paper, and how much to practise for them.
// Same formula on the server (sro-api SRO_Attempts::weak_topics) for My study, and here for the result of a test.
//
// For each topic, from the student's own answers:
//   r = right / seen, w = wrong / seen (the rest were skipped)
//   target r* = r + half of what is missing, capped at 85% (a realistic next step, never a lower target)
//   wrong answers shrink in proportion, so the negative marks they cost shrink too
//   gain per question = (r* − r) × mark + (w − w*) × negative
//   gain in the next paper = gain per question × how many questions of this topic one paper has
//   practice = 10 questions for every 10% of accuracy to win (10 to 50)
// Topics need at least 3 questions (one test) so one slip does not top the list.

import { isRight } from './answer';
export interface BoostRow { topic: string; chapter?: string; seen: number; right: number; wrong: number; papers?: number }
export interface Boost { topic: string; chapter?: string; seen: number; right: number; wrong: number; acc: number | null; now: number; target: number; gain: number; practice: number }

export function boost(rows: BoostRow[], mark = 1, negative = 0, limit = 5, minSeen = 3): Boost[] {
  const out: Boost[] = [];
  for (const x of rows) {
    if (x.seen < minSeen) continue;
    const r = x.right / x.seen, w = x.wrong / x.seen, s = Math.max(0, 1 - r - w);
    const target = Math.max(r, Math.min(0.85, r + (1 - r) / 2));
    if (target - r < 0.05) continue; // already strong here
    const wNew = w + s > 0 ? (1 - target) * (w / (w + s)) : 0;
    const perQ = (target - r) * mark + (w - wNew) * negative;
    const perPaper = x.seen / Math.max(1, x.papers ?? 1);
    const gain = Math.round(perQ * perPaper * 10) / 10;
    if (gain < 0.3) continue;
    out.push({
      topic: x.topic, chapter: x.chapter, seen: x.seen, right: x.right, wrong: x.wrong,
      acc: x.right + x.wrong ? Math.round((100 * x.right) / (x.right + x.wrong)) : null,
      now: Math.round(r * 100), target: Math.round(target * 100), gain,
      practice: Math.min(50, Math.max(10, Math.ceil((target - r) * 10) * 10)),
    });
  }
  return out.sort((a, b) => b.gain - a.gain).slice(0, limit);
}

/** Rows for one finished test: each question's topic and whether it was right, wrong or skipped. */
export function rowsOf(qs: { topic: string; chapter?: string; answer: string; answer2?: string; id: string }[], ans: Record<string, string | undefined>): BoostRow[] {
  const m = new Map<string, BoostRow>();
  for (const q of qs) {
    const k = q.topic || q.chapter || '';
    if (!k) continue;
    const r = m.get(k) ?? { topic: k, chapter: q.chapter, seen: 0, right: 0, wrong: 0, papers: 1 };
    r.seen++;
    const a = ans[q.id];
    if (a) isRight(q, a) ? r.right++ : r.wrong++;
    m.set(k, r);
  }
  return [...m.values()];
}

export const total = (b: Boost[]) => Math.round(b.reduce((s, x) => s + x.gain, 0) * 10) / 10;
