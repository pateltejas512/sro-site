'use client';
// Where a visitor came from, for the admin "Sources" report and partner commission.
//  - first touch (sro:src1) is kept forever: it is what a new account is credited to;
//  - last touch (sro:src) is kept 30 days: it is what an order is credited to;
//  - a partner code (?ref=CODE) is kept 30 days (last click wins) and counted once per visit.
// Only a source label, campaign and landing path are stored — nothing personal.

type Src = { s?: string; m?: string; c?: string; l?: string; r?: string; t: number };
const DAY = 864e5;
const KEEP = 30 * DAY;

const read = (k: string): Src | null => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export function captureSource() {
  if (typeof window === 'undefined') return;
  try {
    const q = new URLSearchParams(location.search);
    const ref = (q.get('ref') || '').toUpperCase();
    const cpn = (q.get('coupon') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    if (cpn) write('sro:coupon', { c: cpn, t: Date.now() }); // offer links: ?coupon=DIWALI30
    const host = (() => { try { return document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch { return ''; } })();
    const internal = host && host === location.hostname.replace(/^www\./, '');
    const utm = q.get('utm_source') || '';
    // Only a real arrival counts: a campaign link, a partner link or another site. Moving between our own pages does not.
    if (!utm && !ref && (!host || internal)) {
      if (!read('sro:src1')) write('sro:src1', { s: 'direct', l: location.pathname, t: Date.now() });
      return;
    }
    const src: Src = {
      s: ref ? 'affiliate' : utm || host,
      m: q.get('utm_medium') || (ref ? 'ref' : host ? 'referral' : ''),
      c: q.get('utm_campaign') || (ref ? ref : ''),
      l: location.pathname.slice(0, 120),
      r: host,
      t: Date.now(),
    };
    write('sro:src', src);
    if (!read('sro:src1')) write('sro:src1', src);
    if (ref && /^[A-Z0-9]{4,16}$/.test(ref)) {
      write('sro:refx', { code: ref, t: Date.now() });
      localStorage.setItem('sro:ref', ref);
      const k = `sro:clk:${ref}:${location.pathname}`;
      if (!sessionStorage.getItem(k)) {
        sessionStorage.setItem(k, '1');
        import('./api').then(({ affClick }) => affClick(ref, location.pathname)).catch(() => {});
      }
    }
  } catch {}
}

const strip = (x: Src | null) => (x ? JSON.stringify({ s: x.s, m: x.m, c: x.c, l: x.l, r: x.r }) : '');

/** Sent with sign-in: the very first visit. */
export const firstSource = () => strip(read('sro:src1'));

/** Sent with an order: the last arrival in the past 30 days (else the first one). */
export const orderSource = () => {
  const last = read('sro:src');
  return strip(last && Date.now() - last.t < KEEP ? last : read('sro:src1'));
};

/** Partner code for an order: the last partner link clicked in the past 30 days. */
export const partnerCode = (): string | undefined => {
  const x = (() => { try { return JSON.parse(localStorage.getItem('sro:refx') || 'null') as { code: string; t: number } | null; } catch { return null; } })();
  if (x && Date.now() - x.t < KEEP) return x.code;
  try { return localStorage.getItem('sro:ref') || undefined; } catch { return undefined; }
};
