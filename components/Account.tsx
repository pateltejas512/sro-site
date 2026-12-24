'use client';
// Global account layer, mounted once in the layout (~2 KB):
//   [data-checkout="jeet-yr"] [data-exam]  → one-tap checkout sheet
//   [data-checkout="bundle"] [data-bundle="vsje-combo"] → batch checkout (Tier 1 / Tier 2 / Combo)
//   [data-login="reason"]                       → sign-in sheet
//   [data-wa="text"] [data-url="/path/"]         → WhatsApp share with the sender's referral code
//   [data-pdf]                                  → the page's Download PDF button
// The sheets themselves (AccountSheets.tsx) are code-split and fetched on the first tap.
import { SITE } from '@/lib/site';
import { bundleById, packFor, sellAs } from '@/lib/bundles';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { planById, type PlanId } from '@/lib/plans';
import * as api from '@/lib/api';
import type { User } from '@/lib/api';
import { ICrown } from './Icons';
import { applyOwned, watchOwned } from './owned';
import { markAttended } from './attended';
import { captureSource } from '@/lib/attrib';
import { track } from '@/lib/track';

/** item = one mock test sold on its own ([data-checkout="mock"] [data-paper="exam/paper"] [data-price] [data-title]). */
export type MockItem = { key: string; title: string; price: number; exam: string; examShort: string };
export type Sheet = null | { kind: 'login'; reason?: string } | { kind: 'checkout'; plan: PlanId | 'mock' | 'bundle'; exam?: string; item?: MockItem; bundle?: string; direct?: boolean };

const AccountSheets = dynamic(() => import('./AccountSheets'), { ssr: false });

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    api.me().then(setUser);
    const on = (e: Event) => setUser((e as CustomEvent<User | null>).detail);
    window.addEventListener('sro:user', on);
    return () => window.removeEventListener('sro:user', on);
  }, []);
  return user;
}

export const active = (u: User | null) => !!u && u.plan !== 'free' && (!u.planUntil || u.planUntil >= new Date().toISOString().slice(0, 10));

/** WhatsApp share with the sender's referral code, so every challenge can bring a new student. */
export function shareWa(text: string, path: string) {
  const ref = (() => { try { return JSON.parse(localStorage.getItem('sro:demo-user') || 'null')?.refCode || localStorage.getItem('sro:myref'); } catch { return null; } })();
  const url = SITE.url + path + (ref ? `?ref=${ref}` : '');
  window.open('https://wa.me/?text=' + encodeURIComponent(`${text}\n${url}`), '_blank', 'noopener');
}

export function AccountButton() {
  const user = useUser();
  if (!user) return (
    <button type="button" className="signin-btn" data-login="">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
      <span>Login<span className="hide-xs"> / Register</span></span>
    </button>
  );
  const initial = (user.name || 'S').trim().charAt(0).toUpperCase();
  return (
    <a className={`acct${active(user) ? ' plus' : ''}`} href="/my/" aria-label={`My account${active(user) ? ', Jeet active' : ''}`}>
      <span className="av">{initial}</span>
      {active(user) && <span className="plus-tag"><ICrown size={12} /> Jeet</span>}
    </a>
  );
}

