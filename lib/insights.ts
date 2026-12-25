// Result insights engine: turns one attempt into "why marks were lost" and "how many can come back".
// Pure functions, no DOM — unit-testable and reusable on the server.
//
// How easy a question was ("ease", % of students who get it right):
//   All-India stats for the paper when there are enough attempts, else the editors' difficulty
//   (easy 70, moderate 50, hard 25), else 50.
// Each wrong answer gets ONE mistake type, checked in this order:
//   1. Silly slip    — easy question (ease ≥ 60) answered faster than the ideal pace: knew it, rushed it
//   2. Blind guess   — answered in under 35% of the ideal pace on a not-easy question: no time to think
//   3. Time trap     — more than 1.5× the ideal pace and still wrong: time and marks both lost
//   4. Concept gap   — the student got less than half right in this topic: the idea itself is missing
//   5. Tough one     — hard for everyone (ease < 35): fine to miss
//   6. Concept gap   — everything else
// Skipped easy questions (ease ≥ 60) are "missed chances".
//
// Potential score = what the same student scores in the same time with the same knowledge, by:
//   fixing silly slips (+1 + negative each), skipping blind guesses (+negative each, they were wrong),
//   attempting the easy ones they skipped (+1 × 0.7 each: easy is not certain).

import { isRight } from './answer';
export type MistakeType = 'silly' | 'guess' | 'trap' | 'gap' | 'tough';
export interface IQ { id: string; qNo: number; topic: string; section?: string; answer: string; answer2?: string; d?: 1 | 2 | 3 }
export interface Inputs { qs: IQ[]; ans: Record<string, string | undefined>; spent: Record<string, number>; stat: Record<string, [number, number]>; negative: number; ideal: number; /** option-E papers (GPRB): questions left with no option, which cost −negative */ blank?: Record<string, boolean> }

export const easeOf = (q: IQ, stat: Inputs['stat']) => (stat[q.id] && stat[q.id][1] > 0 ? stat[q.id][0] : q.d === 1 ? 70 : q.d === 3 ? 25 : q.d === 2 ? 50 : 50);

export function classify(i: Inputs) {
  const { qs, ans, spent, stat, ideal } = i;
  const topic = new Map<string, { r: number; seen: number }>();
  for (const q of qs) { const t = topic.get(q.topic) ?? { r: 0, seen: 0 }; t.seen++; if (isRight(q, ans[q.id])) t.r++; topic.set(q.topic, t); }
  const wrong: { q: IQ; type: MistakeType; secs: number; ease: number }[] = [];
  const missed: { q: IQ; ease: number }[] = [];
  for (const q of qs) {
    const a = ans[q.id], secs = spent[q.id] ?? 0, ease = easeOf(q, stat);
    if (!a) { if (ease >= 60) missed.push({ q, ease }); continue; }
    if (isRight(q, a)) continue;
    const tp = topic.get(q.topic)!;
    const type: MistakeType =
      ease >= 60 && secs <= ideal ? 'silly'
        : secs < ideal * 0.35 && ease < 60 ? 'guess'
          : secs > ideal * 1.5 ? 'trap'
            : tp.seen >= 2 && tp.r / tp.seen < 0.5 ? 'gap'
              : ease < 35 ? 'tough' : 'gap';
    wrong.push({ q, type, secs, ease });
  }
  return { wrong, missed };
}

export function potential(i: Inputs, score: number) {
  const { wrong, missed } = classify(i);
  const n = (t: MistakeType) => wrong.filter((w) => w.type === t).length;
  const gains = {
    silly: Math.round(n('silly') * (1 + i.negative) * 100) / 100,
    guess: Math.round(n('guess') * i.negative * 100) / 100,
    missed: Math.round(missed.length * 0.7 * 100) / 100,
  };
  const total = i.qs.length;
  const reach = Math.min(total, Math.round((score + gains.silly + gains.guess + gains.missed) * 100) / 100);
  return { gains, reach, wrong, missed };
}

/** Per section: share of the time spent vs share of the marks earned. */
export function timeSplit(i: Inputs) {
  const secs = new Map<string, { t: number; m: number; n: number }>();
  let T = 0, M = 0;
  for (const q of i.qs) {
    const k = q.section || 'Questions'; const v = secs.get(k) ?? { t: 0, m: 0, n: 0 };
    const t = i.spent[q.id] ?? 0; const a = i.ans[q.id];
    const m = !a ? (i.blank?.[q.id] ? -i.negative : 0) : isRight(q, a) ? 1 : -i.negative;
    v.t += t; v.m += m; v.n++; T += t; M += Math.max(0, m); secs.set(k, v);
  }
  return [...secs].map(([name, v]) => ({ name, n: v.n, time: T ? v.t / T : 0, marks: M ? Math.max(0, v.m) / M : 0, raw: v }));
}

