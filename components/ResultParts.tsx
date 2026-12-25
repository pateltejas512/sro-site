'use client';
// Building blocks of the test result screen (TestEngine): rank + leaderboard data, share bar, leaderboard,
// interactive accuracy chart, chapter bars, time and attempt bars. Mobile first: nothing here may be wider than
// the phone, every row truncates instead of wrapping into columns.
import { isRight } from '@/lib/answer';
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
const ShareIc = () => (<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1c2a74" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" /></svg>);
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
  g.fillStyle = '#1c2a74'; g.font = '900 220px system-ui, sans-serif'; const sc = o.score.toFixed(o.score % 1 ? 2 : 0); g.fillText(sc, 80, y + 290);
  const w0 = g.measureText(sc).width; g.fillStyle = '#5a6684'; g.font = '700 64px system-ui, sans-serif'; g.fillText(`/ ${o.total}`, 100 + w0, y + 290);
  const chips: [string, string, string][] = [[`${o.right} correct`, '#e8f8ef', '#0f7a43'], [`${o.wrong} wrong`, '#fdecec', '#b42318'], [`${Math.round(o.acc)}% accuracy`, '#eef1ff', '#1c2a74']];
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

/* ---------- Performance chart: drag a finger (or mouse) across it ---------- */
export type ChartQ = { id: string; qNo: number; answer: string; answer2?: string; topic: string };
type Mode = 'acc' | 'score' | 'time';
/**
 * Three views of one attempt, all scrubbable:
 *  - Accuracy: your accuracy per block of questions vs the All-India accuracy on the same questions
 *  - Score journey: your running score question by question vs what an average student scores there
 *  - Time: seconds you spent on each question vs the ideal pace (paper time ÷ questions)
 * All-India numbers come from the leaderboard's per-question stats ([% right, % attempted]).
 */
