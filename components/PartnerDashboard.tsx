'use client';
// MockExam Partner. Signed out: the offer, levels and questions. Signed in: Partner Studio (components/partner/).
// Every number comes from the server (sro-api /aff/me and /aff/studio); nothing here decides money.
import { useEffect, useState, type ReactNode } from 'react';
import * as api from '@/lib/api';
import type { AffMe, User } from '@/lib/api';
import Bubbles from './partner/Bubbles';
import dynamic from 'next/dynamic';

const Studio = dynamic(() => import('./partner/Studio'), { loading: () => <div className="mt-3 h-[70vh] animate-pulse rounded-[22px] bg-paper" aria-label="Loading" /> });

export interface ShareItem { exam: string; short: string; name: string; price?: number; tests: number; logo: ReactNode; path: string }

const LEVELS = [
  { key: 'starter', name: 'Starter', rate: 20, at: 0, note: 'From your first sale' },
  { key: 'elite', name: 'Elite', rate: 30, at: 100, note: 'After 100 sales' },
  { key: 'super', name: 'Super Elite', rate: 35, at: 500, note: 'After 500 sales' },
  { key: 'legend', name: 'Legend', rate: 45, at: 1000, note: 'After 1,000 sales' },
] as const;
const TONE: Record<string, string> = {
  starter: 'bg-[#eef0f6] text-[#334155]',
  elite: 'bg-ink-soft text-ink-deep',
  super: 'bg-night text-paper',
  legend: 'bg-gold text-[#2b1c00]',
};
const rs = (n: number) => '₹' + (Number.isInteger(n) ? n.toLocaleString('en-IN') : n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export const when = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const STATUS: Record<string, [string, string]> = {
  pending: ['On hold', 'bg-[#fff4dc] text-[#8a5200]'],
  approved: ['Withdrawable', 'bg-pass-soft text-pass'],
  paid: ['Paid', 'bg-ink-soft text-ink'],
  reversed: ['Refunded', 'bg-omr-soft text-omr'],
  requested: ['Processing', 'bg-[#fff4dc] text-[#8a5200]'],
  rejected: ['Returned', 'bg-omr-soft text-omr'],
};
export const Pill = ({ s }: { s: string }) => <span className={`inline-flex rounded-full px-2 py-0.5 text-[0.75rem] font-bold ${STATUS[s]?.[1] ?? ''}`}>{STATUS[s]?.[0] ?? s}</span>;

export default function PartnerDashboard({ items }: { items: ShareItem[] }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [me, setMe] = useState<AffMe | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.me().then(setUser).catch(() => setUser(null));
    const on = (e: Event) => setUser((e as CustomEvent<User | null>).detail);
    window.addEventListener('sro:user', on);
    return () => window.removeEventListener('sro:user', on);
  }, []);
  useEffect(() => { if (user) api.affMe().then(setMe).catch((e) => setErr((e as Error).message)); else setMe(null); }, [user]);

  return (
    <>
      {!user && <Hero />}
      {!user && <Levels />}
      {user && !me && !err && <div className="mt-3 h-[70vh] animate-pulse rounded-[22px] bg-paper" aria-label="Loading" />}
      {err && <p className="mt-6 rounded-xl bg-omr-soft p-4 font-semibold text-omr" role="alert">{err}</p>}
      {user && me && <Studio me={me} setMe={setMe} />}
      {!user && <Promote items={items} />}
      {user ? <details className="mt-6 rounded-[20px] border border-line bg-paper px-4 py-3"><summary className="min-h-8 cursor-pointer font-semibold">How MockExam Partner works</summary><HowItWorks bare /></details> : <HowItWorks />}
    </>
  );
}

