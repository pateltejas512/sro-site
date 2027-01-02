'use client';
// The dashboard's sections. Each loads its own data for the chosen period.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { dash, PLATFORM, platformLabel, type AdRow, type Ads, type Coupons, type Days, type Funnel, type LinkRow, type Overview, type FbStatus, type Feedback, type FeedbackRow, type Recover, type Sales, type Sources, type Student, type Students, type TestDetail, type Tests, type Timing } from '@/lib/dash';
import { AreaChart, Bars, Card, Delta, Dot, Empty, FunnelChart, Heat, Kpi, Pager, Search, Skel, Src, Tbl, dayOfWeek, dur, hourName, inr, num, pct, stamp, when } from './ui';

function useLoad<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    setErr('');
    fn().then((d) => live && setData(d)).catch((e: Error) => live && setErr(e.message));
    return () => { live = false; };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return { data, err };
}
const Err = ({ msg }: { msg: string }) => <p className="db-err" role="alert">{msg}</p>;

/* ---------- Overview ---------- */
export function OverviewView({ days, go }: { days: Days; go: (tab: string, q?: Record<string, string>) => void }) {
  const { data, err } = useLoad(() => dash.overview(days), [days]);
  const [metric, setMetric] = useState<'revenue' | 'orders' | 'signups' | 'visitors'>('revenue');
  if (err) return <Err msg={err} />;
  if (!data) return <div className="db-stack"><Skel h={260} /><Skel h={120} /><Skel h={300} /></div>;
  const d: Overview = data, k = d.kpi, p = d.prev;
  const conv = k.visitors ? (100 * k.buyers) / k.visitors : null;
  const fmt = metric === 'revenue' ? inr : num;
  return (
    <div className="db-stack">
      <section className="db-hero">
        <div className="db-hero-top">
          <div>
            <span className="db-hero-l">Revenue</span>
            <b className="db-hero-v">{inr(k.revenue)}</b>
            <span className="db-hero-s">{days ? <><Delta now={k.revenue} before={p.revenue} money /> vs previous {days === 1 ? 'day' : `${days} days`} · </> : 'All time · '}{num(k.orders)} orders · {num(k.buyers)} buyers</span>
          </div>
          <div className="db-seg" role="tablist" aria-label="Chart">
            {(['revenue', 'orders', 'signups', 'visitors'] as const).map((m) => <button key={m} type="button" role="tab" aria-selected={metric === m} onClick={() => setMetric(m)}>{m === 'signups' ? 'Sign-ups' : m[0].toUpperCase() + m.slice(1)}</button>)}
          </div>
        </div>
        <AreaChart dark label={metric} fmt={fmt} points={d.series.map((s) => ({ d: s.d, v: s[metric] }))}
          tip={(i) => { const x = d.series[i]; return (
            <span className="db-area-tip-m">
              {metric !== 'revenue' && <span>Revenue <b>{inr(x.revenue)}</b></span>}
              {metric !== 'orders' && <span>Orders <b>{num(x.orders)}</b></span>}
              {metric !== 'signups' && <span>Sign-ups <b>{num(x.signups)}</b></span>}
              {metric !== 'visitors' && <span>Visitors <b>{num(x.visitors)}</b></span>}
              {x.spend > 0 && <span>Ad spend <b>{inr(x.spend)}</b></span>}
            </span>
          ); }} />
      </section>

      {d.insights?.length > 0 && (
        <section className="db-ins" aria-label="What to do next">
          {d.insights.map((x, i) => (
            <button key={i} type="button" className={`db-ins-c is-${x.tone}`} onClick={() => go(x.tab)}>
              <b>{x.title}</b><span>{x.text}</span>
            </button>
          ))}
        </section>
      )}

      <div className="db-kpis">
        <Kpi label="Visitors" value={num(k.visitors)} delta={<Delta now={k.visitors} before={p.visitors} />} sub="unique" />
        <Kpi label="Sign-ups" value={num(k.signups)} delta={<Delta now={k.signups} before={p.signups} />} sub="new accounts" />
        <Kpi label="Buyers" value={num(k.buyers)} delta={<Delta now={k.buyers} before={p.buyers} />} sub={`${num(k.orders)} orders`} />
        <Kpi label="Conversion" value={pct(conv, 2)} sub="buyers ÷ visitors" />
        <Kpi label="Tests taken" value={num(k.tests)} delta={<Delta now={k.tests} before={p.tests} />} />
        <Kpi label="Active students" value={num(k.active)} delta={<Delta now={k.active} before={p.active} />} sub="opened the site" />
      </div>

      <div className="db-two">
        <Card title="Buying journey" sub="Different students at each step. Red = how many stopped before the next step. Tap a step for its numbers.">
          <FunnelChart steps={d.funnel} />
        </Card>
        <Card title="Best sellers" action={<button type="button" className="db-link" onClick={() => go('sales')}>All purchases ›</button>}>
          {d.items.length ? <Bars fmt={inr} rows={d.items.map((x) => ({ key: x.name, label: x.name, value: x.revenue, note: `${x.n} sold` }))} /> : <Empty>No sales in this period.</Empty>}
        </Card>
      </div>

      <Card title="Latest purchases" sub="Live — newest first" action={<button type="button" className="db-link" onClick={() => go('sales')}>See all ›</button>}>
        <ul className="db-feed">
          {d.latest.map((x, i) => (
            <li key={i}>
              <span className="db-av" aria-hidden="true">{x.name.charAt(0)}</span>
              <span className="db-feed-m"><b>{x.name}</b><small>{x.email || '—'}</small></span>
              <span className="db-feed-i"><span>{x.item}</span><Src src={x.src} group={x.group} /></span>
              <span className="db-feed-r"><b>{inr(x.amount)}</b><small>{when(x.at)}</small></span>
            </li>
          ))}
          {!d.latest.length && <Empty>No purchases yet.</Empty>}
        </ul>
      </Card>
    </div>
  );
}

/* ---------- Sources ---------- */
export function SourcesView({ days, go }: { days: Days; go: (tab: string, q?: Record<string, string>) => void }) {
  const { data, err } = useLoad(() => dash.sources(days), [days]);
  const [by, setBy] = useState<'visitors' | 'buyers' | 'revenue'>('visitors');
  const [fun, setFun] = useState<{ by: { src?: string; grp?: string }; title: string; sales: Record<string, string> } | null>(null);
  if (err) return <Err msg={err} />;
  if (!data) return <div className="db-stack"><Skel h={320} /><Skel h={300} /></div>;
  const s: Sources = data;
  const rows = [...s.platforms].sort((a, b) => b[by] - a[by]);
  const totV = rows.reduce((t, r) => t + r.visitors, 0);
  const tracked = rows.filter((r) => !['direct', 'untracked', 'other'].includes(r.src)).reduce((t, r) => t + r.visitors, 0);
  const groups = [...s.groups].filter((g) => g.visitors || g.signups || g.buyers).sort((a, b) => b.revenue - a.revenue || b.visitors - a.visitors);
  return (
    <div className="db-stack">
      <div className="db-kpis">
        <Kpi label="Visitors" value={num(totV)} sub="unique, all platforms" />
        <Kpi label="Known source" value={pct(totV ? (100 * tracked) / totV : null, 0)} sub="the rest is typed / unknown" />
        <Kpi label="Top platform" value={rows[0] ? platformLabel(rows[0].src) : '—'} sub={rows[0] ? `${num(rows[0][by])} ${by}` : ''} />
        <Kpi label="Best group" value={groups[0]?.name ?? '—'} sub={groups[0] ? `${inr(groups[0].revenue)} · ${num(groups[0].buyers)} buyers` : 'create group links'} tone="gold" />
      </div>
      {s.sales && <SaleSources data={s.sales} days={days} open={(src) => go('sales', { src })} />}
      <Card title="Platforms" sub="Visitors on their visit, sign-ups on their first visit, buyers on their last visit before paying."
        action={<div className="db-seg sm">{(['visitors', 'buyers', 'revenue'] as const).map((m) => <button key={m} type="button" aria-selected={by === m} onClick={() => setBy(m)}>{m[0].toUpperCase() + m.slice(1)}</button>)}</div>}>
        <Tbl>
          <table>
            <thead><tr><th>Platform</th><th className="r">Visitors</th><th className="r">Sign-ups</th><th className="r">Buyers</th><th className="r">Revenue</th><th className="r">Conversion</th><th className="r">₹ / sign-up</th><th className="r">Time to buy</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.src} className="db-click" onClick={() => setFun({ by: { src: r.src }, title: platformLabel(r.src), sales: { src: r.src } })}>
                  <td><Src src={r.src} />{s.landing[r.src]?.[0] && <small className="db-sub">lands on {s.landing[r.src][0].path}</small>}</td>
                  <td className="r"><span className="db-mini"><i style={{ width: `${(100 * r.visitors) / Math.max(1, rows[0].visitors, ...rows.map((x) => x.visitors))}%` }} /></span>{num(r.visitors)}</td>
                  <td className="r">{num(r.signups)}</td><td className="r">{num(r.buyers)}</td><td className="r b">{inr(r.revenue)}</td><td className="r">{pct(r.conv, 2)}</td>
                  <td className="r">{r.rps == null ? '—' : inr(r.rps)}</td><td className="r">{ttb(r.ttb)}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8}><Empty>No visits in this period yet.</Empty></td></tr>}
            </tbody>
          </table>
        </Tbl>
      </Card>
      <Card title="Groups & channels" sub="Exactly which Telegram channel, WhatsApp group or post brought each visitor and sale — from your group links."
        action={<button type="button" className="db-btn" onClick={() => go('links')}>+ New group link</button>}>
        {groups.length ? <GroupTable rows={groups} open={(g) => setFun({ by: { grp: g.code }, title: g.name, sales: { group: g.code } })} /> : <Empty>No group traffic yet. Make a link for each group in <b>Group links</b> and share that link there.</Empty>}
      </Card>
      <TimingCard days={days} platforms={rows.filter((r) => r.visitors > 0).map((r) => r.src)} />
      {fun && <FunnelSheet days={days} by={fun.by} title={fun.title} close={() => setFun(null)} sales={() => { setFun(null); go('sales', fun.sales); }} />}
    </div>
  );
}