export function PerfChart({ qs, ans, spent, stat, negative, ideal, blank }: { qs: ChartQ[]; ans: Record<string, string | undefined>; spent: Record<string, number>; stat: Record<string, [number, number]>; negative: number; ideal: number; blank?: Record<string, boolean> }) {
  const [mode, setMode] = useState<Mode>('acc');
  const [sel, setSel] = useState<number | null>(null);
  const box = useRef<SVGSVGElement>(null);
  const hasAvg = qs.some((q) => stat[q.id]);
  // the drawing is sized to its box in real pixels, so labels stay small on a laptop and the line keeps its shape
  const wrap = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(340);
  useEffect(() => {
    const el = wrap.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.min(1100, Math.round(e.contentRect.width)))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = W >= 640 ? 230 : 170, L = 34, R = 12, T = 14, B = 24;

  const data = useMemo(() => {
    if (mode === 'acc') {
      const blocks = Math.min(10, Math.max(3, Math.round(qs.length / 10)));
      const per = Math.ceil(qs.length / blocks);
      const pts = Array.from({ length: Math.ceil(qs.length / per) }, (_, b) => {
        const part = qs.slice(b * per, (b + 1) * per);
        const att = part.filter((q) => ans[q.id]); const ok = att.filter((q) => isRight(q, ans[q.id])).length;
        const st = part.map((q) => stat[q.id]).filter(Boolean) as [number, number][];
        const avg = st.length ? st.reduce((s, x) => s + (x[1] ? (x[0] / x[1]) * 100 : 0), 0) / st.length : null;
        return { label: `Q${b * per + 1}–${b * per + part.length}`, you: att.length ? (ok / att.length) * 100 : null, avg, note: att.length ? `${ok} of ${att.length} attempted right · ${part.length - att.length} skipped` : `All ${part.length} skipped` };
      });
      return { pts, max: 100, unit: '%' };
    }
    if (mode === 'score') {
      let you = 0, avg = 0;
      const pts = qs.map((q) => {
        const a = ans[q.id];
        if (a) you += isRight(q, a) ? 1 : -negative; else if (blank?.[q.id]) you -= negative;
        const st = stat[q.id];
        if (st) avg += st[0] / 100 - negative * Math.max(0, st[1] - st[0]) / 100;
        return { label: `Q${q.qNo}`, you: Math.round(you * 100) / 100, avg: hasAvg ? Math.round(avg * 100) / 100 : null, note: !a ? (blank?.[q.id] ? `Blank −${negative}` : 'Skipped') : isRight(q, a) ? 'Correct +1' : `Wrong −${negative}` };
      });
      const max = Math.max(1, ...pts.map((p) => Math.max(p.you, p.avg ?? 0)));
      const min = Math.min(0, ...pts.map((p) => Math.min(p.you, p.avg ?? 0)));
      return { pts, max, min, unit: '' };
    }
    const pts = qs.map((q) => { const a = ans[q.id]; return { label: `Q${q.qNo}`, you: spent[q.id] ?? 0, avg: Math.round(ideal), note: `${q.topic || 'Question'} · ${!a ? 'skipped' : isRight(q, a) ? 'correct' : 'wrong'}`, ok: !a ? 0 : isRight(q, a) ? 1 : -1 } as { label: string; you: number; avg: number; note: string; ok: number }; });
    return { pts, max: Math.max(ideal * 1.6, ...pts.map((p) => p.you)), unit: 's' };
  }, [mode, qs, ans, spent, stat, negative, ideal, hasAvg, blank]);


  const pts = data.pts as { label: string; you: number | null; avg: number | null; note: string; ok?: number }[];
  const min = (data as { min?: number }).min ?? 0;
  const n = pts.length;
  const x = (i: number) => L + (n <= 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (n - 1));
  const y = (v: number) => T + (1 - (v - min) / Math.max(1e-9, data.max - min)) * (H - T - B);
  const line = (k: 'you' | 'avg') => pts.map((p, i) => (p[k] === null ? null : `${x(i).toFixed(1)},${y(p[k]!).toFixed(1)}`)).filter(Boolean).join(' ');
  const youLine = line('you'), avgLine = line('avg');
  const firstYou = pts.findIndex((p) => p.you !== null);
  const area = youLine && mode !== 'time' ? `M${x(firstYou)},${y(min)} L${youLine.replace(/ /g, ' L')} L${x(pts.length - 1 - [...pts].reverse().findIndex((p) => p.you !== null))},${y(min)} Z` : '';
  // nothing touched yet: show the last point, so the numbers are there before the first touch
  const at = n ? Math.max(0, Math.min(n - 1, sel ?? n - 1)) : null;
  const cur = at === null ? null : pts[at];

  const scrub = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = box.current?.getBoundingClientRect(); if (!r) return;
    const px = ((e.clientX - r.left) / r.width) * W;
    setSel(n <= 1 ? 0 : Math.round(((px - L) / (W - L - R)) * (n - 1)));
  };
  const fmt = (v: number | null) => (v === null ? '—' : `${mode === 'score' ? v.toFixed(v % 1 ? 2 : 0) : Math.round(v)}${data.unit}`);
  const grid = mode === 'acc' ? [0, 50, 100] : [min, (min + data.max) / 2, data.max];

  return (
    <div className="pc" ref={wrap}>
      <div className="pc-tabs" role="tablist" aria-label="Chart">
        {([['acc', 'Accuracy'], ['score', 'Score journey'], ['time', 'Time per question']] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setSel(null); }}>{l}</button>
        ))}
      </div>
      <div className="pc-read" aria-live="polite">
        {cur ? <><b>{cur.label}</b><span className="pc-you">You {fmt(cur.you)}</span>{cur.avg !== null && <span className="pc-avg">{mode === 'time' ? 'Ideal' : 'All-India'} {fmt(cur.avg)}</span>}{cur.avg !== null && cur.you !== null && (() => { const d = cur.you - cur.avg; const good = mode === 'time' ? d <= 0 : d >= 0; const v = mode === 'score' ? Math.abs(Math.round(d * 100) / 100) : Math.abs(Math.round(d)); return <span className={`pc-gap ${good ? 'up' : 'down'}`}>{mode === 'time' ? (d <= 0 ? `${v}s faster` : `${v}s slower`) : `${good ? '▲' : '▼'} ${v}${data.unit} ${good ? 'ahead' : 'behind'}`}</span>; })()}<small>{cur.note}</small></>
          : <small>{mode === 'time' ? 'Slide along the chart: tall red bars are time lost on wrong answers.' : 'Slide your finger along the chart to read every point.'}</small>}
      </div>
      <svg ref={box} viewBox={`0 0 ${W} ${H}`} className="pc-svg" role="img" aria-label={`${mode === 'acc' ? 'Accuracy' : mode === 'score' ? 'Score' : 'Time'} chart`}
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); scrub(e); }} onPointerMove={(e) => { if (e.pointerType === 'mouse' || e.buttons || e.pointerType === 'touch') scrub(e); }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setSel(null); }}>
        <defs>
          <linearGradient id="pcFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d5dfc" stopOpacity=".32" /><stop offset="1" stopColor="#6d5dfc" stopOpacity="0" /></linearGradient>
        </defs>
        {grid.map((g, i) => <g key={i}><line x1={L} x2={W - R} y1={y(g)} y2={y(g)} className="pc-grid" /><text x={L - 5} y={y(g) + 3} className="pc-ax" textAnchor="end">{mode === 'score' ? Math.round(g) : `${Math.round(g)}${data.unit}`}</text></g>)}
        {mode === 'score' && min < 0 && <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} className="pc-zero" />}
        {mode === 'time' ? (
          <>
            {pts.map((p, i) => { const bw = Math.max(1.5, (W - L - R) / n - 1.5); const h = y(min) - y(p.you ?? 0); return <rect key={i} x={x(i) - bw / 2} y={y(p.you ?? 0)} width={bw} height={Math.max(0, h)} rx={Math.min(3, bw / 2)} className={`pc-bar ${p.ok === 1 ? 'ok' : p.ok === -1 ? 'bad' : 'skip'}${at === i ? ' on' : ''}`} />; })}
            <line x1={L} x2={W - R} y1={y(ideal)} y2={y(ideal)} className="pc-ideal" />
          </>
        ) : (
          <>
            {area && <path d={area} fill="url(#pcFill)" />}
            {avgLine && <polyline points={avgLine} className="pc-l-avg" />}
            {youLine && <polyline points={youLine} className="pc-l-you" />}
            {n <= 16 && pts.map((p, i) => p.you !== null && <circle key={i} cx={x(i)} cy={y(p.you)} r={at === i ? 5 : 3} className="pc-dot" />)}
          </>
        )}
        {at !== null && <line x1={x(at)} x2={x(at)} y1={T - 6} y2={H - B} className="pc-cross" />}
        {at !== null && cur?.you !== null && mode !== 'time' && <circle cx={x(at)} cy={y(cur!.you!)} r={6} className="pc-knob" />}
        <text x={L} y={H - 6} className="pc-ax">{pts[0]?.label}</text>
        <text x={W - R} y={H - 6} className="pc-ax" textAnchor="end">{pts[n - 1]?.label}</text>
      </svg>
      <div className="pc-legend">
        <span><i className="pc-k-you" /> You</span>
        {mode === 'time' ? <span><i className="pc-k-ideal" /> Ideal pace {Math.round(ideal)}s</span> : hasAvg ? <span><i className="pc-k-avg" /> All-India average</span> : <span className="pc-muted">All-India line appears as more students take this paper</span>}
      </div>
    </div>
  );
}

