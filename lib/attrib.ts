'use client';
// Where a visitor came from, for the admin "Sources" report and partner commission.
//  - first touch (sro:src1) is kept forever: it is what a new account is credited to;
//  - last touch (sro:src) is kept 30 days: it is what an order is credited to;
//  - a partner code (?ref=CODE) is kept 30 days (last click wins) and counted once per visit.
//  - a group link (?g=CODE, made in /dashboard/ → Group links) names the exact Telegram channel / WhatsApp group;
//  - apps that hide the referrer are still recognised: Android says "android-app://com.whatsapp", and in-app
//    browsers (Instagram, Facebook…) name themselves in the user agent.
//  - paid ads name the exact ad: Meta fills utm_content={{ad.id}} / utm_term={{adset.id}}; Google adds gclid.
// Only a source label, campaign, group code and landing path are stored — nothing personal.

type Src = { s?: string; m?: string; c?: string; l?: string; r?: string; g?: string; a?: string; d?: string; e?: string; k?: string; t: number };
const DAY = 864e5;
const KEEP = 30 * DAY;

const read = (k: string): Src | null => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/** The in-app browser a link was opened in (they name themselves in the user agent), else ''. */
function inApp(): string {
  const ua = navigator.userAgent || '';
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return 'facebook';
  if (/Telegram/i.test(ua)) return 'telegram';
  if (/WhatsApp/i.test(ua)) return 'whatsapp';
  if (/\bLine\//i.test(ua)) return 'line';
  if (/Snapchat/i.test(ua)) return 'snapchat';
  if (/YouTube|com\.google\.android\.youtube/i.test(ua)) return 'youtube';
  if (/Twitter|TwitterAndroid/i.test(ua)) return 'twitter';
  return '';
}

/** Counts one visit per browser session for the dashboard (unique visitors per platform and group). */
function countVisit() {
  try {
    if (sessionStorage.getItem('sro:v')) return;
    sessionStorage.setItem('sro:v', '1');
  } catch { return; }
  import('./track').then(({ track }) => track('visit', location.pathname)).catch(() => {});
}

export function captureSource() {
  if (typeof window === 'undefined') return;
  try {
    const q = new URLSearchParams(location.search);
    const ref = (q.get('ref') || '').toUpperCase();
    const pl = (q.get('pl') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8); // which of the partner's links (/go/<pl>)
    const grp = (q.get('g') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 16);
    const cpn = (q.get('coupon') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    if (cpn) write('sro:coupon', { c: cpn, t: Date.now() }); // offer links: ?coupon=DIWALI30
    if (q.has('buy') && q.get('utm_source') !== 'rankpredictor' && read('sro:src')) { countVisit(); return; } // our own reminder email: the ad or post that first brought the student keeps the credit
    const rawRef = document.referrer || '';
    const app = /^android-app:\/\//.test(rawRef) ? rawRef.replace(/\/+$/, '').slice(0, 80) : '';
    const host = app || (() => { try { return rawRef ? new URL(rawRef).hostname.replace(/^www\./, '') : ''; } catch { return ''; } })();
    const internal = !app && host && host === location.hostname.replace(/^www\./, '');
    const utm = q.get('utm_source') || '';
    const hint = inApp();
    const click = q.get('gclid') || q.get('gbraid') || q.get('wbraid') ? 'g' : q.get('twclid') ? 'x' : q.get('msclkid') ? 'm' : q.get('fbclid') ? 'f' : '';
    // A real arrival: a group / campaign / partner link, another site or app, or an in-app browser. Our own pages do not count.
    if (!utm && !ref && !grp && !hint && !['g', 'x', 'm'].includes(click) && (!host || internal)) {
      if (!read('sro:src1')) write('sro:src1', { s: 'direct', l: location.pathname, t: Date.now() });
      if (!internal) countVisit();
      return;
    }
    const src: Src = {
      s: ref ? 'affiliate' : utm || (grp ? 'group' : '') || (click === 'g' ? 'google' : '') || host || hint,
      m: q.get('utm_medium') || (ref ? 'ref' : grp ? 'group' : host ? 'referral' : hint ? 'inapp' : ''),
      c: q.get('utm_campaign') || (ref ? ref : ''),
      l: location.pathname.slice(0, 120),
      r: host,
      ...(grp ? { g: grp } : {}),
      ...(hint ? { a: hint } : {}),
      ...(q.get('utm_content') ? { d: (q.get('utm_content') || '').slice(0, 40) } : {}),
      ...(q.get('utm_term') ? { e: (q.get('utm_term') || '').slice(0, 40) } : {}),
      ...(click ? { k: click } : {}),
      t: Date.now(),
    };
    write('sro:src', src);
    if (!read('sro:src1')) write('sro:src1', src);
    if (ref && /^[A-Z0-9]{4,16}$/.test(ref)) {
      write('sro:refx', { code: ref, t: Date.now(), ...(pl ? { l: pl } : {}) });
      localStorage.setItem('sro:ref', ref);
      const k = `sro:clk:${ref}:${location.pathname}`;
      if (!sessionStorage.getItem(k)) {
        sessionStorage.setItem(k, '1');
        import('./api').then(({ affClick }) => affClick(ref, location.pathname)).catch(() => {});
      }
    }
    try { sessionStorage.removeItem('sro:v'); } catch {} // a new arrival in the same session is its own visit
    countVisit();
  } catch {}
}

const partner = (): { code: string; t: number; l?: string } | null => {
  try { const x = JSON.parse(localStorage.getItem('sro:refx') || 'null') as { code: string; t: number; l?: string } | null; return x && Date.now() - x.t < KEEP ? x : null; } catch { return null; }
};

/** p / q = partner code and link of the last partner click (30 days): Partner Studio counts each step for that link. */
const strip = (x: Src | null) => {
  const p = partner();
  return x || p ? JSON.stringify({ s: x?.s, m: x?.m, c: x?.c, l: x?.l, r: x?.r, g: x?.g, a: x?.a, d: x?.d, e: x?.e, k: x?.k, p: p?.code, q: p?.l }) : '';
};

/** Sent with sign-in: the very first visit. */
export const firstSource = () => strip(read('sro:src1'));

/** Sent with an order: the last arrival in the past 30 days (else the first one). */
export const orderSource = () => {
  const last = read('sro:src');
  return strip(last && Date.now() - last.t < KEEP ? last : read('sro:src1'));
};

/** Partner code for an order: the last partner link clicked in the past 30 days. */
export const partnerCode = (): string | undefined => {
  const x = partner();
  if (x) return x.code;
  try { return localStorage.getItem('sro:ref') || undefined; } catch { return undefined; }
};
