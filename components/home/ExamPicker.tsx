'use client';
// "Which exam are you preparing for?" — search every exam, or browse by board. A bottom sheet on phones,
// a centred panel on desktop. Opens only when the student taps (never pops up on its own).
import { useEffect, useMemo, useRef, useState } from 'react';
import BoardLogo, { type LogoBoard } from '@/components/BoardLogo';
import { setExamPref, useExamPref } from './exam-pref';

export type PickerExam = { key: string; short: string; name: string; live: boolean };
export type PickerBoard = LogoBoard & { name: string; scope: 'Gujarat' | 'Central'; exams: PickerExam[] };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9઀-૿ऀ-ॿ]+/g, ' ').trim();

export default function ExamPicker({ boards }: { boards: PickerBoard[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const qRef = useRef<HTMLInputElement>(null);
  const [pref] = useExamPref();
  const [scope, setScope] = useState<'Gujarat' | 'Central'>('Gujarat');
  const [q, setQ] = useState('');
  useEffect(() => {
    const open = (e: Event) => {
      setQ(((e as CustomEvent<{ q?: string }>).detail?.q) ?? '');
      ref.current?.showModal();
      requestAnimationFrame(() => qRef.current?.focus());
    };
    window.addEventListener('sro:exam-picker', open);
    return () => window.removeEventListener('sro:exam-picker', open);
  }, []);
  const pick = (k: string) => { setExamPref(k); ref.current?.close(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const total = boards.reduce((n, b) => n + b.exams.length, 0);

  const hits = useMemo(() => {
    const t = norm(q); if (!t) return [];
    const words = t.split(' ');
    return boards.flatMap((b) => b.exams.map((e) => ({ b, e, hay: norm(`${e.short} ${e.name} ${b.short} ${b.name}`) })))
      .filter((x) => words.every((w) => x.hay.includes(w)))
      .map((x) => ({ ...x, s: (x.e.live ? 0 : 2) + (norm(x.e.short).startsWith(words[0]) ? 0 : 1) }))
      .sort((x, y) => x.s - y.s)
      .slice(0, 40);
  }, [q, boards]);

  const Chip = ({ e }: { e: PickerExam }) => {
    const on = pref === e.key;
    return (
      <button type="button" onClick={() => pick(e.key)} aria-pressed={on}
        className={`min-h-11 rounded-full border px-3.5 text-[0.92rem] font-semibold ${on ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-text hover:border-ink/50'}`}>
        {e.short}{e.live && !on && <span className="ml-1.5 rounded bg-[#fff1cf] px-1 text-[0.7rem] font-bold text-[#8a5a00]">LIVE</span>}
      </button>
    );
  };

  return (
    <dialog ref={ref} aria-labelledby="xp-h"
      className="v2 m-0 mt-auto w-full max-w-none rounded-t-[28px] border-0 bg-paper p-0 text-text backdrop:bg-[#0b0830]/55 md:m-auto md:max-w-[680px] md:rounded-[28px]"
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="flex max-h-[88vh] flex-col">
        <div className="shrink-0 px-5 pt-3">
          <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line md:hidden" />
          <div className="flex items-start gap-3">
            <h2 id="xp-h" className="m-0 flex-1 text-[1.15rem] md:text-[1.4rem] font-bold leading-tight">Which exam are you preparing for?</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f2f3f8] text-xl">×</button>
          </div>
          <label className="mt-3 flex min-h-12 items-center gap-2.5 rounded-2xl border-2 border-ink/15 bg-[#f7f8fc] px-3.5 focus-within:border-ink">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" className="text-muted"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="sr-only">Search exams</span>
            <input ref={qRef} value={q} onChange={(e) => setQ(e.target.value)} type="search" autoComplete="off" enterKeyHint="search"
              placeholder={`Search ${total}+ exams — CCE, Talati, RRB JE, SSC CGL…`} className="min-w-0 flex-1 bg-transparent py-2 text-[1rem] outline-none placeholder:text-muted" />
          </label>
          {!q && (
            <div role="tablist" aria-label="Region" className="mt-3 grid grid-cols-2 rounded-2xl bg-[#f2f3f8] p-1">
              {(['Gujarat', 'Central'] as const).map((s) => (
                <button key={s} type="button" role="tab" aria-selected={scope === s} onClick={() => setScope(s)}
                  className={`min-h-11 rounded-xl font-semibold ${scope === s ? 'bg-paper text-ink shadow-sm' : 'text-muted'}`}>{s === 'Gujarat' ? 'Gujarat exams' : 'All-India exams'}</button>
              ))}
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-3" aria-live="polite">
          {q ? (
            hits.length ? (
              <ul className="m-0 list-none divide-y divide-line p-0">
                {hits.map(({ b, e }) => (
                  <li key={e.key}>
                    <button type="button" onClick={() => pick(e.key)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
                      <BoardLogo board={b} size={40} />
                      <span className="min-w-0 flex-1"><b className="block truncate">{e.short}</b><span className="block truncate text-sm text-muted">{e.name} · {b.short}</span></span>
                      {e.live ? <span className="rounded-md bg-[#fff1cf] px-1.5 py-0.5 text-[0.72rem] font-bold text-[#8a5a00]">LIVE</span> : <span className="text-[0.75rem] text-muted">Alerts</span>}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center">
                <p className="m-0 font-semibold">No exam called “{q}” yet</p>
                <a href={`/request-paper/?exam=${encodeURIComponent(q)}`} className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 font-semibold text-paper">Request it — we add the most asked first</a>
              </div>
            )
          ) : (
            <div className="grid gap-5">
              {boards.filter((b) => b.scope === scope).map((b) => (
                <section key={b.slug} aria-label={b.name}>
                  <div className="flex items-center gap-2.5">
                    <BoardLogo board={b} size={36} />
                    <h3 className="m-0 flex-1 text-[1.02rem] font-bold leading-tight">{b.name}</h3>
                    <span className="text-sm text-muted">{b.exams.length}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">{b.exams.map((e) => <Chip key={e.key} e={e} />)}</div>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
