'use client';
// Day-by-day study plan for the GSSSB Work Assistant 461 pack, counted back from the day before the exam.
// The plan starts on the day the student first opens it (or buys) and is saved on this browser; "Start again
// from today" rebuilds it. Fewer days left → more hours per day, faster test pace, and still every test before the
// last day. Exam date comes from lib/waCourse.ts (one place to change when GSSSB moves it).
import { useEffect, useMemo, useState } from 'react';
import { WA_EXAM, planDays, type PlanDay } from '@/lib/waCourse';

const KEY = 'wa461-plan-start';
const DAY = 86400000;
const istToday = () => { const d = new Date(Date.now() + 5.5 * 3600000); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); };
const iso = (d: Date) => d.toISOString().slice(0, 10);
const fmt = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', weekday: 'short', timeZone: 'UTC' });

export type PlanTest = { slug: string; title: string; href: string; kind: 'subject' | 'full' | 'premium' | 'pyq' | 'parta'; subject?: string; live: boolean };

export default function WaPlan({ tests }: { tests: PlanTest[] }) {
  const [start, setStart] = useState<string | null>(null);
  const [open, setOpen] = useState<number>(0);
  useEffect(() => {
    let s = iso(istToday());
    try { const v = localStorage.getItem(KEY); if (v && v <= s) s = v; else localStorage.setItem(KEY, s); } catch { /* private mode: plan from today */ }
    setStart(s);
  }, []);
  const plan = useMemo(() => (start ? planDays(new Date(`${start}T00:00:00Z`), tests) : null), [start, tests]);
  const today = iso(istToday());
  useEffect(() => { if (!plan) return; const w = plan.weeks.findIndex((wk) => wk.some((d) => d.date >= today)); setOpen(w < 0 ? 0 : w); }, [plan, today]);

  if (!plan) return <div className="wp-card wp-loading">Making your plan…</div>;
  const left = Math.max(0, Math.round((new Date(`${WA_EXAM.date}T00:00:00Z`).getTime() - istToday().getTime()) / DAY));
  const reset = () => { const s = iso(istToday()); try { localStorage.setItem(KEY, s); } catch { /* ignore */ } setStart(s); };

  return (
    <div className="wp">
      <div className="wp-top">
        <div className="wp-count"><b>{left}</b><span>days to the exam<br />{WA_EXAM.label}</span></div>
        <div className="wp-sum">
          <p><b>{plan.days.length} study days</b> · {plan.phases.map((p) => `${p.name} ${p.days}d`).join(' · ')}</p>
          <p>Daily time <b>{plan.minH}–{plan.maxH} hours</b> (goes up as the exam comes closer) · last day {fmt(new Date(`${plan.days[plan.days.length - 1].date}T00:00:00Z`))} = light revision</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>Missed days? Start again from today</button>
        </div>
      </div>
      <div className="wp-phases">{plan.phases.map((p) => <span key={p.name} className={`wp-ph wp-${p.key}`}><b>{p.name}</b> {p.text}</span>)}</div>
      {plan.weeks.map((wk, i) => (
        <details key={wk[0].date} className="wp-week" open={i === open} onToggle={(ev) => { if ((ev.target as HTMLDetailsElement).open) setOpen(i); }}>
          <summary><b>Week {i + 1}</b> <span>{fmt(new Date(`${wk[0].date}T00:00:00Z`))} – {fmt(new Date(`${wk[wk.length - 1].date}T00:00:00Z`))}</span><em>{wk.reduce((s, d) => s + d.items.filter((x) => x.test).length, 0)} tests</em></summary>
          <ol className="wp-days">{wk.map((d) => <DayRow key={d.date} d={d} today={today} />)}</ol>
        </details>
      ))}
    </div>
  );
}

function DayRow({ d, today }: { d: PlanDay; today: string }) {
  return (
    <li className={`wp-day${d.date === today ? ' is-today' : ''}${d.date < today ? ' is-past' : ''}`}>
      <div className="wp-dh"><b>{fmt(new Date(`${d.date}T00:00:00Z`))}</b><span>{d.hours} h</span>{d.date === today && <em>Today</em>}</div>
      <ul>{d.items.map((x, k) => (
        <li key={k} className={x.test && !x.test.live ? 'soon' : ''}>
          {x.test ? (x.test.live ? <a href={x.test.href}>{x.text}</a> : <span>{x.text} <small>(releasing soon)</small></span>) : <span>{x.text}</span>}
        </li>
      ))}</ul>
    </li>
  );
}
