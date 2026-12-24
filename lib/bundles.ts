// Batches: a mock test series sold as one product. Mirror of SRO_Studio_Bundles (sro-studio plugin) —
// the server's prices are the only ones charged; keep these numbers in sync with class-studio-bundles.php.
export type SeriesId = 'tier-1' | 'tier-2' | 'full' | 'subject' | 'sectional' | 'premium' | 'parta' | 'civil';
export interface Series { id: SeriesId; name: string; match: RegExp }
export interface Bundle {
  id: string; exam: string; series: SeriesId[]; name: string; short: string; badge: string;
  price: number; was?: number; best?: boolean; loyal?: boolean; perks: string[];
  /** a pack that opens every premium test of its exam (server grants exam access; owned = exams[exam]) */
  examWide?: boolean; sub?: string;
  /** launch price: a coupon made in WordPress → Coupons & offers (the server checks it); applied by itself at checkout */
  offer?: { code: string; price: number; seats: number };
}

export const SERIES: Record<string, Series[]> = {
  // GSSSB CCE: one plan (SRO Jeet Exam) opens every group; groups only organise the test-series page.
  'gsssb-cce': [
    { id: 'full', name: 'Full-length', match: /^cce-(?:prelims-)?mock-test-\d+$/ },
    { id: 'subject', name: 'Subject-wise PYQ', match: /-pyq-test-\d+$/ },
    { id: 'sectional', name: 'Sectional', match: /^cce-[a-z]+-mock-test-\d+$/ },
  ],
  // Gujarat Police LRD: one pack (વર્દીનો વટ 2027) opens every premium test; groups only organise the page.
  'gujarat-police-lrd': [
    { id: 'full', name: 'Full-length', match: /^lrd-full-mock-test-\d+$/ },
    { id: 'subject', name: 'Topic-wise', match: /^lrd-(?!full-mock-).+-test-\d+$/ },
  ],
  // GSSSB Work Assistant (Advt 461): premium full mocks first, then the other groups; groups only organise the page.
  'gsssb-work-assistant-class-3': [
    { id: 'premium', name: 'Premium Full-length', match: /^wa-461-full-mock-1[1-9]$/ },
    { id: 'full', name: 'Full-length', match: /^wa-461-(?:full-mock-(?:[1-9]|10)|mock-test-\d+)$/ },
    { id: 'parta', name: 'Part A (General)', match: /^wa-461-parta-/ },
    { id: 'subject', name: 'Technical subject-wise', match: /^wa-461-st-/ },
    { id: 'civil', name: 'Civil PYQ (other GSSSB / GPSSB exams)', match: /^wa-461-civil-/ },
  ],
  'guvnl-vidyut-sahayak-je': [
    { id: 'tier-1', name: 'Tier 1', match: /tier-1-mock-test-\d+$/ },
    { id: 'tier-2', name: 'Tier 2', match: /tier-2-(?:electrical-)?mock-test-\d+$/ },
  ],
};