export interface Badge { id: string; icon: string; name: string; why: string }
/** Badges this attempt earned. history: earlier attempts' score % (newest first, this one excluded). */
export function badges(i: Inputs, r: { right: number; wrong: number; score: number; used: number }, history: number[], streakDays: number): Badge[] {
  const total = i.qs.length, att = r.right + r.wrong, acc = att ? r.right / att : 0, pct = total ? r.score / total : 0;
  const tough = i.qs.filter((q) => isRight(q, i.ans[q.id]) && easeOf(q, i.stat) < 35).length;
  const out: Badge[] = [];
  if (att >= Math.max(3, total * 0.5) && acc >= 0.8) out.push({ id: 'sharp', icon: '🎯', name: 'Sharpshooter', why: `${Math.round(acc * 100)}% accuracy` });
  if (att >= 3 && r.used / Math.max(1, att) <= i.ideal * 0.7 && acc >= 0.6) out.push({ id: 'speed', icon: '⚡', name: 'Speed + accuracy', why: `${Math.round(r.used / Math.max(1, att))}s per question` });
  if (tough >= 1) out.push({ id: 'tough', icon: '🧠', name: 'Topper move', why: `${tough} tough question${tough > 1 ? 's' : ''} cracked` });
  if (att >= 3 && i.negative > 0 && r.wrong * i.negative <= Math.max(0.5, r.score * 0.05)) out.push({ id: 'skip', icon: '🛡️', name: 'Smart skipper', why: 'almost no marks lost to negatives' });
  if (history.length >= 1 && pct > Math.max(...history)) out.push({ id: 'best', icon: '📈', name: 'Personal best', why: `${Math.round(pct * 100)}% — your highest yet` });
  if (streakDays >= 3) out.push({ id: 'streak', icon: '🔥', name: `${streakDays}-day streak`, why: 'practice every day = selection' });
  if (att === total && total > 0) out.push({ id: 'all', icon: '💪', name: 'Never gave up', why: 'attempted every question' });
  return out;
}

/* ---------- syllabus web, section summary, difficulty, topic levels, speed ---------- */
export interface IQx extends IQ { chapter?: string }
export interface Area { name: string; n: number; att: number; right: number; wrong: number; score: number; pct: number; acc: number | null; secs: number; avg: number | null }

/** One row per syllabus area (sections when the paper has 3+, else chapters), with the All-India expected score. */
export function areas(i: Inputs & { qs: IQx[] }, by: 'section' | 'chapter' = 'section'): Area[] {
  const m = new Map<string, { n: number; att: number; right: number; wrong: number; blank: number; secs: number; exp: number; has: number }>();
  for (const q of i.qs) {
    const k = (by === 'section' ? q.section : q.chapter) || q.topic || 'Questions';
    const v = m.get(k) ?? { n: 0, att: 0, right: 0, wrong: 0, blank: 0, secs: 0, exp: 0, has: 0 };
    const a = i.ans[q.id]; v.n++; v.secs += i.spent[q.id] ?? 0;
    if (a) { v.att++; if (isRight(q, a)) v.right++; else v.wrong++; } else if (i.blank?.[q.id]) v.blank++;
    const st = i.stat[q.id];
    if (st && st[1] > 0) { v.has++; v.exp += st[0] / 100 - i.negative * Math.max(0, st[1] - st[0]) / 100; }
    m.set(k, v);
  }
  return [...m].map(([name, v]) => {
    const score = v.right - (v.wrong + v.blank) * i.negative;
    return { name, n: v.n, att: v.att, right: v.right, wrong: v.wrong, score: Math.round(score * 100) / 100, pct: Math.max(0, score) / v.n, acc: v.att ? v.right / v.att : null, secs: v.secs, avg: v.has >= Math.ceil(v.n / 2) ? Math.max(0, v.exp) / v.n : null };
  });
}
/** The axes of the syllabus web: sections when there are 3 or more, else the biggest chapters (max 8). */
export function webAreas(i: Inputs & { qs: IQx[] }): Area[] {
  const s = areas(i, 'section');
  if (s.length >= 3) return s.slice(0, 8);
  return areas(i, 'chapter').sort((a, b) => b.n - a.n).slice(0, 8);
}

export function byDifficulty(i: Inputs) {
  const rows = [['Easy', (e: number) => e >= 60], ['Moderate', (e: number) => e >= 35 && e < 60], ['Hard', (e: number) => e < 35]] as const;
  return rows.map(([name, test]) => {
    const qs = i.qs.filter((q) => test(easeOf(q, i.stat)));
    const att = qs.filter((q) => i.ans[q.id]);
    const right = att.filter((q) => isRight(q, i.ans[q.id])).length;
    const secs = att.reduce((s, q) => s + (i.spent[q.id] ?? 0), 0);
    return { name, n: qs.length, att: att.length, right, acc: att.length ? right / att.length : null, avgSecs: att.length ? secs / att.length : 0 };
  }).filter((r) => r.n > 0);
}

export type Level = 'vstrong' | 'strong' | 'weak' | 'vweak' | 'none';
export function topicLevels(i: Inputs) {
  const m = new Map<string, { n: number; right: number; wrong: number }>();
  for (const q of i.qs) { const v = m.get(q.topic || 'General') ?? { n: 0, right: 0, wrong: 0 }; v.n++; const a = i.ans[q.id]; if (a) { if (isRight(q, a)) v.right++; else v.wrong++; } m.set(q.topic || 'General', v); }
  return [...m].map(([topic, v]) => {
    const att = v.right + v.wrong, acc = att ? v.right / att : null, cover = att / v.n;
    const level: Level = acc === null ? 'none' : acc >= 0.8 && cover >= 0.5 ? 'vstrong' : acc >= 0.6 ? 'strong' : acc >= 0.35 ? 'weak' : 'vweak';
    return { topic, ...v, acc, level };
  }).sort((a, b) => b.n - a.n);
}

export function speed(i: Inputs) {
  const avg = (f: (q: IQ) => boolean) => { const xs = i.qs.filter(f).map((q) => i.spent[q.id] ?? 0); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; };
  const used = i.qs.reduce((s, q) => s + (i.spent[q.id] ?? 0), 0);
  const att = i.qs.filter((q) => i.ans[q.id]).length;
  return { right: avg((q) => isRight(q, i.ans[q.id])), wrong: avg((q) => !!i.ans[q.id] && !isRight(q, i.ans[q.id])), skipped: avg((q) => !i.ans[q.id] && (i.spent[q.id] ?? 0) > 0), perMin: used ? att / (used / 60) : 0 };
}
