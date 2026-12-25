'use client';
import { useState } from 'react';
import * as api from '@/lib/api';
import type { PLink, PStudio } from '@/lib/api';
import { PACKS, packPath, type L3 } from '@/lib/partnerPacks';
import { Card, Chip, CopyBtn, Glyph, Rail, btn, nf, rs, shortUrl, type T } from './ui';
import QrSheet from './QrSheet';

/** Places people really share in: platform, place, and the name the link starts with. */
export const SPOTS: { p: string; place: string; n: Record<L3, string>; members?: boolean }[] = [
  { p: 'instagram', place: 'bio', n: { en: 'Instagram bio', hi: 'Instagram बायो', gu: 'Instagram બાયો' }, members: true },
  { p: 'instagram', place: 'story', n: { en: 'Instagram story', hi: 'Instagram स्टोरी', gu: 'Instagram સ્ટોરી' } },
  { p: 'instagram', place: 'dm', n: { en: 'Instagram DM', hi: 'Instagram DM', gu: 'Instagram DM' } },
  { p: 'telegram', place: 'channel', n: { en: 'Telegram channel', hi: 'Telegram चैनल', gu: 'Telegram ચેનલ' }, members: true },
  { p: 'whatsapp', place: 'group', n: { en: 'WhatsApp group', hi: 'WhatsApp ग्रुप', gu: 'WhatsApp ગ્રુપ' }, members: true },
  { p: 'whatsapp', place: 'status', n: { en: 'WhatsApp status', hi: 'WhatsApp स्टेटस', gu: 'WhatsApp સ્ટેટસ' } },
  { p: 'youtube', place: 'video', n: { en: 'YouTube video', hi: 'YouTube वीडियो', gu: 'YouTube વિડિયો' }, members: true },
  { p: 'facebook', place: 'group', n: { en: 'Facebook group', hi: 'Facebook ग्रुप', gu: 'Facebook ગ્રુપ' }, members: true },
  { p: 'offline', place: 'class', n: { en: 'Class or printed poster', hi: 'क्लास या छपा पोस्टर', gu: 'ક્લાસ કે છાપેલું પોસ્ટર' } },
];