const HOW: Record<string, string> = { tracked: 'Tracked link / app', account: 'First visit of the account', said: 'Buyer told us', unknown: 'Not known yet' };

/** Every paid order with the best answer we have for where it came from — including sales from before tracking. */
function SaleSources({ data, days, open }: { data: Sources['sales']; days: Days; open: (src: string) => void }) {
  const total = Math.max(1, data.how.tracked + data.how.account + data.how.said + data.how.unknown);
  const known = total - data.how.unknown;
  const max = Math.max(1, ...data.rows.map((r) => r.revenue));
  return (
    <Card title="Where every sale came from" sub={<>{pct((100 * known) / total, 0)} of {days ? 'these' : 'all'} sales have a known source. Old sales get filled in when buyers answer “Where did you first find us?” on their My Study page.</>}>
      <div className="db-how" role="img" aria-label="How each source is known">
        {(['tracked', 'account', 'said', 'unknown'] as const).map((k) => data.how[k] ? <i key={k} className={`h-${k}`} style={{ width: `${(100 * data.how[k]) / total}%` }} title={`${HOW[k]}: ${data.how[k]}`} /> : null)}
      </div>
      <div className="db-how-k">{(['tracked', 'account', 'said', 'unknown'] as const).map((k) => <span key={k}><i className={`h-${k}`} />{HOW[k]} <b>{num(data.how[k])}</b></span>)}</div>
      <ul className="db-ss">
        {data.rows.map((r) => (
          <li key={r.src}>
            <button type="button" onClick={() => r.src !== 'unknown' && open(r.src)} disabled={r.src === 'unknown'}>
              <span className="db-ss-n"><Src src={r.src} /><small>{num(r.orders)} sale{r.orders === 1 ? '' : 's'} · {num(r.buyers)} buyer{r.buyers === 1 ? '' : 's'}{r.how.said ? ` · ${num(r.how.said)} told us` : ''}</small></span>
              <span className="db-ss-b"><i style={{ width: `${(100 * r.revenue) / max}%`, background: PLATFORM[r.src]?.color }} /></span>
              <b>{inr(r.revenue)}</b>
            </button>
          </li>
        ))}
        {!data.rows.length && <Empty>No sales in this period.</Empty>}
      </ul>
    </Card>
  );
}

const ttb = (h: number | null | undefined) => (h == null ? '—' : h < 1 ? 'same hour' : h < 24 ? `${Math.round(h)} h` : `${Math.round(h / 24)} days`);

/** When people arrive and pay, by weekday and hour — the time to post in groups. */
function TimingCard({ days, platforms }: { days: Days; platforms: string[] }) {
  const [src, setSrc] = useState('');
  const { data } = useLoad(() => dash.timing(days, src), [days, src]);
  const t: Timing | null = data;
  return (
    <Card title="Best time to post" sub={t ? <>Most visitors and sales come <b>{dayOfWeek(t.bestDay)}</b> and around <b>{hourName(t.bestHour)}–{hourName((t.bestHour + 2) % 24)}</b>. Post group messages 30 minutes before.</> : 'Visitors by weekday and hour (Indian time).'}
      action={<select className="db-select sm" value={src} onChange={(e) => setSrc(e.target.value)} aria-label="Platform"><option value="">All platforms</option>{platforms.map((p) => <option key={p} value={p}>{platformLabel(p)}</option>)}</select>}>
      {t ? <Heat visits={t.visits} sales={t.sales} /> : <Skel h={220} />}
    </Card>
  );
}

/** Journey of one platform, group link or ad, from first sight to payment, with the leakiest step called out. */
export function FunnelSheet({ days, by, title, close, sales }: { days: Days; by: { src?: string; grp?: string; ad?: string }; title: string; close: () => void; sales?: () => void }) {
  const { data, err } = useLoad(() => dash.funnel(days, by), [days, JSON.stringify(by)]);
  const f: Funnel | null = data;
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [close]);
  const first = f?.steps[0], paid = f?.steps[f.steps.length - 1];
  const visit = f?.steps.find((x) => x.key === 'visit');
  return (
    <div className="db-sheet-wrap" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <aside className="db-sheet" role="dialog" aria-modal="true" aria-label={`${title} journey`}>
        <button type="button" className="db-x" onClick={close} aria-label="Close">✕</button>
        <div className="db-sheet-h"><div><h2>{title}</h2><p>From {by.ad ? 'seeing the ad' : 'opening the link'} to paying · {days ? `last ${days === 1 ? 'day' : `${days} days`}` : 'all time'}</p></div></div>
        {err ? <Err msg={err} /> : !f ? <Skel h={360} /> : (
          <>
            <div className="db-kpis k3 tight">
              <Kpi label={first?.label ?? 'Reached'} value={num(first?.n ?? 0)} />
              <Kpi label="Paid" value={num(paid?.n ?? 0)} sub={visit && visit.n ? `${pct((100 * (paid?.n ?? 0)) / visit.n, 2)} of visitors` : ''} />
              <Kpi label="Revenue" value={inr(f.revenue)} tone="gold" />
            </div>
            <h3>Step by step</h3>
            <FunnelChart steps={f.steps} />
            {f.worst && (
              <div className="db-callout is-warn">
                <b>Biggest leak: {f.worst.label} ({Math.round(f.worst.lost * 100)}% lost)</b>
                <span>{f.worst.fix}</span>
              </div>
            )}
            {sales && <button type="button" className="db-btn lg block" onClick={sales}>See who bought</button>}
          </>
        )}
      </aside>
    </div>
  );
}

