'use client';
// A partner's own live test for their group: make it, send one link, watch the board, post the winners.
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import type { GReport, GTest, GTests } from '@/lib/api';
import { PACKS, type L3 } from '@/lib/partnerPacks';
import QrSheet from './QrSheet';
import { Card, Chip, CopyBtn, Rail, btn, nf, type T } from './ui';

const field = 'mt-1 block !min-h-11 w-full !rounded-xl !border !border-solid !border-[#cfd5e4] !bg-paper !px-3 text-[1rem] font-normal text-text';
const LN: [L3, string][] = [['gu', 'ગુજરાતી'], ['hi', 'हिन्दी'], ['en', 'English']];
const mmss = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const left = (e: string) => Math.max(1, Math.ceil((Date.parse(e.replace(' ', 'T') + 'Z') - Date.now()) / 36e5));

export const invite = (x: GTest, url: string, l: L3) => ({
  en: `*${x.title}*\n${x.n} questions, 30 seconds each. Live rank with your name.\nFree, no sign-in.\n\nPlay here: ${url}\n\nOpen for ${left(x.ends)} more hours. Send your score here.\n\n#ad Partner link: I earn a commission if you buy later.`,
  hi: `*${x.title}*\n${x.n} सवाल, हर सवाल 30 सेकंड। आपके नाम के साथ लाइव रैंक।\nफ्री, बिना साइन इन।\n\nयहाँ खेलें: ${url}\n\n${left(x.ends)} घंटे और चालू है। अपना स्कोर यहाँ भेजें।\n\n#ad पार्टनर लिंक: आप बाद में खरीदेंगे तो मुझे कमीशन मिलेगा।`,
  gu: `*${x.title}*\n${x.n} પ્રશ્ન, દરેક પ્રશ્ન 30 સેકન્ડ. તમારા નામ સાથે લાઇવ રેન્ક.\nફ્રી, સાઇન ઇન વગર.\n\nઅહીં રમો: ${url}\n\nહજી ${left(x.ends)} કલાક ચાલુ છે. તમારો સ્કોર અહીં મોકલો.\n\n#ad પાર્ટનર લિંક: તમે પછી ખરીદશો તો મને કમિશન મળશે.`,
})[l];
const winners = (x: GTest, r: GReport, url: string, l: L3) => {
  const top = r.board.filter((b) => !b.hidden).slice(0, 3).map((b, i) => `${['🥇', '🥈', '🥉'][i]} ${b.name}: ${b.score}/${x.n} (${mmss(b.ms)})`).join('\n');
  return { en: `*${x.title}: results*\n\n${top}\n\n${x.plays} people played.${x.open ? `\nStill open: ${url}` : ''}`, hi: `*${x.title}: नतीजे*\n\n${top}\n\n${x.plays} लोगों ने दिया।${x.open ? `\nअभी चालू है: ${url}` : ''}`, gu: `*${x.title}: પરિણામ*\n\n${top}\n\n${x.plays} લોકોએ ટેસ્ટ આપી.${x.open ? `\nહજી ચાલુ છે: ${url}` : ''}` }[l];
};

