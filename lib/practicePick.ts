// Concept Fix — which practice questions to show, in which order, and how mastery moves.
// Pure functions (no DOM), so the same rules can be tested and reused on the server later.
//
// Picking a set of n questions for one topic:
//  1. Skip what the student just saw in the test and what they already got right in Concept Fix.
//     Questions they got wrong in Concept Fix come back first (that is the point of fixing a concept).
//  2. Difficulty mix follows their level on the topic (0–1): weak → mostly easy to build the idea,
//     strong → mostly moderate/hard to make it exam-proof.
//  3. Inside each difficulty, questions rotate across concepts / subtopics so one set covers the whole
//     topic instead of ten copies of one formula. Their own exam's questions and recent years go first.
//  4. Easy → hard order inside the set, with a stable shuffle (same student + topic + day = same set).
// During the set, a wrong answer pulls in one more question on the same concept (up to 3 per set),
// so the idea is practised again right away while it is fresh.

export interface PQ { id: string; u: string; /** not here for a sold paper's question (lk) */ a?: string; a2?: string; d: 1 | 2 | 3; y?: number; ex: string; e: string; st?: string; c?: string; f?: string; lk?: 1; t: Record<string, { s: string; o: string[]; q: string }> }
export interface Mastery { seen: number; right: number; level: number; sets: number; clear: boolean; last: number; ok: string[]; bad: string[] }

export const freshMastery = (level = 0.4): Mastery => ({ seen: 0, right: 0, level, sets: 0, clear: false, last: 0, ok: [], bad: [] });

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const conceptOf = (q: PQ) => (q.c || q.st || 'general').toLowerCase();

/** Share of easy / moderate / hard questions for a level (0–1). */
export function mix(level: number): [number, number, number] {
  if (level < 0.4) return [0.5, 0.4, 0.1];
  if (level < 0.7) return [0.25, 0.5, 0.25];
  return [0.1, 0.4, 0.5];
}

export function pickSet(pool: PQ[], o: { n: number; exclude?: Iterable<string>; exam?: string; mastery?: Mastery; seed?: string }): PQ[] {
  const m = o.mastery ?? freshMastery();
  const skip = new Set(o.exclude ?? []);
  const ok = new Set(m.ok), bad = new Set(m.bad);
  const seed = o.seed ?? '';
  const prio = (q: PQ) => (bad.has(q.id) ? 6 : 0) + (o.exam && q.e === o.exam ? 3 : 0) + Math.min(2, Math.max(0, ((q.y ?? 2015) - 2015) / 5)) + (hash(seed + q.id) % 1000) / 1000;
  let cand = pool.filter((q) => !skip.has(q.id) && !ok.has(q.id));
  // a small topic the student has nearly finished: allow repeats of solved questions rather than an empty set
  if (cand.length < Math.min(o.n, 4)) cand = pool.filter((q) => !skip.has(q.id));
  if (cand.length < Math.min(o.n, 4)) cand = [...pool];
  const n = Math.min(o.n, cand.length);
  if (!n) return [];

  // retries of earlier mistakes go in first (at most half the set)
  const retry = cand.filter((q) => bad.has(q.id)).sort((a, b) => prio(b) - prio(a)).slice(0, Math.floor(n / 2));
  const taken = new Set(retry.map((q) => q.id));
  const rest = n - retry.length;

  // difficulty quotas, filled round-robin across concepts
  const share = mix(m.level);
  const quota = [Math.round(rest * share[0]), Math.round(rest * share[1]), 0];
  quota[2] = Math.max(0, rest - quota[0] - quota[1]);
  const picked: PQ[] = [];
  const fill = (d: 1 | 2 | 3, want: number) => {
    const groups = new Map<string, PQ[]>();
    for (const q of cand) if (q.d === d && !taken.has(q.id)) { const k = conceptOf(q); groups.set(k, [...(groups.get(k) ?? []), q]); }
    const lists = [...groups.values()].map((l) => l.sort((a, b) => prio(b) - prio(a))).sort((a, b) => prio(b[0]) - prio(a[0]));
    let got = 0;
    for (let round = 0; got < want && lists.some((l) => l.length > round); round++)
      for (const l of lists) { if (got >= want) break; const q = l[round]; if (q) { picked.push(q); taken.add(q.id); got++; } }
    return want - got;
  };
  // a level without enough questions hands its share to the nearest level
  let carry = fill(1, quota[0]);
  carry = fill(2, quota[1] + carry);
  carry = fill(3, quota[2] + carry);
  if (carry > 0) carry = fill(2, carry);
  if (carry > 0) carry = fill(1, carry);
  if (picked.length + retry.length < n) {
    for (const q of [...cand].sort((a, b) => prio(b) - prio(a))) { if (picked.length + retry.length >= n) break; if (!taken.has(q.id)) { picked.push(q); taken.add(q.id); } }
  }
  picked.sort((a, b) => a.d - b.d || prio(b) - prio(a));
  // retries are spread through the set, not stacked at the start
  const out = [...picked];
  retry.forEach((q, i) => out.splice(Math.min(out.length, Math.round(((i + 1) * out.length) / (retry.length + 1)) + i), 0, q));
  return out.slice(0, n);
}

/** After a wrong answer: one more unseen question on the same concept, no harder than the one missed. */
export function followUp(pool: PQ[], missed: PQ, used: Set<string>, ok: Set<string>): PQ | undefined {
  const k = conceptOf(missed);
  return pool
    .filter((q) => !used.has(q.id) && !ok.has(q.id) && conceptOf(q) === k && q.d <= missed.d)
    .sort((a, b) => b.d - a.d || (b.y ?? 0) - (a.y ?? 0))[0];
}

/** Mastery after one answered question: level is a running average that trusts recent answers more. */
export function learn(m: Mastery, q: PQ, correct: boolean): Mastery {
  const ok = m.ok.filter((x) => x !== q.id), bad = m.bad.filter((x) => x !== q.id);
  (correct ? ok : bad).push(q.id);
  return { ...m, seen: m.seen + 1, right: m.right + (correct ? 1 : 0), level: Math.round((m.level * 0.7 + (correct ? 1 : 0) * 0.3) * 1000) / 1000, last: Date.now(), ok: ok.slice(-400), bad: bad.slice(-200) };
}

/** A set clears the concept at 80% or more with the last three answers right. */
export function cleared(answers: boolean[]) {
  if (answers.length < 5) return false;
  const acc = answers.filter(Boolean).length / answers.length;
  return acc >= 0.8 && answers.slice(-3).every(Boolean);
}

/** Starting level for a topic from a test result: accuracy on it, pulled towards 0.4 when it rests on few questions. */
export function levelFromTest(right: number, seen: number) {
  if (!seen) return 0.4;
  const w = Math.min(1, seen / 6);
  return Math.round(((right / seen) * w + 0.4 * (1 - w)) * 100) / 100;
}

/* ---------- storage (this device; synced shapes are the same) ---------- */
const KEY = 'sro:cfix';
export function readMastery(): Record<string, Mastery> { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } }
export function saveMastery(k: string, m: Mastery) {
  try {
    const all = readMastery(); all[k] = m;
    const keys = Object.keys(all);
    if (keys.length > 300) keys.sort((a, b) => all[a].last - all[b].last).slice(0, keys.length - 300).forEach((x) => delete all[x]);
    localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event('sro:cfix'));
  } catch { /* storage full or blocked: practice still works for this visit */ }
}
