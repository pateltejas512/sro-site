// GSSSB Work Assistant (Advt 461/2026-27) pack: exam date, what is inside (live / releasing soon), pattern, FAQ and
// the day-by-day plan (components/WaPlan.tsx). Tests are counted from SRO Studio at build time (lib/bundles.ts SERIES
// 'gsssb-work-assistant-class-3'), so a test published in Studio shows as live on the next build.
// Exam date: GSSSB notice of 23 Dec 2026 (it moved the exam from 31 Jan 2027, 3–6 PM). If GSSSB moves it again, change WA_EXAM only.

export const WA_EXAM = { date: '2027-02-21', label: 'Sun 21 Feb 2027 · 9 AM–12 noon · CBRT', short: '21 Feb 2027', time: '9 AM–12 noon' };

export const WA_TARGETS = { premium: 5, full: 11, subject: 45, parta: 59, civil: 19 };
/** Planned question counts, used only until a part is live in Studio (the page counts live tests itself). */
export const WA_QUESTIONS = { full: 3360, subject: 675, parta: 4369, civil: 3783, pyq: 840, total: 13027 };

/** Part A inside the pack (live ones come from Studio): real Part A PYQ papers of 2026 GSSSB exams with the same pattern, topic tests and practice mocks. */
export const WA_PARTA = [
  { key: 'PYQ', n: 10, text: 'real Part A (Q1–90) of 2026 GSSSB papers — exact Work Assistant pattern 30+30+10+10+10' },
  { key: 'Reasoning', n: 10, text: '50 real GSSSB reasoning PYQs per test' },
  { key: 'Maths', n: 8, text: '30 quant PYQs per test' },
  { key: 'GK', n: 6, text: 'GK, Constitution & Current Affairs PYQs' },
  { key: 'English', n: 5, text: 'grammar, vocabulary, comprehension' },
  { key: 'Gujarati', n: 5, text: 'વ્યાકરણ, શબ્દભંડોળ, ગદ્યાર્થગ્રહણ' },
  { key: 'Practice Mock', n: 15, text: '150-question Part A practice mocks' },
];

/** The Civil PYQ papers of other exams that join the pack (same Civil syllabus). */
export const WA_CIVIL: { exam: string; name: string }[] = [
  { exam: 'gsssb-work-assistant', name: 'GPSSB Work Assistant · 15 Mar 2026' },
  { exam: 'gsssb-municipal-engineer', name: 'Municipal Engineer · 4 Nov 2026' },
  { exam: 'gsssb-advt-303-civil', name: 'AAE Civil (Advt 303) · 4 Oct 2026' },
  { exam: 'gsssb-advt-303-civil', name: 'AAE Civil (Advt 303) · 8 Aug 2025' },
  { exam: 'gpssb-tracer', name: 'GPSSB Tracer · 3 Feb 2026' },
  { exam: 'gpssb-aae-civil', name: 'GPSSB AAE Civil · 1 Feb 2026' },
  { exam: 'gsssb-advt-303-civil', name: 'AAE Civil (Advt 303) · 17 Dec 2023' },
  { exam: 'gsssb-surveyor', name: 'Surveyor · 12 May 2026' },
  { exam: 'gsssb-municipal-engineer', name: 'Municipal Engineer · 11 Dec 2025' },
  { exam: 'gsssb-municipal-engineer', name: 'Municipal Engineer · 27 Aug 2023' },
  { exam: 'gsssb-tracer', name: 'Tracer · 27 Aug 2023' },
  { exam: 'gsssb-surveyor', name: 'Surveyor · 25 Jul 2025' },
  { exam: 'gsssb-senior-surveyor', name: 'Senior Surveyor · 21 Jul 2024 (Shift 1)' },
  { exam: 'gsssb-senior-surveyor', name: 'Senior Surveyor · 21 Jul 2024 (Shift 2)' },
  { exam: 'gsssb-planning-assistant', name: 'Planning Assistant · 30 Mar 2024 (Shift 1)' },
  { exam: 'gsssb-planning-assistant', name: 'Planning Assistant · 30 Mar 2024 (Shift 2)' },
  { exam: 'gsssb-surveyor', name: 'Surveyor · 10 Mar 2024' },
  { exam: 'gsssb-surveyor', name: 'Surveyor · 31 Mar 2024 (Shift 1)' },
  { exam: 'gsssb-surveyor', name: 'Surveyor · 31 Mar 2024 (Shift 2)' },
];

