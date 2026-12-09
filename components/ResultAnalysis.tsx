'use client';
// Result analysis blocks: syllabus web (touch), section summary, difficulty + speed, topic strength map.
// Numbers from lib/insights.ts; this file only draws and handles touch.
import { useMemo, useRef, useState } from 'react';
import { webAreas, areas, byDifficulty, topicLevels, speed, type Inputs, type IQx, type Level } from '@/lib/insights';

const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v * 100)}%`);
const mmss = (s: number) => (s >= 600 ? `${Math.round(s / 60)}m` : s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`);
const short = (s: string, n = 14) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/* ---------- syllabus web (radar) ---------- */
export function SyllabusWeb({ inp }: { inp: Inputs & { qs: IQx[] } }) {
  const A = useMemo(() => webAreas(inp), [inp]);
  const [sel, setSel] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  if (A.length < 3) return null;
  const W = 380, H = 290, cx = 190, cy = 145, R = 92, n = A.length;
  const ang = (k: number) => -Math.PI / 2 + (k * 2 * Math.PI) / n;
  const pt = (k: number, v: number) => [cx + Math.cos(ang(k)) * R * v, cy + Math.sin(ang(k)) * R * v] as const;
  const poly = (vals: number[]) => vals.map((v, k) => pt(k, Math.max(0.03, Math.min(1, v))).join(',')).join(' ');
  const hasAvg = A.some((a) => a.avg !== null);
  const pick = (e: React.PointerEvent) => {
    const r = svg.current?.getBoundingClientRect(); if (!r) return;
    const x = ((e.clientX - r.left) / r.width) * W - cx, y = ((e.clientY - r.top) / r.height) * H - cy;
    let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += 2 * Math.PI;
    setSel(Math.round(a / ((2 * Math.PI) / n)) % n);
  };
  const s = A[sel];
  const diff = s.avg !== null ? s.pct - s.avg : null;
  return (
    <section className="ra" aria-labelledby="sw-h">
      <h3 id="sw-h" className="ri-h2">Syllabus web <small>marks you scored in each part of the syllabus — tap or slide around the web</small></h3>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="sw-svg" role="img" aria-label="Score in each part of the syllabus"
        onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); pick(e); }} onPointerMove={(e) => { if (e.buttons || e.pointerType !== 'mouse') pick(e); }}>
        <defs>
          <linearGradient id="swFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4f46e5" stopOpacity=".42" /><stop offset="1" stopColor="#a78bfa" stopOpacity=".28" /></linearGradient>
          <radialGradient id="swBg"><stop offset="0" stopColor="#f5f6ff" /><stop offset="1" stopColor="#ffffff" /></radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R + 4} fill="url(#swBg)" />
        {[0.25, 0.5, 0.75, 1].map((v) => <polygon key={v} points={poly(A.map(() => v))} className="sw-ring" />)}
        {A.map((_, k) => { const [x, y] = pt(k, 1); return <line key={k} x1={cx} y1={cy} x2={x} y2={y} className={`sw-axis${k === sel ? ' on' : ''}`} />; })}
        {hasAvg && <polygon points={poly(A.map((a) => a.avg ?? 0))} className="sw-avg" />}
        <polygon points={poly(A.map((a) => a.pct))} fill="url(#swFill)" className="sw-you" />
        {A.map((a, k) => { const [x, y] = pt(k, Math.max(0.03, a.pct)); return <circle key={k} cx={x} cy={y} r={k === sel ? 6.5 : 4} className={`sw-dot${k === sel ? ' on' : ''}`} />; })}
        {A.map((a, k) => {
          const [x, y] = pt(k, 1.14); const c = Math.cos(ang(k));
          return <text key={k} x={x} y={y + 4} textAnchor={Math.abs(c) < 0.25 ? 'middle' : c > 0 ? 'start' : 'end'} className={`sw-lab${k === sel ? ' on' : ''}`} onClick={() => setSel(k)}>{short(a.name, 15)}</text>;
        })}
        {[25, 50, 75].map((v) => <text key={v} x={cx + 3} y={cy - (R * v) / 100 + 3} className="sw-tick">{v}</text>)}
      </svg>
      <div className="sw-card" aria-live="polite">
        <div className="sw-ct"><b>{s.name}</b>{diff !== null && <span className={`sw-tag ${diff >= 0.05 ? 'up' : diff <= -0.05 ? 'down' : ''}`}>{diff >= 0.05 ? 'Above All-India' : diff <= -0.05 ? 'Below All-India' : 'Level with All-India'}</span>}</div>
        <div className="sw-nums">
          <div><b className="nums">{s.score}</b><span>of {s.n} marks</span></div>
          <div><b className="nums">{pct(s.acc)}</b><span>accuracy</span></div>
          <div><b className="nums">{s.att}/{s.n}</b><span>attempted</span></div>
          <div><b className="nums">{mmss(s.secs)}</b><span>time</span></div>
        </div>
      </div>
      <div className="sw-leg"><span><i className="you" /> You</span>{hasAvg ? <span><i className="avg" /> All-India average</span> : <span className="pc-muted">All-India web appears as more students take this paper</span>}</div>
      <div className="sw-chips" role="tablist" aria-label="Syllabus parts">{A.map((a, k) => <button key={a.name} type="button" role="tab" aria-selected={k === sel} onClick={() => setSel(k)}>{short(a.name, 18)} <em>{Math.round(a.pct * 100)}%</em></button>)}</div>
    </section>
  );
}

