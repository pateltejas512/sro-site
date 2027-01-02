'use client';
// Owner dashboard data (sro-api SRO_Dash, /wp-json/sro/v1/dash/*). Preview builds get believable demo data instead.
import { API, DEMO } from './api';

export type Days = 0 | 1 | 7 | 30 | 90 | 365; // 0 = all time
export interface Kpi { visitors: number; signups: number; active: number; tests: number; orders: number; revenue: number; buyers: number }
export interface Insight { tone: 'good' | 'warn' | 'bad'; title: string; text: string; tab: string }
export interface Overview {
  days: number; kpi: Kpi; prev: Kpi; insights: Insight[];
  series: { d: string; revenue: number; orders: number; signups: number; visitors: number; spend: number }[];
  funnel: { key: string; label: string; n: number }[];
  items: { name: string; n: number; revenue: number }[];
  latest: { name: string; email: string; item: string; amount: number; at: string; src: string; group: string }[];
}
export interface SrcRow { src: string; label: string; visitors: number; signups: number; buyers: number; orders: number; revenue: number; conv: number | null; rps: number | null; ttb: number | null }
export interface LinkRow {
  id: number; code: string; platform: string; name: string; members: number; target: string; note: string; active: boolean; created: string;
  visitors: number; visits: number; signups: number; buyers: number; orders: number; revenue: number; conv: number | null; per100: number | null;
}
export type How = 'tracked' | 'account' | 'said' | 'unknown';
export interface SaleSrc { src: string; label: string; orders: number; buyers: number; revenue: number; how: Record<How, number> }
export interface Sources { days: number; platforms: SrcRow[]; groups: LinkRow[]; landing: Record<string, { path: string; n: number }[]>; sales: { rows: SaleSrc[]; how: Record<How, number> } }
export interface Sales {
  total: number; revenue: number; buyers: number; pages: number; free?: number;
  items: { key: string; name: string; n: number; revenue: number }[];
  rows: { id: number; at: string; user: number | null; name: string; email: string; phone: string; item: string; amount: number; coupon: string; src: string; group: string; landing: string; payment: string; buys: number; ad: string; how: How; tests: number; after: number; lastTest: string | null; avg: number | null; seen: string | null }[];
}
export interface Tests {
  kpi: { tests: number; students: number; re: number; papers: number }; total: number; pages: number;
  rows: { key: string; name: string; students: number; attempts: number; re: number; avg: number | null; top: number | null; best: number; last: string }[];
}
export interface TestDetail {
  key: string; name: string; total: number; pages: number; dist: [number, number][];
  kpi: { students: number; attempts: number; re: number; avg: number | null; top: number | null; secs: number; gain: number | null };
  rows: { user: number; rank: number; name: string; email: string; phone: string; first: number; right: number; wrong: number; secs: number; at: string; tries: number; best: number; trail: number[]; last: string }[];
}
export interface Students { total: number; pages: number; rows: { id: number; name: string; email: string; phone: string; src: string; group: string; joined: string; seen: string | null; tests: number; spent: number; plan: string }[] }
export interface Student {
  id: number; name: string; email: string; phone: string; joined: string; seen: string | null; src: string; group: string; landing: string; ad: string;
  plan: { plan: string; until: string } | null;
  tests: { key: string; name: string; score: number; right: number; wrong: number; secs: number; first: boolean; rank: number | null; at: string }[];
  orders: { item: string; amount: number; status: string; at: string; payment: string; src: string }[];
}

export interface Advice { tone: 'wait' | 'good' | 'ok' | 'warn' | 'bad'; title: string; text: string }
export interface AdRow {
  id: string; name: string; campaign: string; adset: string; status: string; thumb: string; ads: number;
  via: 'meta' | 'link'; platform: string; code: string; target?: string; budget: number; est: boolean; link_id?: number;
  spend: number; imp: number; reach: number; clicks: number; visitors: number; tests: number; signups: number; buyers: number; orders: number; revenue: number;
  ctr: number | null; cpc: number | null; cpm: number | null; freq: number | null; land: number | null; cps: number | null; cac: number | null; roas: number | null; profit: number; conv: number | null; advice: Advice;
}
export interface AdTotal { breakeven: number; spend: number; imp: number; reach: number; clicks: number; visitors: number; signups: number; buyers: number; orders: number; revenue: number; profit: number; ctr: number | null; cpc: number | null; cpm: number | null; cps: number | null; cac: number | null; roas: number | null }
export interface Ads {
  days: number; level: 'ad' | 'adset' | 'campaign' | 'platform';
  setup: { hook: string; key: string; google: string; platforms: string[] };
  status: { connected: boolean; account: string; last: string | null; error: string; csv: boolean; params: string; fee: number };
  total: AdTotal; series: { d: string; spend: number; revenue: number; profit: number; clicks: number; orders: number }[]; rows: AdRow[];
}
export interface FunnelStep { key: string; label: string; n: number; pct: number; next: number | null }
export interface Funnel { days: number; steps: FunnelStep[]; revenue: number; worst: { key: string; label: string; lost: number; fix: string } | null }
export interface Timing { days: number; visits: number[][]; sales: number[][]; bestHour: number; bestDay: number }
export interface Recover { days: number; total: number; value: number; pages: number; rows: { id: number; user: number | null; name: string; email: string; phone: string; item: string; amount: number; coupon: string; at: string; src: string; group: string; tries: number }[] }

