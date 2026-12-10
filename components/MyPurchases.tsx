'use client';
// Home, top: what this student bought, how far they got and the next test — so a buyer never hunts for "My purchases".
import { useEffect, useMemo, useState } from 'react';
import * as api from '@/lib/api';
import { attempts } from '@/lib/local';
import { BUNDLES, bundleById } from '@/lib/bundles';
import BoardLogo, { type LogoBoard } from '@/components/BoardLogo';
import { asset } from '@/components/I3D';

type Index = Record<string, { short: string; logo?: LogoBoard; t: [string, string, string, string][] }>;
type Card = {
  key: string; title: string; till: string; open: string; logo?: LogoBoard;
  total: number; done: number; last?: { title: string; when: number; score?: string }; next?: { title: string; url: string };
};

const examOf = (url: string) => url.match(/\/(?:pyq|test-series)\/([a-z0-9-]+)\//)?.[1] ?? '';
const fmt = (d: string) => (d >= '2099' ? 'No expiry' : `Till ${new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`);
const ago = (t: number) => {
  const d = Math.floor((Date.now() - t) / 864e5);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

/** The batch a purchase line is about (server sends its title), so a Tier 1 buyer sees Tier 1 tests only. */
const bundleOf = (title: string, exam: string) => BUNDLES.find((b) => b.exam === exam && (b.name === title || b.short === title || title.includes(b.name)));

function build(acc: api.Access, prog: api.Progress | null, idx: Index): Card[] {
  const taken = new Map<string, { when: number; score?: string }>();
  for (const p of prog?.papers ?? []) taken.set(p.key, { when: Date.parse(p.last) || 0, score: p.lastScore != null ? String(p.lastScore) : undefined });
  for (const a of attempts()) {
    const k = a.key;
    const prev = taken.get(k);
    if (!prev || a.at > prev.when) taken.set(k, { when: a.at, score: `${a.score}/${a.total}` });
  }
  const seen = new Set<string>();
  const cards: Card[] = [];
  for (const it of acc.items ?? []) {
    if (it.kind === 'jeet') continue; // SRO Jeet opens everything: shown as one card below
    const exam = examOf(it.url);
    const ex = idx[exam];
    if (seen.has(it.kind + it.url + it.title)) continue;
    seen.add(it.kind + it.url + it.title);
    if (!ex) { cards.push({ key: it.kind + it.url + it.title, title: it.title, till: it.until, open: it.url, total: 0, done: 0 }); continue; }
    let tests = ex.t;
    if (it.kind === 'bundle') {
      const b = bundleOf(it.title, exam) ?? (acc.bundles ? Object.keys(acc.bundles).map(bundleById).find((x) => x?.exam === exam) : undefined);
      if (b && !b.examWide) tests = ex.t.filter((t) => !t[3] || (b.series as string[]).includes(t[3]));
    } else if (it.kind === 'mock') {
      tests = ex.t.filter((t) => t[2] === it.url);
      if (!tests.length) tests = ex.t.filter((t) => it.url.startsWith(t[2]));
    }
    if (!tests.length) { cards.push({ key: it.kind + it.url + it.title, title: it.title, till: it.until, open: it.url, logo: ex.logo, total: 0, done: 0 }); continue; }
    const done = tests.filter((t) => taken.has(t[0]));
    const lastT = done.map((t) => ({ t, x: taken.get(t[0])! })).sort((a, b) => b.x.when - a.x.when)[0];
    const nextT = tests.find((t) => !taken.has(t[0]));
    cards.push({
      key: it.kind + it.url + it.title, title: it.title, till: it.until, open: it.url, logo: ex.logo,
      total: tests.length, done: done.length,
      last: lastT ? { title: lastT.t[1], when: lastT.x.when, score: lastT.x.score } : undefined,
      next: nextT ? { title: nextT[1], url: nextT[2] } : lastT ? { title: lastT.t[1], url: lastT.t[2] } : undefined,
    });
  }
  return cards;
}

/** My purchases, with progress and the next test. acc / prog come from the page (My study already loads them). */
export default function MyPurchases({ acc, prog }: { acc: api.Access | null; prog: api.Progress | null }) {
  const [idx, setIdx] = useState<Index | null>(null);
  const items = (acc?.items ?? []).filter((i) => i.kind !== 'jeet');
  const jeetItem = (acc?.items ?? []).find((i) => i.kind === 'jeet');
  const jeet = jeetItem ? jeetItem.until : null;
  useEffect(() => {
    if (!items.length || idx) return;
    fetch(asset('/tests-index.json')).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((d: Index) => setIdx(d));
  }, [items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const cards = useMemo(() => (acc && idx ? build(acc, prog, idx) : null), [acc, prog, idx]);

  if (!items.length && !jeet) return null;
  if (items.length && !cards) return <div className="h-40 animate-pulse rounded-[18px] bg-paper" aria-label="Loading your purchases" />;

  return (
    <section aria-labelledby="mytests-h" className="mytests">
      <div className="mytests-head">
        <h2 id="mytests-h">My purchases</h2>
      </div>
      <ul className="mytests-row">
        {(cards ?? []).map((c) => {
          const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
          return (
            <li key={c.key} className="myt-card">
              <div className="myt-top">
                {c.logo ? <BoardLogo board={c.logo} size={40} /> : null}
                <div className="myt-name">
                  <b>{c.title}</b>
                  <small>{fmt(c.till)}</small>
                </div>
              </div>
              {c.total > 0 && <div className="myt-prog" aria-label={`${c.done} of ${c.total} tests done`}>
                <div className="progress"><i style={{ width: `${Math.max(pct, c.done ? 3 : 0)}%` }} /></div>
                <span className="nums"><b>{c.done}</b>/{c.total} attended</span>
              </div>}
              {c.total > 0 && <p className="myt-last">
                {c.last ? <>Last: <b>{c.last.title}</b>{c.last.score ? ` · ${c.last.score}` : ''} · {ago(c.last.when)}</> : 'Not started yet — begin with the first test.'}
              </p>}
              <div className="myt-actions">
                {c.next && <a className="btn btn-primary btn-sm" href={c.next.url}><span>{c.done ? 'Next' : 'Start'}: {c.next.title}</span></a>}
                <a className="btn btn-ghost btn-sm" href={c.open}>All tests</a>
              </div>
            </li>
          );
        })}
        {jeet && (
          <li className="myt-card mt-jeet">
            <div className="myt-top">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset('/i3d/crown.webp')} width={40} height={40} alt="" />
              <div className="myt-name"><b>SRO Jeet</b><small>{fmt(jeet)}</small></div>
            </div>
            <p className="myt-last">All PYQ solutions, real exam mode and All-India rank — every exam.</p>
            <div className="myt-actions">
              <a className="btn btn-primary btn-sm" href="/pyq/">Open papers</a>
              <a className="btn btn-ghost btn-sm" href="/my/">My study</a>
            </div>
          </li>
        )}
      </ul>
    </section>
  );
}
