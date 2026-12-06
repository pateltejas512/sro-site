'use client';
// Sarkari updates: jobs, results, admit cards, answer keys. Static HTML carries the build-time posts (for Google);
// on the live site the browser refreshes each tab from same-origin /wp-json, so a new post shows within minutes.
import { useEffect, useState } from 'react';
import type { Board, BoardKey, Post } from '@/lib/wp';
import { BOARDS, toPosts, wpQuery } from '@/lib/wp';
import { SITE } from '@/lib/site';

const TABS: BoardKey[] = ['jobs', 'results', 'admit', 'keys'];
const NEW_DAYS = 4;
const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const isNew = (d: string) => (Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5 <= NEW_DAYS;

export default function UpdatesBoard({ initial }: { initial: Board }) {
  const [tab, setTab] = useState<BoardKey>('jobs');
  const [board, setBoard] = useState(initial);
  useEffect(() => {
    const h = location.hostname.replace(/^www\./, '');
    if (h !== SITE.host && h !== 'sarkariresultout.com') return;
    TABS.forEach((k) => {
      const b = BOARDS.find((x) => x.key === k)!;
      fetch(wpQuery(b.cat)).then((r) => (r.ok ? r.json() : Promise.reject())).then((rows) => {
        const posts = toPosts(rows, location.origin);
        if (posts.length) setBoard((s) => ({ ...s, [k]: posts }));
      }).catch(() => {});
    });
  }, []);
  const meta = BOARDS.find((b) => b.key === tab)!;
  const list: Post[] = board[tab] ?? [];

  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-paper">
      <div role="tablist" aria-label="Update type" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-3 pt-3">
        {TABS.map((k) => {
          const b = BOARDS.find((x) => x.key === k)!;
          const on = k === tab;
          return (
            <button key={k} type="button" role="tab" aria-selected={on} aria-controls="upd-panel" id={`upd-${k}`} onClick={() => setTab(k)}
              className={`min-h-11 shrink-0 border-b-[3px] px-3 text-[0.95rem] font-semibold ${on ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-text'}`}>
              {b.label}
            </button>
          );
        })}
      </div>
      <div id="upd-panel" role="tabpanel" aria-labelledby={`upd-${tab}`}><ul className="m-0 list-none p-0">
        {list.slice(0, 7).map((p) => (
          <li key={p.u} className="border-b border-line last:border-0">
            <a href={p.u} className="flex items-start gap-3 px-4 py-3.5 hover:bg-ink-soft/40">
              <span className="min-w-0 flex-1 text-[0.97rem] font-medium leading-snug text-text">{p.t}</span>
              {isNew(p.d)
                ? <span className="shrink-0 rounded-md bg-omr px-1.5 py-0.5 text-[0.75rem] font-bold text-paper">NEW</span>
                : <span className="shrink-0 text-sm text-muted">{fmt(p.d)}</span>}
            </a>
          </li>
        ))}
        {!list.length && <li className="px-4 py-6 text-muted">Nothing new in {meta.label.toLowerCase()} this week.</li>}
      </ul></div>
      <a href={`/category/${meta.slug}/`} className="flex min-h-12 items-center justify-center border-t border-line font-semibold text-ink hover:bg-ink-soft/40">
        All {meta.label.toLowerCase()}
      </a>
    </div>
  );
}
