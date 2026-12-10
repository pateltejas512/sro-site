'use client';
// End of the result: every try of this paper — marks, right/wrong, change — each one opens its own full analysis.
// All-India rank is always the first try's (server rule); later tries show improvement only.
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import { attempts } from '@/lib/local';

type Try = { score: number; when: string; first: boolean; right?: number; wrong?: number; seconds?: number; token?: string };

const day = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ''));
const sign = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '±') + num(Math.abs(n));
const mins = (s?: number) => (s ? `${Math.max(1, Math.round(s / 60))} min` : '');

/** Oldest first. This device's log (works signed out); replaced by the account's history when that knows more. */
function fromLocal(key: string): Try[] {
  return attempts().filter((a) => a.key === key).sort((a, b) => a.at - b.at).map((a, i) => ({
    score: a.score, when: new Date(a.at + 19800e3).toISOString().slice(0, 10), first: i === 0, right: a.right, wrong: a.wrong, seconds: a.seconds,
    token: a.ans ? `l${a.at}` : undefined,
  }));
}

export default function AttemptHistory({ paperKey, max, signedIn, ranked, viewing }: { paperKey: string; max: number; signedIn: boolean; ranked: boolean; viewing?: string }) {
  const [tries, setTries] = useState<Try[]>([]);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const local = fromLocal(paperKey);
    setTries(local);
    if (!signedIn) return;
    let live = true;
    api.myProgress().then((p) => {
      const h = p?.papers.find((x) => x.key === paperKey)?.history;
      if (!live || !h || h.length < local.length) return;
      setTries([...h].reverse().map(([score, when, first, id, right, wrong, seconds]) => ({ score, when, first: !!first, right, wrong, seconds, token: id ? `s${id}` : undefined })));
    }).catch(() => {});
    return () => { live = false; };
  }, [paperKey, signedIn, ranked]);

  if (tries.length < 2) return null;
  const first = tries.find((t) => t.first) ?? tries[0];
  const last = tries[tries.length - 1];
  const best = tries.reduce((b, t) => (t.score > b.score ? t : b), tries[0]);
  const top = Math.max(max, best.score, 1);
  const gain = last.score - first.score;
  const path = typeof window !== 'undefined' ? location.pathname : '';
  const shown = viewing ? tries.findIndex((t) => t.token === viewing) : tries.length - 1;

  return (
    <section className="rs-card ah" aria-labelledby="ah-h" data-no-att="">
      <button type="button" className="ah-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <h3 id="ah-h" className="rs-h">Your attempts · {tries.length} tries</h3>
          <span className="rs-sub">Every try of this paper. Tap a try to open its full analysis.</span>
        </span>
        <span className="ah-chev" aria-hidden="true">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <>
          <div className="ah-sum">
            <div><span>First try</span><b className="nums">{num(first.score)}</b><small>counts for rank</small></div>
            <div><span>Best</span><b className="nums">{num(best.score)}</b><small>try {tries.indexOf(best) + 1}</small></div>
            <div className={gain > 0 ? 'up' : gain < 0 ? 'down' : ''}><span>Since try 1</span><b className="nums">{sign(gain)}</b><small>marks</small></div>
          </div>

          <ol className="ah-list">
            {tries.map((t, i) => {
              const prev = i ? t.score - tries[i - 1].score : 0;
              const row = (
                <>
                  <span className="ah-n">Try {i + 1}{t.first && <em>Rank</em>}</span>
                  <span className="ah-mid">
                    <span className="ah-bar"><i style={{ width: `${Math.max(3, (Math.max(t.score, 0) / top) * 100)}%` }} /></span>
                    <small>{day(t.when)}{t.right != null ? ` · ${t.right} right · ${t.wrong} wrong` : ''}{t.seconds ? ` · ${mins(t.seconds)}` : ''}</small>
                  </span>
                  <span className="ah-score"><b className="nums">{num(t.score)}</b>{i > 0 && <small className={prev > 0 ? 'up' : prev < 0 ? 'down' : ''}>{sign(prev)}</small>}</span>
                  <span className="ah-go" aria-hidden="true">{i === shown ? 'Viewing' : t.token ? 'Analysis ›' : ''}</span>
                </>
              );
              return (
                <li key={i} className={i === shown ? 'is-now' : ''}>
                  {t.token && i !== shown
                    ? <a href={i === tries.length - 1 && viewing ? path : `${path}?review=${t.token}`} aria-label={`Open the analysis of try ${i + 1}`}>{row}</a>
                    : <div>{row}</div>}
                </li>
              );
            })}
          </ol>
          <p className="ah-note">All-India rank is decided by your <b>first try ({num(first.score)})</b> only — the same rule for every student. Re-attempts show how much you improved.</p>
        </>
      )}
    </section>
  );
}
