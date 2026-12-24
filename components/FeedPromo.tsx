// Promo card shown between MCQs (every 5 questions). Server-rendered, no JS of its own:
// buttons use the global data-checkout / data-wa handlers. Jeet promos hide for Jeet members (html.is-jeet).
import I3D from './I3D';
import PackPrice from './PackPrice';
import { IWhatsApp, ITelegram } from './Icons';
import { SITE } from '@/lib/site';
import { ILock } from './Icons';
import { offerOf, checkoutAttrs } from '@/lib/locks';

type Ctx = { exam?: string; slug?: string; url: string; title: string; pack?: string };
const ORDER = ['jeet', 'challenge', 'jeet-mock', 'telegram', 'pdf', 'predictor'] as const;

export default function FeedPromo({ n, ctx }: { n: number; ctx: Ctx }) {
  const kind = ORDER[n % ORDER.length];
  const ex = ctx.exam ?? 'your exam';
  // Every sales card sells one thing: SRO Jeet (all PYQs of every exam), or on a paper of an exam sold with its own
  // plan (LRD pack, civil full exam plan — lib/locks.ts offerOf) that plan. No price here — the offer sheet shows it.
  const own = ctx.slug ? offerOf(ctx.slug) : null;
  if (own && own.kind !== 'jeet' && (kind === 'jeet' || kind === 'jeet-mock' || kind === 'pdf' || kind === 'predictor')) {
    const gu = own.kind === 'pack';
    const lines = gu
      ? ([
          ['અટક્યા? આખો ઉકેલ જુઓ', `${ex} ના દરેક જૂના પ્રશ્નનો ગુજરાતીમાં પગલાવાર ઉકેલ.`, 'bulb'],
          ['2027 ની નવી પદ્ધતિના ફુલ મોક', '200 પ્રશ્ન, 180 મિનિટ, −0.25 અને વિકલ્પ E — રેન્ક અને ભાગ A/B 40% ચેક સાથે.', 'stopwatch'],
          [`${own.name} — આખો કોર્સ એક પેકમાં`, 'ફુલ મોક, બધા જૂના પેપર ઉકેલ સાથે, અને નવી સુવિધા તૈયાર થતાં ઉમેરાશે.', 'police'],
          ['ક્યાંથી ગુણ આવે છે તે જાણો', 'દરેક પેપરનું વિષય અને પ્રકરણ મુજબ વિશ્લેષણ.', 'chart-up'],
        ] as const)
      : ([
          ['Stuck on a question? Get the full solution', `Step-by-step method and shortcut for every ${ex} previous year question.`, 'bulb'],
          [`Every ${ex} paper in real exam mode`, 'Timer, palette, negative marking and your All-India rank after each paper.', 'stopwatch'],
          [`${ex} full plan`, `Every ${ex} mock test and previous year paper with full solutions, in one plan.`, 'crown'],
          ['Know where the marks are', 'Topic-wise and marks-wise analysis of every paper — study what gets asked.', 'chart-up'],
        ] as const);
    const [t, d, icon] = lines[n % lines.length];
    return (
      <aside className="fp fp-jeet fp-plan" aria-label={own.name} data-own={`pyq:${ctx.slug}`} data-own-label={own.name} data-own-variant="compact" {...(gu ? { lang: 'gu' } : {})}>
        <I3D name={icon} size={56} />
        <div className="fp-c"><b>{t}</b><span>{d}</span></div>
        <div className="fp-cta"><button type="button" className="btn btn-gold btn-sm" {...checkoutAttrs(ctx.slug)}><ILock size={14} /> {gu ? <>જોડાઓ · <PackPrice id={own.id} /></> : 'Unlock all papers'}</button></div>
      </aside>
    );
  }
  if (kind === 'jeet' || kind === 'jeet-mock' || kind === 'pdf' || kind === 'predictor') {
    const lines = [
      ['Stuck on a question? Get the full solution', `Step-by-step method and shortcut for every ${ex} previous year question.`, 'bulb'],
      [`Every ${ex} paper in real exam mode`, 'Timer, palette, negative marking and your All-India rank after each paper.', 'stopwatch'],
      ['One plan, every exam', `${ex}, GPSC, GSSSB, RRB, GUVNL and more — every previous year paper unlocked.`, 'crown'],
      ['Know where the marks are', 'Topic-wise and marks-wise analysis of every paper — study what gets asked.', 'chart-up'],
    ] as const;
    const [t, d, icon] = lines[n % lines.length];
    return (
      <aside className="fp fp-jeet" aria-label="SRO Jeet" data-own="jeet" data-own-label="SRO Jeet" data-own-variant="compact">
        <I3D name={icon} size={56} />
        <div className="fp-c"><b>{t}</b><span>{d}</span></div>
        <div className="fp-cta"><button type="button" className="btn btn-gold btn-sm" data-checkout="jeet-yr"><ILock size={14} /> Unlock all papers</button></div>
      </aside>
    );
  }
  if (kind === 'challenge') {
    return (
      <aside className="fp fp-wa" aria-label="Challenge a friend">
        <I3D name="handshake" size={56} />
        <div className="fp-c"><b>Challenge a friend</b><span>Send this paper on WhatsApp — see who scores more. Friends open it free, no login.</span></div>
        <div className="fp-cta"><button type="button" className="btn btn-wa btn-sm" data-wa={`⚔️ ${ctx.title} — can you beat my score? Free on ${SITE.name}:`} data-url={ctx.url}><IWhatsApp /> Challenge</button></div>
      </aside>
    );
  }
  if (kind === 'telegram') {
    return (
      <aside className="fp fp-tg" aria-label="Telegram">
        <I3D name="bell" size={56} />
        <div className="fp-c"><b>{ex} updates on Telegram</b><span>New shifts, answer keys, cut-offs and the 7 AM daily quiz.</span></div>
        <div className="fp-cta"><a className="btn btn-tg btn-sm" href={SITE.telegram} rel="noopener"><ITelegram /> Join free</a></div>
      </aside>
    );
  }
  return null;
}
