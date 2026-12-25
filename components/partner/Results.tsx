'use client';
import { useState } from 'react';
import type { AffMe, PStudio } from '@/lib/api';
import type { L3 } from '@/lib/partnerPacks';
import Funnel from './Funnel';
import { Card, Chip, Glyph, STAGE, ago, itemName, nf, rs, type T } from './ui';

export default function Results({ d, me, lang, t }: { d: PStudio; me: AffMe; lang: L3; t: T }) {
  const rows = [...d.links.filter((l) => l.f[0] || l.f[4] || !l.archived).map((l) => ({ ...l, key: l.k })), ...(d.rest.f[0] ? [{ key: '-', name: t('otherLinks'), platform: 'other', members: 0, ...d.rest }] : [])].sort((a, b) => b.earned - a.earned || b.f[0] - a.f[0]);
  const top = Math.max(1, ...rows.map((r) => r.f[0]));
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title={t('reach')}><Funnel d={d} t={t} /></Card>
      <Card title={t('byLink')}>
        {rows.length ? (
          <ul className="m-0 list-none divide-y divide-line p-0">
            {rows.map((r) => (
              <li key={r.key} className="py-3 first:pt-0">
                <div className="flex items-center gap-3"><Glyph p={r.platform} size={32} /><b className="min-w-0 flex-1 truncate text-[0.92rem]">{r.name}</b><b className="tabular-nums text-pass">{rs(Math.round(r.earned))}</b></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#eef0f6]"><span className="block h-full rounded-full bg-[#e88a52]" style={{ width: `${(100 * r.f[0]) / top}%` }} /></div>
                <p className="m-0 mt-1.5 text-[0.8rem] text-muted">{t('visitors')} {nf(r.f[0])}, {t('buyPage').toLowerCase()} {nf(r.f[2])}, {t('sales').toLowerCase()} {nf(r.f[4])}{r.members ? `, ${rs(Math.round((100 * r.revenue) / r.members))} ${t('per100')}` : ''}</p>
              </li>
            ))}
          </ul>
        ) : <p className="m-0 text-[0.9rem] text-muted">{t('noOne')}</p>}
      </Card>
      <Card title={t('daily')}><Daily d={d} t={t} lang={lang} /></Card>
      <Card title={t('when')}><Hours h={d.hours} t={t} /></Card>
      <div className="lg:col-span-2"><People d={d} lang={lang} t={t} /></div>
      {me.sales.length > 0 && <div className="lg:col-span-2"><Sales me={me} t={t} lang={lang} /></div>}
    </div>
  );
}

