'use client';
// "My study": the page a student lands on after buying. Everything they own with one tap to start, what to do next,
// every test they took with All-India rank, revision due, bookmarks, purchases and payments.
// Server data: sro-api /me + /me/progress, SRO Studio /me/access (only this student's rows). Device data: lib/local.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import * as api from '@/lib/api';
import type { Access, Progress, User } from '@/lib/api';
import { active } from './Account';
import { bookmarks, dueCount, recent, type Bookmark, type Recent } from '@/lib/local';
import { bundleById } from '@/lib/bundles';
import I3D from './I3D';

export interface PaperRef { t: string; u: string; e: string }
export interface ExamRef { slug: string; short: string; name: string; papers: number; mocks: number; logo: ReactNode }

const day = (s?: string | null) => (s ? new Date(s.length === 10 ? s + 'T00:00:00' : s.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const rs = (n: number) => '₹' + n.toLocaleString('en-IN');
const mins = (s: number) => `${Math.round(s / 60)} min`;
const daysLeft = (d?: string | null) => (d ? Math.ceil((new Date(d + 'T23:59:59').getTime() - Date.now()) / 864e5) : 0);

export default function StudyHub({ index, exams, topics = {} }: { index: Record<string, PaperRef>; exams: ExamRef[]; topics?: Record<string, string> }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [acc, setAcc] = useState<Access | null>(null);
  const [prog, setProg] = useState<Progress | null>(null);
  const [local, setLocal] = useState<{ rc: Recent[]; bm: Bookmark[]; due: number }>({ rc: [], bm: [], due: 0 });
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    setLocal({ rc: recent().slice(0, 4), bm: bookmarks().slice(0, 8), due: dueCount() });
    api.me().then((u) => setUser(u)).catch(() => setUser(null));
    const on = (e: Event) => setUser((e as CustomEvent<User | null>).detail);
    window.addEventListener('sro:user', on);
    return () => window.removeEventListener('sro:user', on);
  }, []);
  useEffect(() => {
    if (user === undefined) return;
    if (!user) { setBusy(false); return; }
    Promise.all([api.myAccess(), api.myProgress()]).then(([a, p]) => { setAcc(a); setProg(p); setBusy(false); });
  }, [user]);

  const owned = useMemo(() => exams.map((e) => ({ ...e, pyq: api.ownedUntil(acc, 'pyq', e.slug), series: api.ownedUntil(acc, 'exam', e.slug) || Object.entries(acc?.bundles ?? {}).find(([id, till]) => bundleById(id)?.exam === e.slug && till >= new Date().toISOString().slice(0, 10))?.[1] || null })).filter((e) => e.pyq || e.series), [acc, exams]);

  if (user === undefined || (user && busy)) return <div className="mt-4 h-48 animate-pulse rounded-[22px] bg-paper" aria-label="Loading" />;
  if (!user) return (
    <section className="mt-4 flex flex-col items-start gap-3 rounded-[22px] bg-paper p-6 shadow-[var(--shadow-lift)] md:flex-row md:items-center">
      <div className="grow"><h2 className="m-0 text-[1.2rem] font-bold">Sign in to open your tests and papers</h2><p className="m-0 mt-1 text-muted">Use Continue with Google with the same Gmail you used to buy. Your purchases, ranks and progress appear here on every device.</p></div>
      <button type="button" data-login="Sign in to open your tests and papers." className="inline-flex min-h-12 items-center rounded-xl bg-ink px-5 font-bold text-paper">Sign in</button>
    </section>
  );

  const jeet = active(user);
  const left = daysLeft(user.planUntil);
  const st = prog?.stats;
  const tests = (prog?.papers ?? []).filter((p) => !p.key.endsWith('/preview'));
  const last = tests[0];
  const ref = (k: string): PaperRef => index[k] || { t: k.replace(/^mock\//, '').split('/').pop()!.replace(/-/g, ' '), u: k.startsWith('mock/') ? `/test-series/${k.split('/').slice(1).join('/')}/` : `/pyq/${k}/`, e: '' };
  const testUrl = (k: string) => `${ref(k).u}test/`;

  return (
    <div className="mt-4 space-y-6">
      {/* who + plan */}
      <section className="relative overflow-hidden rounded-[24px] border border-[#e6e9f5] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-6">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(420px_200px_at_0%_0%,rgba(255,186,200,.45),transparent_65%),radial-gradient(460px_220px_at_100%_0%,rgba(186,202,255,.6),transparent_62%)]" />
        <div className="relative flex flex-wrap items-center gap-4">
          <span className={`grid size-14 shrink-0 place-items-center rounded-2xl text-[1.3rem] font-bold shadow-sm ${jeet ? 'bg-gold text-[#2b1c00]' : 'bg-ink-soft text-ink'}`} aria-hidden="true">{(user.name || 'S').trim().charAt(0).toUpperCase()}</span>
          <div className="min-w-0 grow">
            <h2 className="m-0 truncate text-[1.15rem] font-bold text-[#15226b] md:text-[1.35rem]">{user.name || 'Student'}</h2>
            <p className="m-0 truncate text-[0.85rem] text-muted">{user.email || (user.phone ? '+91 ' + user.phone : '')}</p>
          </div>
          {jeet ? (
            <div className="flex w-full items-center gap-3 rounded-2xl border border-[#f2d48a] bg-[#fff8e6] p-3 md:w-auto">
              <I3D name="crown2" size={34} />
              <span><b className="block text-[0.95rem] text-[#8a5a00]">SRO Jeet</b><span className="text-[0.8rem] text-muted">Active till {day(user.planUntil)}</span></span>
              {left <= 15 && <a href="/jeet/#plans" className="ml-auto rounded-xl bg-gold px-3 py-2 text-[0.82rem] font-bold text-[#2b1c00]">Renew · {left} days left</a>}
            </div>
          ) : <a href="/jeet/" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold px-4 font-bold text-[#2b1c00]"><I3D name="crown2" size={22} /> Get SRO Jeet</a>}
        </div>
      </section>

      {/* numbers */}
      <section aria-label="Your numbers" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ['Tests taken', st ? String(st.tests) : '0', st ? `${st.papers} different papers` : 'start your first'],
          ['Questions solved', st ? st.questions.toLocaleString('en-IN') : '0', 'in tests'],
          ['Accuracy', st?.accuracy != null ? `${st.accuracy}%` : '—', 'right ÷ attempted'],
          ['Streak', st ? `${st.streak} day${st.streak === 1 ? '' : 's'}` : '0 days', st ? `${st.days} active days` : 'one test a day'],
        ].map(([l, v, s], i) => (
          <div key={l} className="flex flex-col items-start gap-2 rounded-[20px] bg-paper p-3.5 shadow-[var(--shadow-lift)] md:flex-row md:gap-3 md:p-4">
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${['bg-lilac', 'bg-sky', 'bg-mint', 'bg-peach'][i]}`}><I3D name={['memo', 'books2', 'bullseye', 'fire'][i]} size={28} /></span>
            <span className="min-w-0"><span className="block text-[0.78rem] font-semibold text-muted">{l}</span><b className="block font-[family-name:var(--font-display)] text-[1.25rem] leading-tight md:text-[1.5rem]">{v}</b><span className="block text-[0.74rem] text-muted">{s}</span></span>
          </div>
        ))}
      </section>

      {/* next step */}
      <section className="grid gap-3 md:grid-cols-2">
        {last ? (
          <div className="rounded-[22px] border border-[#dfe4f5] bg-gradient-to-br from-[#eef1ff] to-[#f8f9ff] p-5">
            <p className="m-0 text-[0.85rem] font-semibold text-[#2f3bdb]">Pick up where you left</p>
            <b className="mt-1 block text-[1.05rem]">{ref(last.key).t}</b>
            <p className="m-0 mt-1 text-[0.88rem] text-muted">Last score {last.lastScore} · {day(last.last)}{last.rank ? ` · first attempt rank ${last.rank} of ${last.of}` : ''}</p>
            <div className="mt-3 flex flex-wrap gap-2"><a className="inline-flex min-h-11 items-center rounded-xl bg-gold px-4 font-bold text-[#2b1c00]" href={ref(last.key).u}>Review answers</a><a className="inline-flex min-h-11 items-center rounded-xl border border-[#c9d0ea] bg-paper px-4 font-bold text-[#15226b]" href={testUrl(last.key)}>Re-attempt</a></div>
          </div>
        ) : (
          <div className="rounded-[22px] border border-[#dfe4f5] bg-gradient-to-br from-[#eef1ff] to-[#f8f9ff] p-5">
            <p className="m-0 text-[0.85rem] font-semibold text-[#2f3bdb]">Start here</p>
            <b className="mt-1 block text-[1.05rem]">Take your first full paper in real exam mode</b>
            <p className="m-0 mt-1 text-[0.88rem] text-muted">Timer, palette and negative marking, then your All-India rank.</p>
            <a className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-gold px-4 font-bold text-[#2b1c00]" href={owned[0] ? `/pyq/${owned[0].slug}/` : '/pyq/'}>Choose a paper</a>
          </div>
        )}
        <a href="/revise/" className="flex items-center gap-4 rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)] hover:text-ink">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink-soft text-[1.12rem] md:text-[1.3rem] font-bold text-ink">{local.due}</span>
          <span className="grow"><b className="block">My revision</b><span className="text-[0.88rem] text-muted">{local.due ? `${local.due} question${local.due > 1 ? 's' : ''} you got wrong are due today` : 'Questions you get wrong come back here on a schedule'}</span></span>
          <span aria-hidden="true" className="text-muted">›</span>
        </a>
      </section>

      {/* library */}
      {/* topics to work on (server: weakest topics weighted by how often they come) */}
      {prog?.weak && prog.weak.length > 0 && (
        <section aria-labelledby="weak-h" className="overflow-hidden rounded-[22px] bg-paper shadow-[var(--shadow-lift)]">
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#fff0f0] via-[#fff6ea] to-[#eef1ff] px-5 py-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-paper shadow-sm"><I3D name="target" size={30} /></span>
            <span><h2 id="weak-h" className="m-0 text-[1.05rem] font-bold md:text-[1.15rem]">Topics to work on</h2>
            <span className="text-[0.82rem] text-muted">From your recent tests: where you lose the most marks</span></span>
          </div>
          <ul className="m-0 grid list-none gap-3 p-4 md:grid-cols-2 md:p-5">
            {prog.weak.map((w, i) => {
              const pct = w.accuracy ?? 0;
              const href = topics[w.topic.toLowerCase()];
              return (
                <li key={w.topic} className="rounded-2xl border border-line bg-paper p-3.5 transition-shadow hover:shadow-[var(--shadow-lift)]">
                  <div className="flex items-center justify-between gap-3">
                    <b className="flex min-w-0 items-center gap-2"><span className={`grid size-6 shrink-0 place-items-center rounded-lg text-[0.75rem] text-paper ${pct < 50 ? 'bg-[#e04f3a]' : 'bg-[#f2a516]'}`}>{i + 1}</span><span className="truncate">{w.topic}</span></b>
                    <span className={`shrink-0 text-[0.85rem] font-bold ${pct < 50 ? 'text-[#b42318]' : 'text-[#a15c00]'}`}>{w.accuracy === null ? 'Skipped' : `${pct}% right`}</span>
                  </div>
                  <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-[#eef0f6]"><span className={`block h-full rounded-full ${pct < 50 ? 'bg-[#e04f3a]' : 'bg-[#f2a516]'}`} style={{ width: `${Math.max(4, pct)}%` }} /></span>
                  <div className="mt-2 flex items-center justify-between gap-3 text-[0.8rem] text-muted">
                    <span>{w.right}/{w.seen} right · {w.lost} marks lost</span>
                    {href && <a href={href} className="shrink-0 rounded-lg bg-ink-soft px-2.5 py-1 font-bold text-ink">Practise</a>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="lib-h">
        <h2 id="lib-h" className="m-0 text-[1.2rem] font-bold">My library</h2>
        {owned.length ? (
          <ul className="m-0 mt-3 grid list-none gap-2.5 p-0 md:grid-cols-2 lg:grid-cols-3">
            {owned.map((e) => (
              <li key={e.slug} className="flex items-center gap-3 rounded-[18px] border border-line bg-paper p-3">
                <span className="shrink-0 [&_img]:size-10 [&_svg]:size-10">{e.logo}</span>
                <div className="min-w-0 grow"><b className="block truncate">{e.short}</b><span className="block truncate text-[0.8rem] text-muted">{[e.pyq && `${e.papers} paper${e.papers === 1 ? '' : 's'}`, e.series && `${e.mocks} mock${e.mocks === 1 ? '' : 's'}`].filter(Boolean).join(' · ')} · till {day((e.pyq || e.series) as string)}</span></div>
                <div className="flex shrink-0 flex-col gap-1.5">
                  {e.pyq && <a className="inline-flex min-h-9 items-center justify-center rounded-lg bg-ink px-3 text-[0.82rem] font-bold text-paper" href={`/pyq/${e.slug}/`}>Papers</a>}
                  {e.series && <a className="inline-flex min-h-9 items-center justify-center rounded-lg bg-gold px-3 text-[0.82rem] font-bold text-[#2b1c00]" href={`/test-series/${e.slug}/#mock-h`}>Mocks</a>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-3 rounded-[20px] border border-dashed border-line bg-paper p-5">
            <p className="m-0 text-muted">Nothing bought on this account yet{user.email ? <> (<b className="text-text">{user.email}</b>)</> : null}. If you bought with another Gmail, sign in with that one.</p>
            <div className="mt-3 flex flex-wrap gap-2"><a className="inline-flex min-h-10 items-center rounded-xl bg-gold px-4 font-bold text-[#2b1c00]" href="/jeet/">See SRO Jeet</a><a className="inline-flex min-h-10 items-center rounded-xl border border-line px-4 font-bold" href="/test-series/">Mock test series</a></div>
          </div>
        )}
        {(acc?.items?.length || acc?.old?.length) ? (
          <details className="mt-3 rounded-[20px] bg-paper px-4 py-3 shadow-[var(--shadow-lift)]">
            <summary className="cursor-pointer font-semibold">Every purchase ({(acc?.items?.length || 0) + (acc?.old?.length || 0)})</summary>
            <ul className="m-0 mt-2 list-none divide-y divide-line p-0">
              {acc?.items?.map((it) => <li key={it.kind + it.url} className="flex items-center gap-3 py-2.5"><span className="grow"><b className="block">{it.title}</b><span className="text-[0.8rem] text-muted">Active till {day(it.until)}</span></span><a className="inline-flex min-h-9 items-center rounded-lg bg-ink px-3 text-[0.85rem] font-bold text-paper" href={it.kind === 'mock' ? it.url + 'test/' : it.url}>{it.kind === 'mock' ? 'Start' : 'Open'}</a></li>)}
              {acc?.old?.map((it) => <li key={'o' + it.url + it.title} className={`flex items-center gap-3 py-2.5 ${it.active ? '' : 'opacity-60'}`}><span className="grow"><b className="block">{it.title}</b><span className="text-[0.8rem] text-muted">{it.active ? (it.until ? `Active till ${day(it.until)}` : 'No expiry') : `Ended ${day(it.until)}`} · bought {day(it.date)}</span></span><a className="inline-flex min-h-9 items-center rounded-lg border border-line px-3 text-[0.85rem] font-bold" href={it.url}>Open</a></li>)}
            </ul>
          </details>
        ) : null}
      </section>

      {/* tests */}
      <section aria-labelledby="tst-h" className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]">
        <h2 id="tst-h" className="m-0 text-[1.15rem] font-bold">My tests and ranks</h2>
        {tests.length ? (
          <ul className="m-0 mt-3 list-none divide-y divide-line p-0">
            {tests.map((p) => {
              const r = ref(p.key);
              const acc2 = p.correct + p.wrong ? Math.round((100 * p.correct) / (p.correct + p.wrong)) : 0;
              return (
                <li key={p.key} className="grid gap-2.5 py-3 md:grid-cols-[1fr_auto] md:items-center">
                  <div className="min-w-0">
                    <a className="line-clamp-2 font-bold hover:text-ink md:line-clamp-1" href={r.u}>{r.t}</a>
                    <span className="text-[0.82rem] text-muted">{r.e ? `${r.e} · ` : ''}best {p.best} · {acc2}% accuracy · {mins(p.seconds)} · {p.attempts} attempt{p.attempts > 1 ? 's' : ''} · {day(p.last)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.rank ? <span className="mr-auto whitespace-nowrap rounded-lg bg-ink-soft px-2 py-1 text-[0.78rem] font-bold text-ink">Rank {p.rank.toLocaleString('en-IN')} / {p.of?.toLocaleString('en-IN')} · {p.percentile}%ile</span> : null}
                    <a className="inline-flex min-h-9 items-center rounded-lg border border-line px-3 text-[0.85rem] font-bold" href={r.u}>Review</a>
                    <a className="inline-flex min-h-9 items-center rounded-lg bg-ink px-3 text-[0.85rem] font-bold text-paper" href={`${r.u}test/`}>Retake</a>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <p className="m-0 mt-2 text-muted">Take any paper or mock test in real exam mode. Your score, All-India rank and percentile appear here on every device.</p>}
      </section>

      {/* device lists */}
      {(local.rc.length > 0 || local.bm.length > 0) && (
        <section className="grid gap-3 md:grid-cols-2">
          {local.rc.length > 0 && <div className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]"><h2 className="m-0 text-[1.05rem] font-bold">Practice in progress</h2><ul className="m-0 mt-2 list-none divide-y divide-line p-0">{local.rc.map((r) => <li key={r.url}><a className="flex min-h-11 items-center justify-between gap-2 py-2 hover:text-ink" href={r.url}><span className="truncate">{r.title}</span><span className="shrink-0 rounded-md bg-ink-soft px-1.5 text-[0.78rem] font-bold text-ink">{r.done}/{r.total}</span></a></li>)}</ul></div>}
          {local.bm.length > 0 && <div className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]"><h2 className="m-0 text-[1.05rem] font-bold">Saved questions</h2><ul className="m-0 mt-2 list-none divide-y divide-line p-0">{local.bm.map((b) => <li key={b.id}><a className="flex min-h-11 items-center justify-between gap-2 py-2 hover:text-ink" href={b.url}><span className="truncate">{b.text}</span><span className="shrink-0 text-[0.78rem] text-muted">{b.topic}</span></a></li>)}</ul></div>}
        </section>
      )}

      {/* payments + partner */}
      <section className="grid gap-3 md:grid-cols-2">
        {acc?.orders?.length ? (
          <details className="rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)]">
            <summary className="cursor-pointer font-bold">Payments ({acc.orders.length})</summary>
            <ul className="m-0 mt-2 list-none divide-y divide-line p-0">{acc.orders.map((o) => <li key={o.payment + o.date} className="flex justify-between gap-3 py-2 text-[0.9rem]"><span className="min-w-0"><span className="block truncate">{o.title}</span><span className="text-[0.75rem] text-muted">{o.payment}</span></span><span className="shrink-0 text-right"><b>{rs(o.amount)}</b><span className="block text-[0.75rem] text-muted">{day(o.date)}</span></span></li>)}</ul>
          </details>
        ) : <div />}
        <a href="/partner/" className="flex items-center gap-4 rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)] hover:text-ink">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold text-[1.1rem] font-bold text-[#2b1c00]">%</span>
          <span className="grow"><b className="block">Earn up to 45% as a Partner</b><span className="text-[0.88rem] text-muted">Share test series with friends, get paid to your UPI.</span></span>
          <span aria-hidden="true" className="text-muted">›</span>
        </a>
      </section>

      <p className="text-center"><button type="button" className="text-[0.9rem] font-semibold text-muted underline" onClick={async () => { try { await api.logout(); } catch {} api.emitUser(null); location.href = '/'; }}>Log out</button></p>
    </div>
  );
}
