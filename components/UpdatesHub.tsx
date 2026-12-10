'use client';
// Sarkari updates hub (/updates/): jobs, results, admit cards, answer keys, syllabus and admissions on one screen.
// Static HTML carries the build-time posts (for Google); on the live site each list refreshes from same-origin
// /wp-json so a new post shows within minutes. Filters: Gujarat / All-India and a search box.
import { useEffect, useMemo, useState } from 'react';
import type { Board, BoardKey, Post } from '@/lib/wp';
import { BOARDS, isGujarat, toPosts, wpQuery } from '@/lib/wp';
import { SITE } from '@/lib/site';
import { asset } from './I3D';

const ORDER: BoardKey[] = ['jobs', 'results', 'admit', 'keys', 'syllabus', 'admission'];
const TONE: Record<BoardKey, { bar: string; chip: string; art: string }> = {
  jobs: { bar: 'from-[#1c2a74] to-[#4453e0]', chip: 'bg-ink-soft text-ink', art: 'megaphone' },
  results: { bar: 'from-[#0a7a4f] to-[#13925f]', chip: 'bg-pass-soft text-pass', art: 'trophy2' },
  admit: { bar: 'from-[#d42a45] to-[#df3d58]', chip: 'bg-omr-soft text-omr', art: 'ticket' },
  keys: { bar: 'from-[#c25e00] to-[#d9700a]', chip: 'bg-peach text-[#9a4a00]', art: 'key' },
  syllabus: { bar: 'from-[#6a35e8] to-[#7a48ee]', chip: 'bg-lilac text-[#5b2fd0]', art: 'books2' },
  admission: { bar: 'from-[#0b6fa8] to-[#1584c4]', chip: 'bg-sky text-[#14508a]', art: 'gradcap' },
};
const NEW_DAYS = 4;
const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const isNew = (d: string) => (Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5 <= NEW_DAYS;

export default function UpdatesHub({ initial }: { initial: Board }) {
  const [board, setBoard] = useState(initial);
  const [scope, setScope] = useState<'all' | 'gj' | 'in'>('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    const h = location.hostname.replace(/^www\./, '');
    if (h !== SITE.host && h !== 'sarkariresultout.com') return;
    ORDER.forEach((k) => {
      const b = BOARDS.find((x) => x.key === k)!;
      fetch(wpQuery(b.cat, 12)).then((r) => (r.ok ? r.json() : Promise.reject())).then((rows) => {
        const posts = toPosts(rows, location.origin);
        if (posts.length) setBoard((s) => ({ ...s, [k]: posts }));
      }).catch(() => {});
    });
  }, []);

  const lists = useMemo(() => {
    const t = q.trim().toLowerCase();
    const keep = (p: Post) => (scope === 'all' || (scope === 'gj' ? isGujarat(p) : !isGujarat(p))) && (!t || p.t.toLowerCase().includes(t));
    return Object.fromEntries(ORDER.map((k) => [k, (board[k] ?? []).filter(keep)])) as Record<BoardKey, Post[]>;
  }, [board, scope, q]);
  const fresh = ORDER.reduce((n, k) => n + (board[k] ?? []).filter((p) => isNew(p.d)).length, 0);

  return (
    <>
      {/* jump chips + filters — stay on top while scrolling */}
      <div className="sticky top-[60px] z-20 -mx-4 border-b border-line bg-[#f5f6fb]/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
        <nav aria-label="Update types" className="no-scrollbar flex gap-2 overflow-x-auto">
          {ORDER.map((k) => {
            const b = BOARDS.find((x) => x.key === k)!;
            return (
              <a key={k} href={`#${k}`} className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-paper px-3 text-[0.88rem] font-semibold text-text hover:border-ink/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(`/i3d/${TONE[k].art}.webp`)} alt="" width={20} height={20} />{b.label}
                <span className={`rounded-md px-1.5 text-[0.72rem] font-bold ${TONE[k].chip}`}>{lists[k].length}</span>
              </a>
            );
          })}
        </nav>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Region" className="flex rounded-xl bg-paper p-1 ring-1 ring-line">
            {([['all', 'All'], ['gj', 'Gujarat'], ['in', 'All-India']] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={scope === k} onClick={() => setScope(k)}
                className={`min-h-9 rounded-lg px-3 text-[0.88rem] font-semibold ${scope === k ? 'bg-ink text-paper' : 'text-muted hover:text-text'}`}>{l}</button>
            ))}
          </div>
          <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-paper px-3 ring-1 ring-line focus-within:ring-2 focus-within:ring-ink md:max-w-[360px]">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" className="text-muted"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="sr-only">Search updates</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search — GSSSB, Talati, Police, SSC…" className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-muted" />
          </label>
          {fresh > 0 && <span className="text-[0.85rem] font-semibold text-omr">{fresh} new this week</span>}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ORDER.map((k) => {
          const b = BOARDS.find((x) => x.key === k)!;
          const list = lists[k];
          return (
            <section key={k} id={k} aria-labelledby={`h-${k}`} className="scroll-mt-40 overflow-hidden rounded-[22px] bg-paper shadow-[var(--shadow-lift)] md:scroll-mt-24">
              <div className={`flex items-center gap-3 bg-gradient-to-r ${TONE[k].bar} px-4 py-3 text-paper`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(`/i3d/${TONE[k].art}.webp`)} alt="" width={34} height={34} />
                <h2 id={`h-${k}`} className="m-0 flex-1 text-[1.15rem] font-bold">{b.label}</h2>
                <span className="rounded-full bg-[rgba(0,0,0,.22)] px-2 py-0.5 text-[0.8rem] font-bold">{list.length}</span>
              </div>
              <ul className="m-0 list-none p-0">
                {list.slice(0, 10).map((p) => (
                  <li key={p.u} className="border-b border-line last:border-0">
                    <a href={p.u} className="flex items-start gap-3 px-4 py-3 hover:bg-ink-soft/40">
                      <span className="min-w-0 flex-1 text-[0.95rem] font-medium leading-snug text-text">
                        {p.t}
                        {isGujarat(p) && <span className="ml-1.5 inline-block rounded bg-[#fff3d1] px-1 align-middle text-[0.74rem] font-bold text-[#8a5a00]">GUJ</span>}
                      </span>
                      {isNew(p.d)
                        ? <span className="shrink-0 rounded-md bg-omr px-1.5 py-0.5 text-[0.72rem] font-bold text-paper">NEW</span>
                        : <time dateTime={p.d} className="shrink-0 text-[0.82rem] text-muted">{fmt(p.d)}</time>}
                    </a>
                  </li>
                ))}
                {!list.length && <li className="px-4 py-6 text-muted">{q || scope !== 'all' ? 'Nothing matches this filter.' : `No ${b.label.toLowerCase()} posted this week.`}</li>}
              </ul>
              <a href={`/category/${b.slug}/`} className="flex min-h-12 items-center justify-center border-t border-line font-semibold text-ink hover:bg-ink-soft/40">All {b.label.toLowerCase()}</a>
            </section>
          );
        })}
      </div>
    </>
  );
}
