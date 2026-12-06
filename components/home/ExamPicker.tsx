'use client';
// "Which exam are you preparing for?" — a bottom sheet on phones, a centred panel on desktop.
// Opened only when the student taps (never pops up on its own).
import { useEffect, useRef, useState } from 'react';
import { asset } from '@/components/I3D';
import { setExamPref, useExamPref } from './exam-pref';

export type PickerBoard = { slug: string; short: string; name: string; scope: 'Gujarat' | 'Central'; art: string; exams: { key: string; short: string; live: boolean }[] };

export default function ExamPicker({ boards }: { boards: PickerBoard[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pref] = useExamPref();
  const [scope, setScope] = useState<'Gujarat' | 'Central'>('Gujarat');
  useEffect(() => {
    const open = () => ref.current?.showModal();
    window.addEventListener('sro:exam-picker', open);
    return () => window.removeEventListener('sro:exam-picker', open);
  }, []);
  const pick = (k: string) => { setExamPref(k); ref.current?.close(); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <dialog ref={ref} aria-labelledby="xp-h"
      className="v2 m-0 mt-auto w-full max-w-none rounded-t-[28px] border-0 bg-paper p-0 text-text backdrop:bg-[#0b0830]/55 md:m-auto md:max-w-[640px] md:rounded-[28px]"
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="max-h-[86vh] overflow-y-auto px-5 pb-6 pt-3">
        <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line md:hidden" />
        <div className="flex items-start gap-3">
          <h2 id="xp-h" className="m-0 flex-1 text-[1.45rem] font-bold leading-tight">Which exam are you preparing for?</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#f2f3f8] text-xl">×</button>
        </div>
        <p className="m-0 mt-1 text-muted">Your home page, tests and papers will follow this exam. Change it any time.</p>
        <div role="tablist" aria-label="Region" className="mt-4 grid grid-cols-2 rounded-2xl bg-[#f2f3f8] p-1">
          {(['Gujarat', 'Central'] as const).map((s) => (
            <button key={s} type="button" role="tab" aria-selected={scope === s} onClick={() => setScope(s)}
              className={`min-h-11 rounded-xl font-semibold ${scope === s ? 'bg-paper text-ink shadow-sm' : 'text-muted'}`}>{s === 'Gujarat' ? 'Gujarat exams' : 'All-India exams'}</button>
          ))}
        </div>
        <div className="mt-4 grid gap-4">
          {boards.filter((b) => b.scope === scope).map((b) => (
            <section key={b.slug} aria-label={b.name}>
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(`/i3d/${b.art}.webp`)} alt="" width={34} height={34} loading="lazy" />
                <h3 className="m-0 text-[1.05rem] font-bold">{b.name}</h3>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {b.exams.map((e) => {
                  const on = pref === e.key;
                  return (
                    <button key={e.key} type="button" onClick={() => pick(e.key)} aria-pressed={on}
                      className={`min-h-11 rounded-full border px-3.5 text-[0.92rem] font-semibold ${on ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-text hover:border-ink/50'}`}>
                      {e.short}{e.live && !on && <span className="ml-1.5 text-[0.72rem] font-bold text-pass">LIVE</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </dialog>
  );
}
