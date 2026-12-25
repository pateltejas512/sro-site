'use client';
import { useState } from 'react';
import * as api from '@/lib/api';
import type { AffMe, PStudio } from '@/lib/api';
import { PACKS, packPrice, type L3 } from '@/lib/partnerPacks';
import { bundleById } from '@/lib/bundles';
import { useOffer } from '@/components/PackPrice';
import { Card, Chip, btn, nf, rs, type T } from './ui';
import { Levels, PayoutForm, Pill, when, type PayWords } from '@/components/PartnerDashboard';

const M = {
  title: { en: 'Withdraw to UPI', hi: 'UPI में निकालें', gu: 'UPI માં ઉપાડો' },
  sub: { en: 'From {min}. Paid within 3 working days. Each sale unlocks after {hold} days. Commission is on the price without GST.', hi: '{min} से। 3 कामकाजी दिनों में मिलता है। हर बिक्री {hold} दिन बाद खुलती है। कमीशन बिना GST की कीमत पर है।', gu: '{min} થી. 3 કામકાજના દિવસમાં મળે. દરેક વેચાણ {hold} દિવસ પછી ખૂલે. કમિશન GST વગરની કિંમત પર છે.' },
  hold: { en: 'On hold', hi: 'होल्ड पर', gu: 'હોલ્ડ પર' }, paid: { en: 'Paid', hi: 'मिल चुके', gu: 'મળી ગયા' },
  go: { en: 'Withdraw {x}', hi: '{x} निकालें', gu: '{x} ઉપાડો' }, busy: { en: 'Requesting…', hi: 'भेज रहे हैं…', gu: 'મોકલાય છે…' }, open: { en: 'Withdrawal in process', hi: 'पैसे भेजे जा रहे हैं', gu: 'પૈસા મોકલાઈ રહ્યા છે' },
  done: { en: 'Withdrawal requested. It reaches your UPI within 3 working days.', hi: 'अनुरोध मिल गया। 3 कामकाजी दिनों में UPI में आ जाएगा।', gu: 'વિનંતી મળી ગઈ. 3 કામકાજના દિવસમાં UPI માં આવી જશે.' },
  wait: { en: 'Your UPI ID was changed. For your safety, withdrawals open in {x} h.', hi: 'आपका UPI ID बदला गया है। सुरक्षा के लिए {x} घंटे बाद निकाल सकेंगे।', gu: 'તમારો UPI ID બદલાયો છે. સુરક્ષા માટે {x} કલાક પછી ઉપાડી શકાશે.' },
  add: { en: 'Add your UPI details first.', hi: 'पहले UPI की जानकारी भरें।', gu: 'પહેલાં UPI ની વિગત ભરો.' }, more: { en: '{x} more to reach {min}.', hi: '{min} तक पहुँचने में {x} बाकी।', gu: '{min} સુધી પહોંચવા {x} બાકી.' },
  level: { en: '{n}: you earn {r}%', hi: '{n}: आपको {r}% मिलता है', gu: '{n}: તમને {r}% મળે છે' }, next: { en: '{k} more sales to become {n} and earn {r}%.', hi: '{k} बिक्री और, फिर {n} बनकर {r}% मिलेगा।', gu: 'હજી {k} વેચાણ, પછી {n} બનીને {r}% મળશે.' }, top: { en: 'This is the top level.', hi: 'यह सबसे ऊपर का लेवल है।', gu: 'આ સૌથી ઉપરનું લેવલ છે.' },
  levels: { en: 'Partner levels', hi: 'पार्टनर लेवल', gu: 'પાર્ટનર લેવલ' }, you: { en: 'You', hi: 'आप', gu: 'તમે' }, first: { en: 'From your first sale', hi: 'पहली बिक्री से', gu: 'પહેલા વેચાણથી' }, after: { en: 'After {x} sales', hi: '{x} बिक्री के बाद', gu: '{x} વેચાણ પછી' }, mail: { en: 'Email me when I make a sale', hi: 'बिक्री होने पर मुझे ईमेल करें', gu: 'વેચાણ થાય ત્યારે મને ઈમેલ કરો' }, list: { en: 'Withdrawals', hi: 'निकाले गए पैसे', gu: 'ઉપાડેલા પૈસા' },
} satisfies Record<string, Record<L3, string>>;
const PAY: Record<L3, PayWords> = {
  en: { name: 'Name as on your bank account', upi: 'UPI ID', pan: 'PAN', keep: 'leave empty to keep it', noPan: 'without PAN, TDS is 20% instead of 2%', none: 'no PAN', save: 'Save payout details', saving: 'Saving…', edit: 'Edit payout details', safe: 'Only you and the MockExam accounts team can see these details.' },
  hi: { name: 'नाम, जैसा बैंक खाते में है', upi: 'UPI ID', pan: 'PAN', keep: 'वही रखना है तो खाली छोड़ें', noPan: 'PAN के बिना TDS 2% की जगह 20% कटता है', none: 'PAN नहीं दिया', save: 'जानकारी सेव करें', saving: 'सेव हो रहा है…', edit: 'जानकारी बदलें', safe: 'यह जानकारी सिर्फ आप और MockExam की अकाउंट टीम देख सकती है।' },
  gu: { name: 'નામ, જેવું બેંક ખાતામાં છે', upi: 'UPI ID', pan: 'PAN', keep: 'એ જ રાખવો હોય તો ખાલી છોડો', noPan: 'PAN વગર TDS 2% ને બદલે 20% કપાય છે', none: 'PAN આપ્યો નથી', save: 'વિગત સેવ કરો', saving: 'સેવ થાય છે…', edit: 'વિગત બદલો', safe: 'આ વિગત ફક્ત તમે અને MockExam ની અકાઉન્ટ ટીમ જોઈ શકે છે.' },
};