function Hero() {
  const row = (n: string, v: number, w = false) => (
    <li className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-3 py-2.5 ${w ? 'rounded-xl bg-omr-soft' : ''}`}>
      <span className="text-[0.84rem] font-semibold">{n}</span><b className="font-[family-name:var(--font-display)] tabular-nums">{v}</b>
      <Bubbles share={v / 100} color={w ? 'var(--color-omr)' : 'var(--color-ink)'} />
      {w && <span className="col-span-2 text-[0.78rem] font-semibold text-omr">People stop here. Post the price and answers to doubts.</span>}
    </li>
  );
  return (
    <header className="mt-2 grid items-center gap-6 rounded-[26px] bg-[linear-gradient(120deg,#fff3dc,#ffd9b0)] p-5 md:grid-cols-[1.15fr_1fr] md:p-9">
      <div>
        <p className="m-0 font-semibold text-[#8f3208]">MockExam Partner</p>
        <h1 className="m-0 mt-1.5 text-[1.5rem] font-[780] leading-[1.15] md:text-[2.5rem]">Share test series. Earn up to 45% on every sale.</h1>
        <p className="m-0 mt-3 max-w-[52ch] text-[0.98rem] leading-relaxed">Get your own short links, ready posters and daily questions for Instagram, Telegram and WhatsApp. See how far each visitor gets, and what to fix when they stop. You earn 20% from the first sale.</p>
        <button type="button" data-login="Sign in to get your partner link and start earning." className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-[#c94a12] px-5 font-bold text-paper hover:bg-[#ad3e0d]">Get my partner link, free</button>
      </div>
      <figure className="m-0 rounded-[20px] bg-paper p-3 shadow-[var(--shadow-lift)]">
        <figcaption className="px-3 pb-1 pt-1 text-[0.8rem] text-muted">Example: what a partner sees</figcaption>
        <ol className="m-0 list-none p-0">{row('Opened your link', 100)}{row('Tried a test', 45)}{row('Opened the buy page', 30)}{row('Reached payment', 6, true)}{row('Bought', 4)}</ol>
      </figure>
    </header>
  );
}

function Promote({ items }: { items: ShareItem[] }) {
  return (
    <section aria-labelledby="pr-h" className="mt-8">
      <h2 id="pr-h" className="m-0 text-[1.2rem] font-bold">What you can share</h2>
      <ul className="m-0 mt-3 grid list-none gap-3 p-0 md:grid-cols-2">
        {items.map((it) => (
          <li key={it.exam}><a href={it.path} className="flex min-h-[68px] items-center gap-3 rounded-[18px] border border-line bg-paper p-3.5 hover:border-[#b9c1dd]">{it.logo}<span className="min-w-0 flex-1"><b className="block truncate">{it.name}</b><span className="text-[0.82rem] text-muted">{it.short}{it.tests ? `, ${it.tests} tests` : ''}{it.price ? `, ${rs(it.price)}` : ''}</span></span></a></li>
        ))}
      </ul>
    </section>
  );
}

export function Levels({ current, sales = 0, compact = false, title = 'Partner levels', you = 'You', note }: { current?: string; sales?: number; compact?: boolean; title?: string; you?: string; note?: (at: number) => string }) {
  return (
    <section aria-labelledby="lv-h" className={compact ? '' : 'mt-6'}>
      <h2 id="lv-h" className="m-0 text-[1.2rem] font-bold">{title}</h2>
      <ol className={`m-0 mt-3 grid list-none grid-cols-2 gap-3 p-0 ${compact ? '' : 'md:grid-cols-4'}`}>
        {LEVELS.map((l) => {
          const on = current === l.key;
          const done = sales >= l.at;
          return (
            <li key={l.key} className={`relative rounded-[20px] border bg-paper p-4 ${on ? 'border-ink shadow-[var(--shadow-lift)]' : 'border-line'}`}>
              {on && <span className="absolute right-3 top-3 rounded-full bg-ink px-2 py-0.5 text-[0.7rem] font-bold text-paper">{you}</span>}
              <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.78rem] font-bold ${TONE[l.key]}`}>{l.name}</span>
              <b className="mt-2 block font-[family-name:var(--font-display)] text-[1.5rem] md:text-[2rem] leading-none">{l.rate}%</b>
              <span className={`mt-1 block text-[0.82rem] ${done ? 'text-pass' : 'text-muted'}`}>{note ? note(l.at) : l.note}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export interface PayWords { name: string; upi: string; pan: string; keep: string; noPan: string; none: string; save: string; saving: string; edit: string; safe: string }
export function PayoutForm({ me, setMe, w }: { me: AffMe; setMe: (m: AffMe) => void; w: PayWords }) {
  const [open, setOpen] = useState(!me.profile);
  const [f, setF] = useState({ name: me.profile?.name || '', upi: me.profile?.upi || '', pan: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { setMe(await api.affProfile(f)); setOpen(false); } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  if (!open) return (
    <div className="mt-4 rounded-2xl bg-[#f5f6fb] p-3 text-[0.88rem]">
      <b className="block">{me.profile?.name}</b>
      <span className="text-muted">{me.profile?.upi}{me.profile?.pan ? `, PAN ${me.profile.pan}` : `, ${w.none}`}</span>
      <button type="button" onClick={() => setOpen(true)} className="mt-1 block font-semibold text-ink">{w.edit}</button>
    </div>
  );
  const fld = 'mt-1 block min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-[0.95rem] outline-none focus:border-ink';
  return (
    <form onSubmit={save} className="mt-4 space-y-3 rounded-2xl bg-[#f5f6fb] p-3">
      <label className="block text-[0.85rem] font-semibold">{w.name}<input className={fld} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" required minLength={3} maxLength={100} /></label>
      <label className="block text-[0.85rem] font-semibold">{w.upi}<input className={fld} value={f.upi} onChange={(e) => setF({ ...f, upi: e.target.value.trim() })} placeholder="yourname@okaxis" inputMode="email" autoComplete="off" required /></label>
      <label className="block text-[0.85rem] font-semibold">{w.pan} <span className="font-normal text-muted">({me.profile?.hasPan ? `${me.profile.pan}: ${w.keep}` : w.noPan})</span><input className={`${fld} uppercase`} value={f.pan} onChange={(e) => setF({ ...f, pan: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) })} placeholder="ABCDE1234F" autoComplete="off" /></label>
      {err && <p className="m-0 text-[0.85rem] font-semibold text-omr" role="alert">{err}</p>}
      <button className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-ink bg-paper font-bold text-ink" disabled={busy}>{busy ? w.saving : w.save}</button>
      <p className="m-0 text-[0.75rem] text-muted">{w.safe}</p>
    </form>
  );
}

function HowItWorks({ bare = false }: { bare?: boolean }) {
  const qa: [string, string][] = [
    ['Who can become a partner?', 'Any student with a MockExam account. Sign in with Google and your partner link is ready — no form, no fee.'],
    ['What do I earn?', 'A share of every paid test series bought through your link: 20% as Starter, 30% as Elite (100+ sales), 35% as Super Elite (500+) and 45% as Legend (1,000+). Commission is worked out on the price without GST.'],
    ['When does a sale count?', 'When someone opens your link and buys within 30 days, or signs up through your link and buys within 30 days. Buying through your own link does not count. SRO Jeet plans do not earn commission.'],
    ['When can I withdraw?', 'Each sale is on hold for 7 days, then it becomes withdrawable. Withdraw any time once you have ₹500 or more. Money is sent to your UPI ID within 3 working days.'],
    ['Is TDS deducted?', 'As per income tax rules, TDS (2% with PAN, 20% without) is deducted once your commission in a financial year goes above ₹20,000. Add your PAN to keep it at 2%.'],
    ['Can I see who bought?', 'You see each buyer’s first two letters and part of their email, like “ra•••@gmail.com”. People who have not bought stay anonymous: you see how far they got, not who they are. Full emails and phone numbers are never shown.'],
    ['Why is a sale “being checked”?', 'If the buyer used the same phone or computer as you, our team looks at the sale before it unlocks. Buying for yourself does not earn commission.'],
    ['What if I change my UPI ID?', 'Withdrawals wait 24 hours after a change and you get an email, so nobody else can move your money.'],
    ['Do I have to say it is a partner link?', 'Yes. Advertising rules in India (ASCI) ask you to tell people when you earn from a link. Our ready messages and posters already carry “#ad”; please keep it.'],
  ];
  return (
    <section aria-labelledby="hw-h" className={bare ? '' : 'mt-8'}>
      <h2 id="hw-h" className={bare ? 'sr-only' : 'm-0 text-[1.2rem] font-bold'}>How MockExam Partner works</h2>
      <div className="mt-3 divide-y divide-line rounded-[22px] border border-line bg-paper">
        {qa.map(([q, a]) => (
          <details key={q} className="group px-5 py-4">
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-semibold">{q}<span aria-hidden="true" className="text-xl text-muted group-open:rotate-45">+</span></summary>
            <p className="m-0 mt-2 leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
