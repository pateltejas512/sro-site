// What is free and what is sold.
//
// Every exam gives ONE previous year paper fully free (the sample: full solutions + real exam mode). Every other
// paper keeps its question, options, answer and one-line reason public (Google), while the full step-by-step
// solution, real exam mode (timer, rank) and paper analysis are for buyers. Buyers get the solutions from SRO Studio
// (/pyq-sol, checks the plan), so nothing locked is ever in the static files.
//
// What a student buys to unlock them: SRO Jeet (every exam, 1 / 3 / 6 / 12 / 24 months; lib/plans.ts).
import { planById, DEFAULT_PLAN, type PlanId } from './plans';

export interface PyqLock {
  /** papers that stay fully open (sample) */
  free: string[];
  /** checkout = this batch (lib/bundles.ts) */
  bundle: string;
  pack: string;
  /** short list of what the pack has, shown on every lock */
  perks: string[];
}

/** Exams sold as one pack: their test-series page is the pack's sales page (components/PackLanding.tsx). */
export const PYQ_LOCKS: Record<string, PyqLock> = {
  'gsssb-cce': {
    free: ['2026-09-16-shift-1'],
    bundle: 'cce-pack',
    pack: 'CCE 2.0 Selection Pack',
    perks: ['15 full mock tests (2026 pattern)', '111 PYQ papers: 40 of 2026 + 71 of 2024', '34 topic-wise PYQ tests', 'All-India rank · Gujarati + English'],
  },
};
export const lockOf = (exam: string): PyqLock | null => PYQ_LOCKS[exam] ?? null;

/* ---------- the free sample paper of each exam ----------
   Chosen in SRO Studio (paper "free"), else PYQ_LOCKS above, else picked by lib/data.ts (most solved, newest).
   lib/data.ts fills this before any question is built; a paper not listed here is locked (fails closed). */
const FREE: Record<string, string> = {};
export function setFreePapers(m: Record<string, string>) { Object.assign(FREE, m); }
export const freePaperOf = (exam: string): string | undefined => FREE[exam] ?? PYQ_LOCKS[exam]?.free[0];
export const isLockedPaper = (exam: string, paper: string) => freePaperOf(exam) !== paper;

/* ---------- what to buy ----------
   One product unlocks every sold paper of every exam: SRO Jeet (1 year pre-selected in the checkout, shorter and
   longer plans next to it). Owners of an exam's pack / batch (CCE 2.0 pack, VS-JE batches) also have that exam. */
export type Offer = { kind: 'jeet'; id: PlanId; name: string; price: number; was?: number; perks: string[]; url: string };

export function offerOf(_exam?: string): Offer {
  const j = planById(DEFAULT_PLAN)!;
  return { kind: 'jeet', id: j.id, name: 'SRO Jeet', price: j.price, was: j.was, perks: ['Answer & full solution of every PYQ — every exam', 'Every paper in Real exam mode + All-India rank', 'Topic-wise and marks-wise analysis of every paper', `${j.per.replace(' / month', '/month')} · 1 year · no auto-renewal`], url: '/jeet/' };
}
/** Data attributes for a buy button of a sold paper (global checkout handler in components/Account.tsx). */
export const checkoutAttrs = (exam?: string): Record<string, string> => ({ 'data-checkout': DEFAULT_PLAN, ...(exam ? { 'data-exam': exam } : {}) });
/** "Unlock" button of a sold paper: opens the SRO Jeet offer; for owners it turns into a link to `ownedHref`. */
export const unlockAttrs = (exam: string, ownedHref: string, ownedLabel = 'Attempt'): Record<string, string> =>
  ({ 'data-checkout': DEFAULT_PLAN, 'data-own-pyq': exam, 'data-owned-href': ownedHref, 'data-owned-label': ownedLabel });
/** Sales page for every locked link (paper, test, answer) of a non-buyer. */
export const buyUrlOf = (_exam?: string) => '/jeet/';