export type WaStatus = 'live' | 'soon';
export interface WaItem { icon: string; title: string; text: string; status: WaStatus; count?: string }

export const WA_PATTERN: { part: 'A' | 'B'; subject: string; marks: number }[] = [
  { part: 'A', subject: 'Reasoning & Data Interpretation', marks: 30 },
  { part: 'A', subject: 'Quantitative Aptitude', marks: 30 },
  { part: 'A', subject: 'Indian Constitution', marks: 10 },
  { part: 'A', subject: 'Current Affairs', marks: 10 },
  { part: 'A', subject: 'Gujarati + English Comprehension (5 + 5)', marks: 10 },
  { part: 'B', subject: 'Irrigation Engineering', marks: 20 },
  { part: 'B', subject: 'Water Resource Management', marks: 15 },
  { part: 'B', subject: 'Surveying · Soil Mechanics · Concrete Technology · Estimation · Hydrology · Hydraulics (10 each)', marks: 60 },
  { part: 'B', subject: 'Engineering Mechanics · Strength of Materials · RCC (5 each)', marks: 15 },
  { part: 'B', subject: 'Building Materials, Advanced Construction & Quality Control', marks: 10 },
];

export const WA_FAQ: { q: string; a: string }[] = [
  { q: 'What is in the Work Assistant 461 Selection Pack?', a: '5 premium full mocks built from the Work Assistant previous papers, 10 more full-length mocks, 45 technical subject tests (Irrigation, WRM & Hydrology, Surveying, Soil, Concrete, Estimation, Hydraulics, Mechanics & SOM, RCC & Materials), the Work Assistant previous year papers with full solutions, and a day-by-day plan till the exam. Part A: 10 real Part A PYQ papers (Q1–90 of 2026 GSSSB Sanitary Inspector, Laboratory Assistant, Junior Industries Inspector, Supervisor Instructor and Wireman papers — the same 30+30+10+10+10 pattern), 34 topic tests (Reasoning 10, Maths 8, GK & Constitution 6, English 5, Gujarati 5) and 15 practice mocks of 150 questions. Plus 19 Civil PYQ papers of other GSSSB / GPSSB exams (AAE Civil, Municipal Engineer, Surveyor, Senior Surveyor, Tracer, Planning Assistant, GPSSB Work Assistant) with premium solutions. Anything still marked “coming soon” opens in the same pack at no extra cost.' },
  { q: 'When is the GSSSB Work Assistant 461 exam?', a: 'The Work Assistant (Advt 461/2026-27) exam is on Sunday 21 February 2027, 9 AM to 12 noon (CBRT). GSSSB moved it from 31 January 2027 by its notice of 23 December 2026. Always confirm on gsssb.gujarat.gov.in and your call letter.' },
  { q: 'What is the exam pattern?', a: '210 questions, 210 marks, 3 hours, −0.25 per wrong answer. Part A (90): Reasoning & DI 30, Quant 30, Constitution 10, Current Affairs 10, Gujarati + English comprehension 10. Part B (120): technical Civil subjects. You need 40% in Part A and 40% in Part B separately — every mock result shows both.' },
  { q: 'Are the tests and solutions in Gujarati?', a: 'Yes. Every question and solution is in Gujarati and English; switch language on any question during the test. Technical solutions have formulas, figures, IS-code values, shortcut and common mistakes.' },
  { q: 'Can I check the quality first?', a: 'Yes. Work Assistant Mock Test 1 (210 questions) is completely free with result, rank and solutions. All other tests open with the pack.' },
  { q: 'How do I pay and how fast does it open?', a: 'Sign in with Google, pay ₹499 by any UPI app (or card / net banking) and the pack opens on your account at once; the receipt comes by email. One-time payment for 1 year, no auto-renewal, no refund.' },
  { q: 'Which Work Assistant 461 test series is best in Gujarati?', a: 'The Work Assistant 461 Selection Pack: free Mock Test 1, 15 more full mocks (10 full + 5 premium), 45 Civil subject tests, 59 Part A tests, 19 Civil PYQ papers and the Work Assistant PYQs with full solutions — Gujarati + English, Part A / Part B 40% check, ₹499 for 1 year.' },
];