export const BUNDLES: Bundle[] = [
  {
    id: 'cce-pack', exam: 'gsssb-cce', series: ['full', 'subject', 'sectional'], badge: 'CCE 2.0 Selection', best: true, examWide: true,
    name: 'CCE 2.0 Selection Pack', short: 'CCE 2.0 Selection Pack', price: 249,
    sub: 'GSSSB CCE 2.0 Prelims · Gujarati + English · 1 year · no auto-renewal',
    perks: ['15 full-length CCE 2.0 mock tests · 150 Q · 2026 pattern', '111 CCE PYQ papers: all 40 of 2026 + all 71 of 2024, in real exam mode', 'Step-by-step solutions in Gujarati + English (2026 fully solved, 2024 added every week)', '34 topic-wise PYQ tests: Reasoning 10 · Maths 8 · GK 6 · English 5 · Gujarati 5', 'All-India rank, weak-topic report · new tests free till your exam'],
  },
  {
    id: 'lrd-pack', exam: 'gujarat-police-lrd', series: ['full', 'subject'], badge: 'LRD 2027', best: true, examWide: true,
    name: 'વર્દીનો વટ 2027 · LRD Pack', short: 'વર્દીનો વટ 2027 · LRD Pack', price: 799,
    offer: { code: 'VARDI100', price: 349, seats: 100 },
    sub: 'Gujarat Police LRD 2027 · ગુજરાતી · 1 year · no auto-renewal',
    perks: ['9 વિષય પુસ્તક: 142 પ્રકરણ, 5,600 થી વધુ પ્રશ્ન, ચિત્ર અને પૂરી સમજ સાથે', '30 ફુલ મોક ટેસ્ટ · 200 પ્રશ્ન · GPRB 2027 નવી પદ્ધતિ (−0.25 અને વિકલ્પ E)', '9 જૂના પેપર ઉકેલ સાથે: LRD ના 7 (2012–2026) + PSI ના 2 (2025, 2026)', '150 દિવસનો રોજનો પ્લાન, જેમાં છેલ્લા 30 દિવસ ક્રૅશ કોર્સ', 'દરેક પરિણામમાં ભાગ A / ભાગ B 40% ચેક, રેન્ક અને કટ-ઓફ', 'વિષયવાર ટેસ્ટ, નોટ્સ અને દર અઠવાડિયે કરંટ અફેર્સ તૈયાર થતાં, વધારાના પૈસા વગર'],
  },
  {
    id: 'wa-pack', exam: 'gsssb-work-assistant-class-3', series: ['premium', 'full', 'subject', 'parta', 'civil'], badge: 'Work Assistant 2027', best: true, examWide: true,
    name: 'Work Assistant 461 Selection Pack', short: 'Work Assistant 461 Selection Pack', price: 499,
    sub: 'GSSSB Work Assistant (Advt 461) · Gujarati + English · 1 year · no auto-renewal',
    perks: ['Free Mock Test 1 + 15 more full mocks (10 full + 5 premium) · 210 Q · Advt 461 pattern', '45 Civil subject tests with figures, formulas & IS values', 'Work Assistant PYQs with full solutions · 59 Part A tests · 19 Civil PYQ papers', 'Part A / Part B 40% check, All-India rank, day-by-day plan till the exam'],
  },
  {
    id: 'vsje-tier-1', exam: 'guvnl-vidyut-sahayak-je', series: ['tier-1'], badge: 'Tier 1',
    name: 'Tier 1 Power Preparation Batch', short: 'VS-JE Tier 1 Batch', price: 199,
    perks: ['10 full-length Tier 1 mock tests on the latest MGVCL JE pattern', 'Old GETCO · MGVCL · UGVCL · DGVCL papers as PYQ tests', 'Real exam experience: same CBT screen, timer & negative marking', 'Detailed solutions of every mock + non-technical PYQ question', 'All-India rank, score & subject-wise analysis'],
  },
  {
    id: 'vsje-tier-2', exam: 'guvnl-vidyut-sahayak-je', series: ['tier-2'], badge: 'Tier 2',
    name: 'Tier 2 Technical Master Batch', short: 'VS-JE Tier 2 Batch', price: 349,
    perks: ['10 full-length Tier 2 (Electrical) mock tests', 'Old GETCO · MGVCL · UGVCL · DGVCL papers as PYQ tests, full solutions', 'Real exam experience: same CBT screen, timer & negative marking', 'Step-by-step numerical solutions with formulas & units', 'All-India rank & weak-topic report'],
  },
  {
    id: 'vsje-combo', exam: 'guvnl-vidyut-sahayak-je', series: ['tier-1', 'tier-2'], badge: 'Tier 1 + Tier 2', best: true,
    name: 'Complete Selection Preparation Combo', short: 'VS-JE Tier 1 + Tier 2 Combo', price: 499, was: 548,
    perks: ['Everything in Tier 1 + Tier 2: 20 full mock tests', 'Every old GETCO · MGVCL · UGVCL · DGVCL paper as a PYQ test, full solutions', 'Feel the real exam before exam day: CBT screen, timer & negative marking', 'One payment, access till exam date', 'Save ₹49 vs buying both batches'],
  },
  {
    id: 'vsje-tier-2-loyal', exam: 'guvnl-vidyut-sahayak-je', series: ['tier-2'], badge: 'Tier 2 · your price', loyal: true,
    name: 'Tier 2 Technical Master Batch (first-student price)', short: 'VS-JE Tier 2 Batch', price: 199, was: 349,
    perks: ['10 full-length Tier 2 (Electrical) mock tests', 'Step-by-step numerical solutions', 'Only for students who bought Tier 1 earlier'],
  },
];

/** Name used for an exam's test series page, where it differs from the exam's short name. */
export const SERIES_NAME: Record<string, string> = { 'guvnl-vidyut-sahayak-je': 'MGVCL JE' };

export const bundleById = (id: string) => BUNDLES.find((b) => b.id === id);
/** The pack that sells every test of an exam (e.g. CCE 2.0 Selection Pack), if the exam has one. */
export const packFor = (exam: string) => BUNDLES.find((b) => b.exam === exam && b.examWide);
/** Batches on sale for an exam (the loyalty price is never shown publicly). */
export const bundlesFor = (exam: string) => BUNDLES.filter((b) => b.exam === exam && !b.loyal);
export const hasBundles = (exam: string) => bundlesFor(exam).length > 0;
export function seriesOf(exam: string, slug: string): Series | null {
  return (SERIES[exam] || []).find((s) => s.match.test(slug)) || null;
}
/** The one thing a premium mock is sold as: its tier's batch, else the exam's pack, else nothing (sold on its own). */
export const sellAs = (exam: string, slug: string): Bundle | null => bundleForMock(exam, slug) ?? packFor(exam) ?? null;
/** The cheapest batch that opens this mock (its own tier). */
export function bundleForMock(exam: string, slug: string): Bundle | null {
  const s = seriesOf(exam, slug);
  return s ? bundlesFor(exam).find((b) => b.series.length === 1 && b.series[0] === s.id) || null : null;
}
