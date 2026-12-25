'use client';
// A partner's page: who they are, the open group test, the test series they recommend, their channels.
import type { PBio } from '@/lib/api';
import { PACKS, packPath, type L3 } from '@/lib/partnerPacks';
import { SITE } from '@/lib/site';
import PackPrice from './PackPrice';
import { TONES } from './partner/tones';
import { Glyph } from './partner/ui';

const W = {
  test: { en: 'Play the group test', hi: 'ग्रुप टेस्ट खेलें', gu: 'ગ્રુપ ટેસ્ટ રમો' }, meta: { en: '{n} questions, {p} played', hi: '{n} सवाल, {p} ने दिया', gu: '{n} પ્રશ્ન, {p} એ આપી' }, packs: { en: 'Test series I recommend', hi: 'टेस्ट सीरीज़', gu: 'ટેસ્ટ સિરીઝ' }, free: { en: 'Mock Test 1 free', hi: 'मॉक टेस्ट 1 फ्री', gu: 'મોક ટેસ્ટ 1 ફ્રી' }, from: { en: 'full pack ₹{n}', hi: 'पूरा पैक ₹{n}', gu: 'આખું પેક ₹{n}' }, me: { en: 'Follow', hi: 'फ़ॉलो करें', gu: 'ફોલો કરો' }, ad: { en: '#ad This partner earns a commission when you buy. {s} is a private practice website, not a government website.', hi: '#ad आपके खरीदने पर इस पार्टनर को कमीशन मिलता है। {s} निजी प्रैक्टिस वेबसाइट है, सरकारी नहीं।', gu: '#ad તમે ખરીદો ત્યારે આ પાર્ટનરને કમિશન મળે છે. {s} ખાનગી પ્રેક્ટિસ વેબસાઇટ છે, સરકારી નથી.' },
};
const f = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_, k) => String(v[k]));
export default function BioView({ p, lang, preview = false }: { p: PBio; lang: L3; preview?: boolean }) {
  const [c1, c2, main, deep, soft] = TONES[p.tone % TONES.length].c;
  const ini = p.name.split(/\s+/).map((x) => Array.from(x)[0]).slice(0, 2).join('').toUpperCase();
  const packs = PACKS.filter((x) => p.packs.includes(x.exam));
  const soc = Object.entries(p.links ?? {}).filter(([, u]) => u);
  return (
    <div className={`v2 px-4 pb-8 ${preview ? 'pt-8' : 'min-h-[80vh] pt-10'}`} style={{ background: `linear-gradient(165deg, ${c1}, ${c2})`, color: deep }} lang={lang}>
      <div className="mx-auto max-w-[460px]">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="relative grid size-[76px] shrink-0 place-items-center rounded-full text-[1.6rem] font-bold text-paper" style={{ background: main, fontFamily: 'var(--font-display)', boxShadow: `0 0 0 5px ${c1}, 0 0 0 8px ${main}` }}>{ini}</span>
          <div className="min-w-0"><h1 className="m-0 break-words text-[1.45rem] font-bold leading-tight" style={{ color: deep }}>{p.name}</h1>{p.line && <p className="m-0 mt-1 text-[0.92rem] leading-snug">{p.line}</p>}</div>
        </div>
        {p.test && (
          <a href={`/challenge/?c=${p.test.k}`} className="mt-6 flex items-center gap-4 rounded-[24px] p-4" style={{ background: main, color: '#fff' }}>
            <span aria-hidden="true" className="grid grid-cols-2 gap-1.5">{['A', 'B', 'C', 'D'].map((x, i) => <span key={x} className="grid size-7 place-items-center rounded-full border-2 border-solid border-white text-[0.75rem] font-bold" style={i === 1 ? { background: '#fff', color: main } : undefined}>{x}</span>)}</span>
            <span className="min-w-0 flex-1"><b className="block text-[1.1rem] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>{W.test[lang]}</b><span className="mt-0.5 block text-[0.86rem] leading-snug">{p.test.title}</span><span className="block text-[0.8rem] opacity-90">{f(W.meta[lang], { n: p.test.n, p: p.test.plays })}</span></span>
          </a>
        )}
        <h2 className="m-0 mt-6 text-[0.95rem] font-bold" style={{ color: deep }}>{W.packs[lang]}</h2>
        <ul className="m-0 mt-2 flex list-none flex-col gap-3 p-0">
          {packs.map((x) => <li key={x.exam}><a href={packPath(x)} className="block rounded-[24px] bg-paper p-4" style={{ color: deep }}><b className="block text-[1.1rem] leading-tight" style={{ fontFamily: 'var(--font-display)' }}>{x.short[lang]}</b><span className="mt-1 block text-[0.88rem] leading-snug">{x.facts[lang][0]}</span><span className="mt-2.5 flex flex-wrap items-center gap-2 text-[0.84rem]"><span className="rounded-lg px-2.5 py-1.5 font-bold text-paper" style={{ background: main }}>{W.free[lang]}</span><span className="rounded-lg px-2 py-1.5" style={{ background: soft }}>{W.from[lang].split('₹{n}')[0]}<PackPrice id={x.bundle} was={false} /></span></span></a></li>)}
        </ul>
        {soc.length > 0 && <div className="mt-6 flex items-center gap-3"><span className="text-[0.92rem] font-bold">{W.me[lang]}</span>{soc.map(([k, u]) => <a key={k} href={u} target="_blank" rel="noopener nofollow ugc" aria-label={k}><Glyph p={k} size={46} /></a>)}</div>}
        <p className="m-0 mt-7 text-[0.78rem] leading-relaxed opacity-80">{f(W.ad[lang], { s: SITE.name })}</p>
      </div>
    </div>
  );
}
