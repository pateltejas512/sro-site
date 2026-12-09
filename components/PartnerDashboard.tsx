'use client';
// MockExam Partner dashboard. Signed out: the offer and the levels. Signed in: level and progress, money
// (pending / withdrawable / paid), one-tap links for every test series, sales (buyers masked) and payouts.
// Every number comes from the server (sro-api /aff/me); nothing here decides money.
import { useEffect, useState, type ReactNode } from 'react';
import * as api from '@/lib/api';
import type { AffMe, User } from '@/lib/api';
import { SITE } from '@/lib/site';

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
const when = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const STATUS: Record<string, [string, string]> = {
  pending: ['On hold', 'bg-[#fff4dc] text-[#8a5200]'],
  approved: ['Withdrawable', 'bg-pass-soft text-pass'],
  paid: ['Paid', 'bg-ink-soft text-ink'],
  reversed: ['Refunded', 'bg-omr-soft text-omr'],
  requested: ['Processing', 'bg-[#fff4dc] text-[#8a5200]'],
  rejected: ['Returned', 'bg-omr-soft text-omr'],
};
const Pill = ({ s }: { s: string }) => <span className={`inline-flex rounded-full px-2 py-0.5 text-[0.75rem] font-bold ${STATUS[s]?.[1] ?? ''}`}>{STATUS[s]?.[0] ?? s}</span>;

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
      <Hero signedIn={!!user} me={me} />
      {user === null && <Levels />}
      {user && !me && !err && <div className="mt-6 h-40 animate-pulse rounded-[22px] bg-paper" aria-label="Loading" />}
      {err && <p className="mt-6 rounded-xl bg-omr-soft p-4 font-semibold text-omr" role="alert">{err}</p>}
      {user && me && <Dashboard me={me} setMe={setMe} items={items} />}
      {user === null && <ShareList items={items} code="" />}
      <HowItWorks />
    </>
  );
}

