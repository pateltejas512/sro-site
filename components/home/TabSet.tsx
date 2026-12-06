'use client';
// Tabs whose panels are all in the page HTML (Google reads every link); only the chosen one is shown.
import { Children, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export default function TabSet({ id, label, tabs, children, className = '' }: { id: string; label: string; tabs: { key: string; label: ReactNode }[]; children: ReactNode; className?: string }) {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const panels = Children.toArray(children);
  const move = (k: number) => { const n = (k + tabs.length) % tabs.length; setOn(n); (list.current?.children[n] as HTMLElement | undefined)?.focus(); };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(on + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(on - 1); }
  };
  return (
    <div className={className}>
      <div ref={list} role="tablist" aria-label={label} onKeyDown={key} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {tabs.map((t, k) => (
          <button key={t.key} id={`${id}-t-${t.key}`} type="button" role="tab" aria-selected={k === on} aria-controls={`${id}-p-${t.key}`} tabIndex={k === on ? 0 : -1} onClick={() => setOn(k)}
            className={`flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[0.92rem] font-semibold transition-colors ${k === on ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-text hover:border-ink/40'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {panels.map((p, k) => (
        <div key={tabs[k]?.key ?? k} id={`${id}-p-${tabs[k]?.key}`} role="tabpanel" aria-labelledby={`${id}-t-${tabs[k]?.key}`} hidden={k !== on} className="mt-3">{p}</div>
      ))}
    </div>
  );
}