/* ---------- Concept Fix plan: what to practise next, and how much ---------- */
export type FixRow = { topic: string; k?: string; url?: string; pool: number; seen: number; right: number; wrong: number; gain: number; ids: string[] };
type Mx = { level: number; sets: number; clear: boolean; seen: number; right: number };
export function ConceptFix({ rows, exam, back, backLabel }: { rows: FixRow[]; exam: string; back: string; backLabel: string }) {
  const [mx, setMx] = useState<Record<string, Mx>>({});
  useEffect(() => {
    const read = () => { try { setMx(JSON.parse(localStorage.getItem('sro:cfix') || '{}')); } catch { /* blocked storage */ } };
    read(); window.addEventListener('sro:cfix', read); window.addEventListener('focus', read);
    return () => { window.removeEventListener('sro:cfix', read); window.removeEventListener('focus', read); };
  }, []);
  if (!rows.length) return null;
  const sets = rows.map((r) => Math.min(10, Math.max(5, r.pool - r.ids.length)));
  const totalQ = sets.reduce((s, v) => s + v, 0);
  const gain = Math.round(rows.reduce((s, r) => s + r.gain, 0) * 10) / 10;
  const href = (r: FixRow, n: number) => {
    const lv = r.seen ? Math.round(((r.right / r.seen) * Math.min(1, r.seen / 6) + 0.4 * (1 - Math.min(1, r.seen / 6))) * 100) / 100 : 0.4;
    const p = new URLSearchParams({ k: r.k!, n: String(n), x: r.ids.slice(0, 40).join(','), lv: String(lv), e: exam, b: back, bt: backLabel });
    return `/practice-set/?${p.toString()}`;
  };
  return (
    <section className="cfx" aria-labelledby="cfx-h">
      <div className="cfx-head">
        <div className="cfx-badge" aria-hidden="true"><b>+{gain}</b><span>marks</span></div>
        <div className="min-w-0">
          <h3 id="cfx-h">Concept Fix — your practice plan</h3>
          <p>{totalQ} real PYQs picked from your mistakes · about {Math.max(5, Math.round(totalQ * 0.9))} min. Each set adapts: miss one and the next question is on the same idea.</p>
        </div>
      </div>
      <ol className="cfx-list">
        {rows.map((r, i) => {
          const m = r.k ? mx[r.k] : undefined;
          const lvl = Math.round((m ? m.level : r.seen ? r.right / r.seen : 0) * 100);
          return (
            <li key={r.topic} className={m?.clear ? 'is-clear' : ''}>
              <div className="cfx-top">
                <b className="cfx-t">{r.topic}</b>
                {r.gain > 0 && <span className="cfx-g">+{r.gain}</span>}
              </div>
              <div className="cfx-why">{r.wrong ? `${r.wrong} wrong` : ''}{r.wrong && r.seen - r.right - r.wrong ? ' · ' : ''}{r.seen - r.right - r.wrong ? `${r.seen - r.right - r.wrong} skipped` : ''}{m ? ` · ${m.sets} set${m.sets === 1 ? '' : 's'} done` : ''}</div>
              <div className="cfx-row">
                <span className="cfx-meter" aria-label={`Level ${lvl}%`}><em style={{ width: `${Math.max(4, lvl)}%`, background: m?.clear || lvl >= 70 ? '#16a34a' : lvl >= 40 ? '#f2a91e' : '#ef4444' }} /></span>
                {m?.clear ? <span className="cfx-ok">✓ Clear</span>
                  : r.k ? <a className="cfx-go" href={href(r, sets[i])}>{m?.sets ? 'Next' : 'Practise'} {sets[i]} MCQs</a>
                    : r.url ? <a className="cfx-go cfx-sec" href={r.url}>Open topic</a> : null}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="cfx-foot">Your level on each topic updates with every answer. Wrong answers also go to <a href="/revise/">My Revision</a> and come back after 1, 3, 7 days.</p>
    </section>
  );
}

/* ---------- Smart analysis from All-India stats ---------- */
export function SmartPicks({ qs, ans, stat, onOpen }: { qs: ChartQ[]; ans: Record<string, string | undefined>; stat: Record<string, [number, number]>; onOpen: (filter: 'wrong' | 'right') => void }) {
  const easyMissed = qs.filter((q) => stat[q.id] && stat[q.id][0] >= 60 && !isRight(q, ans[q.id])).sort((a, b) => stat[b.id][0] - stat[a.id][0]);
  const toughWon = qs.filter((q) => stat[q.id] && stat[q.id][0] <= 35 && isRight(q, ans[q.id])).sort((a, b) => stat[a.id][0] - stat[b.id][0]);
  if (!easyMissed.length && !toughWon.length) return null;
  return (
    <div className="rs-two">
      {easyMissed.length > 0 && (
        <section className="rs-card sp sp-miss">
          <h3 className="rs-h">Easy marks you dropped</h3>
          <p className="rs-sub">Most students got these right. Each one is a mark you can win back.</p>
          <ul>{easyMissed.slice(0, 5).map((q) => <li key={q.id}><span>Q{q.qNo}</span><em>{q.topic || 'Question'}</em><b>{stat[q.id][0]}% got it</b></li>)}</ul>
          <button type="button" className="rs-link" onClick={() => onOpen('wrong')}>See solutions</button>
        </section>
      )}
      {toughWon.length > 0 && (
        <section className="rs-card sp sp-win">
          <h3 className="rs-h">Tough ones you cracked</h3>
          <p className="rs-sub">Few students solved these. Your edge over the competition.</p>
          <ul>{toughWon.slice(0, 5).map((q) => <li key={q.id}><span>Q{q.qNo}</span><em>{q.topic || 'Question'}</em><b>only {stat[q.id][0]}%</b></li>)}</ul>
          <button type="button" className="rs-link" onClick={() => onOpen('right')}>See them</button>
        </section>
      )}
    </div>
  );
}

/** Preview only: believable per-question stats so the All-India lines can be designed and tested. */
export function demoStats(ids: string[]): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (const id of ids) { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; const att = 55 + (h % 40); out[id] = [Math.min(att, 18 + ((h >>> 5) % 70)), att]; }
  return out;
}