export default function Links({ d, setD, lang, t }: { d: PStudio; setD: (d: PStudio) => void; lang: L3; t: T }) {
  const live = d.links.filter((l) => !l.archived && l.place !== 'test'), old = d.links.filter((l) => l.archived);
  const [pack, setPack] = useState(PACKS[0].exam);
  const [spots, setSpots] = useState<number[]>([]);
  const [names, setNames] = useState<Record<number, string>>({});
  const [members, setMembers] = useState<Record<number, string>>({});
  const [open, setOpen] = useState(!live.length);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [qr, setQr] = useState<PLink | null>(null);
  const target = packPath(PACKS.find((p) => p.exam === pack)!);
  const make = async () => {
    setBusy(true); setErr('');
    try {
      let r = d;
      for (const i of spots) r = await api.affLink({ name: (names[i] ?? '').trim() || SPOTS[i].n[lang], platform: SPOTS[i].p, place: SPOTS[i].place, target, members: Number(members[i]) || 0 }, d.days);
      setD(r); setSpots([]); setNames({}); setMembers({}); setOpen(false);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const archive = async (l: PLink, on: boolean) => { try { setD(await api.affLink({ id: l.id, archived: on }, d.days)); } catch (e) { setErr((e as Error).message); } };
  return (
    <div className="flex flex-col gap-4">
      {open ? (
        <Card title={live.length ? t('newLink') : t('startT')} sub={t('startS')} side={live.length ? <button type="button" className={btn.text} onClick={() => setOpen(false)}>{t('close')}</button> : undefined}>
          <div className="flex flex-col gap-4">
            <Rail label={t('whichPack')}>{PACKS.map((p) => <Chip key={p.exam} on={pack === p.exam} onClick={() => setPack(p.exam)}>{p.short[lang]}</Chip>)}</Rail>
            <div role="group" aria-label={t('whereShare')}>
              <span className="mb-1.5 block text-[0.82rem] font-semibold text-muted">{t('whereShare')}</span>
              <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
                {SPOTS.map((s, i) => {
                  const on = spots.includes(i);
                  return (
                    <li key={i} className={`rounded-xl border ${on ? 'border-[#c94a12] bg-[#fff8f2]' : 'border-line'}`}>
                      <button type="button" aria-pressed={on} onClick={() => setSpots(on ? spots.filter((x) => x !== i) : [...spots, i])} className="flex min-h-[52px] w-full items-center gap-2.5 px-2.5 text-left text-[0.88rem] font-semibold">
                        <Glyph p={s.p} /><span className="flex-1">{s.n[lang]}</span>
                        <span aria-hidden="true" className={`grid size-[22px] place-items-center rounded-full border-2 ${on ? 'border-[#c94a12] bg-[#c94a12] text-paper' : 'border-[#cfd5e4]'}`}>{on && <svg className="bubble-fill" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7" /></svg>}</span>
                      </button>
                      {on && (
                        <div className="grid gap-2 px-2.5 pb-3">
                          <label className="text-[0.78rem] font-semibold text-muted">{t('nameIt')}<input value={names[i] ?? ''} onChange={(e) => setNames({ ...names, [i]: e.target.value })} maxLength={60} placeholder={s.n[lang]} className="mt-1 block !min-h-11 w-full !rounded-lg !border !border-solid !border-[#cfd5e4] !bg-paper !px-3 text-[1rem] font-normal text-text" /></label>
                          {s.members && <label className="text-[0.78rem] font-semibold text-muted">{t('members')}<input value={members[i] ?? ''} onChange={(e) => setMembers({ ...members, [i]: e.target.value.replace(/\D/g, '').slice(0, 8) })} inputMode="numeric" className="mt-1 block !min-h-11 w-full !rounded-lg !border !border-solid !border-[#cfd5e4] !bg-paper !px-3 text-[1rem] font-normal text-text" /></label>}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <button type="button" className={`${btn.main} w-full sm:w-auto`} disabled={!spots.length || busy} onClick={make}>{busy ? t('making') : `${spots.length > 1 ? t('startB') : t('makeLink')}${spots.length > 1 ? ` (${spots.length})` : ''}`}</button>
          </div>
        </Card>
      ) : <button type="button" className={`${btn.main} w-full sm:w-auto`} onClick={() => setOpen(true)}>{t('newLink')}</button>}
      {err && <p className="m-0 rounded-xl bg-omr-soft p-3 text-[0.88rem] font-semibold text-omr" role="alert">{err}</p>}
      {live.length > 0 && <ul className="m-0 grid list-none gap-3 p-0 lg:grid-cols-2">{live.map((l) => <Row key={l.id} l={l} d={d} t={t} lang={lang} onQr={() => setQr(l)} onArchive={() => archive(l, true)} />)}</ul>}
      {old.length > 0 && (
        <details className="rounded-[20px] border border-line bg-paper px-4 py-3">
          <summary className="min-h-8 cursor-pointer text-[0.9rem] font-semibold">{t('archived')} ({old.length})</summary>
          <ul className="m-0 mt-2 list-none divide-y divide-line p-0">{old.map((l) => <li key={l.id} className="flex items-center gap-3 py-2 text-[0.88rem]"><Glyph p={l.platform} size={28} /><span className="min-w-0 flex-1 truncate">{l.name}</span><button type="button" className={btn.text} onClick={() => archive(l, false)}>{t('restore')}</button></li>)}</ul>
        </details>
      )}
      {qr && <QrSheet url={d.base + qr.k} name={qr.name} t={t} onClose={() => setQr(null)} />}
    </div>
  );
}

function Row({ l, d, t, lang, onQr, onArchive }: { l: PLink; d: PStudio; t: T; lang: L3; onQr: () => void; onArchive: () => void }) {
  const url = d.base + l.k, pack = PACKS.find((p) => packPath(p) === l.target);
  const share = async () => { try { await navigator.share({ url, title: pack?.short[lang] }); } catch {} };
  return (
    <li className="rounded-[20px] border border-line bg-paper p-4">
      <div className="flex items-center gap-3">
        <Glyph p={l.platform} size={40} />
        <div className="min-w-0 flex-1"><b className="block truncate text-[0.95rem]">{l.name}</b><span className="block truncate text-[0.8rem] text-muted">{pack?.short[lang] ?? (l.target === '/bio/' ? t('page') : l.target)}</span></div>
        <button type="button" className={btn.text} onClick={onArchive}>{t('hide')}</button>
      </div>
      <p className="m-0 mt-3 select-all truncate rounded-lg bg-[#f7f8fc] px-3 py-2.5 text-[0.86rem] font-semibold text-ink">{shortUrl(d.base, l.k)}</p>
      <dl className="m-0 mt-3 grid grid-cols-4 gap-1 text-center">
        {([[t('visitors'), nf(l.f[0])], [t('buyPage'), nf(l.f[2])], [t('sales'), nf(l.f[4])], [t('earned'), rs(Math.round(l.earned))]] as const).map(([a, b]) => <div key={a}><dd className="m-0 font-[family-name:var(--font-display)] text-[1.1rem] font-bold tabular-nums">{b}</dd><dt className="text-[0.74rem] leading-tight text-muted">{a}</dt></div>)}
      </dl>
      <div className="mt-3 grid grid-cols-3 gap-2"><CopyBtn text={url} t={t} /><button type="button" className={btn.line} onClick={share}>{t('share')}</button><button type="button" className={btn.line} onClick={onQr}>{t('qr')}</button></div>
    </li>
  );
}
