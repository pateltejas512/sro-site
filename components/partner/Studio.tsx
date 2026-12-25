'use client';
// Partner Studio: five screens over two server answers (/aff/me = money, /aff/studio = links, funnel, coach).
import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import * as api from '@/lib/api';
import type { AffMe, PStudio } from '@/lib/api';
import { PACKS, packPath, type L3 } from '@/lib/partnerPacks';
import type { Angle } from './copy';
import { tr, type Go, type Tool } from './words';
import HowItWorks from './HowItWorks';
import Today from './Today';
import Links from './Links';
import Money from './Money';
import { btn } from './ui';

const Wait = () => <div className="h-[420px] animate-pulse rounded-[20px] bg-paper" aria-hidden="true" />;
const Create = dynamic(() => import('./Create'), { loading: Wait });
const Results = dynamic(() => import('./Results'), { loading: Wait });
const TABS = ['today', 'links', 'create', 'results', 'money'] as const;
type Tab = (typeof TABS)[number];
const LANGS: [L3, string][] = [['gu', 'ગુજરાતી'], ['hi', 'हिन्दी'], ['en', 'English']];

export default function Studio({ me, setMe }: { me: AffMe; setMe: (m: AffMe) => void }) {
  const [d, setD] = useState<PStudio | null>(null);
  const [err, setErr] = useState('');
  const [days, setDays] = useState(30);
  const [lang, setLang] = useState<L3>('en');
  const [tab, setTab] = useState<Tab>('today');
  const [angle, setAngle] = useState<Angle>('question');
  const [tool, setTool] = useState<Tool>('reel');
  const [pack, setPack] = useState(PACKS[0].exam);
  const t = useMemo(() => tr(lang), [lang]);
  useEffect(() => {
    try { const l = localStorage.getItem('sro:plang') || localStorage.getItem('sro:lang'); if (l === 'gu' || l === 'hi' || l === 'en') setLang(l); } catch {}
    const read = () => { const h = location.hash.slice(1).split('/')[0]; if ((TABS as readonly string[]).includes(h)) setTab(h as Tab); };
    read(); window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const load = useCallback(() => { let on = true; setErr(''); api.affStudio(days).then((x) => { if (on) setD(x); }).catch((e) => { if (on) setErr((e as Error).message); }); return () => { on = false; }; }, [days]);
  useEffect(load, [load]);
  // start on the test series this partner promotes most
  const best = d?.links.filter((l) => !l.archived).sort((a, b) => b.f[0] - a.f[0])[0]?.target;
  const [picked, setPicked] = useState(false);
  useEffect(() => { const p = PACKS.find((x) => packPath(x) === best); if (p && !picked) setPack(p.exam); }, [best, picked]);
  const choose = (e: string) => { setPicked(true); setPack(e); };
  const show = (x: Tab) => { setTab(x); history.replaceState(null, '', '#' + x); const el = document.getElementById('studio'); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); };
  const go = (g: Go) => { if (g.tab === 'create') { if (g.angle) setAngle(g.angle); setTool(g.tool ?? 'caption'); } show(g.tab); };

  if (me.blocked) return <p className="mt-6 rounded-xl bg-omr-soft p-4 font-semibold text-omr">Your partner account is on hold. Please contact support.</p>;
  return (
    <div id="studio" className="scroll-mt-20" lang={lang}>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h1 className="m-0 text-[1.35rem] font-bold md:text-[1.7rem]">Partner Studio</h1>
        <div className="flex items-center gap-2 text-[0.84rem]">
          <select aria-label={t('lang')} value={lang} onChange={(e) => { const l = e.target.value as L3; setLang(l); try { localStorage.setItem('sro:plang', l); } catch {} }} className="min-h-11 rounded-xl border border-solid border-line bg-paper px-2.5 font-semibold">{LANGS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
          <select aria-label={t('period')} value={days} onChange={(e) => setDays(Number(e.target.value))} className="min-h-11 rounded-xl border border-solid border-line bg-paper px-2.5 font-semibold">{[7, 30, 90].map((n) => <option key={n} value={n}>{n} {t('days')}</option>)}</select>
        </div>
      </div>
      <nav aria-label="Partner Studio" className="sticky top-[66px] z-20 -mx-4 mt-2 border-b border-line bg-[#f5f6fb]/95 px-2 backdrop-blur md:mx-0 md:px-0">
        <div className="grid grid-cols-5 md:flex md:gap-2">
          {TABS.map((x) => <button key={x} type="button" aria-current={tab === x ? 'page' : undefined} onClick={() => show(x)} className={`relative min-h-12 !rounded-none px-1 text-[0.86rem] font-semibold md:px-4 md:text-[0.95rem] ${tab === x ? 'text-[#8f3208]' : 'text-muted hover:text-text'}`}>{t(x)}{tab === x && <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-[#c94a12]" />}</button>)}
        </div>
      </nav>
      <div className="mt-4">
        {err && !d ? <div className="rounded-xl bg-omr-soft p-4 text-omr" role="alert"><p className="m-0 font-semibold">{err}</p><button type="button" className={`${btn.line} mt-3 text-text`} onClick={load}>Try again</button></div>
          : !d ? <Wait />
          : tab === 'today' ? <Today {...{ d, me, lang, t, go, pack }} setPack={choose} />
          : tab === 'links' ? <Links {...{ d, setD, lang, t }} />
          : tab === 'create' ? <Create {...{ d, setD, lang, t, angle, setAngle, tool, setTool, me, pack }} setPack={choose} />
          : tab === 'results' ? <Results {...{ d, me, lang, t }} />
          : <Money {...{ me, setMe, d, lang, t }} />}
      </div>
      {(tab === 'today' || tab === 'money') && <HowItWorks lang={lang} />}
    </div>
  );
}
