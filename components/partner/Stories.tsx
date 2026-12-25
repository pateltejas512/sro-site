'use client';
// Three stories that belong together: question (space for Instagram's Quiz sticker), answer, invite (space for the Link sticker).
import { useEffect, useRef, useState } from 'react';
import type { L3, Pack } from '@/lib/partnerPacks';
import { textOfQ, type KitQ, type Price } from './copy';
import { blobOf, drawPoster } from './poster';
import { Card, CopyBtn, btn, type T } from './ui';

export default function Stories({ lang, pack, price, q, url, by, t }: { lang: L3; pack: Pack; price: Price; q: KitQ; url: string; by: string; t: T }) {
  const refs = [useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null)];
  const [gap, setGap] = useState<({ y: number; h: number } | null)[]>([null, null, null]);
  const x = textOfQ(q, lang);
  useEffect(() => {
    let live = true;
    const base = { lang, pack, price, q, url, by, size: 'story' as const, tone: pack.tone };
    (async () => { const g = []; for (const [i, s] of ([{ angle: 'question', gap: 'quiz' }, { angle: 'answer' }, { angle: 'free', gap: 'link' }] as const).entries()) { if (!live || !refs[i].current) return; g.push(await drawPoster(refs[i].current!, { ...base, ...s })); } if (live) setGap(g); })().catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, pack, price, q, url, by]);
  const files = () => Promise.all(refs.map(async (r, i) => new File([await blobOf(r.current!)], `story-${i + 1}-${pack.exam}.png`, { type: 'image/png' })));
  const all = async () => {
    const f = await files();
    try { if (navigator.canShare?.({ files: f })) { await navigator.share({ files: f }); return; } } catch (e) { if ((e as Error).name === 'AbortError') return; }
    for (const one of f) { const u = URL.createObjectURL(one), a = document.createElement('a'); a.href = u; a.download = one.name; a.click(); await new Promise((ok) => setTimeout(ok, 350)); URL.revokeObjectURL(u); }
  };
  const guide = (i: number, label: string) => gap[i] && <span className="pointer-events-none absolute inset-x-[12%] grid place-items-center rounded-lg border-2 border-dashed border-[#c94a12] px-1 text-center text-[0.72rem] font-semibold leading-tight text-[#8f3208]" style={{ top: `${gap[i]!.y * 100}%`, height: `${gap[i]!.h * 100}%` }}>{label}</span>;
  return (
    <Card>
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:px-0">
        {(['st1', 'st2', 'st3'] as const).map((k, i) => <figure key={k} className="m-0 w-[62%] shrink-0 snap-center md:w-auto"><figcaption className="mb-1.5 text-[0.84rem] font-semibold">{t(k)}</figcaption><div className="relative overflow-hidden rounded-[18px] border border-line"><canvas ref={refs[i]} width={1080} height={1920} style={{ aspectRatio: '9/16' }} className="block w-full bg-[#fff6e2]" role="img" aria-label={t(k)} />{i === 0 && guide(0, t('stQuiz'))}{i === 2 && guide(2, t('stLink'))}</div></figure>)}
      </div>
      <p className="m-0 mt-3 text-[0.84rem] text-muted">{t('stHow')}</p>
      <button type="button" className={`${btn.main} mt-3 w-full`} onClick={all}>{t('stAll')}</button>
      <div className="mt-4"><span className="text-[0.82rem] font-semibold text-muted">{t('stStick')}</span><ul className="m-0 mt-1.5 list-none divide-y divide-line p-0">{[...x.o.map((o, i) => [o, 'ABCD'[i] === q.a] as const), [url, false] as const].map(([s, r], i) => <li key={i} className="flex items-center gap-3 py-1 text-[0.88rem]"><span className={`min-w-0 flex-1 truncate ${r ? 'font-semibold text-pass' : ''}`}>{s}{r ? ` (${t('right')})` : ''}</span><CopyBtn text={s} t={t} className={btn.text} /></li>)}</ul></div>
    </Card>
  );
}