/* ---------- section summary ---------- */
export function SectionSummary({ inp }: { inp: Inputs & { qs: IQx[] } }) {
  const S = useMemo(() => areas(inp, 'section'), [inp]);
  if (S.length < 2) return null;
  return (
    <section className="ra" aria-labelledby="ss-h">
      <h3 id="ss-h" className="ri-h2">Section summary</h3>
      <div className="ss" role="table">
        <div className="ss-r ss-h" role="row"><span role="columnheader">Section</span><span role="columnheader">Score</span><span role="columnheader">Attempt</span><span role="columnheader">Accuracy</span><span role="columnheader">Time</span></div>
        {S.map((x) => (
          <div key={x.name} className="ss-r" role="row">
            <span role="cell" className="ss-n">{x.name}{x.avg !== null && <small className={x.pct >= x.avg ? 'up' : 'down'}>{x.pct >= x.avg ? '▲' : '▼'} All-India {Math.round(x.avg * 100)}%</small>}</span>
            <b role="cell" className="nums">{x.score}<small>/{x.n}</small></b>
            <span role="cell" className="nums">{x.att}/{x.n}</span>
            <span role="cell" className={`nums ${x.acc !== null && x.acc < 0.5 ? 'bad' : x.acc !== null && x.acc >= 0.8 ? 'good' : ''}`}>{pct(x.acc)}</span>
            <span role="cell" className="nums">{mmss(x.secs)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- difficulty + speed ---------- */
export function DifficultySpeed({ inp }: { inp: Inputs }) {
  const D = useMemo(() => byDifficulty(inp), [inp]);
  const sp = useMemo(() => speed(inp), [inp]);
  const easy = D.find((d) => d.name === 'Easy');
  const tip = easy && easy.acc !== null && easy.acc < 0.85 ? `Easy questions decide selection: you got ${pct(easy.acc)} of them — toppers get 90%+. Slow down on easy ones, speed up elsewhere.`
    : sp.wrong !== null && sp.right !== null && sp.wrong > sp.right * 1.3 ? `You spend ${mmss(sp.wrong)} on questions you get wrong vs ${mmss(sp.right)} on right ones — when a question stalls you, mark it and move on.`
      : 'Good balance of speed and accuracy — keep the same rhythm in the next test.';
  return (
    <section className="ra" aria-labelledby="ds-h">
      <h3 id="ds-h" className="ri-h2">Difficulty &amp; speed <small>how you did on easy, moderate and hard questions</small></h3>
      <ul className="ds">
        {D.map((d) => (
          <li key={d.name} className={`ds-${d.name.toLowerCase()}`}>
            <div className="ds-t"><b>{d.name}</b><span>{d.right}/{d.n} right · {d.att} attempted</span></div>
            <div className="ds-bar"><i style={{ width: `${(d.acc ?? 0) * 100}%` }} /></div>
            <div className="ds-m"><span>{pct(d.acc)} accuracy</span><span>{d.att ? `${mmss(d.avgSecs)} / question` : 'not attempted'}</span></div>
          </li>
        ))}
      </ul>
      <div className="ds-speed">
        <div><b className="nums">{sp.perMin.toFixed(1)}</b><span>questions / min</span></div>
        <div><b className="nums good">{sp.right === null ? '—' : mmss(sp.right)}</b><span>on a right answer</span></div>
        <div><b className="nums bad">{sp.wrong === null ? '—' : mmss(sp.wrong)}</b><span>on a wrong answer</span></div>
      </div>
      <p className="ri-note">{tip}</p>
    </section>
  );
}

/* ---------- topic strength map ---------- */
const LV: Record<Level, string> = { vstrong: 'Very strong', strong: 'Strong', weak: 'Weak', vweak: 'Very weak', none: 'Not tried' };
export function TopicMap({ inp, links }: { inp: Inputs; links?: Record<string, string> }) {
  const T = useMemo(() => topicLevels(inp), [inp]);
  const [f, setF] = useState<Level | 'all'>('all');
  const [more, setMore] = useState(false);
  if (T.length < 2) return null;
  const counts = (Object.keys(LV) as Level[]).map((l) => [l, T.filter((t) => t.level === l).length] as const).filter(([, c]) => c);
  const all = f === 'all' ? T : T.filter((t) => t.level === f);
  const list = more ? all : all.slice(0, 12);
  return (
    <section className="ra" aria-labelledby="tm-h">
      <h3 id="tm-h" className="ri-h2">Topic strength map <small>every topic in this paper, by how well you know it</small></h3>
      <div className="tm-f" role="tablist">
        <button type="button" role="tab" aria-selected={f === 'all'} onClick={() => setF('all')}>All <em>{T.length}</em></button>
        {counts.map(([l, c]) => <button key={l} type="button" role="tab" aria-selected={f === l} className={`lv-${l}`} onClick={() => setF(l)}><i />{LV[l]} <em>{c}</em></button>)}
      </div>
      <ul className="tm">
        {list.map((t) => {
          const href = links?.[t.topic.toLowerCase()];
          const inner = <><i /><span className="tm-n">{t.topic}</span><span className="tm-v">{t.acc === null ? `${t.n} Q` : `${t.right}/${t.n}`}</span></>;
          return <li key={t.topic} className={`lv-${t.level}`}>{href ? <a href={href}>{inner}</a> : <span className="tm-x">{inner}</span>}</li>;
        })}
      </ul>
      {all.length > 12 && <button type="button" className="rs-more" onClick={() => setMore((v) => !v)}>{more ? 'Show less' : `Show all ${all.length} topics`}</button>}
    </section>
  );
}