export default function AccountHost() {
  const user = useUser();
  const [sheet, setSheet] = useState<Sheet>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('is-jeet', active(user));
    try { if (user?.refCode) localStorage.setItem('sro:myref', user.refCode); } catch {}
  }, [user]);

  // What this student owns → "Purchased" instead of buy buttons on every page (and again after each navigation).
  const [paid, setPaid] = useState(0);
  useEffect(() => { const on = () => setPaid((n) => n + 1); window.addEventListener('sro:paid', on); return () => window.removeEventListener('sro:paid', on); }, []);
  // "✓ Attended" on tests already taken (server history when signed in, this device's log always)
  useEffect(() => {
    let prog: api.Progress | null = null;
    let live = true;
    let t = 0;
    const run = () => { clearTimeout(t); t = window.setTimeout(() => markAttended(prog), 150); };
    run();
    if (user) api.myProgress().then((p) => { if (live) { prog = p; run(); } }).catch(() => {});
    const mo = new MutationObserver((list) => { if (!list.every((m) => [...m.addedNodes].every((n) => n instanceof HTMLElement && n.classList.contains('att-badge')))) run(); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { live = false; mo.disconnect(); clearTimeout(t); };
  }, [user?.id, paid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let acc: api.Access | null = null;
    let live = true;
    if (!user) { applyOwned(null); return; }
    api.myAccess(true).then((a) => { if (!live) return; acc = a; applyOwned(a); window.dispatchEvent(new CustomEvent('sro:access', { detail: a })); });
    const stop = watchOwned(() => acc);
    return () => { live = false; stop(); };
  }, [user?.id, user?.plan, user?.planUntil, paid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-pdf]')) { e.preventDefault(); const b = document.getElementById('pdf'); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); } return; }
      const wa = t.closest<HTMLElement>('[data-wa]');
      if (wa) { e.preventDefault(); shareWa(wa.dataset.wa || '', wa.dataset.url || location.pathname); return; }
      const el = t.closest<HTMLElement>('[data-checkout],[data-login]');
      if (!el) return;
      e.preventDefault();
      const pack = el.dataset.checkout === 'jeet-exam' && el.dataset.exam ? packFor(el.dataset.exam) : undefined; // exams sold as a pack are not in Jeet Exam
      if (el.dataset.checkout !== undefined) track('checkout_open', el.dataset.bundle || el.dataset.paper || el.dataset.checkout || ''); else track('login_view');
      if ((el.dataset.checkout === 'bundle' && el.dataset.bundle) || pack) {
        setSheet({ kind: 'checkout', plan: 'bundle', bundle: pack ? pack.id : el.dataset.bundle!, direct: el.dataset.direct !== '0' || !!pack });
      } else if (el.dataset.checkout === 'mock' && el.dataset.paper && sellAs(el.dataset.exam || '', el.dataset.paper.split('/')[1] || '')) {
        // one price per test: a mock that a batch or pack opens is sold as that batch/pack, never on its own
        setSheet({ kind: 'checkout', plan: 'bundle', bundle: sellAs(el.dataset.exam || '', el.dataset.paper.split('/')[1] || '')!.id, direct: el.dataset.direct !== '0' });
      } else if (el.dataset.checkout === 'mock' && el.dataset.paper) {
        const d = el.dataset;
        setSheet({ kind: 'checkout', plan: 'mock', exam: d.exam, direct: d.direct !== '0', item: { key: d.paper!, title: d.title || 'Mock test', price: Number(d.price) || 0, exam: d.exam || '', examShort: d.examShort || '' } });
      } else if (el.dataset.checkout !== undefined) setSheet({ kind: 'checkout', plan: (planById(el.dataset.checkout)?.id as PlanId) || 'jeet-yr', exam: el.dataset.exam, direct: el.dataset.direct === '1' }); // SRO Jeet: the offer (plan ladder) first, one tap to pay
      else setSheet({ kind: 'login', reason: el.dataset.login || undefined });
    };
    // Warm the sheet chunk the moment a finger/mouse lands on a buy button, so the tap opens instantly.
    const warm = (e: Event) => { if ((e.target as HTMLElement).closest?.('[data-checkout],[data-login]')) import('./AccountSheets'); };
    document.addEventListener('click', onClick);
    document.addEventListener('pointerdown', warm, { passive: true, once: true });
    try {
      captureSource(); // utm / referrer / partner link (lib/attrib.ts)
      // ?buy=lrd-pack | jeet-yr | jeet-exam | mock (links in our emails): open that checkout, with the price shown before paying
      const q = new URLSearchParams(location.search);
      const buy = q.get('buy') || '';
      const exam = location.pathname.split('/')[2] || '';
      const one = buy === 'mock' ? document.querySelector<HTMLElement>(`[data-checkout="mock"][data-paper="${CSS.escape(exam)}/${CSS.escape(location.pathname.split('/')[3] || '')}"]`) : null;
      const pack = bundleById(buy) || (buy === 'mock' && !one ? sellAs(exam, location.pathname.split('/')[3] || '') : null) || (buy === 'jeet-exam' ? packFor(exam) : null);
      if (buy) { q.delete('buy'); history.replaceState(history.state, '', location.pathname + (`${q}` ? `?${q}` : '') + (location.hash === '#get-jeet' ? '' : location.hash)); } // a reload does not open it again
      if (pack) setSheet({ kind: 'checkout', plan: 'bundle', bundle: pack.id });
      else if (one) { const d = one.dataset; setSheet({ kind: 'checkout', plan: 'mock', exam: d.exam, item: { key: d.paper!, title: d.title || 'Mock test', price: Number(d.price) || 0, exam: d.exam || '', examShort: d.examShort || '' } }); }
      else if (planById(buy)) setSheet({ kind: 'checkout', plan: buy as PlanId, exam: buy === 'jeet-exam' ? exam : undefined });
      else if (location.hash === '#get-jeet') setSheet({ kind: 'checkout', plan: 'jeet-yr' });
    } catch {}
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('pointerdown', warm); };
  }, []);

  const close = useCallback(() => setSheet(null), []);
  return sheet ? <AccountSheets sheet={sheet} onClose={close} /> : null;
}
