'use client';
// Building blocks of the test result screen (TestEngine): rank + leaderboard data, share bar, leaderboard,
// interactive accuracy chart, chapter bars, time and attempt bars. Mobile first: nothing here may be wider than
// the phone, every row truncates instead of wrapping into columns.
import { useEffect, useMemo, useRef, useState } from 'react';
import * as api from '@/lib/api';
import { SITE } from '@/lib/site';

export type Rank = { rank: number; total: number; percentile: number | null } | null;
export type Board = Awaited<ReturnType<typeof api.leaderboard>>;

/** Submits the first attempt once the student is signed in (server re-scores it), then loads the leaderboard. */
export function useRankAndBoard(paperKey: string, answers: Record<string, string>, seconds: number, enabled: boolean) {
  const [user, setUser] = useState<api.User | null | undefined>(undefined);
  const [rank, setRank] = useState<Rank>(null);
  const [err, setErr] = useState('');
  const [board, setBoard] = useState<Board | null>(null);
  const sent = useRef(false);
  useEffect(() => {
    api.me().then(setUser);
    const on = (e: Event) => setUser((e as CustomEvent<api.User | null>).detail);
    window.addEventListener('sro:user', on);
    return () => window.removeEventListener('sro:user', on);
  }, []);
  useEffect(() => {
    if (!enabled || !user || sent.current) return;
    sent.current = true;
    if (api.DEMO) { setRank({ rank: 7, total: 10, percentile: 33.3 }); return; }
    api.submitAttempt({ paperKey, answers, seconds }).then(setRank).catch((e) => setErr((e as Error).message));
  }, [enabled, user, paperKey, answers, seconds]);
  // public board for everyone; reloaded after this student's own attempt is ranked (adds "me")
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    api.leaderboard(paperKey).then((b) => { if (live) setBoard(b); }).catch(() => {});
    return () => { live = false; };
  }, [enabled, paperKey, rank]);
  return { user, rank, err, board };
}

