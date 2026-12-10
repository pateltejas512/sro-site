'use client';
// Small building blocks of the owner dashboard: numbers, deltas, cards, one-hue bars, an area chart with a touch tooltip.
import { Fragment, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PLATFORM, platformLabel } from '@/lib/dash';

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const num = (n: number) => Math.round(n).toLocaleString('en-IN');
export const pct = (n: number | null | undefined, d = 1) => (n == null ? '—' : `${n.toFixed(d).replace(/\.0+$/, '')}%`);
export const when = (iso: string | null) => {
  if (!iso) return '—';
  const t = Date.parse(iso + '+05:30');
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: m > 525600 ? 'numeric' : undefined });
};
export const stamp = (iso: string) => new Date(Date.parse(iso + '+05:30')).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const dur = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.round((s % 3600) / 60)}m` : `${Math.round(s / 60)} min`);

/** Change against the previous period of the same length. */
export function Delta({ now, before, money }: { now: number; before: number; money?: boolean }) {
  if (!before && !now) return <span className="db-delta">—</span>;
  if (!before) return <span className="db-delta up">new</span>;
  const d = ((now - before) / before) * 100;
  const cls = d > 0.5 ? 'up' : d < -0.5 ? 'down' : '';
  return <span className={`db-delta ${cls}`} title={`Before: ${money ? inr(before) : num(before)}`}>{d > 0 ? '▲' : d < 0 ? '▼' : '•'} {Math.abs(d).toFixed(Math.abs(d) < 10 ? 1 : 0)}%</span>;
}

export function Kpi({ label, value, sub, delta, tone }: { label: string; value: string; sub?: ReactNode; delta?: ReactNode; tone?: 'gold' }) {
  return (
    <div className={`db-kpi${tone ? ' ' + tone : ''}`}>
      <span className="db-kpi-l">{label}</span>
      <b className="db-kpi-v">{value}</b>
      <span className="db-kpi-s">{delta}{sub ? <small>{sub}</small> : null}</span>
    </div>
  );
}

export function Card({ title, sub, action, children, className = '' }: { title?: ReactNode; sub?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`db-card ${className}`}>
      {(title || action) && (
        <header className="db-card-h">
          <div>{title && <h2>{title}</h2>}{sub && <p>{sub}</p>}</div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export const Dot = ({ src }: { src: string }) => <i className="db-dot" style={{ background: PLATFORM[src]?.color ?? '#94A3B8' }} aria-hidden="true" />;
export const Src = ({ src, group }: { src: string; group?: string }) => (
  <span className="db-src"><Dot src={src || 'untracked'} />{platformLabel(src || 'untracked')}{group ? <em>{group}</em> : null}</span>
);

/** One-hue horizontal bars (magnitude), value as text beside each — never color alone. */
export function Bars({ rows, fmt = num }: { rows: { key: string; label: ReactNode; value: number; note?: ReactNode }[]; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="db-bars">
      {rows.map((r) => (
        <li key={r.key}>
          <span className="db-bars-l">{r.label}</span>
          <span className="db-bars-t"><i style={{ width: `${Math.max(r.value ? 2 : 0, (r.value / max) * 100)}%` }} /></span>
          <b>{fmt(r.value)}</b>
          {r.note !== undefined && <small>{r.note}</small>}
        </li>
      ))}
    </ul>
  );
}

const dayName = (d: string, long = true) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', long ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' });

/**
 * Area chart per day with a crosshair and tooltip that follows a finger or the mouse. Optional second line `b`
 * in the same unit (e.g. ad spend under revenue). `tip(i)` adds the rest of that day's numbers to the tooltip.
 */
export function AreaChart({ points, fmt, label, dark, b, bLabel, aLabel, tip }: {
  points: { d: string; v: number }[]; fmt: (n: number) => string; label: string; dark?: boolean;
  b?: number[]; bLabel?: string; aLabel?: string; tip?: (i: number) => ReactNode;
}) {
  const W = 640, H = 180, P = 6;
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const { path, area, max, xs, ys, bp, bys } = useMemo(() => {
    const max = Math.max(1, ...points.map((p) => p.v), ...(b ?? [])) * 1.12;
    const xs = points.map((_, i) => P + (i * (W - 2 * P)) / Math.max(1, points.length - 1));
    const y = (v: number) => H - P - (v / max) * (H - 2 * P);
    const ys = points.map((p) => y(p.v));
    const path = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join('');
    const bys = b ? b.map(y) : [];
    const bp = b ? xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${(bys[i] ?? H).toFixed(1)}`).join('') : '';
    return { path, area: `${path}L${xs[xs.length - 1] ?? P},${H}L${P},${H}Z`, max, xs, ys, bp, bys };
  }, [points, b]);
  const pick = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || !points.length) return;
    const x = ((clientX - r.left) / r.width) * W;
    let best = 0;
    xs.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(xs[best] - x)) best = i; });
    setHover(best);
  };
  const h = hover ?? points.length - 1;
  const p = points[h];
  const gid = `g-${label.replace(/[^a-z0-9]/gi, '')}`;
  return (
    <div className={`db-area${dark ? ' dark' : ''}${tip ? ' rich' : ''}`}>
      {p && (
        <div className="db-area-tip" style={{ left: `${Math.min(80, Math.max(20, (xs[h] / W) * 100))}%` }}>
          <span className="db-area-tip-d">{dayName(p.d)}</span>
          {b ? (
            <span className="db-area-tip-r"><i className="a" />{aLabel ?? label}<b>{fmt(p.v)}</b></span>
          ) : <b>{fmt(p.v)}</b>}
          {b && <span className="db-area-tip-r"><i className="b" />{bLabel}<b>{fmt(b[h] ?? 0)}</b></span>}
          {tip?.(h)}
        </div>
      )}
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${label}, last ${points.length} days. Touch or point at the chart to see each day.`}
        onPointerMove={(e) => pick(e.clientX)} onPointerDown={(e) => pick(e.clientX)} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHover(null); }}>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={dark ? '#F5B82E' : '#4F46E5'} stopOpacity={dark ? 0.42 : 0.22} />
            <stop offset="100%" stopColor={dark ? '#F5B82E' : '#4F46E5'} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} className="db-grid" />)}
        <path d={area} fill={`url(#${gid})`} />
        <path d={path} fill="none" className="db-line" vectorEffect="non-scaling-stroke" />
        {bp && <path d={bp} fill="none" className="db-line2" vectorEffect="non-scaling-stroke" />}
        {p && <line x1={xs[h]} x2={xs[h]} y1="0" y2={H} className="db-cross" vectorEffect="non-scaling-stroke" />}
        {p && bp && <circle cx={xs[h]} cy={bys[h]} r="4" className="db-pt2" vectorEffect="non-scaling-stroke" />}
        {p && <circle cx={xs[h]} cy={ys[h]} r="4.5" className="db-pt" vectorEffect="non-scaling-stroke" />}
      </svg>
      <div className="db-area-x"><span>{points[0] && dayName(points[0].d, false)}</span><span>max {fmt(max / 1.12)}/day · touch the chart for any day</span><span>Today</span></div>
    </div>
  );
}