export default function Money({ me, setMe, d, lang, t }: { me: AffMe; setMe: (m: AffMe) => void; d: PStudio; lang: L3; t: T }) {
  const m = me.totals, next = me.next;
  const x = (k: keyof typeof M, v: Record<string, string | number> = {}) => M[k][lang].replace(/\{(\w+)\}/g, (_, i) => String(v[i] ?? ''));
  const pct = next ? Math.min(100, Math.round((100 * (m.sales - (me.tier.from ?? 0))) / Math.max(1, (next.at ?? 0) - (me.tier.from ?? 0)))) : 100;
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const withdraw = async () => { setBusy(true); setMsg(''); try { setMe(await api.affWithdraw()); setMsg(x('done')); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); } };
  const why = me.upiWait ? x('wait', { x: me.upiWait }) : !me.profile?.upi ? x('add') : m.available < me.min ? x('more', { x: rs(Math.max(0, me.min - m.available)), min: rs(me.min) }) : '';
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title={x('title')} sub={x('sub', { min: rs(me.min), hold: me.hold })}>
        <dl className="m-0 grid grid-cols-3 gap-2">
          {([[t('ready'), m.available, 'text-pass'], [x('hold'), m.pending, ''], [x('paid'), m.paid + m.processing, '']] as const).map(([k, v, c]) => <div key={k}><dt className="text-[0.78rem] leading-tight text-muted">{k}</dt><dd className={`m-0 mt-0.5 font-[family-name:var(--font-display)] text-[1.25rem] font-bold tabular-nums ${c}`}>{rs(v)}</dd></div>)}
        </dl>
        <button type="button" onClick={withdraw} disabled={!me.canWithdraw || busy} className={`${btn.main} mt-4 w-full`}>{busy ? x('busy') : me.open ? x('open') : x('go', { x: rs(m.available) })}</button>
        {!me.canWithdraw && !me.open && why && <p className="m-0 mt-2 text-[0.84rem] text-muted">{why}</p>}
        {msg && <p className="m-0 mt-2 text-[0.88rem] font-semibold" role="status">{msg}</p>}
        <PayoutForm me={me} setMe={setMe} w={PAY[lang]} />
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-[0.9rem] font-semibold"><input type="checkbox" checked={me.alerts !== false} onChange={(e) => api.affAlerts(e.target.checked).then(setMe).catch(() => {})} className="size-5 accent-[#c94a12]" />{x('mail')}</label>
      </Card>
      <div className="flex flex-col gap-4">
        <Card title={x('level', { n: me.tier.name, r: me.tier.rate })}>
          <div className="h-3 overflow-hidden rounded-full bg-[#eef0f6]"><span className="block h-full rounded-full bg-[#e88a52]" style={{ width: `${Math.max(3, pct)}%` }} /></div>
          <p className="m-0 mt-2 text-[0.88rem] text-muted">{next ? x('next', { k: nf(next.left ?? 0), n: next.name, r: next.rate }) : x('top')}</p>
          <div className="mt-4"><Levels current={me.tier.key} sales={m.sales} compact title={x('levels')} you={x('you')} note={(at) => (at ? x('after', { x: nf(at) }) : x('first'))} /></div>
        </Card>
        <Goal me={me} d={d} lang={lang} t={t} />
      </div>
      {me.payouts.length > 0 && (
        <Card title={x('list')} className="lg:col-span-2">
          <ul className="m-0 list-none divide-y divide-line p-0">{me.payouts.map((p) => <li key={p.id} className="flex items-center justify-between gap-2 py-2.5 text-[0.9rem]"><span><b>{rs(p.net)}</b>{p.tds ? <span className="block text-[0.78rem] text-muted">{rs(p.gross)} less TDS {rs(p.tds)}</span> : null}<span className="block text-[0.78rem] text-muted">{when(p.paidAt || p.at)}{p.utr ? `, UTR ${p.utr}` : ''}</span></span><Pill s={p.status} /></li>)}</ul>
        </Card>
      )}
    </div>
  );
}