/* ---------- icons (simple glyphs, brand colours) ---------- */
const WA = () => (<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#25d366" /><path fill="#fff" d="M12 5.6a6.3 6.3 0 0 0-5.4 9.6l-.8 2.9 3-.8A6.3 6.3 0 1 0 12 5.6zm3.6 8.8c-.2.4-.9.8-1.3.8-.3 0-.7.1-2.3-.6-1.9-.8-3.1-2.8-3.2-2.9-.1-.1-.8-1-.8-2s.5-1.4.7-1.6c.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.4c0 .1.1.3 0 .4l-.2.4-.3.3c-.1.1-.2.2-.1.4.1.2.6 1 1.3 1.6.9.8 1.6 1 1.8 1.1.2.1.3.1.4-.1l.6-.7c.1-.2.3-.2.4-.1l1.3.6c.2.1.3.1.4.2 0 .1 0 .5-.2.9z" /></svg>);
const TG = () => (<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#229ed9" /><path fill="#fff" d="M5.5 11.7l10.8-4.2c.5-.2.9.1.8.8l-1.8 8.6c-.1.6-.5.8-1 .5l-2.8-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-2.9 5.2-4.7c.2-.2 0-.3-.3-.1l-6.5 4.1-2.8-.9c-.6-.2-.6-.6.2-.9z" /></svg>);
const ShareIc = () => (<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#2f3bdb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" /></svg>);
const Redo = () => (<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#8a5a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></svg>);

/** Score card image (1080×1350, light blue-gold) shared through the phone's share sheet, or saved where sharing files is not possible. */
async function cardImage(o: { title: string; score: number; total: number; right: number; wrong: number; acc: number; rank?: Rank }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, 1080, 1350); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#eef2ff'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
  const glow = g.createRadialGradient(980, 60, 10, 980, 60, 620); glow.addColorStop(0, 'rgba(242,176,30,.35)'); glow.addColorStop(1, 'rgba(242,176,30,0)'); g.fillStyle = glow; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = '#15226b'; g.font = '800 46px system-ui, sans-serif'; g.fillText(SITE.name, 80, 120);
  g.fillStyle = '#f2a91e'; g.fillRect(80, 146, 120, 8);
  g.fillStyle = '#0e1a44'; g.font = '800 58px system-ui, sans-serif';
  let line = '', y = 260; for (const w of o.title.split(' ')) { if (g.measureText(line + w).width > 920) { g.fillText(line.trim(), 80, y); line = ''; y += 70; } line += w + ' '; } g.fillText(line.trim(), 80, y);
  g.fillStyle = '#2f3bdb'; g.font = '900 220px system-ui, sans-serif'; const sc = o.score.toFixed(o.score % 1 ? 2 : 0); g.fillText(sc, 80, y + 290);
  const w0 = g.measureText(sc).width; g.fillStyle = '#5a6684'; g.font = '700 64px system-ui, sans-serif'; g.fillText(`/ ${o.total}`, 100 + w0, y + 290);
  const chips: [string, string, string][] = [[`${o.right} correct`, '#e8f8ef', '#0f7a43'], [`${o.wrong} wrong`, '#fdecec', '#b42318'], [`${Math.round(o.acc)}% accuracy`, '#eef1ff', '#2f3bdb']];
  let x = 80; g.font = '800 40px system-ui, sans-serif';
  for (const [t, b, f] of chips) { const wd = g.measureText(t).width + 56; g.fillStyle = b; g.beginPath(); g.roundRect(x, y + 360, wd, 76, 38); g.fill(); g.fillStyle = f; g.fillText(t, x + 28, y + 412); x += wd + 18; }
  if (o.rank) { g.fillStyle = '#0e1a44'; g.font = '800 64px system-ui, sans-serif'; g.fillText(`Rank #${o.rank.rank} of ${o.rank.total}`, 80, y + 560); }
  g.fillStyle = '#15226b'; g.beginPath(); g.roundRect(80, 1130, 920, 130, 34); g.fill();
  g.fillStyle = '#ffd36b'; g.font = '800 46px system-ui, sans-serif'; g.fillText('Can you beat my score?', 130, 1192); g.fillStyle = '#fff'; g.font = '600 36px system-ui, sans-serif'; g.fillText(SITE.host, 130, 1240);
  return new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
}

export function ShareBar({ text, url, card, onRetry }: { text: string; url: string; card: Parameters<typeof cardImage>[0]; onRetry: () => void }) {
  const [busy, setBusy] = useState(false);
  const shareCard = async () => {
    setBusy(true);
    try {
      const b = await cardImage(card);
      if (!b) return;
      const f = new File([b], 'my-score.png', { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.share && nav.canShare?.({ files: [f] })) { await nav.share({ files: [f], text, url }); return; }
      if (nav.share) { await nav.share({ text, url }); return; }
      const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = 'my-score.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    } catch { /* the student closed the share sheet */ } finally { setBusy(false); }
  };
  return (
    <div className="rs-share" role="group" aria-label="Share your result">
      <a className="rs-sh" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener nofollow"><WA /><span>WhatsApp</span></a>
      <a className="rs-sh" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener nofollow"><TG /><span>Telegram</span></a>
      <button type="button" className="rs-sh" onClick={shareCard} disabled={busy}><ShareIc /><span>{busy ? 'Making…' : 'Score card'}</span></button>
      <button type="button" className="rs-sh" onClick={onRetry}><Redo /><span>Re-attempt</span></button>
    </div>
  );
}

const fmtS = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`);
const medal = (r: number) => (r === 1 ? 'rs-g1' : r === 2 ? 'rs-g2' : r === 3 ? 'rs-g3' : '');

/** All-India leaderboard for this paper: you vs topper vs average, where you stand in the score spread, top 10. */
export function Leaderboard({ board, rank, user, myScore, max, noRank, err }: { board: Board | null; rank: Rank; user: api.User | null | undefined; myScore: number; max: number; noRank?: string; err?: string }) {
  if (noRank) return (<section className="rs-card rs-lb"><h3 className="rs-h">All-India leaderboard</h3><p className="rs-muted">{noRank}</p></section>);
  const total = board?.total ?? 0;
  const st = board?.stats;
  const me = board?.me ?? (rank ? { rank: rank.rank, score: myScore, percentile: rank.percentile ?? 0, name: 'You', seconds: 0 } : null);
  const top = st?.top ?? myScore;
  const avg = st?.avg ?? null;
  const scale = Math.max(1, max, top, myScore);
  const dist = board?.dist?.length === 10 ? board.dist : null;
  const dmax = dist ? Math.max(1, ...dist) : 1;
  const myBand = Math.max(0, Math.min(9, Math.floor((myScore * 10) / Math.max(1, max))));
  const rows = board?.rows ?? [];
  const inTop = me && rows.some((r) => r.rank === me.rank && Math.abs(r.score - me.score) < 1e-6);
  return (
    <section className="rs-card rs-lb" aria-labelledby="lb-h">
      <div className="rs-lb-head">
        <h3 id="lb-h" className="rs-h">All-India leaderboard</h3>
        <span className="rs-pill">{total ? `${total.toLocaleString('en-IN')} student${total > 1 ? 's' : ''}` : 'Live'}</span>
      </div>
      {me ? (
        <div className="rs-me">
          <div><span>Your rank</span><b>#{me.rank}<small> / {Math.max(total, me.rank)}</small></b></div>
          <div><span>Percentile</span><b>{me.percentile ?? '—'}</b></div>
          <div><span>Better than</span><b>{total > 1 ? `${Math.max(0, total - me.rank)}` : '—'}<small> students</small></b></div>
        </div>
      ) : user === null ? (
        <div className="rs-signin"><p>Sign in to get your All-India rank — your answers are re-checked on our server and ranked against every student who took this paper.</p><button type="button" className="rs-btn" data-login="Sign in to see your All-India rank for this paper.">Sign in to see my rank</button></div>
      ) : (
        <p className="rs-muted">{err || 'Calculating your rank…'}</p>
      )}
      {st && (
        <div className="rs-vs" role="img" aria-label={`You ${myScore}, topper ${top}, average ${avg ?? '—'} out of ${max}`}>
          {([['You', myScore, 'me'], ['Topper', top, 'top'], ['Average', avg ?? 0, 'avg']] as const).map(([l, v, c]) => (
            <div key={l} className={`rs-vs-row vs-${c}`}><span>{l}</span><i><em style={{ width: `${Math.max(2, (Math.max(0, v) / scale) * 100)}%` }} /></i><b>{v.toFixed(v % 1 ? 2 : 0)}</b></div>
          ))}
        </div>
      )}
      {dist && total > 2 && (
        <div className="rs-dist">
          <div className="rs-dist-bars" role="img" aria-label="How many students scored in each band">
            {dist.map((n, i) => (<div key={i} className={i === myBand ? 'is-me' : ''}><i style={{ height: `${Math.max(4, (n / dmax) * 100)}%` }} />{i === myBand && <span>You</span>}</div>))}
          </div>
          <div className="rs-dist-x"><span>0</span><span>{Math.round(max / 2)}</span><span>{max}</span></div>
        </div>
      )}
      {rows.length > 0 ? (
        <ol className="rs-rows">
          {rows.slice(0, 10).map((r, i) => {
            const mine = !!me && r.rank === me.rank && Math.abs(r.score - me.score) < 1e-6 && board?.me != null;
            return (
              <li key={i} className={mine ? 'is-me' : ''}>
                <span className={`rs-rk ${medal(r.rank)}`}>{r.rank}</span>
                <span className="rs-av" aria-hidden="true">{r.name.slice(0, 1)}</span>
                <span className="rs-nm">{r.name}{mine && <em>You</em>}</span>
                <span className="rs-sc"><b>{r.score.toFixed(r.score % 1 ? 2 : 0)}</b>{r.seconds ? <small>{fmtS(r.seconds)}</small> : null}</span>
              </li>
            );
          })}
          {me && board?.me && !inTop && (
            <li className="is-me rs-gap"><span className="rs-rk">{me.rank}</span><span className="rs-av" aria-hidden="true">{me.name.slice(0, 1)}</span><span className="rs-nm">{me.name}<em>You</em></span><span className="rs-sc"><b>{me.score.toFixed(me.score % 1 ? 2 : 0)}</b></span></li>
          )}
        </ol>
      ) : (
        <p className="rs-muted">{total ? '' : 'You are among the first to take this paper — ranks fill in as more students submit. Share it with friends to compete.'}</p>
      )}
    </section>
  );
}

/** Accuracy per block of questions: tap a column to see the numbers behind it. */
export function TrendBars({ pts }: { pts: { x: string; y: number | null; att: number; ok: number; secs: number; n: number }[] }) {
  const firstSeen = Math.max(0, pts.findIndex((p) => p.y !== null));
  const [sel, setSel] = useState(firstSeen);
  const p = pts[sel] ?? pts[0];
  return (
    <div className="rs-trend">
      <div className="rs-tr-cols" role="listbox" aria-label="Accuracy by question block">
        {pts.map((q, i) => (
          <button key={q.x} type="button" role="option" aria-selected={i === sel} className={`${i === sel ? 'is-on' : ''}${q.y === null ? ' is-none' : ''}`} onClick={() => setSel(i)}>
            <span className="rs-tr-v">{q.y === null ? '–' : `${Math.round(q.y)}%`}</span>
            <i><em style={{ height: `${q.y === null ? 0 : Math.max(4, q.y)}%`, background: q.y === null ? undefined : q.y >= 60 ? '#16a34a' : q.y >= 35 ? '#f2a91e' : '#ef4444' }} /></i>
            <span className="rs-tr-x">{q.x.replace(/^Q/, '')}</span>
          </button>
        ))}
      </div>
      {p && (
        <div className="rs-tr-info" aria-live="polite">
          <b>Questions {p.x.replace(/^Q/, '')}</b>
          {p.att ? <span>{p.att} of {p.n} attempted · {p.ok} correct · {Math.round(p.y ?? 0)}% accuracy · {Math.round(p.secs / Math.max(1, p.att))}s per question</span> : <span>Not attempted — {p.n} questions you can still win marks on.</span>}
        </div>
      )}
    </div>
  );
}

export function ChapterBars({ rows }: { rows: { name: string; n: number; r: number; w: number; acc: number | null }[] }) {
  const sorted = useMemo(() => [...rows].sort((a, b) => (a.acc === null ? 1 : 0) - (b.acc === null ? 1 : 0) || (a.acc ?? 0) - (b.acc ?? 0) || b.n - a.n), [rows]);
  const [all, setAll] = useState(false);
  const list = all ? sorted : sorted.slice(0, 6);
  return (
    <div className="rs-chap">
      {list.map((c) => (
        <div key={c.name} className="rs-ch">
          <div className="rs-ch-t"><span>{c.name}</span><b>{c.r}/{c.n}</b><em>{c.acc === null ? 'Not tried' : `${Math.round(c.acc)}%`}</em></div>
          <i><em className="k-ok" style={{ width: `${(c.r / c.n) * 100}%` }} /><em className="k-bad" style={{ width: `${(c.w / c.n) * 100}%` }} /></i>
        </div>
      ))}
      {sorted.length > 6 && <button type="button" className="rs-more" onClick={() => setAll((v) => !v)}>{all ? 'Show less' : `Show all ${sorted.length} chapters`}</button>}
      <div className="rs-legend"><span><i className="k-ok" /> Correct</span><span><i className="k-bad" /> Wrong</span><span><i /> Not attempted</span></div>
    </div>
  );
}

export function SplitBar({ parts }: { parts: { label: string; v: number; cls: string; text: string }[] }) {
  const total = parts.reduce((s, p) => s + p.v, 0) || 1;
  return (
    <div className="rs-split">
      <i>{parts.map((p) => <em key={p.label} className={p.cls} style={{ width: `${(p.v / total) * 100}%` }} />)}</i>
      <ul>{parts.map((p) => <li key={p.label}><i className={p.cls} /><span>{p.label}</span><b>{p.text}</b></li>)}</ul>
    </div>
  );
}