/* ---------------- day-by-day plan ---------------- */
import type { PlanTest } from '@/components/WaPlan';

export interface PlanItem { text: string; test?: PlanTest }
export interface PlanDay { date: string; hours: number; items: PlanItem[] }
export interface Plan { days: PlanDay[]; weeks: PlanDay[][]; phases: { key: string; name: string; days: number; text: string }[]; minH: number; maxH: number }

const DAY = 86400000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const half = (x: number) => Math.round(x * 2) / 2;

/** Spread `list` over `n` days in order: day i gets the items whose position falls on it (empty days allowed). */
function spread<T>(list: T[], n: number): T[][] {
  const out: T[][] = Array.from({ length: Math.max(1, n) }, () => []);
  list.forEach((x, i) => out[Math.min(out.length - 1, Math.floor((i * out.length) / Math.max(1, list.length)))].push(x));
  return out;
}

/** Subject tests in round-robin order: test 1 of every subject, then test 2 … so each subject is touched early. */
function roundRobin(ts: PlanTest[]): PlanTest[] {
  const by: Record<string, PlanTest[]> = {};
  for (const t of ts) (by[t.subject || ''] ||= []).push(t);
  const keys = Object.keys(by); const out: PlanTest[] = [];
  for (let i = 0; out.length < ts.length; i++) for (const k of keys) if (by[k][i]) out.push(by[k][i]);
  return out;
}

