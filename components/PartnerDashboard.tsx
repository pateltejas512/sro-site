'use client';
// MockExam Partner. Signed out: the offer, levels and questions. Signed in: Partner Studio (components/partner/).
// Every number comes from the server (sro-api /aff/me and /aff/studio); nothing here decides money.
import { useEffect, useState, type ReactNode } from 'react';
import * as api from '@/lib/api';
import type { AffMe, User } from '@/lib/api';
import Bubbles from './partner/Bubbles';
import ReelDemo from './partner/ReelDemo';
import HowItWorks from './partner/HowItWorks';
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
      {!user && <Tour />}
      {!user && <Levels />}
      {user && !me && !err && <div className="mt-3 h-[70vh] animate-pulse rounded-[22px] bg-paper" aria-label="Loading" />}
      {err && <p className="mt-6 rounded-xl bg-omr-soft p-4 font-semibold text-omr" role="alert">{err}</p>}
      {user && me && <Studio me={me} setMe={setMe} />}
      {!user && <Promote items={items} />}
      {!user && <HowItWorks lang="en" />}
    </>
  );
}

function Hero() {
  return (
    <header className="mt-2 overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#fff3dc,#ffcf9e)] px-5 pt-6 md:grid md:grid-cols-[1.2fr_1fr] md:gap-6 md:px-10 md:pt-10">
      <div className="md:self-center md:pb-10">
        <p className="m-0 font-semibold text-[#8f3208]">MockExam Partner</p>
        <h1 className="m-0 mt-1.5 text-[1.7rem] font-[780] leading-[1.12] md:text-[2.9rem]">Share test series. Earn up to 45% on every sale.</h1>
        <p className="m-0 mt-3 max-w-[50ch] text-[1rem] leading-relaxed">Make a reel in one tap, run a live test for your group, and see where each buyer stops. You earn 20% from the first sale.</p>
        <button type="button" data-login="Sign in to get your partner link and start earning." className="mt-5 inline-flex min-h-[52px] items-center rounded-2xl bg-[#c94a12] px-6 text-[1.02rem] font-bold text-paper hover:bg-[#ad3e0d]">Get my partner link, free</button>
      </div>
      <figure className="mx-auto mb-0 mt-6 w-[230px] md:mt-0 md:w-[270px]"><ReelDemo /><figcaption className="sr-only">Example reel made by the tool: a question, a five second timer and the answer</figcaption></figure>
    </header>
  );
}

const Tick = ({ children }: { children: ReactNode }) => <li className="flex gap-2.5"><span aria-hidden="true" className="mt-[3px] grid size-5 shrink-0 place-items-center rounded-full bg-[#c94a12] text-paper"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg></span><span>{children}</span></li>;
function Tour() {
  const row = (n: string, v: number, w = false) => (
    <li className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-3 py-2.5 ${w ? 'rounded-xl bg-omr-soft' : ''}`}>
      <span className="text-[0.86rem] font-semibold">{n}</span><b className="font-[family-name:var(--font-display)] tabular-nums">{v}</b>
      <Bubbles share={v / 100} color={w ? 'var(--color-omr)' : 'var(--color-ink)'} /><span />
      {w && <span className="col-span-2 text-[0.8rem] font-semibold text-omr">People stop here. Post the price and answers to doubts.</span>}
    </li>
  );
  const board: [string, number, string][] = [['Asha', 10, '2:14'], ['Kiran', 9, '2:51'], ['Meet', 9, '3:05'], ['Jinal', 8, '2:40']];
  return (
    <section aria-labelledby="tour-h" className="mt-10">
      <h2 id="tour-h" className="m-0 text-[1.35rem] font-bold md:text-[1.8rem]">What you can do with it</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <article className="rounded-[24px] bg-[#e6f6f2] p-5 md:p-7">
          <h3 className="m-0 text-[1.2rem] font-bold">A live test for your own group</h3>
          <p className="m-0 mt-1.5 text-[0.95rem] leading-relaxed">Send one link. Members write their name, answer 5 to 20 real exam questions and see their rank. Each one can post a score card that brings the next player.</p>
          <ol className="m-0 mt-4 list-none divide-y divide-line rounded-[18px] bg-paper p-0 px-4" aria-label="Example board">{board.map(([n, s, t], i) => <li key={n} className="flex items-center gap-3 py-2.5 text-[0.94rem]"><span className={`grid size-8 place-items-center rounded-full text-[0.82rem] font-bold ${['bg-[#ffd35c] text-[#4a3200]', 'bg-[#d9dfea] text-[#2b3550]', 'bg-[#f0b98c] text-[#4d2408]'][i] ?? 'bg-[#f2f3f8] text-muted'}`}>{i + 1}</span><b className="flex-1">{n}</b><span className="tabular-nums"><b>{s}</b>/10</span><span className="w-10 text-right text-[0.84rem] tabular-nums text-muted">{t}</span></li>)}</ol>
        </article>
        <article className="rounded-[24px] bg-[#fff0e4] p-5 md:p-7">
          <h3 className="m-0 text-[1.2rem] font-bold">See where buyers stop</h3>
          <p className="m-0 mt-1.5 text-[0.95rem] leading-relaxed">Every step from your link to the payment, and what to post to fix the weak one.</p>
          <ol className="m-0 mt-4 list-none rounded-[18px] bg-paper p-1.5" aria-label="Example numbers">{row('Opened your link', 100)}{row('Tried a test', 45)}{row('Opened the buy page', 30)}{row('Reached payment', 6, true)}{row('Bought', 4)}</ol>
        </article>
        <article className="rounded-[24px] border border-line bg-paper p-5 md:col-span-2 md:p-7">
          <h3 className="m-0 text-[1.2rem] font-bold">Ready to post, in Gujarati, Hindi and English</h3>
          <ul className="m-0 mt-3 grid list-none gap-x-6 gap-y-3 p-0 text-[0.95rem] leading-snug sm:grid-cols-2 lg:grid-cols-3"><Tick>Reel videos with timer and sound, made on your phone</Tick><Tick>Story sets with space for Quiz and Link stickers</Tick><Tick>Posters with your page name and QR code</Tick><Tick>WhatsApp and Telegram messages, and Telegram quiz lines</Tick><Tick>Reel scripts with a teleprompter</Tick><Tick>Your own page for the Instagram bio</Tick></ul>
        </article>
      </div>
    </section>
  );
}

function Promote({ items }: { items: ShareItem[] }) {
  return (
    <section aria-labelledby="pr-h" className="mt-10">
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
    <section aria-labelledby="lv-h" className={compact ? '' : 'mt-10'}>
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