function Hero({ signedIn, me }: { signedIn: boolean; me: AffMe | null }) {
  return (
    <header className="relative mt-2 overflow-hidden rounded-[26px] bg-night p-6 text-paper md:p-9">
      <div aria-hidden="true" className="absolute -right-24 -top-24 size-[340px] rounded-full border-[40px] border-white/5" />
      <div className="relative max-w-[640px]">
        <p className="m-0 font-semibold text-gold">MockExam Partner</p>
        <h1 className="m-0 mt-2 text-[1.35rem] font-[780] leading-[1.1] md:text-[2.6rem]">Share test series. Earn up to 45% on every sale.</h1>
        <p className="m-0 mt-3 text-[1rem] leading-relaxed text-white/80">Send your link to friends, coaching groups and Telegram channels. When someone buys a test series through it, you earn — {signedIn && me ? `${me.tier.rate}% right now` : '20% from the first sale'}, and more as you grow.</p>
        {!signedIn && (
          <button type="button" data-login="Sign in to get your partner link and start earning." className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-5 font-bold text-[#2b1c00] hover:brightness-105">Get my partner link — free</button>
        )}
      </div>
    </header>
  );
}

function Levels({ current, sales = 0, compact = false }: { current?: string; sales?: number; compact?: boolean }) {
  return (
    <section aria-labelledby="lv-h" className={compact ? '' : 'mt-6'}>
      <h2 id="lv-h" className="m-0 text-[1.2rem] font-bold">Partner levels</h2>
      <ol className={`m-0 mt-3 grid list-none grid-cols-2 gap-3 p-0 ${compact ? '' : 'md:grid-cols-4'}`}>
        {LEVELS.map((l) => {
          const on = current === l.key;
          const done = sales >= l.at;
          return (
            <li key={l.key} className={`relative rounded-[20px] border bg-paper p-4 ${on ? 'border-ink shadow-[var(--shadow-lift)]' : 'border-line'}`}>
              {on && <span className="absolute right-3 top-3 rounded-full bg-ink px-2 py-0.5 text-[0.7rem] font-bold text-paper">You</span>}
              <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.78rem] font-bold ${TONE[l.key]}`}>{l.name}</span>
              <b className="mt-2 block font-[family-name:var(--font-display)] text-[1.5rem] md:text-[2rem] leading-none">{l.rate}%</b>
              <span className={`mt-1 block text-[0.82rem] ${done ? 'text-pass' : 'text-muted'}`}>{l.note}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Dashboard({ me, setMe, items }: { me: AffMe; setMe: (m: AffMe) => void; items: ShareItem[] }) {
  const t = me.totals;
  const next = me.next;
  const pct = next ? Math.min(100, Math.round((100 * (t.sales - (me.tier.from ?? 0))) / Math.max(1, (next.at ?? 0) - (me.tier.from ?? 0)))) : 100;
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const withdraw = async () => {
    setBusy(true); setMsg('');
    try { setMe(await api.affWithdraw()); setMsg('Withdrawal requested. It reaches your UPI within 3 working days.'); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  };
  if (me.blocked) return <p className="mt-6 rounded-xl bg-omr-soft p-4 font-semibold text-omr">Your partner account is on hold. Please contact support.</p>;
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="min-w-0 space-y-6">
        {/* level + progress */}
        <section className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-6" aria-labelledby="lvl-h">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`inline-flex rounded-full px-3 py-1 text-[0.85rem] font-bold ${TONE[me.tier.key]}`}>{me.tier.name}</span>
            <h2 id="lvl-h" className="m-0 text-[1.15rem] font-bold">You earn {me.tier.rate}% on every test series sale</h2>
          </div>
          {next ? (
            <>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#eceef5]"><span className="block h-full rounded-full bg-ink" style={{ width: `${Math.max(3, pct)}%` }} /></div>
              <p className="m-0 mt-2 text-[0.92rem] text-muted"><b className="text-text">{next.left} more {next.left === 1 ? 'sale' : 'sales'}</b> to become <b className="text-text">{next.name}</b> and earn <b className="text-text">{next.rate}%</b>.</p>
            </>
          ) : <p className="m-0 mt-3 font-semibold text-pass">Top level reached. Thank you for growing MockExam.</p>}
        </section>

        {/* money */}
        <section aria-label="Earnings" className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Withdrawable', rs(t.available), 'ready to withdraw', 'bg-night text-paper', 'text-gold'],
            ['On hold', rs(t.pending), `unlocks after ${me.hold} days`, 'bg-paper', ''],
            ['Paid to you', rs(t.paid + t.processing), t.processing ? `${rs(t.processing)} processing` : 'by UPI', 'bg-paper', ''],
            ['Sales', t.sales.toLocaleString('en-IN'), `${t.clicks.toLocaleString('en-IN')} link visits`, 'bg-paper', ''],
          ].map(([l, v, s, bg, vc]) => (
            <div key={l} className={`rounded-[20px] p-4 shadow-[var(--shadow-lift)] ${bg}`}>
              <span className={`text-[0.82rem] font-semibold ${bg.includes('night') ? 'text-white/75' : 'text-muted'}`}>{l}</span>
              <b className={`mt-1 block font-[family-name:var(--font-display)] text-[1.55rem] leading-tight ${vc}`}>{v}</b>
              <span className={`text-[0.78rem] ${bg.includes('night') ? 'text-white/70' : 'text-muted'}`}>{s}</span>
            </div>
          ))}
        </section>

        <ShareList items={items} code={me.code} />

        {/* sales */}
        <section className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]" aria-labelledby="sl-h">
          <h2 id="sl-h" className="m-0 text-[1.1rem] font-bold">Your sales</h2>
          {me.sales.length ? (
            <ul className="m-0 mt-3 list-none divide-y divide-line p-0">
              {me.sales.map((x, i) => (
                <li key={i} className="flex items-center gap-3 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink-soft font-bold text-ink">{x.buyer.slice(0, 1)}</span>
                  <span className="min-w-0 flex-1"><b className="block truncate text-[0.95rem]">{x.title}</b><span className="text-[0.82rem] text-muted">{x.buyer} · {when(x.at)} · {rs(x.amount)} · {x.rate}%</span></span>
                  <span className="text-right"><b className="block text-pass">+{rs(x.commission)}</b><Pill s={x.status} /></span>
                </li>
              ))}
            </ul>
          ) : <p className="m-0 mt-2 text-muted">No sales yet. Share a link above — your first sale shows here the moment it happens.</p>}
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <section className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]" aria-labelledby="wd-h">
          <h2 id="wd-h" className="m-0 text-[1.05rem] font-bold">Withdraw to UPI</h2>
          <p className="m-0 mt-1 text-[0.88rem] text-muted">From {rs(me.min)}. Paid within 3 working days{me.gst ? '. Commission is on the price without GST' : ''}.</p>
          <button type="button" onClick={withdraw} disabled={!me.canWithdraw || busy} className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-ink font-bold text-paper disabled:cursor-not-allowed disabled:bg-[#e3e6ef] disabled:text-[#4a5470]">
            {busy ? 'Requesting…' : me.open ? 'Withdrawal in process' : `Withdraw ${rs(me.totals.available)}`}
          </button>
          {!me.canWithdraw && !me.open && <p className="m-0 mt-2 text-[0.82rem] text-muted">{!me.profile ? 'Add your UPI details below first.' : me.totals.available < me.min ? `${rs(Math.max(0, me.min - me.totals.available))} more to reach ${rs(me.min)}.` : ''}</p>}
          {msg && <p className="m-0 mt-2 text-[0.88rem] font-semibold" role="status">{msg}</p>}
          <PayoutForm me={me} setMe={setMe} />
        </section>
        {me.payouts.length > 0 && (
          <section className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]" aria-labelledby="po-h">
            <h2 id="po-h" className="m-0 text-[1.05rem] font-bold">Withdrawals</h2>
            <ul className="m-0 mt-2 list-none divide-y divide-line p-0">
              {me.payouts.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 py-2.5 text-[0.9rem]">
                  <span><b>{rs(p.net)}</b>{p.tds ? <span className="block text-[0.78rem] text-muted">{rs(p.gross)} − TDS {rs(p.tds)}</span> : null}<span className="block text-[0.78rem] text-muted">{when(p.paidAt || p.at)}{p.utr ? ` · UTR ${p.utr}` : ''}</span></span>
                  <Pill s={p.status} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <Levels current={me.tier.key} sales={t.sales} compact />
      </aside>
    </div>
  );
}

function PayoutForm({ me, setMe }: { me: AffMe; setMe: (m: AffMe) => void }) {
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
      <span className="text-muted">{me.profile?.upi}{me.profile?.pan ? ` · PAN ${me.profile.pan}` : ' · no PAN'}</span>
      <button type="button" onClick={() => setOpen(true)} className="mt-1 block font-semibold text-ink">Edit payout details</button>
    </div>
  );
  const fld = 'mt-1 block min-h-11 w-full rounded-xl border border-line bg-paper px-3 text-[0.95rem] outline-none focus:border-ink';
  return (
    <form onSubmit={save} className="mt-4 space-y-3 rounded-2xl bg-[#f5f6fb] p-3">
      <label className="block text-[0.85rem] font-semibold">Name as on your bank account<input className={fld} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" required minLength={3} maxLength={100} /></label>
      <label className="block text-[0.85rem] font-semibold">UPI ID<input className={fld} value={f.upi} onChange={(e) => setF({ ...f, upi: e.target.value.trim() })} placeholder="yourname@okaxis" inputMode="email" autoComplete="off" required /></label>
      <label className="block text-[0.85rem] font-semibold">PAN <span className="font-normal text-muted">({me.profile?.hasPan ? `saved ${me.profile.pan} — leave empty to keep` : 'without PAN, TDS is 20% instead of 2%'})</span><input className={`${fld} uppercase`} value={f.pan} onChange={(e) => setF({ ...f, pan: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) })} placeholder="ABCDE1234F" autoComplete="off" /></label>
      {err && <p className="m-0 text-[0.85rem] font-semibold text-omr" role="alert">{err}</p>}
      <button className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-ink bg-paper font-bold text-ink" disabled={busy}>{busy ? 'Saving…' : 'Save payout details'}</button>
      <p className="m-0 text-[0.75rem] text-muted">Only you and the MockExam accounts team can see these details.</p>
    </form>
  );
}

function ShareList({ items, code }: { items: ShareItem[]; code: string }) {
  const [copied, setCopied] = useState('');
  const url = (p: string, ch: string) => `${SITE.url}${p}?${new URLSearchParams({ ...(code ? { ref: code } : {}), utm_source: ch, utm_medium: 'partner' })}`;
  const copy = async (p: string) => { try { await navigator.clipboard.writeText(url(p, 'copy')); setCopied(p); setTimeout(() => setCopied(''), 1800); } catch {} };
  return (
    <section aria-labelledby="sh-h" className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="sh-h" className="m-0 text-[1.1rem] font-bold">Your links</h2>
        {code ? <span className="text-[0.85rem] text-muted">Partner code <b className="rounded-md bg-ink-soft px-1.5 py-0.5 font-mono text-ink">{code}</b></span> : <span className="text-[0.85rem] text-muted">Sign in to add your partner code to every link</span>}
      </div>
      <ul className="m-0 mt-3 grid list-none gap-3 p-0 md:grid-cols-2">
        {items.map((it) => (
          <li key={it.exam} className="flex flex-col gap-3 rounded-[18px] border border-line p-3.5">
            <div className="flex items-center gap-3">
              {it.logo}
              <div className="min-w-0 flex-1"><b className="block truncate">{it.name}</b><span className="text-[0.82rem] text-muted">{it.short} · {it.tests} tests{it.price ? ` · ${rs(it.price)}` : ''}</span></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a className="inline-flex min-h-10 items-center rounded-xl bg-[#0e7a3e] px-3 text-[0.85rem] font-bold text-paper" target="_blank" rel="noopener" href={'https://wa.me/?text=' + encodeURIComponent(`${it.name} — ${it.tests} mock tests with solutions & All-India rank 👇\n${url(it.path, 'whatsapp')}`)}>WhatsApp</a>
              <a className="inline-flex min-h-10 items-center rounded-xl bg-[#1673a8] px-3 text-[0.85rem] font-bold text-paper" target="_blank" rel="noopener" href={'https://t.me/share/url?url=' + encodeURIComponent(url(it.path, 'telegram')) + '&text=' + encodeURIComponent(`${it.name} — ${it.tests} mock tests`)}>Telegram</a>
              <button type="button" onClick={() => copy(it.path)} className="inline-flex min-h-10 items-center rounded-xl border border-line px-3 text-[0.85rem] font-bold">{copied === it.path ? '✓ Copied' : 'Copy link'}</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HowItWorks() {
  const qa: [string, string][] = [
    ['Who can become a partner?', 'Any student with a MockExam account. Sign in with Google and your partner link is ready — no form, no fee.'],
    ['What do I earn?', 'A share of every paid test series bought through your link: 20% as Starter, 30% as Elite (100+ sales), 35% as Super Elite (500+) and 45% as Legend (1,000+). Commission is worked out on the price without GST.'],
    ['When does a sale count?', 'When someone opens your link and buys within 30 days, or signs up through your link and buys within 30 days. Buying through your own link does not count. SRO Jeet plans do not earn commission.'],
    ['When can I withdraw?', 'Each sale is on hold for 7 days, then it becomes withdrawable. Withdraw any time once you have ₹500 or more. Money is sent to your UPI ID within 3 working days.'],
    ['Is TDS deducted?', 'As per income tax rules, TDS (2% with PAN, 20% without) is deducted once your commission in a financial year goes above ₹20,000. Add your PAN to keep it at 2%.'],
    ['Can I see who bought?', 'You see each sale with the buyer’s first two letters and initial (like “Ra**** P.”). Email and phone numbers of buyers are never shown, to protect students’ privacy.'],
  ];
  return (
    <section aria-labelledby="hw-h" className="mt-8">
      <h2 id="hw-h" className="m-0 text-[1.2rem] font-bold">How MockExam Partner works</h2>
      <div className="mt-3 divide-y divide-line rounded-[22px] bg-paper shadow-[var(--shadow-lift)]">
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