export default function GroupTest({ d, setD, lang, t, pack, setPack }: { d: GTests | null; setD: (d: GTests) => void; lang: L3; t: T; pack: string; setPack: (e: string) => void }) {
  const p = PACKS.find((x) => x.exam === pack)!;
  const [title, setTitle] = useState('');
  const [ql, setQl] = useState<L3>(lang);
  const [n, setN] = useState(10);
  const [h, setH] = useState(24);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [see, setSee] = useState<string | null>(null);
  const [sure, setSure] = useState('');
  const [rep, setRep] = useState<GReport | null>(null);
  const [qr, setQr] = useState<GTest | null>(null);
  useEffect(() => setQl(lang), [lang]);
  useEffect(() => { if (!see) return; let on = true; setRep(null); const go = () => api.affTestReport(see).then((r) => { if (on) setRep(r); }).catch((e) => { if (on) setErr((e as Error).message); }); go(); const id = setInterval(() => { if (!document.hidden) go(); }, 20000); return () => { on = false; clearInterval(id); }; }, [see]);
  const auto = { en: `${p.short.en} group test`, hi: `${p.short.hi} ग्रुप टेस्ट`, gu: `${p.short.gu} ગ્રુપ ટેસ્ટ` }[lang];
  const make = async () => { setBusy(true); setErr(''); try { const r = await api.affTestNew({ title: title.trim() || auto, exam: pack, lang: ql, n, hours: h }); setD(r); setTitle(''); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const cur = see ? d?.tests.find((x) => x.k === see) : null;
  if (cur && d) {
    const url = d.base + cur.k;
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={cur.title} sub={`${nf(cur.plays)} ${t('gtPl')}${cur.avg !== null ? `, ${t('gtAvg')} ${cur.avg}/${cur.n}` : ''}`} side={<button type="button" className={btn.text} onClick={() => setSee(null)}>{t('back')}</button>}>
          {!rep ? <div className="h-[260px] animate-pulse rounded-xl bg-[#f2f3f8]" /> : rep.board.length ? (
            <>
              <ol className="m-0 max-h-[440px] list-none divide-y divide-line overflow-y-auto p-0">{rep.board.map((r, i) => <li key={r.id} className={`flex items-center gap-3 py-2 ${r.hidden ? 'opacity-45' : ''}`}><Rank i={i} /><b className="min-w-0 flex-1 truncate text-[0.94rem]">{r.name}</b><span className="tabular-nums text-[0.88rem]"><b>{r.score}</b>/{cur.n}</span><span className="w-11 text-right text-[0.8rem] tabular-nums text-muted">{mmss(r.ms)}</span><button type="button" className={btn.text} onClick={() => api.affTestHide(cur.k, r.id, !r.hidden).then(setRep).catch((e) => setErr((e as Error).message))}>{t(r.hidden ? 'gtShow' : 'gtHide')}</button></li>)}</ol>
              <div className="mt-3 flex flex-wrap gap-2"><CopyBtn text={winners(cur, rep, url, lang)} t={t} className={btn.main} label={t('gtWin')} /></div>{cur.open && (sure === cur.k ? <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={t('gtSure')}><b className="w-full text-[0.9rem]">{t('gtSure')}</b><button type="button" className={btn.line} onClick={() => { setSure(''); api.affTestClose(cur.k).then(setD).catch((e) => setErr((e as Error).message)); }}>{t('gtEnd')}</button><button type="button" className={btn.text} onClick={() => setSure('')}>{t('back')}</button></div> : <button type="button" className={`${btn.text} mt-4`} onClick={() => setSure(cur.k)}>{t('gtEnd')}</button>)}
            </>
          ) : <p className="m-0 text-[0.9rem] text-muted">{t('gtNone')}</p>}
        </Card>
        {rep && rep.board.length > 0 && <Card title={t('gtHard')}><ul className="m-0 list-none divide-y divide-line p-0">{[...rep.qs].sort((a, b) => (a.right ?? 0) - (b.right ?? 0)).map((q, i) => <li key={i} className="py-3 first:pt-0"><p className="m-0 text-[0.92rem] font-semibold leading-snug">{q.s}</p><p className="m-0 mt-0.5 text-[0.84rem] text-pass">{q.a}</p><div className="mt-1.5 flex items-center gap-2"><span className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef0f6]"><span className="block h-full rounded-full" style={{ width: `${q.right}%`, background: (q.right ?? 0) < 50 ? 'var(--color-omr)' : '#e88a52' }} /></span><span className="text-[0.78rem] tabular-nums text-muted">{t('gtRight', { n: q.right ?? 0 })}</span></div></li>)}</ul></Card>}
        {err && <p className="m-0 text-[0.88rem] font-semibold text-omr" role="alert">{err}</p>}
      </div>
    );
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title={t('gtNew')} sub={t('gtS')} className="lg:self-start">
        <div className="flex flex-col gap-4">
          <Rail label={t('whichPack')}>{PACKS.map((x) => <Chip key={x.exam} on={x.exam === pack} onClick={() => setPack(x.exam)}>{x.short[lang]}</Chip>)}</Rail>
          <label className="block text-[0.82rem] font-semibold text-muted">{t('gtT')}<input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder={auto} /></label>
          <Rail label={t('gtLang')}>{LN.map(([k, v]) => <Chip key={k} on={ql === k} onClick={() => setQl(k)}>{v}</Chip>)}</Rail>
          <Rail label={t('gtN')}>{[5, 10, 15, 20].map((x) => <Chip key={x} on={n === x} onClick={() => setN(x)}>{x}</Chip>)}</Rail>
          <Rail label={t('gtH')}>{([[24, t('hours', { n: 24 })], [72, t('days3')], [168, t('days7')]] as const).map(([x, v]) => <Chip key={x} on={h === x} onClick={() => setH(x)}>{v}</Chip>)}</Rail>
          <button type="button" className={btn.main} disabled={busy} onClick={make}>{busy ? t('making') : t('gtMk')}</button>
          {err && <p className="m-0 text-[0.88rem] font-semibold text-omr" role="alert">{err}</p>}
        </div>
      </Card>
      <div className="flex min-w-0 flex-col gap-3">
        {!d ? <div className="h-[220px] animate-pulse rounded-[20px] bg-paper" /> : d.tests.map((x) => (
          <article key={x.k} className="rounded-[20px] border border-line bg-paper p-4">
            <div className="flex items-start gap-3"><div className="min-w-0 flex-1"><b className="block text-[1rem] leading-snug">{x.title}</b><span className="text-[0.8rem] text-muted">{PACKS.find((q) => q.exam === x.exam)?.short[lang]}, {x.n} {t('gtN').toLowerCase()}</span></div><span className={`shrink-0 rounded-lg px-2 py-1 text-[0.76rem] font-semibold ${x.open ? 'bg-pass-soft text-pass' : 'bg-[#f2f3f8] text-muted'}`}>{x.open ? t('gtLeft', { n: left(x.ends) }) : t('gtOver')}</span></div>
            <p className="m-0 mt-2 text-[0.92rem]"><b className="font-[family-name:var(--font-display)] text-[1.3rem]">{nf(x.plays)}</b> {t('gtPl')}{x.avg !== null && <span className="text-muted">, {t('gtAvg')} {x.avg}/{x.n}</span>}</p>
            {x.open && <div className="mt-3 grid grid-cols-2 gap-2"><a className={btn.main} href={'https://wa.me/?text=' + encodeURIComponent(invite(x, d.base + x.k, lang))} target="_blank" rel="noopener">WhatsApp</a><a className={btn.line} href={`https://t.me/share/url?url=${encodeURIComponent(d.base + x.k)}&text=${encodeURIComponent(invite(x, d.base + x.k, lang).replace(/\*/g, '**'))}`} target="_blank" rel="noopener">Telegram</a></div>}
            <div className="mt-1 flex flex-wrap gap-x-4">{x.open && <CopyBtn text={invite(x, d.base + x.k, lang)} t={t} className={btn.text} label={t('gtInv')} />}{x.open && <button type="button" className={btn.text} onClick={() => setQr(x)}>{t('qr')}</button>}<button type="button" className={btn.text} onClick={() => setSee(x.k)}>{t('gtSee')}</button></div>
          </article>
        ))}
      </div>
      {qr && d && <QrSheet url={d.base + qr.k} name={qr.title} t={t} onClose={() => setQr(null)} />}
    </div>
  );
}
export const Rank = ({ i }: { i: number }) => <span aria-label={`#${i + 1}`} className={`grid size-8 shrink-0 place-items-center rounded-full text-[0.82rem] font-bold tabular-nums ${['bg-[#ffd35c] text-[#4a3200]', 'bg-[#d9dfea] text-[#2b3550]', 'bg-[#f0b98c] text-[#4d2408]'][i] ?? 'bg-[#f2f3f8] text-muted'}`}>{i + 1}</span>;
