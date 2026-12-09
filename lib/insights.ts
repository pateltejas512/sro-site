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

export type MistakeType = 'silly' | 'guess' | 'trap' | 'gap' | 'tough';
export interface IQ { id: string; qNo: number; topic: string; section?: string; answer: string; d?: 1 | 2 | 3 }
export interface Inputs { qs: IQ[]; ans: Record<string, string | undefined>; spent: Record<string, number>; stat: Record<string, [number, number]>; negative: number; ideal: number }

export const easeOf = (q: IQ, stat: Inputs['stat']) => (stat[q.id] && stat[q.id][1] > 0 ? stat[q.id][0] : q.d === 1 ? 70 : q.d === 3 ? 25 : q.d === 2 ? 50 : 50);

export function classify(i: Inputs) {
  const { qs, ans, spent, stat, ideal } = i;
  const topic = new Map<string, { r: number; seen: number }>();
  for (const q of qs) { const t = topic.get(q.topic) ?? { r: 0, seen: 0 }; t.seen++; if (ans[q.id] === q.answer) t.r++; topic.set(q.topic, t); }
  const wrong: { q: IQ; type: MistakeType; secs: number; ease: number }[] = [];
  const missed: { q: IQ; ease: number }[] = [];
  for (const q of qs) {
    const a = ans[q.id], secs = spent[q.id] ?? 0, ease = easeOf(q, stat);
    if (!a) { if (ease >= 60) missed.push({ q, ease }); continue; }
    if (a === q.answer) continue;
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
    const m = !a ? 0 : a === q.answer ? 1 : -i.negative;
    v.t += t; v.m += m; v.n++; T += t; M += Math.max(0, m); secs.set(k, v);
  }
  return [...secs].map(([name, v]) => ({ name, n: v.n, time: T ? v.t / T : 0, marks: M ? Math.max(0, v.m) / M : 0, raw: v }));
}

export interface Badge { id: string; icon: string; name: string; why: string }
/** Badges this attempt earned. history: earlier attempts' score % (newest first, this one excluded). */
export function badges(i: Inputs, r: { right: number; wrong: number; score: number; used: number }, history: number[], streakDays: number): Badge[] {
  const total = i.qs.length, att = r.right + r.wrong, acc = att ? r.right / att : 0, pct = total ? r.score / total : 0;
  const tough = i.qs.filter((q) => i.ans[q.id] === q.answer && easeOf(q, i.stat) < 35).length;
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
