'use client';
// Client for the sro-api WordPress plugin (wp-json/sro/v1). Same origin in production, so the
// session lives in an httpOnly cookie and never touches JavaScript. When NEXT_PUBLIC_SRO_API is not
// set (local dev / shareable preview) every call runs in a clearly labelled demo mode.
import type { PlanId } from './plans';
import { planById } from './plans';
import { bundleById } from './bundles';
import { firstSource, orderSource, partnerCode } from './attrib';
import { lockOf } from './locks';

export const API = process.env.NEXT_PUBLIC_SRO_API || '';
export const DEMO = !API;
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

/** What the server has switched on. Read at run time, so adding a key in WordPress needs no rebuild. */
export interface Config { google: string; otp: boolean }
let cfgP: Promise<Config> | null = null;
export function getConfig(): Promise<Config> {
  if (DEMO) return Promise.resolve({ google: '', otp: true });
  if (!cfgP) {
    cfgP = call<Partial<Config>>('/config')
      .then((c) => ({ google: c.google || GOOGLE_CLIENT_ID, otp: !!c.otp }))
      .catch(() => { cfgP = null; return { google: GOOGLE_CLIENT_ID, otp: false }; });
  }
  return cfgP;
}

export interface User { id: number; name: string; phone?: string; email?: string; plan: PlanId | 'free'; planUntil?: string; refCode: string; askSource?: boolean }
export interface Order { orderId: string; keyId: string; amount: number; currency: 'INR'; plan: PlanId; name: string; contact: string; /** the coupon covered the whole price: unlocked already, no Razorpay */ free?: boolean; user?: User | null }