export function planDays(start: Date, tests: PlanTest[]): Plan {
  const exam = new Date(`${WA_EXAM.date}T00:00:00Z`);
  const end = new Date(exam.getTime() - DAY); // the day before the exam: plan finishes here
  const s = start.getTime() > end.getTime() ? end : start;
  const n = Math.max(1, Math.round((end.getTime() - s.getTime()) / DAY) + 1);
  const work = n >= 3 ? n - 1 : n; // last day = light revision
  const build = Math.max(1, Math.round(work * (work >= 21 ? 0.45 : 0.4)));
  const mock = Math.max(work >= 3 ? 1 : 0, Math.round(work * 0.35));
  const fin = Math.max(0, work - build - mock);
  const minH = n >= 45 ? 4 : n >= 25 ? 5 : 6;
  const maxH = Math.min(9, minH + 3);

  // short time left: at most 6 subject tests / 2 PYQs / 2 Part A tests / 1 full or premium mock a day; the rest is listed as extra
  const cap = <X,>(xs: X[], n: number) => [xs.slice(0, n), xs.slice(n)] as const;
  const [subj, xS] = cap(roundRobin(tests.filter((t) => t.kind === 'subject')), build * 6);
  const [pyq, xP] = cap(tests.filter((t) => t.kind === 'pyq'), build * 2);
  const [parta, xA] = cap(tests.filter((t) => t.kind === 'parta'), (build + mock) * 2);
  const [full, xF] = cap(tests.filter((t) => t.kind === 'full'), mock);
  const [prem0, xM] = cap(tests.filter((t) => t.kind === 'premium'), fin);
  const [fillF, xF2] = cap(xF, Math.max(0, fin - prem0.length)); // spare final days take the full mocks that did not fit
  const prem = [...fillF, ...prem0];
  const extra = [...xM, ...xF2, ...xS, ...xP, ...xA];

  const days: PlanDay[] = [];
  const push = (items: PlanItem[]) => {
    const i = days.length;
    const hours = half(minH + ((maxH - minH) * i) / Math.max(1, n - 1));
    days.push({ date: iso(new Date(s.getTime() + i * DAY)), hours, items });
  };
  const T = (t: PlanTest, pre: string) => ({ text: `${pre}${t.title}`, test: t });

  // Phase 1 — build: every technical subject with its tests, PYQs at the end, Part A daily
  const pyqDays = build > 1 && pyq.length ? Math.min(build - 1, Math.ceil(pyq.length / 2)) : 0;
  const bSubj = spread(subj, build - pyqDays);
  const bPyq = pyqDays ? spread(pyq, pyqDays) : [];
  if (!pyqDays && pyq.length) bSubj[bSubj.length - 1].push(...pyq); // one build day: PYQs go with it
  const bParta = spread(parta, build + mock); // Part A runs through the build and mock phases
  for (let i = 0; i < build; i++) {
    const it: PlanItem[] = [];
    const st = bSubj[i];
    if (st && st.length) {
      const names = [...new Set(st.map((x) => x.subject).filter(Boolean))].join(' + ');
      if (names) it.push({ text: `Read: ${names} — concepts, formulas, IS values (use the solutions of the tests below)` });
      st.forEach((t) => it.push(T(t, t.kind === 'pyq' ? 'PYQ in real exam mode: ' : 'Test: ')));
    } else if (i >= bSubj.length) {
      const p = bPyq[i - bSubj.length] || [];
      p.forEach((t) => it.push(T(t, 'PYQ in real exam mode: ')));
      if (p.length) it.push({ text: 'Mark every wrong PYQ topic; revise it from the subject-test solutions' });
    }
    (bParta[i] || []).forEach((t) => it.push(T(t, 'Part A: ')));
    if (!(bParta[i] || []).length) it.push({ text: 'Part A practice: 30 min Reasoning + 30 min Maths + 10 min Current Affairs' });
    push(it);
  }
  // Phase 2 — full mocks: mock day, then analysis / weak-subject day
  const mDays = spread(full, mock);
  for (let i = 0; i < mock; i++) {
    const it: PlanItem[] = [];
    (mDays[i] || []).forEach((t) => it.push(T(t, `Full mock (3 h, sit at ${WA_EXAM.time} like the real exam): `)));
    if ((mDays[i] || []).length) it.push({ text: 'Same day: check Part A and Part B 40% in the result; list wrong + skipped topics' });
    else it.push({ text: 'Revise the weak topics of the last mock; redo the matching subject test' });
    (bParta[build + i] || []).forEach((t) => it.push(T(t, 'Part A: ')));
    push(it);
  }
  // Phase 3 — final: premium mocks + revision
  const fDays = spread(prem, fin);
  for (let i = 0; i < fin; i++) {
    const it: PlanItem[] = [];
    (fDays[i] || []).forEach((t) => it.push(T(t, t.kind === 'premium' ? `Premium mock (exam level, ${WA_EXAM.time}): ` : `Full mock (3 h, ${WA_EXAM.time}): `)));
    it.push({ text: (fDays[i] || []).length ? 'Analyse it the same day; note formulas you forgot' : 'Revision: formula sheet, IS-code values, wrong questions of all mocks' });
    push(it);
  }
  if (extra.length && days.length) days[days.length - 1].items.push({ text: `Only ${n} day${n > 1 ? 's' : ''} left, so ${extra.length} more tests are extra: attempt them if time allows (premium mocks first).` });
  if (n >= 3) push([{ text: 'Light revision only: formula sheet, IS values, Part A shortcuts — no new test. Keep call letter + ID ready, sleep early.' }]);

  const weeks: PlanDay[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const phases = [
    { key: 'b', name: 'Build', days: build, text: 'subject tests + PYQs' },
    { key: 'm', name: 'Mock', days: mock, text: 'full mocks + analysis' },
    { key: 'f', name: 'Final', days: fin, text: 'premium mocks + revision' },
  ].filter((p) => p.days > 0);
  return { days, weeks, phases, minH, maxH };
}