/** Works backwards from an amount to sales and visitors, on the partner's own rate once there is one. */
function Goal({ me, d, lang, t }: { me: AffMe; d: PStudio; lang: L3; t: T }) {
  const [goal, setGoal] = useState(5000);
  const [ex, setEx] = useState(PACKS[0].exam);
  const p = PACKS.find((x) => x.exam === ex)!;
  const own = d.funnel[0] >= 100 && d.funnel[4] >= 3 ? Math.max(1, Math.round(d.funnel[0] / d.funnel[4])) : 0;
  const offer = useOffer(p.bundle), launch = bundleById(p.bundle)?.offer; // commission is on what the buyer pays today
  const per = Math.round((((offer && launch ? launch.price : packPrice(p)) * 100) / (100 + me.gst)) * me.tier.rate) / 100;
  const sales = Math.ceil(goal / per), one = own || 50;
  return (
    <Card title={t('calc')}>
      <label className="flex items-center gap-3 text-[0.9rem]"><input type="range" min={1000} max={50000} step={1000} value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="w-full accent-[#c94a12]" aria-label={t('calc')} /><b className="min-w-[74px] text-right font-[family-name:var(--font-display)] text-[1.2rem] tabular-nums">{rs(goal)}</b></label>
      <div className="no-scrollbar -mx-4 my-3 flex gap-2 overflow-x-auto px-4">{PACKS.map((x) => <Chip key={x.exam} on={x.exam === ex} onClick={() => setEx(x.exam)}>{x.short[lang]}</Chip>)}</div>
      <p className="m-0 text-[0.95rem] leading-relaxed">{t('need')} <b>{nf(sales)}</b> {t('ofSales')} ({rs(per)} × {nf(sales)}), <b>{nf(sales * one)}</b> {t('ofVisits')}.</p>
      <p className="m-0 mt-1 text-[0.82rem] text-muted">{t('oneIn', { n: one })} ({t(own ? 'yours' : 'guess')})</p>
    </Card>
  );
}