const DEMO_KEY = 'sro:demo-user';
const readDemo = (): User | null => { try { return JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch { return null; } };
const writeDemo = (u: User | null) => { try { u ? localStorage.setItem(DEMO_KEY, JSON.stringify(u)) : localStorage.removeItem(DEMO_KEY); } catch {} };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function call<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(API + path, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-SRO': '1' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data as { message?: string }).message || 'Something went wrong. Please try again.');
  return data as T;
}

export const validPhone = (p: string) => /^[6-9]\d{9}$/.test(p.replace(/\D/g, '').slice(-10));
export const cleanPhone = (p: string) => p.replace(/\D/g, '').slice(-10);

export function emitUser(u: User | null) { window.dispatchEvent(new CustomEvent('sro:user', { detail: u })); }

export async function me(): Promise<User | null> {
  if (DEMO) return readDemo();
  try { return (await call<{ user: User | null }>('/me')).user; } catch { return null; }
}

export async function sendOtp(phone: string): Promise<void> {
  if (DEMO) { await wait(500); return; }
  await call('/auth/otp/send', { phone: cleanPhone(phone) });
}

export async function verifyOtp(phone: string, code: string, ref?: string): Promise<User> {
  if (DEMO) {
    await wait(500);
    if (!/^\d{6}$/.test(code)) throw new Error('Enter the 6-digit code.');
    const prev = readDemo();
    const u: User = prev ?? { id: 1, name: 'Student', phone: cleanPhone(phone), plan: 'free', refCode: 'SRO' + cleanPhone(phone).slice(-4) };
    writeDemo({ ...u, phone: cleanPhone(phone) });
    return { ...u, phone: cleanPhone(phone) };
  }
  return (await call<{ user: User }>('/auth/otp/verify', { phone: cleanPhone(phone), code, ref, src: firstSource() })).user;
}

export async function googleLogin(credential: string, ref?: string): Promise<User> {
  return (await call<{ user: User }>('/auth/google', { credential, ref, src: firstSource() })).user;
}

export async function demoGoogle(): Promise<User> {
  await wait(400);
  const u: User = readDemo() ?? { id: 1, name: 'Demo Student', email: 'student@example.com', plan: 'free', refCode: 'SRODEMO' };
  writeDemo(u);
  return u;
}

export async function logout() {
  accessP = null;
  if (DEMO) { writeDemo(null); return; }
  await call('/auth/logout', {});
}

/* ---------- what the signed-in student owns (SRO Studio: /sro-studio/v1/me/access) ---------- */
export const STUDIO = API ? API.replace(/\/sro\/v1\/?$/, '/sro-studio/v1') : '';
export interface OwnedItem { kind: 'jeet' | 'exam' | 'mock' | 'bundle'; title: string; until: string; url: string }
export interface OldItem { title: string; until: string; active: boolean; url: string; date: string }
export interface Payment { title: string; amount: number; date: string; payment: string }
export interface Access {
  signedIn: boolean; name?: string; email?: string;
  all?: string | null; exams?: Record<string, string>; papers?: Record<string, string>;
  /** till when every mock opens via SRO Jeet (null: Jeet bought from Dec 2026 opens PYQ only) */
  mocks?: string | null;
  /** batches owned: { "vsje-combo": till } */
  bundles?: Record<string, string>;
  /** "exam/paper" of separate-series mocks (e.g. Tier 2) this student cannot open, whatever exams/all say */
  locked?: string[];
  /** locked PYQ solutions this student may read, per exam: every question, technical only or non-technical only */
  pyq?: Record<string, 'all' | 'tech' | 'nontech'>;
  items?: OwnedItem[]; old?: OldItem[]; orders?: Payment[];
}
export interface BundleOffer { id: string; exam: string; name: string; price: number; was: number | null; series: string[]; loyal: boolean; till: string | null; owned: string | null }
/** Batches on sale for an exam, as the server sees this student (adds the loyalty price only for those it is for). */
export async function bundleOffers(exam: string): Promise<BundleOffer[]> {
  if (DEMO || !STUDIO) return [];
  try {
    const r = await fetch(`${STUDIO}/bundles?exam=${encodeURIComponent(exam)}`, { credentials: 'include', cache: 'no-store' });
    return r.ok ? ((await r.json()).items as BundleOffer[]) : [];
  } catch { return []; }
}
let accessP: Promise<Access | null> | null = null;
/** Cached per page load; pass fresh=true after sign-in, sign-out or a payment. */
export function myAccess(fresh = false): Promise<Access | null> {
  if (DEMO) { // preview: a demo SRO Jeet buyer owns every previous year paper
    const u = readDemo();
    return Promise.resolve(u && u.plan !== 'free' && u.planUntil ? { signedIn: true, name: u.name, email: u.email, all: u.planUntil, mocks: null, orders: [{ title: 'SRO Jeet — 1 year', amount: 499, date: '2026-12-05', payment: 'pay_DEMO' }], ...((u as User & { access?: Partial<Access> }).access ?? {}) } as Access : null); // preview QA: demo user may carry extra access (exams, bundles, papers)
  }
  if (!STUDIO) return Promise.resolve(null);
  if (!accessP || fresh) {
    accessP = fetch(`${STUDIO}/me/access`, { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  }
  return accessP;
}
/** Till when this student may open what a buy button sells (null = not owned). */
export function ownedUntil(a: Access | null, kind: string, key: string): string | null {
  if (!a || !a.signedIn) return null;
  const today = new Date().toISOString().slice(0, 10);
  const ok = (d?: string | null) => (d && d >= today ? d : null);
  const allMocks = a.mocks === undefined ? a.all : a.mocks; // older API: Jeet opened every mock
  if (kind === 'mock') {
    const exam = key.split('/')[0];
    if (a.locked?.includes(key)) return ok(a.papers?.[key]);
    return ok(a.papers?.[key]) || ok(a.exams?.[exam]) || ok(allMocks);
  }
  if (kind === 'bundle') { // owned when the batches this student has cover every series of it (Combo covers Tier 1 and Tier 2)
    const want = bundleById(key);
    if (!want) return null;
    if (want.examWide) return ok(a.exams?.[want.exam]) || ok(allMocks);
    const per = want.series.map((sid) => Object.entries(a.bundles || {})
      .filter(([id, until]) => bundleById(id)?.series.includes(sid) && ok(until))
      .map(([, until]) => until).sort().pop() || '');
    return per.every(Boolean) ? per.sort()[0] : null;
  }
  if (kind === 'exam') {
    const [exam, part] = key.split('|');
    const l = lockOf(exam);
    if (l?.batches) { // Tier-batch exam: owned through a batch (or Jeet / old grant) that covers this part of the PYQs
      const sc = a.pyq?.[exam];
      if (!sc || (part === 'tech' && sc === 'nontech')) return null;
      const tills = Object.entries(a.bundles || {}).filter(([id]) => bundleById(id)?.exam === exam).map(([, u]) => u);
      return ok([...tills, a.exams?.[exam] || '', a.all || ''].sort().pop()) || '2099-12-31';
    }
    return ok(a.exams?.[exam]) || ok(allMocks);
  }
  if (kind === 'pyq') { // previous year papers of an exam: Tier-batch exams by batch; others by pack / batch / Jeet Exam / SRO Jeet
    if (lockOf(key)?.batches) return ownedUntil(a, 'exam', key);
    const viaBundle = Object.entries(a.bundles || {}).filter(([id, until]) => bundleById(id)?.exam === key && ok(until)).map(([, u]) => u).sort().pop();
    return ok(a.exams?.[key]) || ok(viaBundle) || ok(a.all) || ok(allMocks);
  }
  return ok(a.all); // SRO Jeet plans
}

async function studio<T>(path: string): Promise<{ status: number; data: T | null }> {
  if (DEMO || !STUDIO) return { status: 0, data: null };
  try {
    const r = await fetch(`${STUDIO}${path}`, { credentials: 'include', cache: 'no-store' });
    return { status: r.status, data: r.ok ? ((await r.json()) as T) : null };
  } catch { return { status: 0, data: null }; }
}
/** Answers of sold papers' questions for a student who owns the exam: question id → "D" or "DC". null = could not be loaded. */
export const pyqAnswers = async (want: Record<string, string[]>): Promise<Record<string, string> | null> =>
  (await studio<{ items: Record<string, string> }>(`/pyq-ans?q=${encodeURIComponent(Object.entries(want).map(([p, ids]) => `${p}:${ids.join(',')}`).join(';'))}`)).data?.items ?? null;
/** The same for a whole paper (real exam mode). */
export const paperAnswers = async (paper: string): Promise<Record<string, string> | null> =>
  (await studio<{ items: Record<string, string> }>(`/pyq-ans?paper=${encodeURIComponent(paper)}`)).data?.items ?? null;
/** One answer with its one-line reason (free practice sets, the question opened from a search engine). Limited per day. */
export const oneAnswer = async (id: string): Promise<{ status: number; data: { a: string; q: Record<string, string> } | null }> => studio(`/pyq-answer?id=${encodeURIComponent(id)}`);

export type PyqSol = { p: string; d: Record<string, string>; q?: Record<string, string>; t?: Record<string, string>; f?: Record<string, string[]>; i?: string[] };
/** Full solution of a locked PYQ for a student who owns its exam (null when not owned / not available). */
export async function pyqSolution(exam: string, key: string, id = ''): Promise<PyqSol | null> {
  if (DEMO || !STUDIO) return null;
  const a = await myAccess();
  if (!ownedUntil(a, lockOf(exam)?.batches ? 'exam' : 'pyq', exam)) return null; // batch exams: exam may be "exam|tech"
  const [paper, q] = [key.slice(0, key.lastIndexOf('/')), key.slice(key.lastIndexOf('/') + 1)];
  if (lockOf(exam)?.batches) { // Tier-batch exams: SRO Studio /pyq-sol checks the batch and the question's subject
    const ex = exam.split('|')[0];
    try {
      const r = await fetch(`${STUDIO}/pyq-sol?exam=${encodeURIComponent(ex)}&paper=${encodeURIComponent(paper)}&ids=${encodeURIComponent(id)}`, { credentials: 'include', cache: 'no-store' });
      return r.ok ? (((await r.json()).items || {})[id] as PyqSol) ?? null : null;
    } catch { return null; }
  }
  const qs = `exam=${encodeURIComponent(exam)}&paper=${encodeURIComponent(paper)}`;
  try {
    // SRO Studio batch route (every exam); older servers only have /pyq/solution
    const r = await fetch(`${STUDIO}/pyq-sol?${qs}&ids=${encodeURIComponent(q)}`, { credentials: 'include', cache: 'no-store' });
    if (r.ok) { const j = (await r.json()) as { items?: Record<string, PyqSol> }; if (j.items?.[q]) return j.items[q]; }
    if (r.status === 401 || r.status === 429) return null;
    // packs sold before the batch route (CCE 2.0 Selection Pack) are served by /pyq/solution
    const o = await fetch(`${STUDIO}/pyq/solution?${qs}&q=${encodeURIComponent(q)}`, { credentials: 'include', cache: 'no-store' });
    return o.ok ? ((await o.json()) as PyqSol) : null;
  } catch { return null; }
}

export async function checkCoupon(code: string, plan: PlanId | 'mock' | 'bundle', exam?: string): Promise<{ ok: boolean; off: number; message: string; code?: string }> {
  if (DEMO) {
    await wait(300);
    return code.trim().toUpperCase() === 'JEET50' ? { ok: true, off: plan === 'jeet-mo' ? 10 : 50, message: 'JEET50 applied' } : { ok: false, off: 0, message: 'This coupon is not valid' };
  }
  return call('/coupon', { code, plan, exam });
}

/** plan 'mock' = one mock test (exam = "exam/paper"); plan 'bundle' = a batch (exam = batch id). Both priced on the server by SRO Studio. */
export async function createOrder(plan: PlanId | 'mock' | 'bundle', phone: string, coupon?: string, ref?: string, exam?: string, demoPrice = 0): Promise<Order> {
  if (DEMO) {
    await wait(500);
    const price = plan === 'mock' || plan === 'bundle' ? demoPrice : planById(plan)!.price;
    return { orderId: 'order_DEMO', keyId: 'rzp_demo', amount: price * 100, currency: 'INR', plan: plan as PlanId, name: 'SRO Jeet', contact: cleanPhone(phone) };
  }
  return call('/pay/order', { plan, phone: cleanPhone(phone), coupon, ref, exam, src: orderSource() });
}

/** Verifies the Razorpay signature server-side. Signed-in buyers get Jeet at once; a guest buyer's order is
 *  held against the phone number and attached the moment that number is confirmed by OTP (no account takeover). */
export async function verifyPayment(p: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }): Promise<{ user: User | null }> {
  return call<{ user: User | null }>('/pay/verify', p);
}

export const refCode = (): string | undefined => partnerCode();

export async function demoActivate(plan: PlanId, phone: string): Promise<User> {
  await wait(1100);
  const days = ({ 'jeet-2yr': 730, 'jeet-mo': 30, 'jeet-3mo': 90, 'jeet-6mo': 182 } as Record<string, number>)[plan] ?? 365;
  const until = new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
  const u: User = { ...(readDemo() ?? { id: 1, name: 'Student', refCode: 'SRO' + cleanPhone(phone).slice(-4) }), phone: cleanPhone(phone), plan, planUntil: until } as User;
  writeDemo(u);
  return u;
}

export async function submitAttempt(a: { paperKey: string; answers: Record<string, string>; seconds: number }): Promise<{ score: number; rank: number; total: number; percentile: number | null }> {
  return call('/attempts', a);
}

export interface LeaderboardData {
  rows: { rank: number; name: string; score: number; seconds?: number; acc?: number | null }[];
  total: number;
  stats: { top: number; avg: number; median: number; seconds: number; max: number } | null;
  /** 10 score bands (share of the maximum marks) → students */
  dist: number[];
  /** question id → [% of students right, % who attempted] */
  q: Record<string, [number, number]>;
  me: { rank: number; score: number; seconds: number; name: string; percentile: number } | null;
}
/** Public leaderboard + paper statistics (server caches 2 min); "me" only when signed in. */
export async function leaderboard(paperKey: string): Promise<LeaderboardData> {
  if (DEMO) { // preview: a believable board so the screen can be designed and tested
    const names = ['Asha P.', 'Ravi S.', 'Neel D.', 'Mira J.', 'Karan V.', 'Priya M.', 'Dev T.', 'Isha R.', 'Yash B.', 'Riya K.'];
    return { rows: names.map((name, i) => ({ rank: i + 1, name, score: Math.round((128 - i * 9.25) * 4) / 4, seconds: 5400 + i * 210, acc: 92 - i * 4 })), total: 1284, stats: { top: 128, avg: 61.4, median: 58, seconds: 6120, max: 150 }, dist: [14, 38, 96, 188, 262, 271, 214, 132, 51, 18], q: {}, me: readDemo() ? { rank: 912, score: 0, seconds: 169, name: 'You', percentile: 29 } : null };
  }
  return call<LeaderboardData>(`/leaderboard?paper=${encodeURIComponent(paperKey)}`);
}

export async function referrals(): Promise<{ joined: number; qualified: number; rewards: number; perReward: number }> {
  if (DEMO) return { joined: 0, qualified: 0, rewards: 0, perReward: 3 };
  return call('/referrals');
}

/** Loads Razorpay Checkout on demand (only when someone actually pays). */
export function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/* ---------- MockExam Partner (affiliate) ---------- */
export interface AffTier { key: 'starter' | 'elite' | 'super' | 'legend'; name: string; rate: number; from?: number; at?: number; left?: number }
export interface AffSale { at: string; title: string; buyer: string; amount: number; commission: number; rate: number; status: 'pending' | 'approved' | 'paid' | 'reversed'; email?: string; link?: string; check?: boolean }
export interface AffPayout { id: number; gross: number; tds: number; net: number; status: 'requested' | 'paid' | 'rejected'; utr: string | null; at: string; paidAt: string | null }
export interface AffMe {
  code: string; blocked: boolean; tier: AffTier; next: AffTier | null; tiers: AffTier[];
  totals: { pending: number; available: number; processing: number; paid: number; lifetime: number; revenue: number; sales: number; clicks: number };
  min: number; hold: number; gst: number; canWithdraw: boolean; open: boolean; upiWait?: number; alerts?: boolean; name?: string;
  profile: { name: string; upi: string; pan: string; hasPan: boolean } | null;
  sales: AffSale[]; payouts: AffPayout[];
}
const TIERS: AffTier[] = [{ at: 1000, key: 'legend', name: 'Legend', rate: 45 }, { at: 500, key: 'super', name: 'Super Elite', rate: 35 }, { at: 100, key: 'elite', name: 'Elite', rate: 30 }, { at: 0, key: 'starter', name: 'Starter', rate: 20 }];
function demoAff(): AffMe {
  const saved = (() => { try { return JSON.parse(localStorage.getItem('sro:demo-aff') || 'null'); } catch { return null; } })();
  const names = ['Ra**** P.', 'Ni**** S.', 'Kr**** M.', 'Ha**** D.', 'Po**** J.', 'Ja**** R.'];
  const sales: AffSale[] = Array.from({ length: 6 }, (_, i) => ({ at: new Date(Date.now() - i * 86400000 * 1.7).toISOString().slice(0, 19).replace('T', ' '), title: i % 2 ? 'VS-JE Tier 1 + Tier 2 Combo' : 'GSSSB CCE 2.0 Selection Pack', buyer: names[i], email: ['ra', 'ni', 'kr', 'ha', 'po', 'ja'][i] + '•••@gmail.com', link: ['Police group', 'Insta bio', ''][i % 3], amount: i % 2 ? 399 : 249, commission: i % 2 ? 67.63 : 42.2, rate: 20, status: i < 2 ? 'pending' : i < 5 ? 'approved' : 'paid' }));
  return {
    code: readDemo()?.refCode || 'SRODEMO', name: readDemo()?.name, alerts: true, blocked: false, tier: { key: 'starter', name: 'Starter', rate: 20, from: 0 }, next: { key: 'elite', name: 'Elite', rate: 30, at: 100, left: 76 }, tiers: TIERS,
    totals: { pending: 109.83, available: 552.4, processing: 0, paid: 42.2, lifetime: 704.43, revenue: 6880, sales: 24, clicks: 318 },
    min: 500, hold: 7, gst: 18, canWithdraw: !!saved, open: false, profile: saved, sales, payouts: [{ id: 1, gross: 42.2, tds: 0, net: 42.2, status: 'paid', utr: '••••4821', at: '2026-11-20 10:00:00', paidAt: '2026-11-21 09:30:00' }],
  };
}
export async function affMe(): Promise<AffMe> {
  if (DEMO) { await wait(300); return demoAff(); }
  return call<AffMe>('/aff/me');
}
export async function affProfile(p: { name: string; upi: string; pan: string }): Promise<AffMe> {
  if (DEMO) { await wait(400); try { localStorage.setItem('sro:demo-aff', JSON.stringify({ name: p.name, upi: p.upi, pan: p.pan ? p.pan.slice(0, 2) + '•••••' + p.pan.slice(-3) : '', hasPan: !!p.pan })); } catch {} return demoAff(); }
  return call<AffMe>('/aff/profile', p);
}
export async function affWithdraw(): Promise<AffMe> {
  if (DEMO) { await wait(500); const m = demoAff(); return { ...m, open: true, canWithdraw: false, totals: { ...m.totals, processing: m.totals.available, available: 0 }, payouts: [{ id: 2, gross: m.totals.available, tds: 0, net: m.totals.available, status: 'requested', utr: null, at: new Date().toISOString().slice(0, 19).replace('T', ' '), paidAt: null }, ...m.payouts] }; }
  return call<AffMe>('/aff/withdraw', {});
}
/* Partner Studio: named short links, funnel per person, coach. Every number is worked out on the server (SRO_Partner). */
export type Five = [number, number, number, number, number];
export interface PLink { id: number; k: string; name: string; platform: string; place: string; target: string; members: number; archived: boolean; age: number; f: Five; revenue: number; earned: number }
export interface PStep { at: 'open' | 'engage' | 'checkout' | 'pay'; rate: number; v: 'early' | 'weak' | 'ok' | 'strong'; lost: number }
export interface PPerson { who: string; email: string; nick: string; s: number; fail: boolean; other: boolean; item: string; link: string; at: string }
export interface PAdvice { kind: 'fix' | 'tip' | 'good'; code: string; n?: number; x?: number; lost?: number; days?: number; name?: string; members?: number; platform?: string; pct?: number; hour?: number; v?: number; need?: number }
export interface PStudio { days: number; base: string; funnel: Five; steps: PStep[]; links: PLink[]; rest: { f: Five; revenue: number; earned: number }; people: PPerson[]; hours: number[]; daily: [string, number, number][]; coach: PAdvice[] }
export interface PLinkIn { id?: number; name?: string; platform?: string; place?: string; target?: string; members?: number; archived?: boolean }

const DEMO_LINKS = 'sro:demo-plinks';
function demoStudio(days: number): PStudio {
  const extra = (() => { try { return JSON.parse(localStorage.getItem(DEMO_LINKS) || '[]') as PLink[]; } catch { return []; } })();
  const links: PLink[] = [
    ...extra,
    { id: 3, k: 'pk7mq', name: 'Police group', platform: 'telegram', place: 'channel', target: '/test-series/gujarat-police-lrd/', members: 4200, archived: false, age: 12, f: [212, 88, 26, 14, 9], revenue: 3591, earned: 608.64 },
    { id: 2, k: 'w4xne', name: 'Insta bio', platform: 'instagram', place: 'bio', target: '/test-series/gsssb-cce/', members: 0, archived: false, age: 20, f: [148, 29, 9, 3, 2], revenue: 498, earned: 84.4 },
    { id: 1, k: 'c8rtv', name: 'WhatsApp status', platform: 'whatsapp', place: 'status', target: '/test-series/gsssb-cce/', members: 0, archived: false, age: 25, f: [46, 6, 0, 0, 0], revenue: 0, earned: 0 },
  ];
  const at = (h: number) => new Date(Date.now() - h * 36e5).toISOString().slice(0, 19).replace('T', ' ');
  const P = (s: number, h: number, nick: string, link: string, item: string, o: Partial<PPerson> = {}): PPerson => ({ who: '', email: '', nick, s, fail: false, other: false, item, link, at: at(h), ...o });
  const day0 = Date.now() - (days - 1) * 864e5;
  return {
    days, base: 'https://sarkariresultout.com/go/', funnel: [418, 127, 36, 17, 11],
    steps: [{ at: 'open', rate: 30.4, v: 'ok', lost: 0 }, { at: 'engage', rate: 28.3, v: 'ok', lost: 0 }, { at: 'checkout', rate: 47.2, v: 'ok', lost: 0 }, { at: 'pay', rate: 64.7, v: 'early', lost: 0 }],
    links, rest: { f: [12, 4, 1, 0, 0], revenue: 0, earned: 0 },
    people: [
      P(4, 2, 'K7M', 'Police group', 'bundle:lrd-pack', { who: 'Ra** P.', email: 'ra•••@gmail.com' }), P(3, 3, 'W2Q', 'Police group', 'lrd-pack', { fail: true }), P(2, 5, 'T9A', 'Insta bio', 'cce-pack'),
      P(1, 6, 'B4X', 'Police group', '/test-series/gujarat-police-lrd/'), P(0, 7, 'N6E', 'WhatsApp status', '/test-series/gsssb-cce/'), P(4, 26, 'H3D', 'Insta bio', 'bundle:cce-pack', { who: 'Ni*** S.', email: 'n•••@yahoo.com' }), P(0, 30, 'Y8R', 'Insta bio', '/test-series/gsssb-cce/'),
    ],
    hours: [2, 1, 0, 0, 0, 1, 4, 9, 14, 12, 10, 9, 13, 15, 12, 11, 14, 19, 28, 41, 62, 68, 44, 18],
    daily: Array.from({ length: days }, (_, i) => [new Date(day0 + i * 864e5).toISOString().slice(0, 10), Math.round(8 + 9 * Math.abs(Math.sin(i * 1.3)) + (i % 7 === 5 ? 9 : 0)), i % 4 === 2 ? 1 + (i % 3 === 0 ? 1 : 0) : 0]),
    coach: [{ kind: 'fix', code: 'dead_link', name: 'WhatsApp status', n: 46 }, { kind: 'tip', code: 'best_hour', hour: 20 }, { kind: 'good', code: 'best_link', name: 'Police group', n: 9, v: 212 }],
  };
}
export async function affStudio(days = 30): Promise<PStudio> {
  if (DEMO) { await wait(250); return demoStudio(days); }
  return call<PStudio>(`/aff/studio?days=${days}`);
}
export async function affLink(l: PLinkIn, days = 30): Promise<PStudio> {
  if (DEMO) {
    await wait(250);
    try {
      const cur = JSON.parse(localStorage.getItem(DEMO_LINKS) || '[]') as PLink[];
      const k = Array.from({ length: 5 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
      if (!l.id) localStorage.setItem(DEMO_LINKS, JSON.stringify([{ id: Date.now(), k, name: l.name!, platform: l.platform!, place: l.place || '', target: l.target!, members: l.members || 0, archived: false, age: 0, f: [0, 0, 0, 0, 0], revenue: 0, earned: 0 }, ...cur]));
    } catch {}
    return demoStudio(days);
  }
  return call<PStudio>('/aff/link', { ...l, days });
}
/* Group tests (a partner's own live test for their group) and the partner's page. Scores and time are the server's. */
export interface GTest { k: string; title: string; exam: string; lang: 'gu' | 'hi' | 'en'; n: number; ends: string; open: boolean; plays: number; avg: number | null }
export interface GTests { tests: GTest[]; base: string }
export interface GRow { id?: number; name: string; score: number; ms: number; hidden?: boolean }
export interface GReport { k: string; board: Required<GRow>[]; qs: { s: string; a: string; right: number | null }[] }
export interface GInfo { k: string; title: string; by: string; exam: string; lang: 'gu' | 'hi' | 'en'; n: number; secs: number; ends: string; open: boolean; plays: number; board: GRow[] }
export interface GStart { ticket: string; secs: number; qs: { s: string; o: string[] }[] }
export interface GResult { name: string; score: number; ms: number; first: boolean; rank: number; plays: number; board: GRow[]; review: { s: string; o: string[]; a: string; p: string; q: string; from: string }[] }
export interface PPage { handle: string; name: string; line: string; packs: string[]; links: Partial<Record<'instagram' | 'telegram' | 'youtube' | 'whatsapp', string>>; tone: number }
export interface PBio extends PPage { test: { k: string; title: string; n: number; plays: number; ends: string } | null }

const inH = (h: number) => new Date(Date.now() + h * 36e5).toISOString().slice(0, 19).replace('T', ' ');
const DEMO_Q: { s: string; o: string[]; a: string; q: string }[] = [
  { s: 'ગુજરાતની સ્થાપના કયા દિવસે થઈ હતી?', o: ['1 મે, 1956', '1 મે, 1960', '15 ઑગસ્ટ, 1947', '26 જાન્યુઆરી, 1950'], a: 'B', q: 'બૃહદ્ મુંબઈ રાજ્યના વિભાજનથી 1 મે, 1960 ના રોજ ગુજરાત અને મહારાષ્ટ્ર અલગ રાજ્ય બન્યાં.' },
  { s: 'ભારતના બંધારણનો કયો અનુચ્છેદ સમાનતાનો અધિકાર આપે છે?', o: ['અનુચ્છેદ 14', 'અનુચ્છેદ 19', 'અનુચ્છેદ 21', 'અનુચ્છેદ 32'], a: 'A', q: 'અનુચ્છેદ 14 કાયદા સમક્ષ સમાનતા આપે છે.' },
  { s: '200 ના 15% કેટલા થાય?', o: ['25', '30', '35', '40'], a: 'B', q: '200 × 15 ÷ 100 = 30.' },
  { s: 'સરદાર સરોવર ડેમ કઈ નદી પર છે?', o: ['તાપી', 'સાબરમતી', 'નર્મદા', 'મહી'], a: 'C', q: 'સરદાર સરોવર ડેમ નર્મદા નદી પર કેવડિયા પાસે છે.' },
  { s: 'કમ્પ્યુટરમાં 1 KB બરાબર કેટલા બાઇટ?', o: ['1000', '1024', '512', '2048'], a: 'B', q: 'દ્વિઅંકી ગણતરીમાં 1 KB = 2¹⁰ = 1024 બાઇટ.' },
];
const DEMO_BOARD: GRow[] = [['Asha', 5, 41200], ['Kiran', 5, 52800], ['Meet', 4, 39900], ['Jinal', 4, 61000], ['Harsh', 3, 48700], ['Pooja', 3, 70100]].map(([name, score, ms]) => ({ name, score, ms }) as GRow);
const demoTests = (): GTests => ({ base: 'https://sarkariresultout.com/go/', tests: [...(() => { try { return JSON.parse(localStorage.getItem('sro:demo-gt') || '[]'); } catch { return []; } })(), { k: 'demo5', title: 'રવિવારની LRD ટેસ્ટ', exam: 'gujarat-police-lrd', lang: 'gu', n: 5, ends: inH(31), open: true, plays: 64, avg: 3.4 }] });
export async function affTests(): Promise<GTests> { return DEMO ? demoTests() : call<GTests>('/aff/tests'); }
export async function affTestNew(p: { title: string; exam: string; lang: string; n: number; hours: number }): Promise<GTests> {
  if (DEMO) { await wait(300); try { const c = JSON.parse(localStorage.getItem('sro:demo-gt') || '[]'); localStorage.setItem('sro:demo-gt', JSON.stringify([{ ...p, k: 'n' + Math.random().toString(36).slice(2, 6), ends: inH(p.hours), open: true, plays: 0, avg: null }, ...c])); } catch {} return demoTests(); }
  return call<GTests>('/aff/tests', p);
}
export async function affTestReport(k: string): Promise<GReport> {
  if (DEMO) return { k, board: DEMO_BOARD.map((r, i) => ({ ...r, id: i + 1, hidden: false })) as Required<GRow>[], qs: DEMO_Q.map((q, i) => ({ s: q.s, a: q.o['ABCD'.indexOf(q.a)], right: [91, 64, 78, 88, 42][i] })) };
  return call<GReport>(`/aff/test?k=${encodeURIComponent(k)}`);
}
export const affTestHide = (k: string, play: number, hide: boolean): Promise<GReport> => (DEMO ? affTestReport(k) : call<GReport>('/aff/test', { k, play, hide }));
export const affTestClose = (k: string): Promise<GTests> => (DEMO ? affTests() : call<GTests>('/aff/test', { k, close: true }));
export async function affPage(): Promise<{ page: PPage | null; base: string }> { return DEMO ? { page: (() => { try { return JSON.parse(localStorage.getItem('sro:demo-page') || 'null'); } catch { return null; } })(), base: 'https://sarkariresultout.com/u/' } : call('/aff/page'); }
export async function affPageSave(p: PPage): Promise<{ page: PPage | null; base: string }> { if (DEMO) { await wait(300); try { localStorage.setItem('sro:demo-page', JSON.stringify(p)); } catch {} return affPage(); } return call('/aff/page', p); }
export const affAlerts = (on: boolean): Promise<AffMe> => (DEMO ? Promise.resolve({ ...demoAff(), alerts: on }) : call<AffMe>('/aff/alerts', { on }));
export async function testInfo(c: string): Promise<GInfo> {
  if (DEMO) { await wait(200); return { k: c, title: 'રવિવારની LRD ટેસ્ટ', by: 'Ravi Exam Guide', exam: 'gujarat-police-lrd', lang: 'gu', n: 5, secs: 150, ends: inH(31), open: true, plays: 64, board: DEMO_BOARD }; }
  return call<GInfo>(`/test?c=${encodeURIComponent(c)}`);
}
export async function testStart(c: string, name: string, anon: string): Promise<GStart> { if (DEMO) { await wait(250); return { ticket: name, secs: 150, qs: DEMO_Q.map(({ s, o }) => ({ s, o })) }; } return call<GStart>('/test/start', { c, name, anon }); }
export async function testSubmit(ticket: string, picks: string): Promise<GResult> {
  if (DEMO) { await wait(300); const score = DEMO_Q.filter((q, i) => q.a === picks[i]).length; const board = [...DEMO_BOARD, { name: ticket, score, ms: 47000 }].sort((a, b) => b.score - a.score || a.ms - b.ms); return { name: ticket, score, ms: 47000, first: true, rank: board.findIndex((r) => r.name === ticket) + 1, plays: 65, board, review: DEMO_Q.map((q, i) => ({ ...q, p: picks[i], from: 'LRD' })) }; }
  return call<GResult>('/test/submit', { ticket, picks });
}
export async function bio(u: string): Promise<PBio> {
  if (DEMO) { await wait(150); const p = (await affPage()).page; return { ...(p ?? { handle: u, name: 'Ravi Exam Guide', line: 'રોજ એક પ્રશ્ન, દર રવિવારે ટેસ્ટ', packs: ['gujarat-police-lrd', 'gsssb-cce'], links: { instagram: 'https://www.instagram.com/ravi', telegram: 'https://t.me/ravi_exam' }, tone: 0 }), test: { k: 'demo5', title: 'રવિવારની LRD ટેસ્ટ', n: 5, plays: 64, ends: inH(31) } }; }
  return call<PBio>(`/bio?u=${encodeURIComponent(u)}`);
}
export function affClick(code: string, item: string) {
  if (DEMO) return Promise.resolve();
  return call('/aff/click', { code, item }).catch(() => {});
}

/** A coupon from an offer link (?coupon=CODE), kept 7 days and filled in at checkout. */
export const linkCoupon = (): string => { try { const x = JSON.parse(localStorage.getItem('sro:coupon') || 'null') as { c: string; t: number } | null; return x && Date.now() - x.t < 7 * 864e5 ? x.c : ''; } catch { return ''; } };

/** Buying-journey step (lib/track.ts). Never throws, never blocks the page. */
export function trackEvent(e: string, anon: string, src: string, item: string) {
  if (DEMO) return Promise.resolve();
  return call('/track', { e, anon, src, item }).catch(() => {});
}

/* ---------- My study (sro-api /me/progress): every paper this student took, rank and overall numbers ---------- */
export interface PaperProgress { key: string; attempts: number; best: number | null; first: number | null; last: string; lastScore: number; correct: number; wrong: number; seconds: number; rank?: number; of?: number; percentile?: number; /** newest first: [marks, IST date, first attempt 1/0, attempt id, right, wrong, seconds] */ history?: [number, string, number, number?, number?, number?, number?][] }
export interface WeakTopic { topic: string; seen: number; answered: number; right: number; wrong?: number; accuracy: number | null; lost: number; now?: number; target?: number; gain?: number; practice?: number }
export interface Progress { weak?: WeakTopic[]; papers: PaperProgress[]; stats: { tests: number; papers: number; questions: number; accuracy: number | null; days: number; streak: number } }
/** One earlier attempt of this student, with its answers (server keeps every attempt). */
export interface AttemptDetail { id: number; key: string; score: number; correct: number; wrong: number; seconds: number; first: boolean; date: string; answers: Record<string, string> }
export function myAttempt(id: number): Promise<AttemptDetail> {
  return call<AttemptDetail>(`/me/attempt?id=${id}`);
}
export async function myProgress(): Promise<Progress | null> {
  if (DEMO) {
    await wait(250);
    return { weak: [
      { topic: 'Simplification', seen: 18, answered: 15, right: 6, wrong: 9, accuracy: 40, lost: 11.3, now: 33, target: 67, gain: 3.4, practice: 40 },
      { topic: 'Indian Polity', seen: 14, answered: 9, right: 4, wrong: 5, accuracy: 44, lost: 7.3, now: 29, target: 64, gain: 2.6, practice: 40 },
      { topic: 'Gujarati Grammar', seen: 22, answered: 20, right: 13, wrong: 7, accuracy: 65, lost: 8.8, now: 59, target: 80, gain: 1.9, practice: 30 },
    ], papers: [
      { key: 'gsssb-cce/2024-05-08-shift-4', attempts: 2, best: 96.5, first: 88, last: '2026-12-05 14:10:00', lastScore: 96.5, correct: 104, wrong: 18, seconds: 3300, rank: 37, of: 1240, percentile: 97.1 },
      { key: 'guvnl-vidyut-sahayak-je/2024-second-tier-electrical', attempts: 1, best: 61, first: 61, last: '2026-12-02 09:30:00', lastScore: 61, correct: 66, wrong: 20, seconds: 5100, rank: 210, of: 860, percentile: 75.7 },
    ], stats: { tests: 3, papers: 2, questions: 208, accuracy: 82, days: 6, streak: 2 } };
  }
  try { return await call<Progress>('/me/progress'); } catch { return null; }
}

/* ---------- Student journey (sro-api /me/journey …): plan, goal, streak, level, notices, devices ---------- */
export type TaskKind = 'review' | 'mock' | 'mock-weekend' | 'topic' | 'quiz';
export interface PlanTask { id: string; kind: TaskKind; topic?: string; gain?: number; count: number; minutes: number; done: boolean }
export interface Goal { exam: string; examDate: string | null; minutes: number; target: number | null; notify: boolean; daysLeft: number | null }
export interface Journey {
  today: string;
  stage: { stage: 'visitor' | 'trying' | 'onboarding' | 'active' | 'habit' | 'at-risk' | 'expiring' | 'expired'; next: string; daysLeft?: number; away?: number };
  goal: Goal | null;
  plan: { phase: 'foundation' | 'practice' | 'sprint' | 'final' | 'open'; budget: number; minutes: number; doneMinutes: number; tasks: PlanTask[] };
  streak: { current: number; best: number; week: number; today: boolean };
  level: { n: number; name: string; xp: number; from: number; next: number | null; nextName: string | null; pct: number };
  week: { day: string; qs: number; minutes: number; xp: number }[];
  predict: { now: number; low: number; high: number; trend: number; tests: number } | null;
  due: number; until: string | null; unread: number;
}
export interface Notice { id: number; kind: string; title: string; body: string; url: string; at: string; read: boolean }
export interface Device { id: string; device: string; since: string; seen: string; current: boolean }

const DEMO_GOAL = 'sro:demo-goal';
function demoJourney(): Journey {
  const g = (() => { try { return JSON.parse(localStorage.getItem(DEMO_GOAL) || 'null') as Goal | null; } catch { return null; } })();
  const today = new Date(Date.now() + 19800e3).toISOString().slice(0, 10);
  const days = (n: number) => new Date(Date.now() + 19800e3 - n * 864e5).toISOString().slice(0, 10);
  const left = g?.examDate ? Math.round((Date.parse(g.examDate) - Date.parse(today)) / 864e5) : null;
  return {
    today,
    stage: g ? { stage: 'active', next: 'plan' } : { stage: 'onboarding', next: 'goal' },
    goal: g ? { ...g, daysLeft: left } : null,
    plan: { phase: left == null ? 'open' : left <= 7 ? 'final' : left <= 30 ? 'sprint' : left <= 90 ? 'practice' : 'foundation', budget: g?.minutes ?? 60, minutes: 70, doneMinutes: 10, tasks: [
      { id: 'review', kind: 'review', count: 14, minutes: 11, done: true },
      { id: 'mock-weekend', kind: 'mock-weekend', count: 1, minutes: 0, done: false },
      { id: 'topic-1', kind: 'topic', topic: 'Simplification', gain: 3.4, count: 30, minutes: 36, done: false },
      { id: 'quiz', kind: 'quiz', count: 10, minutes: 8, done: false },
    ] },
    streak: { current: 5, best: 9, week: 5, today: true },
    level: { n: 3, name: 'Achiever', xp: 612, from: 400, next: 900, nextName: 'Performer', pct: 42 },
    week: [6, 5, 4, 3, 2, 1, 0].map((n, i) => ({ day: days(n), qs: [12, 40, 0, 35, 60, 22, 30][i], minutes: [10, 35, 0, 28, 75, 20, 24][i], xp: [30, 95, 0, 80, 160, 50, 70][i] })),
    predict: { now: 64.2, low: 59.1, high: 69.3, trend: 2.4, tests: 6 },
    due: 14, until: '2027-12-05', unread: 2,
  };
}

export async function myJourney(): Promise<Journey | null> {
  if (DEMO) { await wait(200); return readDemo() ? demoJourney() : null; }
  try { return await call<Journey>('/me/journey'); } catch { return null; }
}
export async function saveGoal(g: Partial<{ exam: string; examDate: string; minutes: number; target: number; notify: boolean }>): Promise<Journey> {
  if (DEMO) {
    const cur = (() => { try { return JSON.parse(localStorage.getItem(DEMO_GOAL) || 'null'); } catch { return null; } })() ?? { exam: '', examDate: null, minutes: 60, target: null, notify: true };
    localStorage.setItem(DEMO_GOAL, JSON.stringify({ ...cur, ...g }));
    await wait(300);
    return demoJourney();
  }
  return call<Journey>('/me/goal', g);
}
/** "Where did you first find us?" — saved once per account. */
export async function saveHeard(src: string): Promise<void> {
  if (DEMO) { await wait(250); return; }
  await call('/me/heard', { src });
}
export async function myNotices(): Promise<{ items: Notice[]; unread: number }> {
  if (DEMO) return { unread: 2, items: [
    { id: 2, kind: 'weekly', title: 'Your week: 204 questions, 78% right', body: 'You studied on 5 of 7 days. Keep the streak going this week.', url: '/my/', at: '2026-12-06 04:00:00', read: false },
    { id: 1, kind: 'welcome', title: 'Welcome! Set your exam date', body: 'Tell us your exam date and daily study time — your plan for every day till the exam is ready in 10 seconds.', url: '/my/?setup=1', at: '2026-12-05 09:00:00', read: false },
  ] };
  try { return await call('/me/notices'); } catch { return { items: [], unread: 0 }; }
}
export async function readNotices(ids: number[] | 'all'): Promise<{ unread: number }> {
  if (DEMO) return { unread: 0 };
  return call('/me/notices/read', { ids });
}
export async function myDevices(): Promise<{ max: number; items: Device[] }> {
  if (DEMO) return { max: 2, items: [{ id: 'a1b2c3d4e5f6', device: 'Chrome on Android', since: '2026-12-01 10:00:00', seen: '2026-12-07 06:20:00', current: true }, { id: 'f6e5d4c3b2a1', device: 'Chrome on Windows', since: '2026-11-20 18:00:00', seen: '2026-12-05 15:40:00', current: false }] };
  return call('/me/devices');
}
export async function signOutDevice(id: string | 'all'): Promise<{ max: number; items: Device[] }> {
  if (DEMO) return { max: 2, items: id === 'all' ? [] : (await myDevices()).items.filter((d) => d.id !== id) };
  return call('/me/devices/signout', { id });
}
/** Practice answers and revision reviews, sent in small batches by lib/activity.ts. */
export function postActivity(a: { qs: number; correct: number; seconds: number; reviews: number }) {
  if (DEMO || !API) return Promise.resolve();
  return fetch(API + '/me/activity', { method: 'POST', credentials: 'include', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-SRO': '1' }, body: JSON.stringify(a) }).then(() => {}).catch(() => {});
}