function GroupTable({ rows, open }: { rows: LinkRow[]; open: (g: LinkRow) => void }) {
  return (
    <Tbl>
      <table>
        <thead><tr><th>Group</th><th className="r">Visitors</th><th className="r">Sign-ups</th><th className="r">Buyers</th><th className="r">Revenue</th><th className="r">Conv.</th><th className="r">₹ per 100 members</th></tr></thead>
        <tbody>
          {rows.map((g) => (
            <tr key={g.code} className="db-click" onClick={() => open(g)}>
              <td><span className="db-src"><Dot src={g.platform} /><b>{g.name}</b></span><small className="db-sub">{platformLabel(g.platform)} · ?g={g.code}{g.members ? ` · ${num(g.members)} members` : ''}</small></td>
              <td className="r">{num(g.visitors)}</td><td className="r">{num(g.signups)}</td><td className="r">{num(g.buyers)}</td><td className="r b">{inr(g.revenue)}</td><td className="r">{pct(g.conv)}</td><td className="r">{g.per100 == null ? '—' : inr(g.per100)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Tbl>
  );
}

/* ---------- Group links ---------- */
export function LinksView({ days, site }: { days: Days; site: string }) {
  const [tick, setTick] = useState(0);
  const { data, err } = useLoad(() => dash.links(days), [days, tick]);
  const [form, setForm] = useState({ platform: 'telegram', name: '', members: '', target: '/' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState('');
  const [fun, setFun] = useState<LinkRow | null>(null);
  const url = (l: { code: string; target: string }) => `${site}${l.target || '/'}?g=${l.code}`;
  const copy = (l: LinkRow) => { navigator.clipboard?.writeText(url(l)).then(() => { setCopied(l.code); setTimeout(() => setCopied(''), 1600); }).catch(() => {}); };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg('');
    try {
      const r = await dash.saveLink({ platform: form.platform, name: form.name, members: Number(form.members) || 0, target: form.target });
      setMsg(`Link ready: ${site}${form.target}?g=${r.code} — share it in that group.`);
      setForm({ ...form, name: '', members: '' }); setTick((t) => t + 1);
    } catch (x) { setMsg((x as Error).message); } finally { setBusy(false); }
  }
  async function toggle(l: LinkRow) { await dash.saveLink({ id: l.id, platform: l.platform, name: l.name, members: l.members, target: l.target, active: !l.active }).catch(() => {}); setTick((t) => t + 1); }
  return (
    <div className="db-stack">
      <Card title="Make a group link" sub="One link per Telegram channel, WhatsApp group, Instagram bio or YouTube video. Everyone who comes from it is counted to that group — even when WhatsApp hides where they came from.">
        <form className="db-form" onSubmit={save}>
          <div className="db-chips" role="radiogroup" aria-label="Platform">
            {(data?.platforms ?? ['telegram', 'whatsapp', 'instagram', 'youtube', 'facebook', 'other']).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={form.platform === p} onClick={() => setForm({ ...form, platform: p })}><Dot src={p} />{platformLabel(p)}</button>
            ))}
          </div>
          <label>Group / channel name<input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. CCE 2026 Telegram channel" /></label>
          <div className="db-form-row">
            <label>Members (optional)<input inputMode="numeric" value={form.members} onChange={(e) => setForm({ ...form, members: e.target.value.replace(/\D/g, '') })} placeholder="e.g. 18400" /></label>
            <label>Opens page<select value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}>
              <option value="/">Home</option><option value="/test-series/gsssb-cce/">CCE test series</option><option value="/test-series/guvnl-vidyut-sahayak-je/">VS-JE (MGVCL) test series</option><option value="/pyq/">PYQ papers</option><option value="/jeet/">SRO Jeet</option><option value="/updates/">Latest jobs</option>
            </select></label>
          </div>
          <button type="submit" className="db-btn lg" disabled={busy}>{busy ? 'Making…' : 'Make link'}</button>
          {msg && <p className="db-note" role="status">{msg}</p>}
        </form>
      </Card>
      <Card title="Your group links" sub="Tap Copy and paste the link in that group. Numbers are for the chosen period.">
        {err ? <Err msg={err} /> : !data ? <Skel h={240} /> : data.items.length ? (
          <ul className="db-links">
            {data.items.map((l) => (
              <li key={l.code} className={l.active ? '' : 'off'}>
                <div className="db-links-h">
                  <span className="db-src"><Dot src={l.platform} /><b>{l.name}</b></span>
                  <span className="db-links-a">
                    <button type="button" className="db-btn sm" onClick={() => copy(l)}>{copied === l.code ? 'Copied ✓' : 'Copy link'}</button>
                    <button type="button" className="db-btn sm ghost" onClick={() => setFun(l)}>Journey</button>
                    <button type="button" className="db-link" onClick={() => toggle(l)}>{l.active ? 'Pause' : 'Resume'}</button>
                  </span>
                </div>
                <code className="db-url">{url(l)}</code>
                <div className="db-links-n">
                  <span><b>{num(l.visitors)}</b>visitors</span><span><b>{num(l.signups)}</b>sign-ups</span><span><b>{num(l.buyers)}</b>buyers</span><span><b>{inr(l.revenue)}</b>revenue</span><span><b>{pct(l.conv)}</b>conversion</span>
                  {l.members > 0 && <span><b>{l.per100 == null ? '—' : inr(l.per100)}</b>per 100 members</span>}
                </div>
              </li>
            ))}
          </ul>
        ) : <Empty>No links yet — make the first one above.</Empty>}
      </Card>
      {fun && <FunnelSheet days={days} by={{ grp: fun.code }} title={fun.name} close={() => setFun(null)} />}
    </div>
  );
}

/* ---------- Purchases ---------- */
export function SalesView({ days, filter, setFilter, openStudent }: { days: Days; filter: Record<string, string>; setFilter: (f: Record<string, string>) => void; openStudent: (id: number) => void }) {
  const [p, setP] = useState(1);
  useEffect(() => setP(1), [days, filter]);
  const { data, err } = useLoad(() => dash.sales(days, { ...filter, p }), [days, filter, p]);
  if (err) return <Err msg={err} />;
  const s: Sales | null = data;
  const chip = (k: string, label: string) => (filter[k] ? <button type="button" className="db-fchip" onClick={() => { const f = { ...filter }; delete f[k]; setFilter(f); }}>{label} ✕</button> : null);
  return (
    <div className="db-stack">
      <div className="db-kpis k3">
        <Kpi label="Purchases" value={s ? num(s.total) : '…'} sub={s?.free ? `${num(s.free)} free with a code` : 'paid orders'} />
        <Kpi label="Revenue" value={s ? inr(s.revenue) : '…'} sub={s && s.total > (s.free ?? 0) ? `avg ${inr(s.revenue / (s.total - (s.free ?? 0)))}` : ''} tone="gold" />
        <Kpi label="Buyers" value={s ? num(s.buyers) : '…'} sub="different students" />
      </div>
      {s && s.items.length > 0 && (
        <div className="db-items">
          {s.items.map((x) => (
            <button key={x.key} type="button" aria-pressed={filter.item === x.key} onClick={() => setFilter(filter.item === x.key ? { ...filter, item: '' } : { ...filter, item: x.key })}>
              <b>{x.name}</b><span>{num(x.n)} sold · {inr(x.revenue)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="db-toolbar">
        <Search value={filter.q || ''} onChange={(q) => setFilter({ ...filter, q })} placeholder="Name, email, phone, coupon or payment id" />
        {chip('src', `Platform: ${platformLabel(filter.src || '')}`)}{chip('group', `Group: ${filter.group}`)}{chip('ad', 'From one ad')}
      </div>
      <Card>
        {!s ? <Skel h={360} /> : s.rows.length ? (
          <ul className="db-sales">
            {s.rows.map((r) => (
              <li key={r.id}>
                <button type="button" className="db-sales-who" onClick={() => r.user && openStudent(r.user)} disabled={!r.user}>
                  <span className="db-av" aria-hidden="true">{r.name.charAt(0)}</span>
                  <span><b>{r.name}</b><small>{r.email || 'no email'}{r.phone ? ` · ${r.phone}` : ''}{r.buys > 1 ? ` · ${r.buys} purchases` : ''}</small></span>
                </button>
                <span className="db-sales-what"><b>{r.item}</b><small>{stamp(r.at)}{r.coupon ? ` · coupon ${r.coupon}` : ''}</small>
                  <span className={`db-act${r.user && !r.after ? ' idle' : ''}`}>
                    {!r.user ? 'Guest checkout — no activity' : r.after ? <>{num(r.after)} tests since buying{r.avg != null ? ` · avg ${r.avg}` : ''}{r.lastTest ? ` · last ${when(r.lastTest)}` : ''}</> : <>Has not started yet · seen {when(r.seen)}</>}
                  </span>
                </span>
                <span className="db-sales-src"><Src src={r.src} group={r.group} />{r.how && r.how !== 'tracked' && <small className={`db-how-t h-${r.how}`}>{HOW[r.how]}</small>}{r.ad && <small>ad: {r.ad}</small>}{r.landing && <small>landed on {r.landing}</small>}</span>
                <span className="db-sales-amt"><b>{r.amount ? inr(r.amount) : 'Free'}</b><small title="Razorpay payment id">{r.payment}</small></span>
              </li>
            ))}
          </ul>
        ) : <Empty>No purchases match.</Empty>}
        {s && <Pager page={p} pages={s.pages} go={setP} />}
      </Card>
    </div>
  );
}

/* ---------- Tests & ranks ---------- */
export function TestsView({ days, openStudent }: { days: Days; openStudent: (id: number) => void }) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('students');
  const [p, setP] = useState(1);
  const [paper, setPaper] = useState('');
  const { data, err } = useLoad(() => dash.tests(days, { q, sort, p }), [days, q, sort, p]);
  if (paper) return <PaperView paper={paper} back={() => setPaper('')} openStudent={openStudent} />;
  if (err) return <Err msg={err} />;
  const t: Tests | null = data;
  return (
    <div className="db-stack">
      <div className="db-kpis">
        <Kpi label="Tests submitted" value={t ? num(t.kpi.tests) : '…'} />
        <Kpi label="Students who tested" value={t ? num(t.kpi.students) : '…'} sub={t && t.kpi.students ? `${(t.kpi.tests / t.kpi.students).toFixed(1)} tests each` : ''} tone="gold" />
        <Kpi label="Re-attempts" value={t ? num(t.kpi.re) : '…'} sub={t && t.kpi.tests ? `${Math.round((100 * t.kpi.re) / t.kpi.tests)}% of all tests` : ''} />
        <Kpi label="Papers & mocks used" value={t ? num(t.kpi.papers) : '…'} />
      </div>
      <div className="db-toolbar">
        <Search value={q} onChange={(v) => { setQ(v); setP(1); }} placeholder="Exam or paper: cce, tier-1, 2024…" />
        <select className="db-select" value={sort} onChange={(e) => { setSort(e.target.value); setP(1); }} aria-label="Sort">
          <option value="students">Most students</option><option value="attempts">Most attempts</option><option value="recent">Latest activity</option><option value="avg">Highest average</option>
        </select>
      </div>
      <Card sub="All-India rank counts each student's first attempt only. Tap a paper for its rank list.">
        {!t ? <Skel h={320} /> : (
          <Tbl>
            <table>
              <thead><tr><th>Paper / mock</th><th className="r">Students</th><th className="r">Attempts</th><th className="r">Re-attempts</th><th className="r">Avg (1st)</th><th className="r">Top (1st)</th><th className="r">Last</th></tr></thead>
              <tbody>
                {t.rows.map((r) => (
                  <tr key={r.key} className="db-click" onClick={() => setPaper(r.key)}>
                    <td><b>{r.name}</b><small className="db-sub">{r.key}</small></td>
                    <td className="r b">{num(r.students)}</td><td className="r">{num(r.attempts)}</td><td className="r">{num(r.re)}</td><td className="r">{r.avg ?? '—'}</td><td className="r good">{r.top ?? '—'}</td><td className="r">{when(r.last)}</td>
                  </tr>
                ))}
                {!t.rows.length && <tr><td colSpan={7}><Empty>No tests in this period.</Empty></td></tr>}
              </tbody>
            </table>
          </Tbl>
        )}
        {t && <Pager page={p} pages={t.pages} go={setP} />}
      </Card>
    </div>
  );
}

function PaperView({ paper, back, openStudent }: { paper: string; back: () => void; openStudent: (id: number) => void }) {
  const [q, setQ] = useState('');
  const [p, setP] = useState(1);
  const { data, err } = useLoad(() => dash.test(paper, { q, p }), [paper, q, p]);
  const t: TestDetail | null = data;
  const maxD = Math.max(1, ...(t?.dist ?? []).map((x) => x[1]));
  return (
    <div className="db-stack">
      <button type="button" className="db-back" onClick={back}>‹ All tests</button>
      {err ? <Err msg={err} /> : !t ? <Skel h={400} /> : (
        <>
          <h2 className="db-h2">{t.name}</h2>
          <div className="db-kpis">
            <Kpi label="Students" value={num(t.kpi.students)} sub="ranked" />
            <Kpi label="All attempts" value={num(t.kpi.attempts)} sub={`${num(t.kpi.re)} re-attempts`} />
            <Kpi label="Average (1st try)" value={String(t.kpi.avg ?? '—')} sub={`top ${t.kpi.top ?? '—'}`} tone="gold" />
            <Kpi label="Gain on re-attempt" value={t.kpi.gain == null ? '—' : `+${t.kpi.gain}`} sub="avg marks (best − first)" />
            <Kpi label="Avg time (1st try)" value={t.kpi.secs ? dur(t.kpi.secs) : '—'} />
          </div>
          {t.dist.length > 1 && (
            <Card title="How students scored (1st try)" sub="Students per tenth of the top score">
              <div className="db-hist" role="img" aria-label="Score distribution">
                {t.dist.map(([b, n]) => <span key={b} title={`${n} students`}><i style={{ height: `${Math.max(3, (100 * n) / maxD)}%` }} /><small>{n}</small></span>)}
              </div>
              <div className="db-hist-x"><span>low marks</span><span>top score</span></div>
            </Card>
          )}
          <div className="db-toolbar"><Search value={q} onChange={(v) => { setQ(v); setP(1); }} placeholder="Find a student: name, email or phone" /><span className="db-count">{num(t.total)} ranked</span></div>
          <Card>
            <Tbl>
              <table>
                <thead><tr><th className="r">Rank</th><th>Student</th><th className="r">1st try</th><th className="r">✓ / ✗</th><th className="r">Time</th><th>All tries</th><th className="r">Best</th><th className="r">Last</th></tr></thead>
                <tbody>
                  {t.rows.map((r) => (
                    <tr key={r.user} className="db-click" onClick={() => openStudent(r.user)}>
                      <td className="r"><b className="db-rank">#{num(r.rank)}</b></td>
                      <td><b>{r.name}</b><small className="db-sub">{r.email || '—'}{r.phone ? ` · ${r.phone}` : ''}</small></td>
                      <td className="r b">{r.first}</td>
                      <td className="r"><span className="good">{r.right}</span> / <span className="bad">{r.wrong}</span></td>
                      <td className="r">{dur(r.secs)}</td>
                      <td><span className="db-trail">{r.trail.map((x, i) => <span key={i} className={i === 0 ? 'f' : x > r.trail[i - 1] ? 'up' : x < r.trail[i - 1] ? 'down' : ''}>{x}</span>)}</span>{r.tries > 1 && <small className="db-sub">{r.tries} attempts</small>}</td>
                      <td className="r">{r.best}{r.best > r.first && <small className="good"> +{+(r.best - r.first).toFixed(2)}</small>}</td>
                      <td className="r">{when(r.last)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Tbl>
            <Pager page={p} pages={t.pages} go={setP} />
          </Card>
        </>
      )}
    </div>
  );
}

/* ---------- Students ---------- */
export function StudentsView({ openStudent }: { openStudent: (id: number) => void }) {
  const [q, setQ] = useState('');
  const [buyers, setBuyers] = useState(false);
  const [p, setP] = useState(1);
  const { data, err } = useLoad(() => dash.students({ q, buyers: buyers ? 1 : undefined, p }), [q, buyers, p]);
  const s: Students | null = data;
  return (
    <div className="db-stack">
      <div className="db-toolbar">
        <Search value={q} onChange={(v) => { setQ(v); setP(1); }} placeholder="Name, email, phone or partner code" />
        <label className="db-check"><input type="checkbox" checked={buyers} onChange={(e) => { setBuyers(e.target.checked); setP(1); }} /> Buyers only</label>
        {s && <span className="db-count">{num(s.total)} students</span>}
      </div>
      <Card>
        {err ? <Err msg={err} /> : !s ? <Skel h={400} /> : (
          <Tbl>
            <table>
              <thead><tr><th>Student</th><th>Came from</th><th className="r">Tests</th><th className="r">Spent</th><th>Joined</th><th>Last active</th></tr></thead>
              <tbody>
                {s.rows.map((r) => (
                  <tr key={r.id} className="db-click" onClick={() => openStudent(r.id)}>
                    <td><b>{r.name}</b>{r.plan && <span className="db-tag">Jeet</span>}<small className="db-sub">{r.email || r.phone || '—'}</small></td>
                    <td><Src src={r.src} group={r.group} /></td>
                    <td className="r">{num(r.tests)}</td><td className="r b">{r.spent ? inr(r.spent) : '—'}</td><td>{when(r.joined)}</td><td>{when(r.seen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Tbl>
        )}
        {s && <Pager page={p} pages={s.pages} go={setP} />}
      </Card>
    </div>
  );
}

/** Side sheet with everything about one student. */
export function StudentSheet({ id, close }: { id: number; close: () => void }) {
  const { data, err } = useLoad(() => dash.student(id), [id]);
  const s: Student | null = data;
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [close]);
  return (
    <div className="db-sheet-wrap" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <aside className="db-sheet" role="dialog" aria-modal="true" aria-label="Student">
        <button type="button" className="db-x" onClick={close} aria-label="Close">✕</button>
        {err ? <Err msg={err} /> : !s ? <Skel h={500} /> : (
          <>
            <div className="db-sheet-h"><span className="db-av lg" aria-hidden="true">{s.name.charAt(0)}</span><div><h2>{s.name}</h2><p>{s.email || '—'}{s.phone ? ` · +91 ${s.phone}` : ''}</p></div></div>
            <dl className="db-facts">
              <div><dt>Came from</dt><dd><Src src={s.src} group={s.group} />{s.ad && <small>ad: {s.ad}</small>}{s.landing && <small>first page {s.landing}</small>}</dd></div>
              <div><dt>Joined</dt><dd>{s.joined ? stamp(s.joined) : '—'}</dd></div>
              <div><dt>Last active</dt><dd>{when(s.seen)}</dd></div>
              <div><dt>Plan</dt><dd>{s.plan ? `${s.plan.plan} till ${s.plan.until}` : 'Free'}</dd></div>
            </dl>
            <h3>Purchases</h3>
            {s.orders.length ? <ul className="db-mini-list">{s.orders.map((o, i) => <li key={i}><span><b>{o.item}</b><small>{stamp(o.at)} · {o.payment} · {platformLabel(o.src)}</small></span><b>{inr(o.amount)}</b></li>)}</ul> : <Empty>No purchases.</Empty>}
            <h3>Tests ({s.tests.length})</h3>
            {s.tests.length ? <ul className="db-mini-list">{s.tests.map((t, i) => <li key={i}><span><b>{t.name}</b><small>{stamp(t.at)} · {t.right} right · {t.wrong} wrong · {dur(t.secs)}{t.first ? '' : ' · re-attempt'}</small></span><span className="r"><b>{t.score}</b>{t.rank && <small>rank #{num(t.rank)}</small>}</span></li>)}</ul> : <Empty>No tests yet.</Empty>}
          </>
        )}
      </aside>
    </div>
  );
}

export { PLATFORM };

/* ---------- Ads ---------- */
const TONE: Record<string, string> = { good: 'Scale', ok: 'Healthy', warn: 'Fix', bad: 'Stop / fix', wait: 'Learning' };

export function AdsView({ days, go }: { days: Days; go: (tab: string, q?: Record<string, string>) => void }) {
  const [level, setLevel] = useState<'ad' | 'adset' | 'campaign' | 'platform'>('ad');
  const [spendFor, setSpendFor] = useState<AdRow | null>(null);
  const [tick, setTick] = useState(0);
  const { data, err } = useLoad(() => dash.ads(days, level), [days, level, tick]);
  const [fun, setFun] = useState<AdRow | null>(null);
  const [sort, setSort] = useState<'spend' | 'profit' | 'roas' | 'ctr'>('spend');
  const [busy, setBusy] = useState('');
  if (err) return <Err msg={err} />;
  if (!data) return <div className="db-stack"><Skel h={140} /><Skel h={260} /><Skel h={400} /></div>;
  const a: Ads = data, t = a.total;
  const sync = async () => { setBusy('Syncing…'); try { const r = await dash.adsSync(); setBusy(`Synced ${num(r.rows)} rows`); setTick((x) => x + 1); } catch (e) { setBusy((e as Error).message); } };
  const rows = [...a.rows].sort((x, y) => (y[sort] ?? -1e9) - (x[sort] ?? -1e9));
  const hasData = a.rows.length > 0;
  return (
    <div className="db-stack">
      <div className="db-adbar">
        <span className={`db-adbar-s ${a.status.connected ? 'on' : ''}`}><i aria-hidden="true" />{a.status.connected ? `Meta Ads auto-sync on · ${a.status.account}` : 'Ad links work on every platform · Meta auto-sync off'}</span>
        {a.status.last && <small>Updated {when(a.status.last)}</small>}
        {a.status.error && <small className="bad">{a.status.error}</small>}
        {a.status.connected && <button type="button" className="db-btn sm" onClick={sync} disabled={busy === 'Syncing…'}>Sync Meta now</button>}
        {busy && busy !== 'Syncing…' && <small>{busy}</small>}
      </div>

      <AdLinkMaker made={() => setTick((x) => x + 1)} />

      {hasData ? (
        <>
          <section className={`db-hero ads ${t.profit >= 0 ? 'up' : 'down'}`}>
            <div className="db-hero-top">
              <div>
                <span className="db-hero-l">Profit from ads</span>
                <b className="db-hero-v">{t.profit < 0 ? '−' : ''}{inr(Math.abs(t.profit))}</b>
                <span className="db-hero-s">Revenue {inr(t.revenue)} − spend {inr(t.spend)} − {a.status.fee}% payment fee · ROAS {t.roas ?? '—'}×</span>
              </div>
              <div className="db-legend"><span><i className="a" />Revenue from ads</span><span><i className="b" />Ad spend</span></div>
            </div>
            <AreaChart dark label="ad revenue" aLabel="Revenue" bLabel="Spend" fmt={inr} points={a.series.map((x) => ({ d: x.d, v: x.revenue }))} b={a.series.map((x) => x.spend)}
              tip={(i) => { const x = a.series[i]; return (
                <span className="db-area-tip-m">
                  <span>Profit <b className={x.profit >= 0 ? 'good' : 'bad'}>{x.profit < 0 ? '−' : ''}{inr(Math.abs(x.profit))}</b></span>
                  <span>Clicks <b>{num(x.clicks)}</b></span><span>Orders <b>{num(x.orders)}</b></span>
                </span>
              ); }} />
          </section>

          <div className="db-kpis">
            <Kpi label="Spend" value={inr(t.spend)} sub={`${num(t.imp)} views · ${num(t.reach)} people`} />
            <Kpi label="Revenue from ads" value={inr(t.revenue)} sub={`${num(t.orders)} orders`} tone="gold" />
            <Kpi label="ROAS" value={t.roas == null ? '—' : `${t.roas}×`} sub="₹ back for every ₹1" />
            <Kpi label="Cost per buyer" value={t.cac == null ? '—' : inr(t.cac)} sub={`${num(t.buyers)} buyers`} />
            <Kpi label="Cost per sign-up" value={t.cps == null ? '—' : inr(t.cps)} sub={`${num(t.signups)} sign-ups`} />
            <Kpi label="CTR" value={pct(t.ctr, 2)} sub={`${num(t.clicks)} clicks · CPC ${t.cpc == null ? '—' : inr(t.cpc)}`} />
          </div>
          {(() => {
            const best = a.rows.filter((r) => r.cac && r.buyers >= 2).sort((x, y) => (x.cac ?? 1e9) - (y.cac ?? 1e9))[0];
            return (
              <div className="db-callout is-plan">
                <b>Break-even: a buyer can cost up to {inr(t.breakeven)}</b>
                <span>
                  {t.cac == null ? 'No paid buyers from ads yet in this period.' : t.cac <= t.breakeven ? `Right now a buyer costs ${inr(t.cac)} — ads are making money.` : `Right now a buyer costs ${inr(t.cac)} — more than you earn from one. Cut the ads marked “Stop / fix”.`}
                  {best ? ` Next ₹1,000 on “${best.name}” should bring about ${Math.max(1, Math.round(1000 / (best.cac ?? 1000)))} buyers.` : ''}
                </span>
              </div>
            );
          })()}

          <div className="db-toolbar">
            <div className="db-seg sm" role="tablist" aria-label="Group by">
              {([['ad', 'Ads'], ['platform', 'Platforms'], ['adset', 'Ad sets'], ['campaign', 'Campaigns']] as const).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={level === k} onClick={() => setLevel(k)}>{l}</button>)}
            </div>
            <select className="db-select" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort">
              <option value="spend">Most spend</option><option value="profit">Most profit</option><option value="roas">Best ROAS</option><option value="ctr">Best CTR</option>
            </select>
          </div>

          <ul className="db-ads">
            {rows.map((r) => (
              <li key={r.id} className={`tone-${r.advice.tone}`}>
                <div className="db-ads-h">
                  {r.thumb ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.thumb} alt="" className="db-ads-t" loading="lazy" /> : <span className="db-ads-t ph" style={{ color: PLATFORM[ADSRC[r.platform] ?? '']?.color }} aria-hidden="true">{PLAT_SHORT[r.platform] ?? 'AD'}</span>}
                  <div className="db-ads-n">
                    <b>{r.name}</b>
                    <small>{level === 'platform' ? `${r.ads} ad${r.ads > 1 ? 's' : ''}` : <>{platformLabel(ADSRC[r.platform] ?? r.platform)}{level === 'ad' && r.via === 'meta' ? ` · ${[r.campaign, r.adset].filter(Boolean).join(' › ')}` : level !== 'ad' ? ` · ${r.ads} ad${r.ads > 1 ? 's' : ''}` : r.code ? ` · ?g=${r.code}` : ''}</>}{r.status ? ` · ${r.status}` : ''}</small>
                  </div>
                  <span className={`db-verdict is-${r.advice.tone}`}>{TONE[r.advice.tone]}</span>
                </div>
                <div className="db-ads-m">
                  <span><small>Spend{r.est ? ' (est.)' : ''}</small><b>{inr(r.spend)}</b></span>
                  <span><small>Revenue</small><b>{inr(r.revenue)}</b></span>
                  <span><small>Profit</small><b className={r.profit >= 0 ? 'good' : 'bad'}>{r.profit < 0 ? '−' : ''}{inr(Math.abs(r.profit))}</b></span>
                  <span><small>ROAS</small><b>{r.roas == null ? '—' : `${r.roas}×`}</b></span>
                  <span><small>CTR</small><b className={r.ctr != null && r.ctr < 0.7 ? 'bad' : ''}>{pct(r.ctr, 2)}</b></span>
                  <span><small>CPC</small><b>{r.cpc == null ? '—' : inr(r.cpc)}</b></span>
                  <span><small>CPM</small><b>{r.cpm == null ? '—' : inr(r.cpm)}</b></span>
                  <span><small>Frequency</small><b className={r.freq != null && r.freq > 3.5 ? 'bad' : ''}>{r.freq ?? '—'}</b></span>
                  <span><small>Clicks → site</small><b>{num(r.clicks)} → {num(r.visitors)}</b></span>
                  <span><small>Sign-ups</small><b>{num(r.signups)}</b>{r.cps != null && <em>{inr(r.cps)} each</em>}</span>
                  <span><small>Buyers</small><b>{num(r.buyers)}</b>{r.cac != null && <em>{inr(r.cac)} each</em>}</span>
                  <span><small>Visitor → buyer</small><b>{pct(r.conv, 2)}</b></span>
                </div>
                <p className={`db-advice is-${r.advice.tone}`}><b>{r.advice.title}.</b> {r.advice.text}</p>
                {r.est && <p className="db-est">Spend is estimated from the daily budget ({inr(r.budget)}/day). Tap “Add spend” to type the real amount from the ad platform.</p>}
                {level === 'ad' && (
                  <div className="db-ads-a">
                    <button type="button" className="db-btn sm ghost" onClick={() => setFun(r)}>Journey</button>
                    {r.via === 'link' && <button type="button" className="db-btn sm ghost" onClick={() => setSpendFor(r)}>Add spend</button>}
                    {r.via === 'link' && <CopyBtn text={`${typeof window !== 'undefined' ? location.origin : ''}${r.target || '/'}?g=${r.code}`} label="Copy ad link" />}
                    {r.buyers > 0 && <button type="button" className="db-link" onClick={() => go('sales', { ad: r.id })}>Who bought ›</button>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Card><Empty>No ad numbers for this period yet. Connect Meta Ads or upload a CSV below.</Empty></Card>
      )}

      <AdsSetup status={a.status} setup={a.setup} done={() => setTick((x) => x + 1)} />
      {spendFor && <SpendSheet ad={spendFor} close={() => setSpendFor(null)} saved={() => { setSpendFor(null); setTick((x) => x + 1); }} />}
      {fun && <FunnelSheet days={days} by={fun.via === 'link' ? { grp: fun.code } : { ad: fun.id }} title={fun.name} close={() => setFun(null)} sales={fun.buyers ? () => { setFun(null); go('sales', { ad: fun.id }); } : undefined} />}
    </div>
  );
}

const ADSRC: Record<string, string> = { instagram: 'ig_ads', facebook: 'fb_ads', google: 'google_ads', youtube: 'yt_ads', x: 'x_ads', chatgpt: 'chatgpt_ads', telegram: 'tg_ads', other: 'other_ads' };
const PLAT_SHORT: Record<string, string> = { instagram: 'IG', facebook: 'FB', google: 'G', youtube: 'YT', x: 'X', chatgpt: 'AI', telegram: 'TG', other: 'AD' };
const AD_PLATS = ['instagram', 'facebook', 'google', 'youtube', 'x', 'chatgpt', 'telegram', 'other'];
const PAGES: [string, string][] = [['/test-series/gsssb-cce/', 'CCE test series'], ['/test-series/guvnl-vidyut-sahayak-je/', 'VS-JE (MGVCL) test series'], ['/', 'Home'], ['/pyq/', 'PYQ papers'], ['/jeet/', 'SRO Jeet'], ['/updates/', 'Latest jobs']];

function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" className="db-btn sm" onClick={() => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }).catch(() => {})}>{ok ? 'Copied ✓' : label}</button>;
}

/** The simple way for every platform: one link per ad. Paste it as the ad's website link — nothing else to set up. */
function AdLinkMaker({ made }: { made: () => void }) {
  const [f, setF] = useState({ platform: 'google', name: '', target: PAGES[0][0], budget: '' });
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ url: string } | null>(null);
  const [err, setErr] = useState('');
  const site = typeof window !== 'undefined' ? location.origin : '';
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr(''); setOut(null);
    try {
      const r = await dash.adLink({ platform: f.platform, name: f.name, target: f.target, budget: Number(f.budget) || 0 });
      setOut({ url: `${site}${f.target}?g=${r.code}` }); setF({ ...f, name: '', budget: '' }); made();
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  return (
    <Card title="Make an ad link" sub="Works for Instagram, Facebook, Google, YouTube, X, ChatGPT and any other ad. Paste the link as the ad’s website / landing page — every visit, sign-up and sale is then counted to that exact ad.">
      <form className="db-form" onSubmit={save}>
        <div className="db-chips" role="radiogroup" aria-label="Where the ad runs">
          {AD_PLATS.map((p) => <button key={p} type="button" role="radio" aria-checked={f.platform === p} onClick={() => setF({ ...f, platform: p })}><Dot src={ADSRC[p]} />{platformLabel(ADSRC[p]).replace(/ ads$/, '')}</button>)}
        </div>
        <label>Ad name<input required maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. CCE search ad — free mock" /></label>
        <div className="db-form-row">
          <label>Opens page<select value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })}>{PAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label>Daily budget ₹ (optional)<input inputMode="numeric" value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value.replace(/\D/g, '') })} placeholder="e.g. 300" /></label>
        </div>
        <p className="db-hint">With a daily budget, spend is filled in by itself every day (marked “est.”) until you type the real amount.</p>
        <button type="submit" className="db-btn lg" disabled={busy}>{busy ? 'Making…' : 'Make ad link'}</button>
        {err && <p className="db-err" role="alert">{err}</p>}
        {out && <div className="db-made"><b>Ready — paste this as the ad’s link:</b><div className="db-copy"><code>{out.url}</code><CopyBtn text={out.url} /></div></div>}
      </form>
    </Card>
  );
}

/** Type what an ad link cost (from the ad platform’s own screen), for one day or a range. */
function SpendSheet({ ad, close, saved }: { ad: AdRow; close: () => void; saved: () => void }) {
  const today = new Date(Date.now() + 19800e3).toISOString().slice(0, 10);
  const [f, setF] = useState({ from: today, to: today, amount: '', clicks: '', impressions: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [close]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try { await dash.adSpend({ code: ad.code, from: f.from, to: f.to, amount: Number(f.amount) || 0, clicks: Number(f.clicks) || 0, impressions: Number(f.impressions) || 0 }); saved(); } catch (x) { setErr((x as Error).message); setBusy(false); }
  }
  return (
    <div className="db-sheet-wrap" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <aside className="db-sheet" role="dialog" aria-modal="true" aria-label={`Spend for ${ad.name}`}>
        <button type="button" className="db-x" onClick={close} aria-label="Close">✕</button>
        <div className="db-sheet-h"><div><h2>Add spend</h2><p>{ad.name} · {platformLabel(ADSRC[ad.platform] ?? ad.platform)}</p></div></div>
        <form className="db-form" onSubmit={save} style={{ marginTop: 16 }}>
          <div className="db-form-row">
            <label>From<input type="date" required value={f.from} max={today} onChange={(e) => setF({ ...f, from: e.target.value })} /></label>
            <label>To<input type="date" required value={f.to} max={today} onChange={(e) => setF({ ...f, to: e.target.value })} /></label>
          </div>
          <label>Amount spent ₹ (total for these days)<input required inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/[^\d.]/g, '') })} placeholder="e.g. 1500" /></label>
          <div className="db-form-row">
            <label>Clicks (optional)<input inputMode="numeric" value={f.clicks} onChange={(e) => setF({ ...f, clicks: e.target.value.replace(/\D/g, '') })} /></label>
            <label>Impressions / views (optional)<input inputMode="numeric" value={f.impressions} onChange={(e) => setF({ ...f, impressions: e.target.value.replace(/\D/g, '') })} /></label>
          </div>
          <p className="db-hint">Copy these from the ad platform’s report. They replace anything already saved for these days.</p>
          <button type="submit" className="db-btn lg" disabled={busy}>{busy ? 'Saving…' : 'Save spend'}</button>
          {err && <p className="db-err" role="alert">{err}</p>}
        </form>
      </aside>
    </div>
  );
}

function AdsSetup({ status, setup, done }: { status: Ads['status']; setup: Ads['setup']; done: () => void }) {
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState('');
  const upload = async (file?: File) => {
    if (!file) return;
    setMsg('Reading…');
    try { const r = await dash.adsCsv(await file.text()); setMsg(`Added ${num(r.rows)} rows.`); done(); } catch (e) { setMsg((e as Error).message); }
  };
  const row = (k: string, title: string, sub: string, body: ReactNode) => (
    <li className={open === k ? 'on' : ''}>
      <button type="button" className="db-acc" aria-expanded={open === k} onClick={() => setOpen(open === k ? '' : k)}><b>{title}</b><span>{sub}</span></button>
      {open === k && <div className="db-acc-b">{body}</div>}
    </li>
  );
  return (
    <Card title="Ad cost — pick the easiest way" sub="Results (visits, sign-ups, sales) come in by themselves from the ad link. Only the cost has to come from the ad platform.">
      <ul className="db-accs">
        {row('type', 'Type it (any platform)', 'Simplest. Tap “Add spend” on an ad and copy the amount from the platform.', <p>Works for Google, YouTube, X, ChatGPT, Telegram — anything. Do it once a week for a whole week at a time.</p>)}
        {row('budget', 'Daily budget (automatic estimate)', 'Give the ad a daily budget when you make its link.', <p>Every day the budget is added as “est.” spend while the ad link is active. Type the real amount later and it replaces the estimate.</p>)}
        {row('google', 'Google & YouTube ads — automatic', 'Paste a small script in Google Ads once. Cost comes in every day.', <>
          <ol className="db-steps"><li><span>Use the ad link as each ad’s Final URL.</span></li><li><span>Google Ads → Tools → Bulk actions → Scripts → + New script → paste this → Authorize → Run.</span></li><li><span>Set Frequency to <b>Daily</b>.</span></li></ol>
          <div className="db-copy"><code className="db-code">{setup.google.split('\n').slice(0, 3).join(' ')} …</code><CopyBtn text={setup.google} label="Copy script" /></div>
        </>)}
        {row('meta', status.connected ? 'Instagram & Facebook — auto-sync is on' : 'Instagram & Facebook — automatic', status.connected ? `Account ${status.account}. Updates twice a day.` : 'Paste a read-only token once in WordPress.', <>
          <p>WordPress → Settings → SRO API → Meta ads token (ads_read) and ad account number. Use the ad link as the website URL, or add these URL parameters to the ad:</p>
          <div className="db-copy"><code>{status.params}</code><CopyBtn text={status.params} /></div>
        </>)}
        {row('csv', 'Upload a CSV export', 'From Meta Ads Manager (needs Day and Ad ID columns).', <label className="db-btn sm ghost db-file">Upload CSV<input type="file" accept=".csv,text/csv" onChange={(e) => upload(e.target.files?.[0])} /></label>)}
        {row('hook', 'Zapier / Make / any tool', 'Send daily cost to your private address.', <>
          <p>POST JSON to this address: <code>{'{ key, rows: [{ date, code, cost, clicks, impressions }] }'}</code></p>
          <div className="db-copy"><code>{setup.hook}</code><CopyBtn text={setup.hook} /></div>
          <div className="db-copy"><code>{setup.key}</code><CopyBtn text={setup.key} label="Copy key" /></div>
          <p className="db-hint">Keep the key private — anyone with it can add ad costs.</p>
        </>)}
      </ul>
      {msg && <small className="db-note" role="status">{msg}</small>}
    </Card>
  );
}

/* ---------- Recover ---------- */
export function RecoverView({ days, openStudent }: { days: Days; openStudent: (id: number) => void }) {
  const [p, setP] = useState(1);
  const { data, err } = useLoad(() => dash.recover(days, p), [days, p]);
  if (err) return <Err msg={err} />;
  const r: Recover | null = data;
  const site = typeof window !== 'undefined' ? location.origin.replace(/^https?:\/\//, '') : '';
  const wa = (x: Recover['rows'][number]) => {
    const first = x.name && x.name !== 'Guest' ? x.name.split(' ')[0] : '';
    const text = `Namaste${first ? ' ' + first : ''}! ${x.item} nu payment adhuru rahi gayu. Koi problem aavi hoy to aa message no reply karo — hu madad karish. ${site}`;
    return `https://wa.me/91${x.phone}?text=${encodeURIComponent(text)}`;
  };
  return (
    <div className="db-stack">
      <div className="db-kpis k3">
        <Kpi label="Did not finish paying" value={r ? num(r.total) : '…'} sub={`last ${r?.days ?? 30} days, not paid later`} />
        <Kpi label="Money waiting" value={r ? inr(r.value) : '…'} tone="gold" />
        <Kpi label="Reply fast" value="Same day" sub="Message within a few hours — most people come back" />
      </div>
      <Card sub="People who opened payment and stopped. Anyone who paid later for the same item is removed by itself.">
        {!r ? <Skel h={360} /> : r.rows.length ? (
          <ul className="db-rec">
            {r.rows.map((x) => (
              <li key={x.id}>
                <button type="button" className="db-sales-who" onClick={() => x.user && openStudent(x.user)} disabled={!x.user}>
                  <span className="db-av" aria-hidden="true">{x.name.charAt(0)}</span>
                  <span><b>{x.name}</b><small>{x.email || 'no email'}{x.phone ? ` · ${x.phone}` : ''}</small></span>
                </button>
                <span className="db-rec-what"><b>{x.item} · {inr(x.amount)}</b><small>{when(x.at)}{x.tries > 1 ? ` · tried ${x.tries} times` : ''}{x.coupon ? ` · coupon ${x.coupon}` : ''}</small><Src src={x.src} group={x.group} /></span>
                <span className="db-rec-a">
                  {x.phone && <a className="db-btn sm wa" href={wa(x)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
                  {x.phone && <a className="db-btn sm ghost" href={`tel:+91${x.phone}`}>Call</a>}
                  {x.email && <a className="db-link" href={`mailto:${x.email}?subject=${encodeURIComponent(x.item + ' — payment')}`}>Email</a>}
                </span>
              </li>
            ))}
          </ul>
        ) : <Empty>Nobody is stuck at payment right now.</Empty>}
        {r && <Pager page={p} pages={r.pages} go={setP} />}
      </Card>
    </div>
  );
}


/* ---------- Coupons ---------- */
const CP_STATE: Record<Coupons['rows'][number]['state'], string> = { live: 'Live', finished: 'All used', ended: 'Date over', off: 'Switched off' };
const day = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** The ₹50 offer on rankpredictor.net (poster and popup there, code RANK50 here): clicks that arrived, and what became of them. */
const RP_CODE = 'RANK50';
function RankPredictorOffer({ days, row, pick, on }: { days: Days; row: Coupons['rows'][number] | undefined; pick: (c: string) => void; on: boolean }) {
  const { data } = useLoad(() => dash.sources(days), [days]);
  if (!row) return null;
  const clicks = data ? data.platforms.find((x) => x.src === 'rankpredictor')?.visitors ?? 0 : null;
  return (
    <Card title="SRO Jeet offer on RankPredictor" sub="Poster and popup on rankpredictor.net, ₹50 off with RANK50" action={<button type="button" className="db-btn sm" aria-pressed={on} onClick={() => pick(RP_CODE)}>{on ? 'Show all codes' : 'See who bought'}</button>}>
      <div className="db-kpis">
        <Kpi label="Came from RankPredictor" value={clicks === null ? '…' : num(clicks)} sub="students, any link there" />
        <Kpi label="Stopped at payment" value={num(row.open)} sub="opened it, did not pay" />
        <Kpi label="Bought" value={num(row.n)} sub={clicks ? `${pct((100 * row.n) / clicks)} of those who came` : 'with the code'} />
        <Kpi label="Earned" value={inr(row.revenue)} tone="gold" />
      </div>
      <p className="db-cp-n"><a href="https://rankpredictor.net/wp-admin/edit.php?post_type=sro_exam&page=sro-rp-insights#offer" target="_blank" rel="noopener">How many saw and clicked the popup →</a></p>
    </Card>
  );
}

export function CouponsView({ days, openStudent }: { days: Days; openStudent: (id: number) => void }) {
  const [code, setCode] = useState('');
  const [p, setP] = useState(1);
  const { data, err } = useLoad(() => dash.coupons(days, code, p), [days, code, p]);
  const list = useRef<HTMLDivElement>(null);
  const pick = (c: string) => { setCode(c === code ? '' : c); setP(1); if (c !== code) list.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  if (err) return <Err msg={err} />;
  const c: Coupons | null = data;
  return (
    <div className="db-stack">
      <div className="db-kpis">
        <Kpi label="Times a code was used" value={c ? num(c.kpi.uses) : '…'} sub={c ? `by ${num(c.kpi.students)} student${c.kpi.students === 1 ? '' : 's'}` : ''} />
        <Kpi label="Unlocked free (₹0)" value={c ? num(c.kpi.free) : '…'} sub="the code covered the full price" />
        <Kpi label="Earned with codes" value={c ? inr(c.kpi.revenue) : '…'} tone="gold" />
        <Kpi label="Codes live now" value={c ? num(c.kpi.live) : '…'} sub={c ? `${num(c.rows.length)} made in all` : ''} />
      </div>
      {c && <RankPredictorOffer days={days} row={c.rows.find((x) => x.code === RP_CODE)} pick={pick} on={code === RP_CODE} />}
      <Card title="Your codes" sub="Uses and uses left are for all time; money is for the period above. Tap a code to see who used it." action={<a className="db-btn sm" href="/wp-admin/admin.php?page=sro-growth-coupons">New code</a>}>
        {!c ? <Skel h={260} /> : c.rows.length ? (
          <ul className="db-cp">
            {c.rows.map((x) => (
              <li key={x.code}>
                <button type="button" aria-pressed={code === x.code} onClick={() => pick(x.code)}>
                  <span className="db-cp-h"><b>{x.code}</b><i className={`db-cp-s ${x.state}`}>{CP_STATE[x.state]}</i></span>
                  <span className="db-cp-d">{x.off} · {x.on}{x.ends ? ` · till ${day(x.ends)}` : ''}{x.note ? <small>{x.note}</small> : null}</span>
                  <span className="db-cp-u">
                    <span><b>{num(x.used)}</b>{x.max ? ` of ${num(x.max)} used` : ' used, no limit'}</span>
                    {x.max > 0 && <em>{x.used >= x.max ? 'none left' : `${num(x.max - x.used)} left`}</em>}
                    {x.max > 0 && <span className="db-cp-b" aria-hidden="true"><i style={{ width: `${Math.min(100, (100 * x.used) / x.max)}%` }} /></span>}
                  </span>
                  <span className="db-cp-m"><b>{x.n > 0 && x.free === x.n ? 'Free' : inr(x.revenue)}</b><small>{x.last ? `last used ${when(x.last)}` : 'not used yet'}{x.open ? ` · ${num(x.open)} stopped at payment` : ''}</small></span>
                </button>
              </li>
            ))}
          </ul>
        ) : <Empty>No codes yet. Make one in WordPress → MockExam Growth → Coupons &amp; offers.</Empty>}
        {c && c.personal.made > 0 && <p className="db-cp-n">Personal 10% codes from the reminder email: {num(c.personal.made)} sent in all, {num(c.personal.used)} used in this period, {inr(c.personal.revenue)} earned.</p>}
      </Card>
      <div ref={list} className="db-cp-list">
        <Card title={code ? `Who used ${code}` : 'Who used a code'} sub={c ? `${num(c.total)} in this period` : ''} action={code ? <button type="button" className="db-fchip" onClick={() => pick(code)}>Show all codes ✕</button> : undefined}>
          {!c ? <Skel h={240} /> : c.uses.length ? (
            <ul className="db-sales">
              {c.uses.map((r) => (
                <li key={r.id}>
                  <button type="button" className="db-sales-who" onClick={() => r.user && openStudent(r.user)} disabled={!r.user}>
                    <span className="db-av" aria-hidden="true">{r.name.charAt(0)}</span>
                    <span><b>{r.name}</b><small>{r.email || 'no email'}{r.phone ? ` · ${r.phone}` : ''}</small></span>
                  </button>
                  <span className="db-sales-what"><b>{r.item}</b><small>{stamp(r.at)}</small></span>
                  <span className="db-sales-src"><code className="db-cp-c">{r.code}</code></span>
                  <span className="db-sales-amt"><b>{r.amount ? inr(r.amount) : 'Free'}</b></span>
                </li>
              ))}
            </ul>
          ) : <Empty>{code ? `Nobody used ${code} in this period. Choose “All time” above to see older uses.` : 'No code was used in this period.'}</Empty>}
          {c && <Pager page={p} pages={c.pages} go={setP} />}
        </Card>
      </div>
    </div>
  );
}

/* ---------- feedback & paper requests ---------- */

const FB_ST: [FbStatus | '', string][] = [['new', 'New'], ['working', 'Fixing'], ['published', 'Done'], ['', 'All'], ['spam', 'Spam']];
const STAR_LABEL = ['', 'Poor', 'Okay', 'Good', 'Very good', 'Excellent'];
const Stars = ({ n }: { n: number }) => (
  <span className="db-stars" aria-label={`${n} out of 5 stars`}>{[1, 2, 3, 4, 5].map((i) => <span key={i} aria-hidden="true" className={i <= n ? 'on' : ''}>★</span>)}</span>
);

export function FeedbackView({ days, openStudent }: { days: Days; openStudent: (id: number) => void }) {
  const [kind, setKind] = useState<'feedback' | 'requests'>('feedback');
  const [st, setSt] = useState<FbStatus | ''>('new');
  const [p, setP] = useState(1);
  const [tick, setTick] = useState(0);
  const [moved, setMoved] = useState<Record<number, FbStatus>>({});
  const [busy, setBusy] = useState(0);
  const [msg, setMsg] = useState('');
  const { data, err } = useLoad(() => dash.feedback(days, { kind, status: st, p }), [days, kind, st, p, tick]);
  const f: Feedback | null = data;
  useEffect(() => { setMoved({}); }, [data]);
  const move = async (x: FeedbackRow, s: FbStatus) => {
    setBusy(x.id); setMsg('');
    try { await dash.feedbackStatus(x.id, s); setMoved((m) => ({ ...m, [x.id]: s })); setTimeout(() => setTick((t) => t + 1), 900); }
    catch (e) { setMsg((e as Error).message); }
    finally { setBusy(0); }
  };
  const c = f?.counts[kind];
  const fb = kind === 'feedback';
  const reply = (x: FeedbackRow) => {
    const first = x.name ? x.name.split(' ')[0] : '';
    return `Namaste${first ? ' ' + first : ''}! "${x.about}" mate tamaro feedback malyo, aabhar. `;
  };
  return (
    <div className="db-stack">
      <div className="db-fb-bar">
        <div className="db-seg sm" role="tablist" aria-label="What to show">
          <button type="button" role="tab" aria-selected={fb} onClick={() => { setKind('feedback'); setP(1); }}>Feedback{f && f.counts.feedback.new ? ` · ${f.counts.feedback.new} new` : ''}</button>
          <button type="button" role="tab" aria-selected={!fb} onClick={() => { setKind('requests'); setP(1); }}>Paper requests{f && f.counts.requests.new ? ` · ${f.counts.requests.new} new` : ''}</button>
        </div>
        <div className="db-chips" role="radiogroup" aria-label="Status">
          {FB_ST.map(([k, l]) => (
            <button key={l} type="button" role="radio" aria-checked={st === k} onClick={() => { setSt(k); setP(1); }}>
              {l}{c && k ? ` (${c[k]})` : ''}
            </button>
          ))}
        </div>
      </div>
      {fb && (
        <div className="db-kpis k3">
          <Kpi label="Feedback received" value={f ? num(f.rating.n) : '…'} sub="in this period (spam left out)" />
          <Kpi label="Average rating" value={f ? (f.rating.avg !== null ? `${f.rating.avg.toFixed(1)} ★` : '—') : '…'} sub={f?.rating.avg ? STAR_LABEL[Math.round(f.rating.avg)] : 'no ratings yet'} tone="gold" />
          <Kpi label="Waiting for you" value={c ? num(c.new) : '…'} sub="new — not checked yet" />
        </div>
      )}
      {fb && f && f.rating.n > 0 && (
        <Card title="How students rate the tests">
          <Bars rows={[5, 4, 3, 2, 1].map((n) => ({ key: String(n), label: <><Stars n={n} /> {STAR_LABEL[n]}</>, value: f.rating.stars[n - 1] }))} />
        </Card>
      )}
      <Card sub={fb ? 'Star rating and comments from the analysis after every test and the /feedback/ page. Mark one "Fixing" while you act on it, then "Done".' : 'Students asking for papers we do not have yet. Files they uploaded open in wp-admin → Tools → SRO Paper Requests.'}>
        {msg && <Err msg={msg} />}
        {err ? <Err msg={err} /> : !f ? <Skel h={360} /> : f.rows.length ? (
          <ul className="db-rec db-fb">
            {f.rows.map((x) => {
              const now = moved[x.id] || x.status;
              return (
                <li key={x.id} className={moved[x.id] ? 'is-moved' : ''}>
                  <button type="button" className="db-sales-who" onClick={() => x.user && openStudent(x.user)} disabled={!x.user}>
                    <span className="db-av" aria-hidden="true">{(x.name || 'G').charAt(0)}</span>
                    <span><b>{x.name || 'Guest'}</b><small>{x.email || 'not signed in'}{x.phone ? ` · ${x.phone}` : ''}</small></span>
                  </button>
                  <span className="db-rec-what">
                    <b>{x.about}</b>
                    {fb ? (
                      <span className="db-fb-meta"><Stars n={x.stars} />{x.stars ? <small>{STAR_LABEL[x.stars]}</small> : null}{x.score && <small>· score {x.score}</small>}</span>
                    ) : (x.board || x.detail) && <small>{[x.board, x.detail].filter(Boolean).join(' · ')}{x.files ? ` · ${x.files} file${x.files > 1 ? 's' : ''}` : ''}</small>}
                    {x.text ? <q className="db-fb-text">{x.text}</q> : fb ? <small>No comment — rating only.</small> : null}
                    <small>{when(x.at)}</small>
                  </span>
                  <span className="db-rec-a">
                    {(['working', 'published', 'spam'] as FbStatus[]).filter((s) => s !== now).map((s) => (
                      <button key={s} type="button" className={`db-btn sm${s === 'published' ? '' : ' ghost'}`} disabled={busy === x.id} onClick={() => move(x, s)}>
                        {s === 'working' ? 'Fixing' : s === 'published' ? 'Done' : 'Spam'}
                      </button>
                    ))}
                    {now !== 'new' && <button type="button" className="db-link" disabled={busy === x.id} onClick={() => move(x, 'new')}>Back to new</button>}
                    {x.phone && <a className="db-btn sm wa" href={`https://wa.me/91${x.phone}?text=${encodeURIComponent(reply(x))}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
                    {x.email && <a className="db-link" href={`mailto:${x.email}?subject=${encodeURIComponent((fb ? 'Your feedback — ' : 'Your paper request — ') + x.about)}`}>Email</a>}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : <Empty>{fb ? (st === 'new' ? 'No new feedback yet. It shows here as soon as a student rates a test.' : 'Nothing here.') : 'No paper requests here.'}</Empty>}
        {f && <Pager page={p} pages={f.pages} go={setP} />}
      </Card>
    </div>
  );
}
