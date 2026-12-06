// MockExam v2 homepage. Mobile-first; every number on it comes from the live data (papers, questions, packs, posts).
import Link from '@/components/SmartLink';
import JsonLd from '@/components/JsonLd';
import I3D from '@/components/I3D';
import ActionIcon, { type ActionIconName } from '@/components/ActionIcon';
import BoardSeal from '@/components/BoardSeal';
import TodayPYQ, { type TodayQ } from '@/components/home/TodayPYQ';
import UpdatesBoard from '@/components/home/UpdatesBoard';
import { BOARDS, boardExams } from '@/data/boards';
import { BUNDLES } from '@/lib/bundles';
import { SITE, allQuestions, questionUrl, getExam, plain } from '@/lib/data';
import { getBoard } from '@/lib/wp';
import { meta, graph, itemListLd, faqLd } from '@/lib/seo';

export const metadata = meta({
  title: `${SITE.name} – Mock Tests, Solved PYQs, Latest Govt Jobs & Results 2026`,
  description: 'Practise real previous year papers and mock tests for GSSSB, GUVNL, GPSC, Gujarat Police, RRB and SSC with step-by-step solutions in English, Hindi and Gujarati, All-India rank, and the latest govt jobs, results and admit cards.',
  path: '/',
});

const QUICK: { href: string; label: string; icon: ActionIconName; bg: string }[] = [
  { href: '/category/latest-jobs/', label: 'Latest Jobs', icon: 'jobs', bg: 'bg-[#eaf2fc]' },
  { href: '/category/result/', label: 'Results', icon: 'result', bg: 'bg-[#fdf3e2]' },
  { href: '/category/admit-card/', label: 'Admit Card', icon: 'admit', bg: 'bg-[#fcebf1]' },
  { href: '/category/answer-key/', label: 'Answer Key', icon: 'answerkey', bg: 'bg-[#fdeee6]' },
  { href: '/pyq/', label: 'Previous Papers', icon: 'pyq', bg: 'bg-[#f1ecfb]' },
  { href: '/test-series/', label: 'Mock Tests', icon: 'mock', bg: 'bg-[#e6f5f3]' },
  { href: '/mcq/', label: 'Practice', icon: 'practice', bg: 'bg-[#e8f6ee]' },
  { href: '/current-affairs/', label: 'Current Affairs', icon: 'current', bg: 'bg-[#fcecea]' },
];

const FAQS = [
  { q: `What is ${SITE.name}?`, a: `${SITE.name} is a practice platform for government exams: solved previous year papers, mock tests with All-India rank, chapter-wise MCQs and daily current affairs in English, Hindi and Gujarati, plus the latest jobs, results and admit cards.` },
  { q: 'Are previous year papers free?', a: 'Yes. Every previous year question shows the correct answer and a short reason for free. Full step-by-step solutions and full-length mock tests come with the exam packs.' },
  { q: 'Which language can I practise in?', a: 'Every question is available in English, हिन्दी and ગુજરાતી where the exam is set in those languages — switch with one tap, even during a test.' },
];

