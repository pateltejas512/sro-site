'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { UI_LANGS, applyLang, getLang, type UiLang } from '@/lib/langPref';

/** Languages the questions on this page really have (none → []). */
function pageLangs(): UiLang[] {
  const set = new Set<string>();
  document.querySelectorAll<HTMLElement>('article.q [data-lang]').forEach((p) => set.add(p.dataset.lang || ''));
  return UI_LANGS.map((l) => l.code).filter((c) => set.has(c));
}

/**
 * Language picker. In the header (compact) it lists only the languages the questions on this page are available in,
 * and hides itself when there is nothing to switch. In the menu (full) it is the site-wide default for every question.
 */
export default function LangSwitch({ full = false }: { full?: boolean }) {
  const path = usePathname();
  const [cur, setCur] = useState<UiLang | null>(null); // nothing marked until the student picks: papers open in their printed language
  const [avail, setAvail] = useState<UiLang[] | null>(full ? UI_LANGS.map((l) => l.code) : null);
  useEffect(() => {
    const l = getLang();
    if (l) { setCur(l); applyLang(l, false); }
    const on = (e: Event) => setCur((e as CustomEvent).detail as UiLang);
    window.addEventListener('sro:lang', on);
    return () => window.removeEventListener('sro:lang', on);
  }, []);
  useEffect(() => {
    if (full) return;
    const t = window.setTimeout(() => setAvail(pageLangs()), 60); // after the new page's cards are in the DOM
    return () => window.clearTimeout(t);
  }, [path, full]);
  const list = UI_LANGS.filter((l) => avail?.includes(l.code));
  if (!full && list.length < 2) return null;
  return (
    <div className={`seg site-lang${full ? ' full' : ''}`} role="group" aria-label="Question language">
      {list.map((l) => (
        <button key={l.code} type="button" data-sitelang={l.code} aria-pressed={cur === l.code} lang={l.code} title={l.label} onClick={() => applyLang(l.code)}>{full ? l.label : l.short}</button>
      ))}
    </div>
  );
}
