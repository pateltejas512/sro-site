// Single source of truth for SRO Jeet plans (pricing page, checkout sheet, in-feed promos). Server prices:
// sro-api/includes/class-sro-plans.php — keep the two in sync (the server's price is the one charged).
//
// SRO Jeet = every previous year paper of every exam: answers, full solutions, real exam mode, paper analysis.
// Sold as 1 / 3 / 6 / 12 / 24 months. The ladder is priced so 1 year is the obvious choice: per month it costs
// less than a third of the monthly plan, and only ₹50 more than 6 months for twice the time.
// Mock test series are sold separately (per exam "Jeet Exam" on test-series pages, or batches in lib/bundles.ts).
export type PlanId = 'free' | 'jeet-exam' | 'jeet-mo' | 'jeet-3mo' | 'jeet-6mo' | 'jeet-yr' | 'jeet-2yr';
export interface Plan { id: PlanId; name: string; short: string; price: number; was?: number; per: string; i3d: string; tagline: string; yes: string[]; no?: string[]; best?: boolean; months?: number }

export const BRAND = 'SRO Jeet';
export const LAUNCH_COUPON = 'JEET50'; // first 10,000 students; validated server-side

const JEET_YES = ['Answer & full solution of every PYQ — every exam', 'Every paper in Real exam mode with All-India rank', 'Topic-wise and marks-wise analysis of every paper', 'GSSSB, GPSC, GPSSB, GUVNL, Police, RRB, SSC, Banking', 'English · हिन्दी · ગુજરાતી', 'New papers added free during your plan'];

export const FREE: Plan = { id: 'free', name: 'Free', short: 'Free', price: 0, per: 'forever', i3d: 'gift', tagline: 'Try before you buy',
  yes: ['1 previous year paper of every exam, fully solved', 'That paper in Real exam mode', 'Free mock test where an exam has one', 'English · हिन्दी · ગુજરાતી'],
  no: ['Answers & full solutions of every other paper', 'Real exam mode & All-India rank on every paper', 'Topic-wise and marks-wise paper analysis'] };

/** SRO Jeet durations, shortest first. 1 year is the recommended (pre-selected) one. */
export const JEET_PLANS: Plan[] = [
  { id: 'jeet-mo', name: 'SRO Jeet · 1 month', short: '1 month', months: 1, price: 99, per: '₹99 / month', i3d: 'calendar', tagline: 'Try it', yes: JEET_YES },
  { id: 'jeet-3mo', name: 'SRO Jeet · 3 months', short: '3 months', months: 3, price: 199, per: '₹66 / month', i3d: 'calendar', tagline: 'Short course', yes: JEET_YES },
  { id: 'jeet-6mo', name: 'SRO Jeet · 6 months', short: '6 months', months: 6, price: 299, per: '₹50 / month', i3d: 'calendar', tagline: 'One exam season', yes: JEET_YES },
  { id: 'jeet-yr', name: 'SRO Jeet · 1 year', short: '1 year', months: 12, price: 349, was: 499, per: '₹29 / month', i3d: 'crown', tagline: 'Most students choose this', best: true, yes: JEET_YES },
  { id: 'jeet-2yr', name: 'SRO Jeet · 2 years', short: '2 years', months: 24, price: 599, per: '₹25 / month', i3d: 'gem', tagline: 'Two exam cycles', yes: JEET_YES },
];
/** Kept only for mock-test series of one exam (test-series pages) and earlier buyers; not offered for PYQs. */
export const JEET_EXAM: Plan = { id: 'jeet-exam', name: 'Jeet Exam', short: 'One exam', price: 149, was: 299, per: 'per year · one exam', i3d: 'ticket', tagline: 'Mock series of one exam',
  yes: ['Full mock series for 1 exam (not batch exams)', 'All-India rank & percentile', 'Previous papers of that exam with solutions', 'Unlimited re-attempts'] };

/** Pricing page cards: Free and the main yearly plan side by side with the 2-year plan. */
export const PLANS: Plan[] = [FREE, JEET_PLANS[3], JEET_PLANS[4]];
export const MONTHLY: Plan = JEET_PLANS[0];
export const DEFAULT_PLAN: PlanId = 'jeet-yr';
export const planById = (id: string) => [FREE, ...JEET_PLANS, JEET_EXAM].find((p) => p.id === id);
/** Price of one month on the monthly plan: used for "save X%" on longer plans. */
export const saving = (p: Plan) => (p.months && p.months > 1 ? Math.round((1 - p.price / (JEET_PLANS[0].price * p.months)) * 100) : 0);