/** A week of hero questions: short, real, and translated into all three languages. */
function heroPool(): TodayQ[] {
  const seen = new Set<string>();
  const ok = allQuestions.filter((q) => {
    const en = q.text.en, gu = q.text.gu, hi = q.text.hi;
    if (!en || !gu || !hi) return false;
    if (en.stem.length > 110 || /[\n$*!_^]|\[|\bfig|shown|figure|diagram|following|below|above|given/i.test(en.stem) || !en.quick || en.quick.length > 280) return false;
    return [en, gu, hi].every((t) => t.options?.length === 4 && t.quick);
  });
  const pool: TodayQ[] = [];
  for (const q of ok) {
    if (seen.has(q.examSlug) && pool.length < ok.length - 1 && seen.size < 4) continue;
    seen.add(q.examSlug);
    const ex = getExam(q.examSlug);
    pool.push({
      id: q.id, url: questionUrl(q), answer: q.answer as TodayQ['answer'],
      asked: `${ex?.short ?? ''} · ${q.year}`,
      text: Object.fromEntries((['en', 'hi', 'gu'] as const).map((l) => [l, { stem: plain(q.text[l]!.stem), options: q.text[l]!.options.map(plain), quick: plain(q.text[l]!.quick) }])),
    });
    if (pool.length === 7) break;
  }
  return pool;
}

const PACKS = ['vsje-combo', 'cce-pack', 'vsje-tier-2', 'vsje-tier-1'].map((id) => BUNDLES.find((b) => b.id === id)!);

export default async function Home() {
  const { board, asOf } = await getBoard();
  const pool = heroPool();
  const popular = BOARDS.filter((b) => b.popular);
  const others = BOARDS.filter((b) => !b.popular);

  return (
    <div className="v2 bg-[#f6f7fb] pb-10">
      {/* 1 · Hero: the promise on the left, a real question to answer on the right */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 pb-8 pt-6 md:grid-cols-[1.05fr_1fr] md:gap-12 md:px-6 md:pb-14 md:pt-12">
          <div className="min-w-0">
            <h1 className="m-0 text-[2.35rem] font-[750] leading-[1.02] [font-stretch:92%] md:text-[3.6rem]">
              Practise the real paper.
              <span className="block text-ink">Understand every answer.</span>
            </h1>
            <p className="m-0 mt-4 max-w-[34rem] text-[1.06rem] leading-relaxed text-muted md:text-[1.15rem]">
              Previous year papers and full mock tests for GSSSB, GUVNL, GPSC, Gujarat Police, RRB and SSC — solved step by step in English, <span lang="hi">हिन्दी</span> and <span lang="gu">ગુજરાતી</span>, with All-India rank.
            </p>
            <form action="/" role="search" className="mt-6 flex max-w-[34rem] items-center gap-2 rounded-2xl border-2 border-text/80 bg-paper p-1.5 pl-4 focus-within:border-ink">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="shrink-0 text-muted"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <label htmlFor="hq" className="sr-only">Search exams, papers, jobs</label>
              <input id="hq" name="s" placeholder="Search exam, paper or job" autoComplete="off" enterKeyHint="search"
                className="min-h-11 min-w-0 flex-1 border-0 bg-transparent text-base text-text outline-none placeholder:text-muted" />
              <button type="submit" className="min-h-11 rounded-xl bg-ink px-5 font-semibold text-paper hover:bg-ink-deep">Search</button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              {[['CCE Gujarat', '/test-series/gsssb-cce/'], ['Vidyut Sahayak JE', '/test-series/guvnl-vidyut-sahayak-je/'], ['GPSC AE Electrical', '/pyq/gpsc-ae-electrical-class-2/'], ['RRB JE', '/pyq/rrb-je/']].map(([l, h]) => (
                <Link key={h} href={h} className="inline-flex min-h-10 items-center rounded-full bg-ink-soft px-3.5 text-[0.92rem] font-semibold text-ink hover:bg-ink hover:text-paper">{l}</Link>
              ))}
            </div>
          </div>
          {pool.length > 0 && <TodayPYQ pool={pool} />}
        </div>
      </section>

      {/* 2 · Quick actions */}
      <nav aria-label="Quick links" className="mx-auto mt-5 max-w-[1200px] px-4 md:px-6">
        <ul className="m-0 grid list-none grid-cols-4 gap-2 p-0 md:grid-cols-8 md:gap-3">
          {QUICK.map((q) => (
            <li key={q.href}>
              <a href={q.href} className="flex h-full flex-col items-center gap-2 rounded-2xl bg-paper px-1 py-3 text-center text-[0.8rem] font-semibold leading-tight text-text shadow-[var(--shadow-lift)] hover:-translate-y-0.5 hover:shadow-md md:text-[0.9rem]">
                <span className={`grid size-12 place-items-center rounded-2xl ${q.bg} md:size-14`}><ActionIcon name={q.icon} size={34} /></span>
                {q.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* 3 · Exam packs: the paid product, shown early and plainly */}
      <section aria-labelledby="packs-h" className="mx-auto mt-10 max-w-[1200px] px-4 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 id="packs-h" className="m-0 text-[1.6rem] font-bold md:text-[2rem]">Mock test packs</h2>
          <Link href="/test-series/" className="font-semibold text-ink">All test series</Link>
        </div>
        <div className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
          {PACKS.map((b, n) => {
            const exam = getExam(b.exam);
            const hero = n === 0;
            return (
              <article key={b.id} className={`relative flex w-[82%] shrink-0 snap-start flex-col rounded-[var(--radius-card)] p-5 md:w-auto ${hero ? 'bg-night text-paper' : 'border border-line bg-paper'}`}>
                {b.best && <span className="absolute right-4 top-4 rounded-full bg-gold px-2.5 py-1 text-[0.75rem] font-bold text-night">Best value</span>}
                <I3D name={hero ? 'crown' : b.exam === 'gsssb-cce' ? 'trophy' : 'bolt'} size={52} />
                <p className={`m-0 mt-3 text-sm font-semibold ${hero ? 'text-[#c9cdf0]' : 'text-muted'}`}>{exam?.short}</p>
                <h3 className="m-0 mt-1 text-[1.3rem] font-bold leading-tight">{b.badge}</h3>
                <p className="m-0 mt-3 flex items-baseline gap-2">
                  <b className="font-[family-name:var(--font-display)] text-[2.3rem] font-bold leading-none">₹{b.price}</b>
                  {b.was && <s className={hero ? 'text-[#c9cdf0]' : 'text-muted'}>₹{b.was}</s>}
                  <span className={`text-sm ${hero ? 'text-[#c9cdf0]' : 'text-muted'}`}>1 year</span>
                </p>
                <ul className={`m-0 mt-4 flex list-none flex-col gap-2 p-0 text-[0.93rem] leading-snug ${hero ? 'text-[#e3e5f7]' : 'text-text'}`}>
                  {b.perks.slice(0, 3).map((p) => (
                    <li key={p} className="flex gap-2"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={hero ? '#f2b600' : '#0a7a4f'} strokeWidth="2.6" className="mt-0.5 shrink-0"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{p}</li>
                  ))}
                </ul>
                <div className="mt-auto flex gap-2 pt-5">
                  <button type="button" data-checkout="bundle" data-bundle={b.id}
                    className={`min-h-12 flex-1 rounded-xl font-bold ${hero ? 'bg-gold text-night hover:bg-[#ffc81a]' : 'bg-ink text-paper hover:bg-ink-deep'}`}>Buy ₹{b.price}</button>
                  <Link href={`/test-series/${b.exam}/`} className={`inline-flex min-h-12 items-center rounded-xl px-4 font-semibold ${hero ? 'bg-[#1f2757] text-paper' : 'bg-ink-soft text-ink'}`}>Details</Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4 · Updates + exams by board */}
      <div className="mx-auto mt-10 grid max-w-[1200px] gap-8 px-4 md:grid-cols-[1.1fr_1fr] md:px-6">
        <section aria-labelledby="upd-h" className="min-w-0">
          <div className="flex items-end justify-between gap-4">
            <h2 id="upd-h" className="m-0 text-[1.6rem] font-bold md:text-[2rem]">Sarkari updates</h2>
            <a href={SITE.telegram} className="font-semibold text-ink">Alerts on Telegram</a>
          </div>
          <div className="mt-4"><UpdatesBoard initial={board} /></div>
        </section>

        <section aria-labelledby="boards-h" className="min-w-0">
          <div className="flex items-end justify-between gap-4">
            <h2 id="boards-h" className="m-0 text-[1.6rem] font-bold md:text-[2rem]">Exams by board</h2>
            <Link href="/exams/" className="font-semibold text-ink">All exams</Link>
          </div>
          <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
            {[...popular, ...others].slice(0, 9).map((b) => (
              <li key={b.slug}>
                <Link href={`/exams/${b.slug}/`} className="flex h-full flex-col items-center gap-2 rounded-2xl border border-line bg-paper px-2 py-4 text-center hover:border-ink/40">
                  <BoardSeal board={b} size={52} />
                  <b className="text-[0.98rem]">{b.short === 'Police' ? 'Gujarat Police' : b.short}</b>
                  <span className="line-clamp-2 text-[0.8rem] leading-snug text-muted">{boardExams(b).slice(0, 2).map((e) => e.short).join(' · ')}</span>
                </Link>
              </li>
            ))}
          </ul>
          <a href="/request-paper/" className="mt-3 flex min-h-12 items-center justify-center rounded-2xl border border-dashed border-muted/50 font-semibold text-muted hover:border-ink hover:text-ink">Exam not here? Request a paper</a>
        </section>
      </div>

      {/* 5 · What a solution looks like — the reason to pay */}
      <section aria-labelledby="sol-h" className="mx-auto mt-12 max-w-[1200px] px-4 md:px-6">
        <div className="grid items-center gap-6 rounded-[28px] bg-night p-6 text-paper md:grid-cols-[1fr_1.15fr] md:gap-10 md:p-10">
          <div>
            <h2 id="sol-h" className="m-0 text-[1.8rem] font-bold leading-tight md:text-[2.4rem]">Solutions written like a good teacher explains them</h2>
            <p className="m-0 mt-3 max-w-[30rem] leading-relaxed text-[#c9cdf0]">Every question in the packs has the concept, the full working, at least one shortcut, the mistake most students make and a line to remember it by — in your language.</p>
            <ul className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0 text-sm font-semibold">
              {['Concept', 'Step by step', 'Shortcut', 'Common mistake', 'Memory trick'].map((x) => <li key={x} className="rounded-full bg-[#1f2757] px-3 py-1.5">{x}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl bg-paper p-5 text-text">
            <p className="m-0 text-sm font-semibold text-muted">GPSC AE Electrical · 2025</p>
            <p className="m-0 mt-1.5 font-semibold leading-snug">How many cycles will an AC signal make in 2 seconds if its frequency is 100 Hz?</p>
            <div className="mt-4 grid gap-3 text-[0.95rem] leading-relaxed">
              <div className="rounded-xl bg-ink-soft p-3"><b className="text-ink">Concept</b><p className="m-0 mt-1">Frequency is the number of complete cycles in one second.</p></div>
              <div className="rounded-xl border border-line p-3"><b>Step by step</b><p className="m-0 mt-1">Cycles = frequency × time = 100 × 2 = <b>200</b></p></div>
              <div className="rounded-xl bg-[#fff6d9] p-3"><b className="text-[#7a5a00]">Shortcut</b><p className="m-0 mt-1">Hz means “per second” — just multiply by the seconds.</p></div>
              <div className="rounded-xl bg-omr-soft p-3"><b className="text-omr">Common mistake</b><p className="m-0 mt-1">Dividing 100 by 2 and picking 50.</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* 6 · Daily habit + alerts */}
      <section aria-label="Daily practice and alerts" className="mx-auto mt-10 grid max-w-[1200px] gap-3 px-4 sm:grid-cols-2 md:px-6">
        <Link href="/daily-quiz/" className="flex items-center gap-4 rounded-[var(--radius-card)] bg-[#fff6d9] p-5 hover:brightness-[.98]">
          <I3D name="fire" size={64} />
          <span className="min-w-0"><b className="block font-[family-name:var(--font-display)] text-[1.35rem]">Daily Quiz</b><span className="text-[0.95rem] text-[#5b4a12]">10 real PYQs every morning. Keep your streak and challenge friends on WhatsApp.</span></span>
        </Link>
        <a href={SITE.telegram} className="flex items-center gap-4 rounded-[var(--radius-card)] bg-[#e6f3fb] p-5 hover:brightness-[.98]">
          <I3D name="bell" size={64} />
          <span className="min-w-0"><b className="block font-[family-name:var(--font-display)] text-[1.35rem]">Job alerts on Telegram</b><span className="text-[0.95rem] text-[#17435e]">New jobs, results and answer keys the day they are out.</span></span>
        </a>
      </section>

      {/* 7 · FAQ (also feeds the FAQ schema) */}
      <section aria-labelledby="faq-h" className="mx-auto mt-12 max-w-[820px] px-4 md:px-6">
        <h2 id="faq-h" className="m-0 text-[1.6rem] font-bold md:text-[2rem]">About {SITE.name}</h2>
        <div className="mt-4 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-paper">
          {FAQS.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-semibold">{f.q}<span aria-hidden="true" className="text-xl text-muted group-open:rotate-45">+</span></summary>
              <p className="m-0 mt-2 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <JsonLd data={graph(
        { '@type': 'WebPage', '@id': `${SITE.url}/#webpage`, url: `${SITE.url}/`, name: SITE.name, dateModified: asOf, isPartOf: { '@id': `${SITE.url}/#website` } },
        itemListLd(board.jobs.slice(0, 8).map((p) => ({ name: p.t, path: p.u }))),
        faqLd(FAQS),
      )} />
    </div>
  );
}
