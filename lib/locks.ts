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
  /** main buy button on the exam's PYQ page */
  cta: string;
  /** one line on the exam's mock test card */
  side: string;
  /** sold as Tier batches (lib/bundles.ts): keep the batch page instead of the pack landing */
  batches?: boolean;
  /** subjects that count as technical: Tier 1 buyers read only the other (non-technical) solutions */
  tech?: RegExp;
}

export const PYQ_LOCKS: Record<string, PyqLock> = {
  'gsssb-cce': {
    free: ['2026-09-16-shift-1'],
    bundle: 'cce-pack',
    pack: 'CCE 2.0 Selection Pack',
    perks: ['15 full mock tests (2026 pattern)', '111 PYQ papers: 40 of 2026 + 71 of 2024', '34 topic-wise PYQ tests', 'All-India rank · Gujarati + English'],
    cta: '15 Mocks + {n} PYQ Papers',
    side: '15 full mocks + 34 topic-wise PYQ tests · real exam screen · All-India rank · CCE 2.0 Selection Pack',
  },
  'guvnl-vidyut-sahayak-je': {
    free: ['2022-01-07-shift-3'],
    bundle: 'vsje-combo',
    pack: 'VS-JE Batch',
    perks: ['Tier 1 ₹199: 10 Tier 1 mocks + non-technical PYQ solutions', 'Tier 2 ₹349: 10 Tier 2 mocks + every PYQ solution', 'Combo ₹499: all 20 mocks + every PYQ solution', 'GETCO · MGVCL · UGVCL · DGVCL papers · Gujarati + English'],
    cta: '20 Mocks + {n} PYQ Papers',
    side: '10 Tier 1 + 10 Tier 2 full mocks · real exam screen · All-India rank · from ₹199',
    batches: true,
    tech: /electrical|engineering|technical/i,
  },
};

export const lockOf = (exam: string): PyqLock | null => PYQ_LOCKS[exam.split('|')[0]] ?? null;
/** Ownership key of a locked question: "exam", or "exam|tech" for a technical one of a Tier-batch exam. */
export const lockKeyOf = (exam: string, subject: string) => (PYQ_LOCKS[exam]?.tech?.test(subject || '') ? `${exam}|tech` : exam);
export const isLockedPaper = (exam: string, paper: string) => !!PYQ_LOCKS[exam] && !PYQ_LOCKS[exam].free.includes(paper);
export const freePaperOf = (exam: string) => PYQ_LOCKS[exam]?.free[0];
/** The pack's sales page: every locked link (paper, test, answer) of a non-buyer goes here. */
export const buyUrlOf = (exam: string) => `/test-series/${exam}/`;
