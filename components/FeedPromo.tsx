// Promo card shown between MCQs (every 5 questions). Server-rendered, no JS of its own:
// buttons use the global data-checkout / data-wa handlers. Jeet promos hide for Jeet members (html.is-jeet).
import I3D from './I3D';
import { IWhatsApp, ITelegram } from './Icons';
import { SITE } from '@/lib/site';
import { ILock } from './Icons';

type Ctx = { exam?: string; url: string; title: string; pack?: string };
const ORDER = ['jeet', 'challenge', 'jeet-mock', 'telegram', 'pdf', 'predictor'] as const;

export default function FeedPromo({ n, ctx }: { n: number; ctx: Ctx }) {
  const kind = ORDER[n % ORDER.length];
  const ex = ctx.exam ?? 'your exam';
  // Every sales card sells one thing: SRO Jeet (all PYQs of every exam). No price here — the offer sheet shows the plans.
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
