// Exams whose previous year papers are sold as a pack: the public pages keep the question, options, answer and the
// one-line reason (SEO), while the full step-by-step solution, the PYQ real exam mode and the PDF are for buyers.
// One paper per exam stays fully free as a sample. Buyers get the solutions inside the premium tests of that exam
// (served by SRO Studio /mock, which checks the plan), so nothing locked is ever in the static files.
export interface PyqLock {
  /** papers that stay fully open (sample) */
  free: string[];
  /** checkout = this batch (lib/bundles.ts); the server snippet "SRO · CCE 2.0 Selection Pack" charges and grants it */
  bundle: string;
  pack: string;
  /** short list of what the pack has, shown on every lock */
  perks: string[];
}

export const PYQ_LOCKS: Record<string, PyqLock> = {
  'gsssb-cce': {
    free: ['2026-09-16-shift-1'],
    bundle: 'cce-pack',
    pack: 'CCE 2.0 Selection Pack',
    perks: ['15 full mock tests (2026 pattern)', '111 PYQ papers: 40 of 2026 + 71 of 2024', '34 topic-wise PYQ tests', 'All-India rank · Gujarati + English'],
  },
};

export const lockOf = (exam: string): PyqLock | null => PYQ_LOCKS[exam] ?? null;
export const isLockedPaper = (exam: string, paper: string) => !!PYQ_LOCKS[exam] && !PYQ_LOCKS[exam].free.includes(paper);
export const freePaperOf = (exam: string) => PYQ_LOCKS[exam]?.free[0];
/** The pack's sales page: every locked link (paper, test, answer) of a non-buyer goes here. */
export const buyUrlOf = (exam: string) => `/test-series/${exam}/`;