/** Step-by-step journey: bar per step, people lost before the next one; tap a step for its numbers. */
export function FunnelChart({ steps }: { steps: { key: string; label: string; n: number }[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const top = Math.max(1, steps[0]?.n ?? 1);
  return (
    <ol className="db-funnel">
      {steps.map((s, i) => {
        const next = steps[i + 1];
        const drop = next ? Math.max(0, s.n - next.n) : 0;
        const on = open === s.key;
        return (
          <li key={s.key} className={on ? 'on' : ''}>
            <button type="button" className="db-funnel-hit" aria-expanded={on} onClick={() => setOpen(on ? null : s.key)}>
              <span className="db-funnel-l">{s.label}</span>
              <span className="db-funnel-b"><i style={{ width: `${Math.max(1.5, (100 * s.n) / top)}%` }} /></span>
              <b>{num(s.n)}</b>
              <small>{next && s.n ? `−${num(drop)} (${Math.round((100 * drop) / s.n)}%)` : ''}</small>
            </button>
            {on && (
              <p className="db-funnel-x">
                {pct((100 * s.n) / top, 1)} of everyone who {steps[0].label.toLowerCase()}
                {next ? <> · {s.n ? pct((100 * next.n) / s.n, 1) : '—'} go on to “{next.label.toLowerCase()}”</> : null}
                {i > 0 ? <> · {steps[i - 1].n ? pct((100 * s.n) / steps[i - 1].n, 1) : '—'} of the step before</> : null}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hr = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
export const hourName = hr;
export const dayOfWeek = (i: number) => WD[i];

/** Weekday × hour grid of visitors (one hue, light → dark), sales marked with a dot. Tap a cell for its numbers. */
export function Heat({ visits, sales }: { visits: number[][]; sales: number[][] }) {
  const max = Math.max(1, ...visits.flat());
  const [cell, setCell] = useState<[number, number] | null>(null);
  const c = cell ?? (() => { let b: [number, number] = [0, 0]; visits.forEach((r, w) => r.forEach((n, h) => { if (n > visits[b[0]][b[1]]) b = [w, h]; })); return b; })();
  return (
    <div className="db-heat">
      <p className="db-heat-tip" aria-live="polite"><b>{WD[c[0]]} {hr(c[1])}–{hr((c[1] + 1) % 24)}</b> · {num(visits[c[0]][c[1]])} visitors{sales[c[0]][c[1]] ? ` · ${sales[c[0]][c[1]]} paid` : ''}</p>
      <div className="db-heat-g" role="grid" aria-label="Visitors by weekday and hour">
        <span />
        {Array.from({ length: 24 }, (_, h) => <span key={h} className="db-heat-h">{h % 3 === 0 ? (h % 12 || 12) + (h < 12 ? 'a' : 'p') : ''}</span>)}
        {visits.map((row, w) => (
          <Fragment key={w}>
            <span className="db-heat-w">{WD[w]}</span>
            {row.map((n, h) => (
              <button key={h} type="button" role="gridcell" aria-label={`${WD[w]} ${hr(h)}: ${n} visitors, ${sales[w][h]} paid`}
                className={`db-heat-c${cell && cell[0] === w && cell[1] === h ? ' on' : ''}`}
                style={{ background: n ? `rgba(79,70,229,${(0.08 + 0.92 * (n / max)).toFixed(3)})` : '#F1F3F9' }}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setCell([w, h]); }} onClick={() => setCell([w, h])}>
                {sales[w][h] ? <i /> : null}
              </button>
            ))}
          </Fragment>
        ))}
      </div>
      <div className="db-heat-k"><span>fewer</span><i /><span>more visitors</span><span className="db-heat-dot"><i />a sale</span></div>
    </div>
  );
}

export const Skel = ({ h = 120 }: { h?: number }) => <div className="db-skel" style={{ height: h }} aria-label="Loading" />;
export const Empty = ({ children }: { children: ReactNode }) => <p className="db-empty">{children}</p>;

export function Pager({ page, pages, go }: { page: number; pages: number; go: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="db-pager" aria-label="Pages">
      <button type="button" disabled={page <= 1} onClick={() => go(page - 1)}>‹ Prev</button>
      <span>Page {page} of {pages}</span>
      <button type="button" disabled={page >= pages} onClick={() => go(page + 1)}>Next ›</button>
    </nav>
  );
}

export function Search({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const [v, setV] = useState(value);
  return (
    <form className="db-search" onSubmit={(e) => { e.preventDefault(); onChange(v.trim()); }} role="search">
      <input type="search" value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      <button type="submit">Search</button>
    </form>
  );
}

/** Table wrapper: copies header names onto cells so phones can show rows as labelled cards. */
export function Tbl({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hs = Array.from(el.querySelectorAll('thead th')).map((t) => t.textContent || '');
    el.querySelectorAll('tbody tr').forEach((tr) => Array.from(tr.children).forEach((td, i) => { if (hs[i] && !td.hasAttribute('colspan')) td.setAttribute('data-l', hs[i]); }));
  });
  return <div className="db-table" ref={ref}>{children}</div>;
}