export interface CouponRow { code: string; note: string; off: string; on: string; state: 'live' | 'finished' | 'ended' | 'off'; used: number; max: number; ends: string | null; n: number; free: number; revenue: number; open: number; last: string | null }
export interface Coupons {
  days: number; kpi: { uses: number; free: number; revenue: number; students: number; live: number };
  personal: { made: number; used: number; revenue: number }; rows: CouponRow[]; total: number; pages: number;
  uses: { id: number; code: string; at: string; user: number | null; name: string; email: string; phone: string; item: string; amount: number }[];
}

export type FbStatus = 'new' | 'working' | 'published' | 'spam';
export interface FeedbackRow { id: number; about: string; board: string; detail: string; stars: number; score: string; text: string; user: number | null; name: string; email: string; phone: string; files: number; status: FbStatus; at: string }
export interface Feedback {
  kind: 'feedback' | 'requests'; total: number; pages: number;
  counts: Record<'feedback' | 'requests', Record<FbStatus, number>>;
  rating: { avg: number | null; n: number; stars: number[] };
  rows: FeedbackRow[];
}

export class DashError extends Error { constructor(msg: string, public status: number) { super(msg); } }

async function get<T>(path: string, q: Record<string, string | number | undefined> = {}): Promise<T> {
  if (DEMO) return demo(path, q) as T;
  const qs = Object.entries(q).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');
  const r = await fetch(`${API}/dash${path}${qs ? '?' + qs : ''}`, { credentials: 'include', cache: 'no-store' });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new DashError(j?.message || 'Could not load. Check your internet.', r.status);
  return j as T;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  if (DEMO) return { ok: true, rows: 42 } as T;
  const r = await fetch(`${API}/dash${path}`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-SRO': '1' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new DashError(j?.message || 'Could not save.', r.status);
  return j as T;
}

export const dash = {
  me: () => get<{ ok: boolean; name: string; email: string }>('/me'),
  overview: (days: Days) => get<Overview>('/overview', { days }),
  sources: (days: Days) => get<Sources>('/sources', { days }),
  links: (days: Days) => get<{ items: LinkRow[]; platforms: string[] }>('/links', { days }),
  saveLink: async (l: Partial<LinkRow>) => {
    if (DEMO) return { ok: true, id: 99, code: 'tg-demo' };
    const r = await fetch(`${API}/dash/links`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-SRO': '1' }, body: JSON.stringify(l) });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new DashError(j?.message || 'Could not save.', r.status);
    return j as { ok: boolean; id: number; code?: string };
  },
  sales: (days: Days, q: { q?: string; item?: string; src?: string; group?: string; ad?: string; p?: number }) => get<Sales>('/sales', { days, ...q }),
  ads: (days: Days, level: string) => get<Ads>('/ads', { days, level }),
  adsSync: () => post<{ ok: boolean; rows: number }>('/ads/sync', {}),
  adLink: (l: { platform: string; name: string; target: string; budget: number }) => post<{ ok: boolean; id: number; code: string }>('/ads/link', l),
  adSpend: (x: { code: string; from: string; to: string; amount: number; clicks?: number; impressions?: number }) => post<{ ok: boolean; days: number }>('/ads/spend', x),
  adsCsv: (csv: string) => post<{ ok: boolean; rows: number }>('/ads/csv', { csv }),
  funnel: (days: Days, by: { grp?: string; ad?: string; src?: string }) => get<Funnel>('/funnel', { days, ...by }),
  timing: (days: Days, src?: string) => get<Timing>('/timing', { days, src }),
  recover: (days: Days, p = 1) => get<Recover>('/recover', { days, p }),
  coupons: (days: Days, code = '', p = 1) => get<Coupons>('/coupons', { days, code, p }),
  tests: (days: Days, q: { q?: string; sort?: string; p?: number }) => get<Tests>('/tests', { days, ...q }),
  test: (paper: string, q: { q?: string; p?: number }) => get<TestDetail>('/test', { paper, ...q }),
  students: (q: { q?: string; src?: string; buyers?: number; p?: number }) => get<Students>('/students', q),
  student: (id: number) => get<Student>('/student', { id }),
  feedback: (days: Days, q: { kind: 'feedback' | 'requests'; status?: string; p?: number }) => get<Feedback>('/feedback', { days, ...q }),
  feedbackStatus: (id: number, status: FbStatus) => post<{ ok: boolean }>('/feedback/status', { id, status }),
};

/* ---------- labels ---------- */
export const PLATFORM: Record<string, { label: string; color: string }> = {
  telegram: { label: 'Telegram', color: '#229ED9' }, whatsapp: { label: 'WhatsApp', color: '#25D366' }, instagram: { label: 'Instagram', color: '#E1306C' },
  youtube: { label: 'YouTube', color: '#FF0033' }, facebook: { label: 'Facebook', color: '#1877F2' }, twitter: { label: 'X / Twitter', color: '#111827' },
  google: { label: 'Google Search', color: '#4285F4' }, discover: { label: 'Google Discover', color: '#EA8600' }, bing: { label: 'Bing / others', color: '#008373' },
  affiliate: { label: 'Partners', color: '#C98A00' }, email: { label: 'Email', color: '#7C3AED' }, sms: { label: 'SMS', color: '#0EA5E9' }, app: { label: 'App', color: '#4F46E5' },
  ig_ads: { label: 'Instagram ads', color: '#C13584' }, fb_ads: { label: 'Facebook ads', color: '#0866FF' }, google_ads: { label: 'Google ads', color: '#34A853' },
  yt_ads: { label: 'YouTube ads', color: '#CC0000' }, x_ads: { label: 'X ads', color: '#0F1419' }, chatgpt_ads: { label: 'ChatGPT ads', color: '#10A37F' }, tg_ads: { label: 'Telegram ads', color: '#1B8BC6' },
  bing_ads: { label: 'Bing ads', color: '#00809D' }, other_ads: { label: 'Other ads', color: '#7C8698' },
  chatgpt: { label: 'ChatGPT', color: '#10A37F' }, ai: { label: 'AI assistants', color: '#8B5CF6' }, linkedin: { label: 'LinkedIn', color: '#0A66C2' }, reddit: { label: 'Reddit', color: '#FF4500' },
  quora: { label: 'Quora', color: '#B92B27' }, pinterest: { label: 'Pinterest', color: '#E60023' }, sharechat: { label: 'ShareChat / Moj', color: '#F59E0B' }, threads: { label: 'Threads', color: '#000000' },
  snapchat: { label: 'Snapchat', color: '#E8C900' }, friend: { label: 'Friend told them', color: '#14B8A6' }, coaching: { label: 'Coaching / teacher', color: '#A16207' }, ads: { label: 'An ad (they said)', color: '#9333EA' },
  x: { label: 'X / Twitter', color: '#111827' }, unknown: { label: 'Not known yet', color: '#CBD5E1' },
  direct: { label: 'Direct / typed', color: '#64748B' }, other: { label: 'Other sites', color: '#94A3B8' }, untracked: { label: 'Before tracking', color: '#CBD5E1' },
};
export const platformLabel = (s: string) => PLATFORM[s]?.label ?? (s ? s[0].toUpperCase() + s.slice(1) : 'Unknown');

/* ---------- preview data (DEMO builds only) ---------- */
const NAMES = ['Ravi Patel', 'Komal Desai', 'Hardik Solanki', 'Priya Shah', 'Jignesh Parmar', 'Nisha Chaudhary', 'Mehul Rathod', 'Kinjal Joshi', 'Bhavesh Thakor', 'Dhruvi Vaghela', 'Sagar Prajapati', 'Pooja Makwana'];
const ITEMS = [['CCE 2.0 Selection Pack', 249], ['VS-JE Tier 1 + Tier 2 Combo', 499], ['SRO Jeet — 1 year', 349], ['VS-JE Tier 1 Batch', 199], ['VS-JE Tier 2 Batch', 349]] as const;
const SRCS = ['telegram', 'whatsapp', 'google', 'instagram', 'youtube', 'direct'];
const GROUPS = ['CCE 2026 Telegram channel', 'MGVCL JE WhatsApp group 1', '', 'Instagram bio link', 'YouTube CCE video', ''];
const mail = (n: string) => n.toLowerCase().replace(/ /g, '.') + '@gmail.com';
const iso = (minsAgo: number) => new Date(Date.now() + 19800e3 - minsAgo * 60e3).toISOString().slice(0, 19);
const seeded = (n: number) => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };

function demo(path: string, q: Record<string, string | number | undefined>): unknown {
  const days = q.days === undefined ? 30 : Number(q.days);
  const f = (days || 540) / 30;
  const kpi = (m: number): Kpi => ({ visitors: Math.round(18420 * f * m), signups: Math.round(1284 * f * m), active: Math.round(3890 * f * m), tests: Math.round(5820 * f * m), orders: Math.round(47 * f * m), revenue: Math.round(14653 * f * m), buyers: Math.round(44 * f * m) });
  if (path === '/me') return { ok: true, name: 'Tejas', email: 'owner@gmail.com' };
  if (path === '/overview') {
    const span = Math.max(14, Math.min(90, days));
    return {
      days, kpi: kpi(1), prev: kpi(0.78),
      insights: [
        { tone: 'good', title: 'Ads profit ₹2,184', text: 'Spent ₹6,420, brought ₹8,890 (1.38× ROAS).', tab: 'ads' },
        { tone: 'bad', title: 'Fix: Reel — "5 GK tricks"', text: 'People scroll past it — CTR is 0.52% (aim for 1% or more). Change the first 2 seconds: exam name and "free mock test" in big text.', tab: 'ads' },
        { tone: 'good', title: 'Best group: MGVCL JE WhatsApp group 1', text: '₹143 per 100 visitors, 0.4% buy. Post here more often.', tab: 'sources' },
        { tone: 'warn', title: '23 people did not finish paying', text: '₹6,180 waiting. Message them on WhatsApp from the Recover tab.', tab: 'recover' },
        { tone: 'warn', title: '76% stop at: Signed up → Opened checkout', text: 'Sign-ups do not open checkout: show the pack, price and what is inside after the first test.', tab: 'overview' },
      ],
      series: Array.from({ length: span }, (_, i) => {
        const w = 0.6 + seeded(i) * 0.9 + i / span * 0.6;
        return { d: iso((span - 1 - i) * 1440).slice(0, 10), revenue: Math.round(420 * w + (i % 7 === 5 ? 600 : 0)), orders: Math.round(1.5 * w), signups: Math.round(40 * w), visitors: Math.round(600 * w), spend: Math.round(180 + seeded(i + 40) * 120) };
      }),
      funnel: [['test_start', 'Started a test or practice', 9120], ['paywall', 'Hit the free limit', 3410], ['login_view', 'Saw the sign-in sheet', 2210], ['signup', 'Signed up', 1284], ['checkout_open', 'Opened checkout', 312], ['pay_open', 'Opened payment (UPI / card)', 121], ['paid', 'Paid', 44]].map(([key, label, n]) => ({ key: String(key), label: String(label), n: Math.round(Number(n) * f) })),
      items: ITEMS.slice(0, 4).map(([name, p], i) => ({ name, n: [29, 9, 6, 3][i], revenue: [29, 9, 6, 3][i] * p })),
      latest: NAMES.slice(0, 8).map((n, i) => ({ name: n, email: mail(n), item: ITEMS[i % 4][0], amount: ITEMS[i % 4][1], at: iso(i * 95 + 6), src: SRCS[i % 6], group: GROUPS[i % 6] })),
    } satisfies Overview;
  }
  if (path === '/sources') {
    const p = [['telegram', 6210, 512, 21, 5980], ['whatsapp', 4380, 301, 12, 3290], ['google', 3920, 214, 6, 2440], ['instagram', 1650, 88, 3, 1046], ['youtube', 980, 61, 2, 698], ['discover', 610, 31, 0, 0], ['direct', 540, 52, 1, 249], ['other', 130, 9, 0, 0]] as const;
    return {
      days,
      platforms: p.map(([src, v, s, b, r], i) => ({ src, label: platformLabel(src), visitors: Math.round(v * f), signups: Math.round(s * f), buyers: Math.round(b * f), orders: Math.round(b * f), revenue: Math.round(r * f), conv: v ? Math.round((10000 * b) / v) / 100 : null, rps: s ? Math.round((10 * r) / s) / 10 : null, ttb: b ? [26, 50, 70, 8, 30, null, 2, null][i] ?? null : null })),
      groups: (demo('/links', q) as { items: LinkRow[] }).items,
      landing: { telegram: [{ path: '/test-series/gsssb-cce/', n: 2140 }, { path: '/pyq/gsssb-cce/', n: 1310 }], whatsapp: [{ path: '/test-series/guvnl-vidyut-sahayak-je/', n: 1620 }] },
      sales: (() => {
        const r: [string, number, number, number, number, number][] = [['telegram', 61, 15190, 38, 9, 14], ['whatsapp', 37, 9213, 21, 6, 10], ['ig_ads', 24, 7876, 24, 0, 0], ['google', 19, 5231, 15, 4, 0], ['instagram', 14, 3486, 6, 2, 6], ['google_ads', 9, 3141, 9, 0, 0], ['youtube', 8, 1992, 5, 1, 2], ['chatgpt', 4, 1146, 4, 0, 0], ['friend', 6, 1494, 0, 0, 6], ['direct', 5, 1245, 5, 0, 0], ['unknown', 22, 5478, 0, 0, 0]];
        const rows = r.map(([src, o, rev, t, a, s]) => ({ src, label: platformLabel(src), orders: Math.round(o * f / 6), buyers: Math.round(o * f / 6.4), revenue: Math.round(rev * f / 6), how: { tracked: Math.round(t * f / 6), account: Math.round(a * f / 6), said: Math.round(s * f / 6), unknown: src === 'unknown' ? Math.round(o * f / 6) : 0 } }));
        const how = rows.reduce((h, x) => ({ tracked: h.tracked + x.how.tracked, account: h.account + x.how.account, said: h.said + x.how.said, unknown: h.unknown + x.how.unknown }), { tracked: 0, account: 0, said: 0, unknown: 0 });
        return { rows, how };
      })(),
    } satisfies Sources;
  }
  if (path === '/links') {
    const l = [['tg-cce', 'telegram', 'CCE 2026 Telegram channel', 18400, 3920, 330, 14, 3486], ['wa-mgvcl1', 'whatsapp', 'MGVCL JE WhatsApp group 1', 1024, 1710, 122, 7, 2443], ['tg-gsssb', 'telegram', 'GSSSB Telegram group', 6200, 1460, 104, 5, 1245], ['ig-bio', 'instagram', 'Instagram bio link', 0, 1220, 64, 3, 747], ['yt-cce-v1', 'youtube', 'YouTube CCE video', 0, 640, 41, 2, 498], ['wa-mgvcl2', 'whatsapp', 'MGVCL JE WhatsApp group 2', 980, 410, 19, 0, 0]] as const;
    return {
      platforms: ['telegram', 'whatsapp', 'instagram', 'youtube', 'facebook', 'twitter', 'email', 'sms', 'affiliate', 'other'],
      items: l.map(([code, platform, name, members, v, s, b, r], i) => ({ id: i + 1, code, platform, name, members, target: i === 1 ? '/test-series/guvnl-vidyut-sahayak-je/' : '/', note: '', active: i !== 5, created: iso(i * 4000 + 20000).slice(0, 10), visitors: Math.round(v * f), visits: Math.round(v * 1.4 * f), signups: Math.round(s * f), buyers: Math.round(b * f), orders: Math.round(b * f), revenue: Math.round(r * f), conv: v ? Math.round((1000 * b) / v) / 10 : null, per100: members ? Math.round((1000 * r) / members) / 10 : null })),
    };
  }
  if (path === '/sales') {
    const rows = NAMES.map((n, i) => ({ id: i + 1, at: iso(i * 160 + 6), user: 100 + i, name: n, email: mail(n), phone: '98' + String(24000000 + Math.round(seeded(i) * 7e7)).slice(0, 8), item: ITEMS[i % 5][0], amount: ITEMS[i % 5][1], coupon: i === 2 ? 'RAVI20' : '', src: SRCS[i % 6], group: GROUPS[i % 6], landing: i % 2 ? '/test-series/gsssb-cce/' : '/', payment: 'pay_Q' + (1e11 + Math.round(seeded(i + 3) * 8e11)).toString(36).toUpperCase(), buys: i === 1 ? 2 : 1, ad: i % 6 === 3 ? 'Reel — CCE free mock' : '', how: (i === 8 ? 'said' : i === 11 ? 'unknown' : i === 5 ? 'account' : 'tracked') as How, tests: [14, 9, 22, 3, 0, 7, 11, 1, 5, 2, 18, 6][i], after: [11, 6, 19, 2, 0, 5, 8, 0, 4, 1, 15, 3][i], lastTest: [0, 4, 7, 9].includes(i) ? null : iso(i * 300 + 40), avg: [0, 4, 7].includes(i) ? null : Math.round(600 + seeded(i) * 500) / 10, seen: iso(i * 210 + 15) }));
    return { total: Math.round(47 * f), revenue: Math.round(14653 * f), buyers: Math.round(44 * f), pages: 1, items: ITEMS.slice(0, 4).map(([name, p], i) => ({ key: String(i), name, n: [29, 9, 6, 3][i], revenue: [29, 9, 6, 3][i] * p })), rows } satisfies Sales;
  }
  if (path === '/tests') {
    const r = [['mock/gsssb-cce/cce-mock-test-1', 'Mock · CCE 2.0 Mock Test 1', 812, 1045, 71.4, 132.5, 141], ['gsssb-cce/2026-01-11-shift-1', 'PYQ · GSSSB CCE 11 Jan 2026 Shift 1', 644, 790, 68.2, 128, 135.5], ['mock/guvnl-vidyut-sahayak-je/tier-1-mock-test-1', 'Mock · VS-JE Tier 1 Mock Test 1', 402, 520, 54.8, 88, 92], ['gsssb-cce/2024-05-08-shift-4', 'PYQ · GSSSB CCE 8 May 2024 Shift 4', 377, 402, 63.1, 119.5, 121], ['mock/gsssb-cce/cce-mock-test-2', 'Mock · CCE 2.0 Mock Test 2', 351, 390, 74.9, 129, 133]] as const;
    return { kpi: { tests: Math.round(5820 * f), students: Math.round(2140 * f), re: Math.round(1130 * f), papers: 38 }, total: 38, pages: 1, rows: r.map(([key, name, s, a, avg, top, best], i) => ({ key, name, students: s, attempts: a, re: a - s, avg, top, best, last: iso(i * 50 + 10) })) } satisfies Tests;
  }
  if (path === '/test') {
    return {
      key: String(q.paper), name: 'Mock · CCE 2.0 Mock Test 1', total: 812, pages: 9, dist: [[0, 6], [1, 18], [2, 41], [3, 88], [4, 140], [5, 176], [6, 151], [7, 109], [8, 58], [9, 21], [10, 4]],
      kpi: { students: 812, attempts: 1045, re: 233, avg: 71.4, top: 132.5, secs: 5420, gain: 11.4 },
      rows: NAMES.slice(0, 8).map((n, i) => { const first = [132.5, 129, 127.25, 124, 121.5, 119, 118.25, 116][i]; const tries = [1, 3, 2, 1, 4, 1, 2, 1][i]; const trail = Array.from({ length: tries }, (_, k) => first + k * 4.5); return { user: 100 + i, rank: i + 1, name: n, email: mail(n), phone: '98' + String(31000000 + i * 1234567).slice(0, 8), first, right: 140 - i * 2, wrong: 6 + i, secs: 5400 - i * 120, at: iso(1440 * (i + 1)), tries, best: Math.max(...trail), trail, last: iso(120 * (i + 2)) }; }),
    } satisfies TestDetail;
  }
  if (path === '/students') {
    return { total: 2140, pages: 43, rows: NAMES.map((n, i) => ({ id: 100 + i, name: n, email: mail(n), phone: i % 3 ? '' : '98' + String(45000000 + i * 777).slice(0, 8), src: SRCS[i % 6], group: GROUPS[i % 6], joined: iso(1440 * (i * 3 + 1)), seen: iso(i * 70 + 5), tests: [14, 9, 22, 3, 0, 7, 11, 1, 5, 2, 18, 6][i], spent: i % 3 === 0 ? ITEMS[i % 4][1] : 0, plan: i % 4 === 0 ? 'jeet-yr' : '' })) } satisfies Students;
  }
  if (path === '/student') {
    const n = NAMES[(Number(q.id) - 100 + NAMES.length) % NAMES.length];
    return { id: Number(q.id), name: n, email: mail(n), phone: '9824012345', joined: iso(1440 * 12), seen: iso(30), src: 'telegram', group: 'CCE 2026 Telegram channel', landing: '/test-series/gsssb-cce/', ad: '', plan: { plan: 'jeet-yr', until: '2027-12-05' },
      tests: [['Mock · CCE 2.0 Mock Test 3', 92, 100, 30, true, 214], ['Mock · CCE 2.0 Mock Test 1', 98.5, 104, 22, false, null], ['Mock · CCE 2.0 Mock Test 1', 81, 90, 36, true, 402], ['PYQ · GSSSB CCE 8 May 2024 Shift 4', 101, 110, 36, true, 77]].map(([name, score, right, wrong, first, rank], i) => ({ key: String(i), name: String(name), score: Number(score), right: Number(right), wrong: Number(wrong), secs: 5300, first: Boolean(first), rank: rank as number | null, at: iso(1440 * (i + 1)) })),
      orders: [{ item: 'CCE 2.0 Selection Pack', amount: 249, status: 'paid', at: iso(1440 * 10), payment: 'pay_QX81TK2M4N', src: 'telegram' }] } satisfies Student;
  }
  if (path === '/ads') return demoAds(days, f, String(q.level || 'ad'));
  if (path === '/funnel') {
    const ad = !!q.ad;
    const base = ad ? [['imp', 'Saw the ad', 48200], ['click', 'Clicked the ad', 612]] : [];
    const top = ad ? 540 : q.grp === 'wa-mgvcl1' ? 1710 : 3920;
    const r = [...base, ['visit', 'Opened the site', top], ['test_start', 'Started a test', Math.round(top * 0.58)], ['login_view', 'Saw the sign-in sheet', Math.round(top * 0.22)], ['signup', 'Signed up', Math.round(top * 0.085)], ['checkout_open', 'Opened checkout', Math.round(top * 0.021)], ['pay_open', 'Opened payment', Math.round(top * 0.009)], ['paid', 'Paid', Math.round(top * 0.004)]] as [string, string, number][];
    const steps = r.map(([key, label, n], i) => ({ key, label, n: Math.round(n * f), pct: Math.round((1000 * n) / r[0][2]) / 10, next: r[i + 1] ? Math.round((1000 * r[i + 1][2]) / n) / 10 : null }));
    return { days, steps, revenue: Math.round(top * 0.004 * 300 * f), worst: { key: 'signup', label: 'Signed up → Opened checkout', lost: 0.75, fix: 'Sign-ups do not open checkout: show the pack, price and what is inside after the first test.' } } satisfies Funnel;
  }
  if (path === '/timing') {
    const visits = Array.from({ length: 7 }, (_, w) => Array.from({ length: 24 }, (_, h) => Math.round((h < 6 ? 4 : h < 9 ? 30 : h < 18 ? 55 : h < 23 ? 120 : 40) * (0.7 + seeded(w * 24 + h) * 0.6) * (w === 6 ? 1.25 : 1))));
    const sales = Array.from({ length: 7 }, (_, w) => Array.from({ length: 24 }, (_, h) => (h >= 20 && h <= 22 && seeded(w + h) > 0.4 ? 1 + Math.round(seeded(h * w) * 2) : seeded(w * 31 + h) > 0.93 ? 1 : 0)));
    return { days, visits, sales, bestHour: 20, bestDay: 6 } satisfies Timing;
  }
  if (path === '/recover') {
    const rows = NAMES.slice(2, 11).map((n, i) => ({ id: 500 + i, user: i % 3 === 2 ? null : 200 + i, name: i % 3 === 2 ? 'Guest' : n, email: i % 3 === 2 ? '' : mail(n), phone: '98' + String(25000000 + i * 1234567).slice(0, 8), item: ITEMS[i % 5][0], amount: ITEMS[i % 5][1], coupon: i === 1 ? 'CCE50' : '', at: iso(i * 210 + 25), src: SRCS[(i + 2) % 6], group: GROUPS[(i + 2) % 6], tries: i === 0 ? 3 : 1 }));
    return { days, total: 23, value: 6180, pages: 1, rows } satisfies Recover;
  }
  if (path === '/coupons') {
    const rows: CouponRow[] = [
      { code: 'LRD799', note: '', off: '₹800 off', on: 'Test series', state: 'finished', used: 1, max: 1, ends: null, n: 1, free: 1, revenue: 0, open: 0, last: iso(35) },
      { code: 'VARDI100', note: 'LRD launch 349, first 100', off: '₹450 off', on: 'lrd-pack', state: 'live', used: 41, max: 100, ends: null, n: 41, free: 0, revenue: 14309, open: 12, last: iso(180) },
      { code: 'RANK50', note: 'RankPredictor popup and banner', off: '₹50 off', on: 'jeet-yr only', state: 'live', used: 4, max: 0, ends: null, n: 4, free: 0, revenue: 1196, open: 6, last: iso(300) },
      { code: 'JEET50', note: '', off: '₹50 off', on: 'SRO Jeet', state: 'live', used: 10, max: 10000, ends: null, n: 7, free: 0, revenue: 2093, open: 3, last: iso(2900) },
      { code: 'CCE249', note: 'Giveaway winner', off: '₹249 off', on: 'Test series', state: 'live', used: 0, max: 1, ends: iso(-1440 * 2).slice(0, 10), n: 0, free: 0, revenue: 0, open: 0, last: null },
      { code: 'MGVCL50', note: 'MGVCL JE mock, 1 student', off: '₹50 off', on: 'Test series', state: 'ended', used: 1, max: 3, ends: iso(1440 * 6).slice(0, 10), n: 1, free: 0, revenue: 449, open: 0, last: iso(9000) },
    ];
    const all = NAMES.map((n, i) => ({ id: 700 + i, code: i === 0 ? 'LRD799' : i % 4 === 3 ? 'JEET50' : 'VARDI100', at: iso(i * 170 + 35), user: 100 + i, name: n, email: mail(n), phone: i % 3 ? '' : '98' + String(24000000 + i * 1234567).slice(0, 8), item: i % 4 === 3 ? 'SRO Jeet · 1 year' : 'વર્દીનો વટ 2027 · LRD Pack', amount: i === 0 ? 0 : i % 4 === 3 ? 299 : 349 }));
    const uses = q.code ? all.filter((x) => x.code === q.code) : all;
    return { days, kpi: { uses: 50, free: 1, revenue: 16851, students: 49, live: 3 }, personal: { made: 30, used: 2, revenue: 538 }, rows, total: uses.length, pages: 1, uses } satisfies Coupons;
  }
  if (path === '/feedback') {
    const fb = q.kind !== 'requests';
    const notes = ['Solutions bahu saras che, concept clear thai gayo.', 'Solution thoda vadhu detail ma joie.', 'Timer mobile par nano dekhay che.', '', 'Analysis ma chapter-wise bahu kaam nu che.', 'Very good mock, real exam jevu level.'];
    const rows: FeedbackRow[] = NAMES.slice(0, 6).map((n, i) => ({
      id: 900 + i, about: fb ? ['Work Assistant Mock 3', 'LRD Mock 1', 'General feedback', 'CCE 2024 · 8 May S4', 'Work Assistant Mock 1', 'VS-JE Tier 1 Mock 6'][i] : ['SSC CGL', 'Gujarat PSI', 'Auditor', 'Talati cum Mantri', 'NTPC Graduate', 'SSC CHSL'][i],
      board: fb ? '' : ['ssc', 'gujarat-police', '', 'gpssb', 'rrb', 'ssc'][i], detail: fb ? '' : ['2025 shift 1', '', '', '', '2021 all shift', '2026'][i],
      stars: fb ? [5, 2, 4, 5, 3, 4][i] : 0, score: fb && i !== 2 ? `${(60 + i * 7.25).toFixed(2)}/100` : '', text: fb ? notes[i] : (i === 1 ? 'Please add 2026 paper' : ''),
      user: i === 3 ? null : 200 + i, name: i === 3 ? '' : n, email: i === 3 ? '' : mail(n), phone: i % 2 ? '98' + String(25000000 + i * 1234567).slice(0, 8) : '', files: fb ? 0 : i % 3 === 0 ? 2 : 0,
      status: (i === 4 ? 'working' : i === 5 ? 'published' : 'new') as FbStatus, at: iso(i * 300 + 40),
    }));
    return { kind: fb ? 'feedback' : 'requests', total: 6, pages: 1, counts: { feedback: { new: 4, working: 1, published: 1, spam: 0 }, requests: { new: 21, working: 0, published: 0, spam: 0 } }, rating: { avg: 3.83, n: 6, stars: [0, 1, 1, 2, 2] }, rows } satisfies Feedback;
  }
  return {};
}

function demoAds(days: number, f: number, level: string): Ads {
  const raw: [string, string, string, number, number, number, number, number, number, number, number, number, string, string?, string?][] = [
    ['g:ad-gg-cce', 'Google search — "CCE mock test"', '', 1980, 22400, 0, 1310, 1210, 148, 17, 4733, 0, 'active', 'google', 'ad-gg-cce'],
    ['g:ad-yt-vsje', 'YouTube in-stream — VS-JE combo', '', 900, 41000, 0, 380, 352, 30, 3, 1497, 0, 'active', 'youtube', 'ad-yt-vsje'],
    ['g:ad-ai-cce', 'ChatGPT — "best CCE mock test"', '', 600, 0, 0, 210, 204, 31, 5, 1245, 0, 'active', 'chatgpt', 'ad-ai-cce'],
    ['g:ad-x-gk', 'X promoted post — GK quiz', '', 450, 18000, 0, 96, 90, 6, 0, 0, 0, 'active', 'x', 'ad-x-gk'],
    ['120211', 'Reel — CCE free mock', 'CCE 2.0 · Gujarat 18–35', 2480, 61200, 21800, 802, 690, 92, 13, 3637, 4, 'active'],
    ['120212', 'Carousel — VS-JE combo ₹499', 'VS-JE · Engineers', 1650, 38100, 15400, 455, 401, 41, 6, 2994, 3, 'active'],
    ['120213', 'Reel — "5 GK tricks"', 'CCE 2.0 · Gujarat 18–35', 1340, 52300, 13900, 272, 198, 19, 0, 0, 3.8, 'active'],
    ['120214', 'Story — Last date reminder', 'CCE 2.0 · Retarget', 610, 9100, 2100, 166, 150, 22, 4, 996, 4.3, 'active'],
    ['120215', 'Image — Rank predictor', 'All exams · Broad', 340, 6100, 3900, 38, 31, 3, 1, 249, 1.6, 'paused'],
    ['120216', 'Reel — Topper story', 'CCE 2.0 · Gujarat 18–35', 120, 1200, 1100, 14, 12, 1, 0, 0, 1.1, 'active'],
  ];
  const fee = 0.0236;
  const mk = ([id, name, adset, spend, imp, reach, clicks, visitors, signups, buyers, revenue, , status, plat, code]: typeof raw[number], i: number): AdRow => {
    const sp = Math.round(spend * f), im = Math.round(imp * f), rc = Math.round(reach * f), cl = Math.round(clicks * f), vi = Math.round(visitors * f), sg = Math.round(signups * f), by = Math.round(buyers * f), rv = Math.round(revenue * f);
    const ctr = im ? Math.round((10000 * cl) / im) / 100 : null;
    const roas = sp ? Math.round((100 * rv) / sp) / 100 : null;
    const freq = rc ? Math.round((100 * im) / rc) / 100 : null;
    const advice: Advice = sp < 150 ? { tone: 'wait', title: 'Learning', text: 'Too little data yet. Let it spend about ₹300 or reach 3,000 people before judging it.' }
      : roas !== null && roas >= 2 && by >= 2 ? { tone: 'good', title: 'Winner — scale it', text: `Earning ${roas}× what it costs. Raise the budget about 20% every 2–3 days and copy this creative into new ad sets.` }
      : by === 0 && sp > 700 ? { tone: 'bad', title: 'Losing money — pause', text: `Spent ₹${sp.toLocaleString('en-IN')} with no sale. Pause it and move the budget to the ad with the best ROAS.` }
      : ctr !== null && ctr < 0.7 ? { tone: 'bad', title: 'People scroll past it', text: `CTR is ${ctr}% (aim for 1% or more). Change the first 2 seconds: show the exam name, a real question or "free mock test" in big text, and a clear button.` }
      : freq !== null && freq > 3.5 ? { tone: 'warn', title: 'Same people see it again and again', text: `Frequency ${freq}. Add a new creative or widen the audience — results drop after 3–4 views.` }
      : roas !== null && roas < 1 ? { tone: 'warn', title: 'Not paying back yet', text: `Brings back ₹${roas} for every ₹1. Keep it only if sign-ups are cheap; otherwise test a new offer or creative.` }
      : { tone: 'ok', title: 'Healthy', text: 'Numbers are fine. Keep it running and test one new creative a week against it.' };
    const link = !!code;
    const platform = plat || (i % 5 === 1 ? 'facebook' : 'instagram');
    return { id, via: link ? 'link' : 'meta', platform, code: code || '', target: link ? '/test-series/gsssb-cce/' : undefined, budget: link ? Math.round(spend / 30) : 0, est: id === 'g:ad-x-gk',
      name: level === 'platform' ? platformLabel(platform === 'instagram' ? 'instagram' : platform === 'facebook' ? 'facebook' : platform === 'google' ? 'google' : platform === 'x' ? 'x' : platform) : link ? name : level === 'campaign' ? (i < 7 ? 'CCE 2.0 — Sales' : 'Retarget') : level === 'adset' ? adset : name,
      campaign: link ? '' : i === 5 ? 'VS-JE — Sales' : 'CCE 2.0 — Sales', adset: link ? '' : adset, status, thumb: '', ads: 1, spend: sp, imp: im, reach: rc, clicks: cl, visitors: vi, tests: Math.round(vi * 0.55), signups: sg, buyers: by, orders: by, revenue: rv, ctr, cpc: cl ? Math.round((100 * sp) / cl) / 100 : null, cpm: im ? Math.round((10000 * sp) / im) / 10 : null, freq, land: cl ? Math.round((1000 * Math.min(vi, cl)) / cl) / 10 : null, cps: sg ? Math.round((10 * sp) / sg) / 10 : null, cac: by ? Math.round((10 * sp) / by) / 10 : null, roas, profit: Math.round(rv * (1 - fee) - sp), conv: vi ? Math.round((10000 * by) / vi) / 100 : null, advice };
  };
  let rows = raw.map(mk);
  if (level !== 'ad') {
    const m = new Map<string, AdRow>();
    rows.forEach((r) => { const k = r.name; const x = m.get(k); if (!x) m.set(k, { ...r, ads: 1 }); else { (['spend', 'imp', 'reach', 'clicks', 'visitors', 'tests', 'signups', 'buyers', 'orders', 'revenue', 'profit'] as const).forEach((n) => { x[n] += r[n]; }); x.ads++; x.ctr = x.imp ? Math.round((10000 * x.clicks) / x.imp) / 100 : null; x.roas = x.spend ? Math.round((100 * x.revenue) / x.spend) / 100 : null; x.cac = x.buyers ? Math.round(x.spend / x.buyers) : null; x.cps = x.signups ? Math.round(x.spend / x.signups) : null; x.cpc = x.clicks ? Math.round((100 * x.spend) / x.clicks) / 100 : null; x.cpm = x.imp ? Math.round((10000 * x.spend) / x.imp) / 10 : null; } });
    rows = [...m.values()];
  }
  const sum = (k: keyof AdRow) => rows.reduce((a, r) => a + (r[k] as number), 0);
  const t = { spend: sum('spend'), imp: sum('imp'), reach: sum('reach'), clicks: sum('clicks'), visitors: sum('visitors'), signups: sum('signups'), buyers: sum('buyers'), orders: sum('orders'), revenue: sum('revenue'), profit: sum('profit') };
  const span = Math.max(7, Math.min(90, days || 90));
  return {
    days, level: level as Ads['level'],
    status: { connected: true, account: 'act_1234567890', last: iso(42), error: '', csv: false, params: 'utm_source={{site_source_name}}&utm_medium=paid&utm_campaign={{campaign.id}}&utm_term={{adset.id}}&utm_content={{ad.id}}', fee: 2.36 },
    setup: { hook: 'https://sarkariresultout.com/wp-json/sro/v1/spend', key: 'sk_demo••••••••', google: '// Google Ads script (preview)\nfunction main() { /* … */ }', platforms: ['instagram', 'facebook', 'google', 'youtube', 'x', 'chatgpt', 'telegram', 'other'] },
    total: { ...t, breakeven: 304, ctr: Math.round((10000 * t.clicks) / t.imp) / 100, cpc: Math.round((100 * t.spend) / t.clicks) / 100, cpm: Math.round((10000 * t.spend) / t.imp) / 10, cps: Math.round(t.spend / t.signups), cac: Math.round(t.spend / t.buyers), roas: Math.round((100 * t.revenue) / t.spend) / 100 },
    series: Array.from({ length: span }, (_, i) => { const sp = Math.round(180 + seeded(i + 40) * 120); const rv = seeded(i + 9) > 0.35 ? Math.round(150 + seeded(i + 2) * 450) : 0; return { d: iso((span - 1 - i) * 1440).slice(0, 10), spend: sp, revenue: rv, profit: Math.round(rv * (1 - fee) - sp), clicks: Math.round(sp / 3.1), orders: rv ? Math.max(1, Math.round(rv / 300)) : 0 }; }),
    rows,
  };
}
