'use client';
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import type { GTest, PPage } from '@/lib/api';
import { PACKS, type L3 } from '@/lib/partnerPacks';
import BioView from '@/components/BioView';
import { TONES } from './tones';
import QrSheet from './QrSheet';
import { Card, Chip, CopyBtn, Glyph, btn, type T } from './ui';

const field = 'mt-1 block !min-h-11 w-full !rounded-xl !border !border-solid !border-[#cfd5e4] !bg-paper !px-3 text-[1rem] font-normal text-text';
const SOC = [['instagram', 'https://www.instagram.com/…'], ['telegram', 'https://t.me/…'], ['whatsapp', 'https://whatsapp.com/channel/…'], ['youtube', 'https://www.youtube.com/@…']] as const;
export default function MyPage({ lang, t, test, name }: { lang: L3; t: T; test: GTest | null; name: string }) {
  const [p, setP] = useState<PPage | null>(null);
  const [base, setBase] = useState('');
  const [live, setLive] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; s: string } | null>(null);
  const [qr, setQr] = useState(false);
  useEffect(() => { api.affPage().then((r) => { setBase(r.base); setLive(r.page?.handle ?? ''); setP(r.page ? { ...r.page, links: r.page.links ?? {} } : { handle: '', name: name === 'Student' ? '' : name, line: '', packs: PACKS.map((x) => x.exam), links: {}, tone: 0 }); }).catch((e) => setMsg({ ok: false, s: (e as Error).message })); }, [name]);
  if (!p) return msg ? <p className="m-0 rounded-xl bg-omr-soft p-4 font-semibold text-omr" role="alert">{msg.s}</p> : <div className="h-[420px] animate-pulse rounded-[20px] bg-paper" />;
  const set = (x: Partial<PPage>) => { setP({ ...p, ...x }); setMsg(null); };
  const save = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setMsg(null); try { const r = await api.affPageSave(p); setLive(r.page?.handle ?? ''); setMsg({ ok: true, s: t('pgSaved') }); } catch (x) { setMsg({ ok: false, s: (x as Error).message }); } finally { setBusy(false); } };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Card title={t('page')} sub={t('pgS')}>
        {live && <div className="mb-4 rounded-xl bg-pass-soft p-3"><b className="block break-all text-[0.95rem] text-ink">{(base + live).replace(/^https?:\/\//, '')}</b><div className="flex flex-wrap gap-x-4"><CopyBtn text={base + live} t={t} className={btn.text} /><button type="button" className={btn.text} onClick={() => setQr(true)}>{t('qr')}</button><a className={btn.text} href={base + live} target="_blank" rel="noopener">{t('open')}</a></div></div>}
        <form onSubmit={save} className="flex flex-col gap-4">
          <label className="block text-[0.82rem] font-semibold text-muted">{t('pgA')}<span className="mt-1 flex min-h-11 items-center overflow-hidden rounded-xl border border-[#cfd5e4] bg-paper pl-3 text-[0.95rem] focus-within:border-[#c94a12] focus-within:ring-2 focus-within:ring-[#f3c3a6]"><span className="shrink-0 text-muted">/u/</span><input type="text" value={p.handle} onChange={(e) => set({ handle: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20) })} placeholder="ravi_exam" required minLength={4} autoCapitalize="none" autoCorrect="off" spellCheck={false} className="!min-h-11 w-full min-w-0 flex-1 !rounded-none !border-0 !bg-transparent !px-0 text-[1rem] !shadow-none !outline-none font-semibold text-text outline-none" /></span></label>
          <label className="block text-[0.82rem] font-semibold text-muted">{t('pgN')}<input className={field} value={p.name} onChange={(e) => set({ name: e.target.value })} required minLength={3} maxLength={40} placeholder="Ravi Exam Guide" /></label>
          <label className="block text-[0.82rem] font-semibold text-muted">{t('pgL')}<input className={field} value={p.line} onChange={(e) => set({ line: e.target.value })} maxLength={90} placeholder={{ en: 'One question every day, a test every Sunday', hi: 'रोज़ एक सवाल, हर रविवार टेस्ट', gu: 'રોજ એક પ્રશ્ન, દર રવિવારે ટેસ્ટ' }[lang]} /></label>
          <div role="group" aria-label={t('pgP')}><span className="mb-1.5 block text-[0.82rem] font-semibold text-muted">{t('pgP')}</span><div className="flex flex-wrap gap-2">{PACKS.map((x) => { const on = p.packs.includes(x.exam); return <Chip key={x.exam} on={on} onClick={() => set({ packs: on ? p.packs.filter((y) => y !== x.exam) : [...p.packs, x.exam] })}>{x.short[lang]}</Chip>; })}</div></div>
          <fieldset className="m-0 border-0 p-0"><legend className="mb-1.5 p-0 text-[0.82rem] font-semibold text-muted">{t('pgC')}</legend><div className="flex flex-col gap-2">{SOC.map(([k, ph]) => <label key={k} className="flex items-center gap-2"><Glyph p={k} size={36} /><span className="sr-only">{k}</span><input className={field.replace('mt-1 ', '')} value={p.links[k] ?? ''} onChange={(e) => set({ links: { ...p.links, [k]: e.target.value.trim() } })} placeholder={ph} inputMode="url" autoCapitalize="none" /></label>)}</div></fieldset>
          <div role="group" aria-label={t('colour')}><span className="mb-1.5 block text-[0.82rem] font-semibold text-muted">{t('colour')}</span><div className="flex gap-2">{TONES.map((x, i) => <button key={x.name} type="button" aria-label={x.name} aria-pressed={p.tone === i} onClick={() => set({ tone: i })} className={`size-11 rounded-full border-[3px] border-solid ${p.tone === i ? 'border-text' : 'border-paper ring-1 ring-[#cfd5e4]'}`} style={{ background: `linear-gradient(135deg, ${x.c[1]} 50%, ${x.c[2]} 50%)` }} />)}</div></div>
          <button className={btn.main} disabled={busy || !p.packs.length}>{busy ? t('making') : t('pgSave')}</button>
          {msg && <p className={`m-0 text-[0.9rem] font-semibold ${msg.ok ? 'text-pass' : 'text-omr'}`} role={msg.ok ? 'status' : 'alert'}>{msg.s}</p>}
        </form>
      </Card>
      <div className="lg:sticky lg:top-32 lg:self-start"><p className="m-0 mb-2 text-[0.82rem] font-semibold text-muted">{t('pgSee')}</p><div className="max-h-[700px] overflow-hidden rounded-[30px] border-[6px] border-solid border-[#1d1a16]" inert><BioView p={{ ...p, name: p.name || 'Ravi Exam Guide', test: test ? { k: test.k, title: test.title, n: test.n, plays: test.plays, ends: test.ends } : null }} lang={lang} preview /></div></div>
      {qr && <QrSheet url={base + live} name={p.name} t={t} onClose={() => setQr(false)} />}
    </div>
  );
}
