'use client';
import { useEffect, useState } from 'react';
import type { AffMe, PStudio } from '@/lib/api';
import type { L3 } from '@/lib/partnerPacks';
import { PACKS } from '@/lib/partnerPacks';
import Funnel from './Funnel';
import { useKit, dayNo } from './kit';
import { textOfQ } from './copy';
import { PLAN, coachText, pick, type Go } from './words';
import { Card, Chip, btn, nf, rs, type T } from './ui';

export default function Today({ d, me, lang, t, go, pack, setPack }: { d: PStudio; me: AffMe; lang: L3; t: T; go: (g: Go) => void; pack: string; setPack: (e: string) => void }) {
  const tips = d.coach.map((a) => ({ a, x: coachText(a, lang) })).filter((r) => r.x);
  const first = tips[0], rest = tips.slice(1);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-4">
        <dl className="m-0 grid grid-cols-2 gap-0 overflow-hidden rounded-[20px] border border-line bg-paper sm:grid-cols-4">
          {([[t('visitors'), nf(d.funnel[0])], [t('sales'), nf(d.funnel[4])], [t('earned'), rs(Math.round(d.links.reduce((n, l) => n + l.earned, d.rest.earned)))], [t('ready'), rs(Math.floor(me.totals.available))]] as const).map(([k, v], i) => (
            <div key={k} className={`border-0 border-solid border-line px-4 py-3.5 ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'border-t sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l' : ''}`}><dt className="text-[0.8rem] text-muted">{k}</dt><dd className="m-0 mt-0.5 font-[family-name:var(--font-display)] text-[1.45rem] font-bold leading-none tabular-nums">{v}</dd></div>
          ))}
        </dl>
        {first?.x && (
          <section className={`rounded-[20px] p-4 md:p-5 ${first.a.kind === 'fix' ? 'bg-[#fff0e4]' : 'bg-pass-soft'}`} aria-label={t('next')}>
            <h2 className="m-0 text-[0.9rem] font-semibold text-muted">{t('next')}</h2>
            <p className="m-0 mt-1 font-[family-name:var(--font-display)] text-[1.2rem] font-bold leading-snug">{first.x.title}</p>
            <p className="m-0 mt-1.5 text-[0.92rem] leading-relaxed">{first.x.body}</p>
            <button type="button" className={`${btn.main} mt-3`} onClick={() => go(first.x!.go)}>{first.x.action}</button>
          </section>
        )}
        <Card title={t('reach')}><Funnel d={d} t={t} /></Card>
        {rest.length > 0 && (
          <Card title={t('alsoSee')}><ul className="m-0 list-none divide-y divide-line p-0">{rest.map(({ a, x }) => <li key={a.code + (a.name ?? '')} className="py-3 first:pt-0 last:pb-0"><b className="block text-[0.92rem] leading-snug">{x!.title}</b><p className="m-0 mt-0.5 text-[0.86rem] text-muted">{x!.body}</p><button type="button" className={btn.text} onClick={() => go(x!.go)}>{x!.action}</button></li>)}</ul></Card>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <TodayPost {...{ lang, t, go, pack, setPack }} />
        <Plan {...{ lang, t, go }} />
      </div>
    </div>
  );
}

function TodayPost({ lang, t, go, pack, setPack }: { lang: L3; t: T; go: (g: Go) => void; pack: string; setPack: (e: string) => void }) {
  const { q, next, ready } = useKit(pack, lang);
  const x = q && textOfQ(q, lang);
  return (
    <Card title={t('todayPost')}>
      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4" role="group" aria-label={t('whichPack')}>{PACKS.map((p) => <Chip key={p.exam} on={p.exam === pack} onClick={() => setPack(p.exam)}>{p.short[lang]}</Chip>)}</div>
      {!ready ? <div className="h-[210px] animate-pulse rounded-xl bg-[#f2f3f8]" /> : x && q ? (
        <>
          <p className="m-0 text-[1rem] font-semibold leading-relaxed">{x.s}</p>
          <ol className="m-0 mt-3 grid list-none gap-2 p-0">{x.o.map((o, i) => <li key={i} className="flex items-center gap-2.5 text-[0.92rem]"><span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border-2 text-[0.78rem] font-bold ${'ABCD'[i] === q.a ? 'border-pass bg-pass text-paper' : 'border-[#cfd5e4] text-muted'}`}>{'ABCD'[i]}</span>{o}</li>)}</ol>
          <p className="m-0 mt-3 text-[0.8rem] text-muted">{q.from}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1"><button type="button" className={btn.main} onClick={() => go({ tab: 'create', angle: 'question' })}>{t('makePoster')}</button><button type="button" className={btn.text} onClick={next}>{t('another')}</button></div>
        </>
      ) : <><p className="m-0 text-[0.9rem] text-muted">{t('noQ')}</p><button type="button" className={`${btn.main} mt-3`} onClick={() => go({ tab: 'create', angle: 'free' })}>{t('makePoster')}</button></>}
    </Card>
  );
}

const week = () => 'sro:pplan:' + Math.floor((dayNo() + 3) / 7); // weeks start on Monday
function Plan({ lang, t, go }: { lang: L3; t: T; go: (g: Go) => void }) {
  const [done, setDone] = useState<number[]>([]);
  const today = (dayNo() + 3) % 7;
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(week()) || '[]')); } catch {} }, []);
  const flip = (i: number) => { const n = done.includes(i) ? done.filter((x) => x !== i) : [...done, i]; setDone(n); try { localStorage.setItem(week(), JSON.stringify(n)); } catch {} };
  return (
    <Card title={t('plan')} sub={t('planSub')}>
      <ol className="m-0 list-none p-0">
        {PLAN.map((p, i) => { const on = done.includes(i); return (
          <li key={i} className={`flex items-center gap-2 rounded-xl px-1 ${i === today ? 'bg-[#fff6ec]' : ''}`}>
            <button type="button" role="checkbox" aria-checked={on} aria-label={pick(p.t, lang)} onClick={() => flip(i)} className="grid size-11 shrink-0 place-items-center"><span className={`grid size-6 place-items-center rounded-full border-2 ${on ? 'border-pass bg-pass text-paper' : 'border-[#b9c1dd]'}`}>{on && <svg className="bubble-fill" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg>}</span></button>
            <span className={`min-w-0 flex-1 py-2 text-[0.88rem] leading-snug ${on ? 'text-muted line-through' : ''}`}>{pick(p.t, lang)}</span>
            <button type="button" className={`${btn.text} pr-1`} onClick={() => go(p.go)} aria-label={`${t('open')}: ${pick(p.t, lang)}`}>{t('open')}</button>
          </li>
        ); })}
      </ol>
    </Card>
  );
}
