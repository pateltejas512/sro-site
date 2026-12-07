'use client';
// The student's own exam, front and centre: free mock, papers, packs — or, before they choose, the exam chooser.
import Link from '@/components/SmartLink';
import { asset } from '@/components/I3D';
import BoardLogo, { type LogoBoard } from '@/components/BoardLogo';
import { openExamPicker, setExamPref, useExamPref } from './exam-pref';

export type ExamCard = {
  key: string; slug?: string; short: string; name: string; board: string; logo: LogoBoard; live: boolean;
  tsUrl?: string; pyqUrl?: string; mcqUrl?: string; reqUrl: string;
  papers: { t: string; u: string; y: number; n: number; free?: boolean }[];
  packs: { id: string; badge: string; price: number; was?: number; best?: boolean }[];
};

const Img = ({ n, s }: { n: string; s: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={asset(`/i3d/${n}.webp`)} alt="" width={s} height={s} loading="lazy" decoding="async" className="shrink-0" />
);

export default function ForYou({ cards, quick }: { cards: ExamCard[]; quick: string[] }) {
  const [pref, ready] = useExamPref();
  const c = cards.find((x) => x.key === pref);

  if (!ready || !c) {
    return (
      <div className="fy-pick relative overflow-hidden rounded-[var(--radius-card)] p-5 md:flex md:items-center md:gap-8 md:p-7">
        <div className="relative min-w-0 md:flex-1">
          <h2 className="m-0 text-[1.2rem] font-bold leading-tight text-[#0e1a44] md:text-[1.8rem]">Choose your exam</h2>
          <p className="m-0 mt-1 text-[0.88rem] text-[#5a6684] md:text-[0.95rem]">We show its papers, mock tests and offers first.</p>
          <button type="button" onClick={() => openExamPicker()}
            className="mt-3 flex min-h-12 w-full items-center gap-3 rounded-2xl border border-[#d6ddf3] bg-paper px-4 text-left text-muted shadow-[0_10px_24px_-18px_rgba(21,34,107,.7)] md:max-w-[520px]">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <span className="flex-1">Search: CCE, Talati, RRB JE…</span>
          </button>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2 md:mt-0 md:max-w-[420px]">
          {quick.map((k) => { const x = cards.find((y) => y.key === k)!; return (
            <button key={k} type="button" onClick={() => setExamPref(k)} className="flex min-h-11 items-center gap-2 rounded-full border border-[#e3e7f3] bg-paper py-1 pl-1 pr-3.5 text-[0.9rem] font-semibold text-text hover:border-[#c9d1f7]">
              <BoardLogo board={x.logo} size={30} />{x.short}
            </button>
          ); })}
          <button type="button" onClick={() => openExamPicker()} className="min-h-11 rounded-full bg-[#eef1ff] px-4 text-[0.9rem] font-semibold text-[#1d3bd1]">All exams</button>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-paper shadow-[var(--shadow-lift)]">
      <div className="fy-head">
        <BoardLogo board={c.logo} size={52} />
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[0.8rem] font-semibold text-[#5a6684]">Your exam · {c.board}</p>
          <h2 className="m-0 truncate text-[1.15rem] font-bold leading-tight text-[#0e1a44] md:text-[1.35rem]">{c.short}</h2>
        </div>
        <button type="button" onClick={() => openExamPicker()} className="fy-change">Change</button>
      </div>

      {c.live ? (
        <div className="p-4 md:p-5">
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: 'Mock tests', u: c.tsUrl, a: 'stopwatch', bg: 'bg-sky' },
              { l: 'Previous papers', u: c.pyqUrl, a: 'books2', bg: 'bg-sun' },
              { l: 'Practice', u: c.mcqUrl, a: 'bullseye', bg: 'bg-rose' },
            ].filter((x) => x.u).map((x) => (
              <Link key={x.l} href={x.u!} className={`flex flex-col items-center gap-1.5 rounded-2xl ${x.bg} px-1 py-3 text-center text-[0.85rem] font-semibold leading-tight`}>
                <Img n={x.a} s={40} />{x.l}
              </Link>
            ))}
          </div>

          {c.packs.length > 0 && (
            <div className="mt-4 grid gap-2">
              {c.packs.map((p) => (
                <div key={p.id} className={`fy-pack${p.best ? ' is-best' : ''}`} data-own={`bundle:${p.id}`} data-own-variant="compact" data-own-label={p.badge}>
                  <Img n={p.best ? 'crown2' : 'rocket'} s={34} />
                  <div className="min-w-0">
                    <b className="block truncate text-[0.95rem] text-[#0e1a44]">{p.badge}</b>
                    <span className="text-[0.78rem] text-[#5a6684]">{p.best ? 'Best value · ' : ''}1 year access</span>
                  </div>
                  <div className="fy-price"><b>₹{p.price}</b>{p.was && p.was > p.price ? <s>₹{p.was}</s> : null}</div>
                  <button type="button" data-checkout="bundle" data-bundle={p.id} className="fy-buy pq-btn-gold">Buy now</button>
                </div>
              ))}
            </div>
          )}

          {c.papers.length > 0 && (
            <div className="mt-4">
              <h3 className="m-0 text-[1.05rem] font-bold">Latest papers</h3>
              <ul className="m-0 mt-2 list-none divide-y divide-line p-0">
                {c.papers.map((p) => (
                  <li key={p.u}>
                    <Link href={p.u} className="flex min-h-12 items-center gap-3 py-2.5">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eef1ff] text-sm font-bold text-[#1d3bd1]">{p.y}</span>
                      <span className="min-w-0 flex-1"><b className="block truncate text-[0.95rem]">{p.t}</b><span className="text-sm text-muted">{p.n} questions{p.free ? ' · free' : c.slug ? <span data-own-swap={`pyq:${c.slug}`}><span className="own-off"> · locked</span><span className="own-on"> · open</span></span> : ' · locked'}</span></span>
                      <span aria-hidden="true" className="text-xl text-muted">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 md:p-5">
          <p className="m-0 leading-relaxed text-text">We are adding <b>{c.short}</b> papers and mock tests. Send us the paper you have and we&apos;ll solve it, or get an alert the day it&apos;s live.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={c.reqUrl} className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 font-semibold text-paper">Request this paper</a>
            <a href="https://t.me/nataregistration" className="inline-flex min-h-11 items-center rounded-xl bg-sky px-4 font-semibold text-[#14508a]">Get alert on Telegram</a>
          </div>
        </div>
      )}
    </div>
  );
}
