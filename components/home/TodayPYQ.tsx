'use client';
// Hero proof: one real previous-year question, answered on an OMR-style sheet right on the homepage.
// The question changes every day (picked from the pool by date) and works in English, हिन्दी and ગુજરાતી.
import { useEffect, useState } from 'react';

export type TodayQ = {
  id: string;
  url: string;
  asked: string; // "GPSC AE Electrical · 2025"
  answer: 'A' | 'B' | 'C' | 'D';
  text: Partial<Record<'en' | 'hi' | 'gu', { stem: string; options: string[]; quick: string }>>;
};

const KEYS = ['A', 'B', 'C', 'D'] as const;
const LANG_LABEL = { en: 'EN', hi: 'हिं', gu: 'ગુ' } as const;
type L = keyof typeof LANG_LABEL;

export default function TodayPYQ({ pool }: { pool: TodayQ[] }) {
  // Server render shows the first question; the browser then switches to today's (no layout shift: same card).
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [lang, setLang] = useState<L>('en');
  useEffect(() => {
    const day = Math.floor(Date.now() / 864e5);
    setI(day % pool.length);
    try { const l = localStorage.getItem('sro:lang') as L | null; if (l && l in LANG_LABEL) setLang(l); } catch {}
  }, [pool.length]);

  const q = pool[i];
  const t = q.text[lang] ?? q.text.en!;
  const langs = (Object.keys(LANG_LABEL) as L[]).filter((l) => q.text[l]);
  const done = pick !== null;
  const right = pick === q.answer;

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper shadow-[var(--shadow-lift)]">
      <div aria-hidden="true" className="omr-edge absolute inset-y-0 left-0 w-1.5 opacity-70" />
      <div className="flex flex-wrap items-center gap-2 border-b border-line py-3 pl-6 pr-4">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-omr">
          <span className="size-2 rounded-full bg-omr" aria-hidden="true" />
          Today&apos;s PYQ
        </span>
        <span className="text-sm text-muted">{q.asked}</span>
        <div role="group" aria-label="Question language" className="ml-auto flex rounded-full border border-line p-0.5">
          {langs.map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l}
              onClick={() => { setLang(l); try { localStorage.setItem('sro:lang', l); } catch {} }}
              className={`min-h-9 min-w-10 rounded-full px-2.5 text-sm font-semibold ${lang === l ? 'bg-text text-paper' : 'text-muted hover:text-text'}`}>
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
      </div>

      <div className="py-5 pl-6 pr-5" lang={lang}>
        <p className="m-0 text-[1.125rem] font-semibold leading-snug text-text">{t.stem}</p>
        <fieldset className="m-0 mt-4 grid gap-2.5 border-0 p-0" disabled={done}>
          <legend className="sr-only">Choose your answer</legend>
          {t.options.map((o, k) => {
            const key = KEYS[k];
            const isPick = pick === key;
            const isAns = done && key === q.answer;
            const wrongPick = done && isPick && !right;
            return (
              <button key={key} type="button" onClick={() => setPick(key)} aria-pressed={isPick}
                className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left text-[0.97rem] transition-colors ${
                  isAns ? 'border-pass bg-pass-soft' : wrongPick ? 'border-omr bg-omr-soft' : 'border-line bg-paper hover:border-ink/40 hover:bg-ink-soft/50'}`}>
                {/* OMR bubble: printed red ring, filled with ink when marked */}
                <span aria-hidden="true" className={`relative grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold ${
                  isAns ? 'border-pass text-paper' : wrongPick ? 'border-omr text-paper' : isPick ? 'border-ink text-paper' : 'border-omr/70 text-omr'}`}>
                  {(isPick || isAns) && <span className={`bubble-fill absolute inset-0.5 rounded-full ${isAns ? 'bg-pass' : wrongPick ? 'bg-omr' : 'bg-ink'}`} />}
                  <span className="relative">{key}</span>
                </span>
                <span className="min-w-0 flex-1">{o}</span>
                {isAns && <span className="text-sm font-semibold text-pass">Correct</span>}
                {wrongPick && <span className="text-sm font-semibold text-omr">Your answer</span>}
              </button>
            );
          })}
        </fieldset>

        <div aria-live="polite">
          {done ? (
            <div className="mt-4 rounded-2xl bg-ink-soft p-4">
              <p className="m-0 font-semibold text-text">{right ? 'Correct — well done.' : `The answer is ${q.answer}.`}</p>
              <p className="m-0 mt-1.5 text-[0.95rem] leading-relaxed text-muted">{t.quick}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={q.url} className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 font-semibold !text-paper hover:bg-ink-deep">See full solution</a>
                <button type="button" onClick={() => { setPick(null); setI((i + 1) % pool.length); }}
                  className="inline-flex min-h-11 items-center rounded-xl border border-line bg-paper px-4 font-semibold text-text hover:border-ink/40">Next question</button>
              </div>
            </div>
          ) : (
            <p className="m-0 mt-4 text-sm text-muted">Tap an option to check your answer — no sign-in needed.</p>
          )}
        </div>
      </div>
    </div>
  );
}
