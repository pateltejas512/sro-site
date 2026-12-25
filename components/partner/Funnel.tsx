'use client';
// The funnel as an answer sheet: each step is a row of 20 bubbles, filled by the share of visitors who got that far.
import type { PStudio } from '@/lib/api';
import Bubbles from './Bubbles';
import { STAGE, nf, type T } from './ui';

export default function Funnel({ d, t }: { d: PStudio; t: T }) {
  const top = d.funnel[0];
  if (!top) return <p className="m-0 rounded-xl bg-[#f7f8fc] p-4 text-[0.9rem] text-muted">{t('noOne')}</p>;
  return (
    <ol className="m-0 list-none p-0">
      {STAGE.map((k, i) => {
        const n = d.funnel[i], st = i ? d.steps[i - 1] : null;
        const weak = st?.v === 'weak', c = weak ? 'var(--color-omr)' : i === 4 ? 'var(--color-pass)' : 'var(--color-ink)';
        return (
          <li key={k} className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-3 py-3 ${weak ? 'rounded-xl bg-omr-soft' : i ? 'border-0 border-t border-dashed border-line' : ''}`}>
            <span className="text-[0.88rem] font-semibold leading-tight">{t(k)}</span>
            <b className="text-right font-[family-name:var(--font-display)] text-[1.2rem] tabular-nums leading-none">{nf(n)}</b>
            <Bubbles share={n / top} color={c} />
            <span className="min-w-[92px] text-right text-[0.76rem] leading-none text-muted">{st && d.funnel[i - 1] ? `${st.rate < 1 && n ? '<1' : Math.round(st.rate)}% ${t('went')}` : ''}</span>
            {weak && <span className="col-span-2 text-[0.8rem] font-semibold text-omr">{t('leak')}</span>}
            {st?.v === 'strong' && <span className="col-span-2 text-[0.8rem] font-semibold text-pass">{t('strong')}</span>}
          </li>
        );
      })}
    </ol>
  );
}
