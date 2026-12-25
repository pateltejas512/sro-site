'use client';
// Owner dashboard shell: access check, period, sections. Lives at /dashboard/ (noindex), outside wp-admin.
import { useCallback, useEffect, useState } from 'react';
import { dash, DashError, type Days } from '@/lib/dash';
import { DEMO } from '@/lib/api';
import { AdsView, CouponsView, LinksView, OverviewView, FeedbackView, RecoverView, SalesView, SourcesView, StudentSheet, StudentsView, TestsView } from './Views';

const TABS = [
  { k: 'overview', label: 'Overview', ic: 'M3 13h4v8H3zM10 8h4v13h-4zM17 3h4v18h-4z' },
  { k: 'sources', label: 'Sources', ic: 'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 11v1h1' },
  { k: 'links', label: 'Group links', ic: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' },
  { k: 'ads', label: 'Ads', ic: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13' },
  { k: 'sales', label: 'Purchases', ic: 'M4 5h2l2.4 10.2a1 1 0 0 0 1 .8h8.3a1 1 0 0 0 1-.8L20 8H7M10 20h.01M17 20h.01' },
  { k: 'coupons', label: 'Coupons', ic: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v2M14 11v2M14 15v2' },
  { k: 'recover', label: 'Recover', ic: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2' },
  { k: 'tests', label: 'Tests & ranks', ic: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3' },
  { k: 'feedback', label: 'Feedback', ic: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5' },
  { k: 'students', label: 'Students', ic: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 19v-1a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8' },
] as const;
type Tab = (typeof TABS)[number]['k'];
const PERIODS: [Days, string][] = [[1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days'], [365, '1 year'], [0, 'All time']];

const Ic = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

export default function Dashboard() {
  const [who, setWho] = useState<{ name: string; email: string } | null>(null);
  const [gate, setGate] = useState<'loading' | 'signin' | 'denied' | 'ok'>('loading');
  const [deny, setDeny] = useState('');
  const [tab, setTab] = useState<Tab>('overview');
  const [days, setDays] = useState<Days>(30);
  const [salesFilter, setSalesFilter] = useState<Record<string, string>>({});
  const [student, setStudent] = useState<number | null>(null);
  const [stamp, setStamp] = useState(0);
  const site = typeof window !== 'undefined' ? location.origin : '';

  const check = useCallback(() => {
    dash.me().then((m) => { setWho(m); setGate('ok'); }).catch((e: DashError) => {
      if (e.status === 401 || /sign in/i.test(e.message) && e.status !== 403) { setGate('signin'); return; }
      setDeny(e.message); setGate(e.status === 403 ? 'denied' : 'signin');
    });
  }, []);
  useEffect(() => {
    check();
    const on = () => check();
    window.addEventListener('sro:user', on);
    return () => window.removeEventListener('sro:user', on);
  }, [check]);
  useEffect(() => {
    const fromHash = () => { const h = location.hash.slice(1) as Tab; if (TABS.some((t) => t.k === h)) setTab(h); };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    try { const v = localStorage.getItem('sro:dash-days'); const d = Number(v); if (v !== null && [0, 1, 7, 30, 90, 365].includes(d)) setDays(d as Days); } catch {}
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);
  const go = (t: string, q?: Record<string, string>) => {
    if (t === 'sales' && q) setSalesFilter(q);
    setTab(t as Tab); history.replaceState(null, '', '#' + t); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const pick = (d: Days) => { setDays(d); try { localStorage.setItem('sro:dash-days', String(d)); } catch {} };

  if (gate !== 'ok') {
    return (
      <div className="db-root db-gate">
        <div className="db-gate-card">
          <span className="db-logo" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand-mark.webp" alt="" decoding="async" /></span>
          <h1>Owner dashboard</h1>
          {gate === 'loading' ? <p>Checking access…</p> : gate === 'denied' ? (
            <>
              <p>{deny || 'This Google account cannot open the dashboard.'}</p>
              <p className="db-gate-s">Add your Gmail in WordPress → Settings → SRO API → Dashboard access, or sign in with the owner Gmail.</p>
              <button type="button" className="db-btn lg" data-login="Sign in with the owner Gmail to open the dashboard.">Use another Google account</button>
            </>
          ) : (
            <>
              <p>Sales, sources, groups, tests and students — live from your database. Only the owner Gmail can open it.</p>
              <button type="button" className="db-btn lg" data-login="Sign in with the owner Gmail to open the dashboard.">Sign in with Google</button>
            </>
          )}
        </div>
      </div>
    );
  }

  const title = TABS.find((t) => t.k === tab)!.label;
  return (
    <div className="db-root">
      <aside className="db-side" aria-label="Dashboard sections">
        <div className="db-brand"><span className="db-logo" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand-mark.webp" alt="" decoding="async" /></span><span><b>Dashboard</b><small>{who?.email}</small></span></div>
        <nav>
          {TABS.map((t) => (
            <button key={t.k} type="button" aria-current={tab === t.k ? 'page' : undefined} onClick={() => go(t.k)}><Ic d={t.ic} />{t.label}</button>
          ))}
        </nav>
        <a className="db-side-out" href="/">← Back to site</a>
      </aside>

      <div className="db-main">
        <header className="db-top">
          <div className="db-top-t">
            <h1>{title}</h1>
            <span className="db-live"><i aria-hidden="true" />Live{DEMO ? ' · preview data' : ''}</span>
            <button type="button" className="db-refresh" onClick={() => setStamp((s) => s + 1)} aria-label="Refresh">↻</button>
          </div>
          {tab !== 'students' && (
            <div className="db-period" role="group" aria-label="Period">
              {PERIODS.map(([d, l]) => <button key={d} type="button" aria-pressed={days === d} onClick={() => pick(d)}>{l}</button>)}
            </div>
          )}
        </header>
        <nav className="db-tabs" aria-label="Dashboard sections">
          {TABS.map((t) => <button key={t.k} type="button" aria-current={tab === t.k ? 'page' : undefined} onClick={() => go(t.k)}><Ic d={t.ic} />{t.label}</button>)}
        </nav>

        <div key={`${tab}-${stamp}`} className="db-body">
          {tab === 'overview' && <OverviewView days={days} go={go} />}
          {tab === 'sources' && <SourcesView days={days} go={go} />}
          {tab === 'links' && <LinksView days={days} site={site} />}
          {tab === 'ads' && <AdsView days={days} go={go} />}
          {tab === 'recover' && <RecoverView days={days} openStudent={setStudent} />}
          {tab === 'coupons' && <CouponsView days={days} openStudent={setStudent} />}
          {tab === 'sales' && <SalesView days={days} filter={salesFilter} setFilter={setSalesFilter} openStudent={setStudent} />}
          {tab === 'tests' && <TestsView days={days} openStudent={setStudent} />}
          {tab === 'students' && <StudentsView openStudent={setStudent} />}
          {tab === 'feedback' && <FeedbackView days={days} openStudent={setStudent} />}
        </div>
      </div>
      {student !== null && <StudentSheet id={student} close={() => setStudent(null)} />}
    </div>
  );
}