function Daily({ d, t, lang }: { d: PStudio; t: T; lang: L3 }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(4, ...d.daily.map((x) => x[1]));
  const fmt = (s: string) => new Date(s + 'T12:00:00Z').toLocaleDateString(`${lang}-IN`, { day: 'numeric', month: 'short' });
  const x = at === null ? null : d.daily[at];
  const sum = (i: 1 | 2) => d.daily.reduce((n, r) => n + r[i], 0);
  return (
    <div>
      <p className="m-0 mb-2 text-[0.84rem] text-muted" aria-live="polite">{x ? fmt(x[0]) : `${fmt(d.daily[0][0])} – ${fmt(d.daily[d.daily.length - 1][0])}`}: <b className="text-text">{nf(x ? x[1] : sum(1))}</b> {t('visitors').toLowerCase()}, <b className="text-pass">{nf(x ? x[2] : sum(2))}</b> {t('sales').toLowerCase()}</p>
      <div className="flex h-[132px] items-end gap-px" onPointerLeave={() => setAt(null)}>
        {d.daily.map((r, i) => (
          <button key={r[0]} type="button" onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)} aria-label={`${fmt(r[0])}: ${r[1]} ${t('visitors')}, ${r[2]} ${t('sales')}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end !rounded-none">
            {r[2] > 0 && <span className="mb-1 block aspect-square w-full max-w-[9px] rounded-full bg-pass" />}
            <span className={`block w-full max-w-[20px] rounded-t-[3px] ${at === i ? 'bg-[#c94a12]' : 'bg-[#f0b48f]'}`} style={{ height: `${Math.max(r[1] ? 3 : 1, (86 * r[1]) / max)}%` }} />
          </button>
        ))}
      </div>
      <p className="m-0 mt-2 flex gap-4 border-t border-line pt-2 text-[0.78rem] text-muted"><span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-[#f0b48f]" />{t('visitors')}</span><span className="inline-flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-pass" />{t('sales')}</span></p>
    </div>
  );
}

function Hours({ h, t }: { h: number[]; t: T }) {
  const max = Math.max(1, ...h), sum = h.reduce((a, b) => a + b, 0);
  if (!sum) return <p className="m-0 text-[0.9rem] text-muted">{t('noOne')}</p>;
  const lab = (i: number) => `${((i + 11) % 12) + 1} ${i < 12 ? 'am' : 'pm'}`;
  return (
    <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8 lg:grid-cols-6 xl:grid-cols-8">
      {h.map((n, i) => { const f = n / max; return <div key={i} className="rounded-lg px-1 py-1.5 text-center" style={{ background: n ? `color-mix(in srgb, #e0641f ${Math.round(8 + f * 62)}%, white)` : '#f7f8fc' }}><span className="block text-[0.7rem] leading-tight text-[#5a3420]" style={f > 0.75 ? { color: '#2b1206' } : undefined}>{lab(i)}</span><b className="block text-[0.86rem] leading-tight tabular-nums">{nf(n)}</b></div>; })}
    </div>
  );
}

function People({ d, lang, t }: { d: PStudio; lang: L3; t: T }) {
  const [f, setF] = useState<'all' | 'buy' | 'stop'>('all');
  const [n, setN] = useState(10);
  const list = d.people.filter((p) => f === 'all' || (f === 'buy' ? p.s === 4 : p.s === 3));
  return (
    <Card title={t('people')} sub={t('peopleS')}>
      <div className="no-scrollbar -mx-4 mb-2 flex gap-2 overflow-x-auto px-4">
        <Chip on={f === 'all'} onClick={() => setF('all')}>{t('all')}</Chip><Chip on={f === 'buy'} onClick={() => setF('buy')}>{t('s4')}</Chip><Chip on={f === 'stop'} onClick={() => setF('stop')}>{t('stopped')}</Chip>
      </div>
      {list.length ? (
        <ul className="m-0 list-none divide-y divide-line p-0">
          {list.slice(0, n).map((p, i) => (
            <li key={p.nick + i} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 py-3">
              <div className="min-w-0"><b className="block truncate text-[0.92rem]">{p.email ? p.email : `${t('visitor')} ${p.nick}`}</b><span className="block truncate text-[0.8rem] text-muted">{[p.who, itemName(p.item, lang), p.link].filter(Boolean).join(', ')}</span></div>
              <span className="text-[0.78rem] tabular-nums text-muted">{ago(p.at, lang)}</span>
              <div className="col-span-2 flex items-center gap-2">
                <span className="flex gap-1" aria-hidden="true">{STAGE.map((k, j) => <span key={k} className="size-[11px] rounded-full border-[1.5px]" style={{ borderColor: j <= p.s ? (p.s === 4 ? 'var(--color-pass)' : 'var(--color-ink)') : '#cfd5e4', background: j <= p.s ? (p.s === 4 ? 'var(--color-pass)' : 'var(--color-ink)') : 'transparent' }} />)}</span>
                <span className={`text-[0.82rem] font-semibold ${p.s === 4 ? 'text-pass' : p.fail ? 'text-omr' : ''}`}>{p.other ? t('otherBuy') : p.fail ? t('failed') : t(STAGE[p.s])}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="m-0 py-3 text-[0.9rem] text-muted">{t('none')}</p>}
      {list.length > n && <button type="button" className="mt-2 min-h-11 w-full rounded-xl border border-line text-[0.88rem] font-semibold" onClick={() => setN(n + 20)}>{t('more')}</button>}
    </Card>
  );
}

const ST: Record<string, [Record<L3, string>, string]> = {
  pending: [{ en: 'On hold', hi: 'होल्ड पर', gu: 'હોલ્ડ પર' }, 'text-[#8a5200]'], approved: [{ en: 'Ready', hi: 'तैयार', gu: 'તૈયાર' }, 'text-pass'], paid: [{ en: 'Paid', hi: 'मिल गया', gu: 'મળી ગયા' }, 'text-ink'], reversed: [{ en: 'Refunded', hi: 'रिफ़ंड', gu: 'રિફંડ' }, 'text-omr'], check: [{ en: 'Being checked', hi: 'जाँच में', gu: 'તપાસમાં' }, 'text-[#8a5200]'],
};
function Sales({ me, t, lang }: { me: AffMe; t: T; lang: L3 }) {
  const [n, setN] = useState(10);
  return (
    <Card title={t('sales')}>
      <ul className="m-0 list-none divide-y divide-line p-0">
        {me.sales.slice(0, n).map((x, i) => { const s = ST[x.check ? 'check' : x.status]; return (
          <li key={i} className="flex items-center gap-3 py-3"><div className="min-w-0 flex-1"><b className="block truncate text-[0.92rem]">{x.title}</b><span className="block truncate text-[0.8rem] text-muted">{[x.buyer, x.email, x.link, ago(x.at, lang)].filter(Boolean).join(', ')}</span></div><div className="text-right"><b className="block tabular-nums">{rs(x.commission)}</b><span className={`text-[0.78rem] font-semibold ${s[1]}`}>{s[0][lang]}</span></div></li>
        ); })}
      </ul>
      {me.sales.length > n && <button type="button" className="mt-2 min-h-11 w-full rounded-xl border border-line text-[0.88rem] font-semibold" onClick={() => setN(n + 20)}>{t('more')}</button>}
    </Card>
  );
}
