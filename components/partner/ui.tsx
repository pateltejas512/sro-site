'use client';
import { useState, type ReactNode } from 'react';
import type { PLink, PPerson } from '@/lib/api';
import { BUNDLES } from '@/lib/bundles';
import { PACKS, type L3 } from '@/lib/partnerPacks';
import type { tr } from './words';

export type T = ReturnType<typeof tr>;
export const rs = (n: number) => '₹' + n.toLocaleString('en-IN', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const nf = (n: number) => n.toLocaleString('en-IN');
export const ago = (utc: string, l: L3) => {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(utc.replace(' ', 'T') + 'Z')) / 6e4));
  const u = { en: ['min', 'h', 'd'], hi: ['मिनट', 'घंटे', 'दिन'], gu: ['મિનિટ', 'કલાક', 'દિવસ'] }[l];
  return m < 60 ? `${m} ${u[0]}` : m < 1440 ? `${Math.round(m / 60)} ${u[1]}` : `${Math.round(m / 1440)} ${u[2]}`;
};

const GLYPH: Record<string, [string, ReactNode]> = {
  instagram: ['#c13584', <><rect key="a" x="4" y="4" width="16" height="16" rx="5" /><circle key="b" cx="12" cy="12" r="3.6" /><path key="c" d="M16.6 7.4h.01" /></>],
  telegram: ['#1f7fb5', <path key="a" d="m4 11.5 16-7-2.6 15.2-5.2-3.8-2.6 2.6-.5-5L20 4.5" />],
  whatsapp: ['#11793f', <><path key="a" d="M4 20l1.3-4A8 8 0 1 1 8 18.700z" /><path key="b" d="M9.300 9c0 3 2.700 5.700 5.700 5.700" /></>],
  youtube: ['#c4302b', <><rect key="a" x="3" y="6" width="18" height="12" rx="3.500" /><path key="b" d="m10.500 9.500 4 2.500-4 2.500z" /></>],
  facebook: ['#2b5fb8', <path key="a" d="M14 20v-7h2.500l.5-3H14V8.500c0-1 .5-1.500 1.500-1.500H17V4.200c-3.500-.7-6 .8-6 4V10H8.500v3H11v7" />],
  x: ['#1b1f2e', <path key="a" d="M5 5l14 14M19 5 5 19" />],
  offline: ['#8a5200', <><path key="a" d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" /><path key="b" d="M14 14h2v2h-2zM18 18h2v2h-2z" /></>],
  other: ['#4a5170', <path key="a" d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1" />],
};
export const Glyph = ({ p, size = 34 }: { p: string; size?: number }) => {
  const [c, d] = GLYPH[p] ?? GLYPH.other;
  return <span aria-hidden="true" className="inline-grid shrink-0 place-items-center rounded-[11px]" style={{ width: size, height: size, color: c, background: `color-mix(in srgb, ${c} 11%, white)` }}><svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg></span>;
};

export const Card = ({ id, title, sub, side, children, className = '' }: { id?: string; title?: string; sub?: string; side?: ReactNode; children: ReactNode; className?: string }) => (
  <section id={id} className={`scroll-mt-36 rounded-[20px] border border-line bg-paper p-4 md:p-5 ${className}`} aria-label={title}>
    {title && <div className="mb-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-2"><div className="min-w-0"><h2 className="m-0 text-[1.05rem] font-bold">{title}</h2>{sub && <p className="m-0 mt-0.5 text-[0.82rem] leading-snug text-muted">{sub}</p>}</div>{side}</div>}
    {children}
  </section>
);
export const btn = {
  main: 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#c94a12] px-4 text-[0.9rem] font-bold text-paper transition-[background,transform] hover:bg-[#ad3e0d] active:scale-[.98] disabled:bg-[#e3e6ef] disabled:text-muted',
  line: 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cfd5e4] bg-paper px-3.5 text-[0.86rem] font-semibold hover:border-ink active:scale-[.98] disabled:opacity-50',
  text: 'inline-flex min-h-11 items-center text-[0.86rem] font-semibold text-ink underline decoration-[#b9c1dd] underline-offset-4 hover:decoration-ink',
};
export const Chip = ({ on, onClick, children, label }: { on: boolean; onClick: () => void; children: ReactNode; label?: string }) => (
  <button type="button" aria-pressed={on} aria-label={label} onClick={onClick} className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3 text-[0.86rem] font-semibold transition-colors ${on ? 'border-[#c94a12] bg-[#fff3ea] text-[#8f3208]' : 'border-line bg-paper text-text hover:border-[#b9c1dd]'}`}>{children}</button>
);
/** A row of choices that scrolls sideways on a phone. */
export const Rail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div role="group" aria-label={label}><span className="mb-1.5 block text-[0.82rem] font-semibold text-muted">{label}</span><div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">{children}</div></div>
);

export function CopyBtn({ text, t, className = btn.line, label }: { text: string; t: T; className?: string; label?: string }) {
  const [ok, setOk] = useState(false);
  const go = async () => {
    try { await navigator.clipboard.writeText(text); } catch {
      const a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove();
    }
    setOk(true); setTimeout(() => setOk(false), 1600);
  };
  return <button type="button" onClick={go} className={className} aria-live="polite">{ok ? t('copied') : label ?? t('copy')}</button>;
}

/** What a raw item name from the server means to a person: a pack id, "bundle:<id>" or a page path. */
export function itemName(item: string, l: L3): string {
  const b = BUNDLES.find((x) => item.includes(x.id));
  const p = PACKS.find((x) => item.includes(x.exam) || x.bundle === b?.id || x.exam === b?.exam);
  return p ? p.short[l] : '';
}

export const STAGE = ['s0', 's1', 's2', 's3', 's4'] as const;
export const shortUrl = (base: string, k: string) => (base + k).replace(/^https?:\/\/(www\.)?/, '');
export type { PLink, PPerson };
