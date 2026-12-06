// Homepage — bright, app-like, mobile first. Follows the exam the student picked (components/home/exam-pref.ts).
import Link from '@/components/SmartLink';
import JsonLd from '@/components/JsonLd';
import I3D from '@/components/I3D';
import Banners from '@/components/home/Banners';
import ForYou, { type ExamCard } from '@/components/home/ForYou';
import ExamPicker, { type PickerBoard } from '@/components/home/ExamPicker';
import TodayPYQ, { type TodayQ } from '@/components/home/TodayPYQ';
import UpdatesBoard from '@/components/home/UpdatesBoard';
import { BOARDS, boardExams, requestUrl } from '@/data/boards';
import { BUNDLES, packFor, bundlesFor } from '@/lib/bundles';
import { PLANS, LAUNCH_COUPON } from '@/lib/plans';
import { SITE, allQuestions, questionUrl, getExam, plain, papers, playable, papersForExam, paperUrl, questionsForPaper } from '@/lib/data';
import { allSubjectStats } from '@/lib/practice';
import { slugify } from '@/lib/slug';
import { getBoard } from '@/lib/wp';
import { meta, graph, itemListLd, faqLd } from '@/lib/seo';

export const metadata = meta({
  title: `${SITE.name} – Mock Tests, Solved PYQs, Latest Govt Jobs & Results 2026`,
  description: 'Mock tests and solved previous year papers for GSSSB, GUVNL, GPSC, Gujarat Police, RRB, SSC and Banking with step-by-step solutions in English, Hindi and Gujarati, All-India rank, and the latest govt jobs, results and admit cards.',
  path: '/',
});

const ART: Record<string, string> = { rrb: 'locomotive', ssc: 'office-worker', banking: 'bank2', gsssb: 'govt2', gpsc: 'scales', gpssb: 'construction2', guvnl: 'voltage', 'gujarat-police': 'police', teaching: 'teacher' };
const BG = ['bg-sky', 'bg-sun', 'bg-rose', 'bg-mint', 'bg-lilac', 'bg-peach'];

const QUICK = [
  { href: '/category/latest-jobs/', label: 'Latest Jobs', art: 'megaphone', bg: 'bg-sky' },
  { href: '/category/result/', label: 'Results', art: 'trophy2', bg: 'bg-sun' },
  { href: '/category/admit-card/', label: 'Admit Card', art: 'ticket', bg: 'bg-rose' },
  { href: '/category/answer-key/', label: 'Answer Key', art: 'key', bg: 'bg-peach' },
  { href: '/pyq/', label: 'PYQ Papers', art: 'books2', bg: 'bg-lilac' },
  { href: '/test-series/', label: 'Mock Tests', art: 'stopwatch', bg: 'bg-mint' },
  { href: '/mcq/', label: 'Practice', art: 'bullseye', bg: 'bg-rose' },
  { href: '/current-affairs/', label: 'Current Affairs', art: 'newspaper', bg: 'bg-sky' },
];

const FAQS = [
  { q: `What is ${SITE.name}?`, a: `${SITE.name} is a practice platform for government exams across India: solved previous year papers, mock tests with All-India rank, chapter-wise MCQs and daily current affairs in English, Hindi and Gujarati, plus the latest jobs, results and admit cards.` },
  { q: 'What does SRO Jeet include?', a: 'SRO Jeet opens the full step-by-step solution of every previous year question for every exam, every paper as a timed test with All-India rank, and daily practice built from your mistakes. Mock test series are sold per exam.' },
  { q: 'Which language can I practise in?', a: 'English, हिन्दी and ગુજરાતી — switch with one tap, even during a test.' },
];

function heroPool(): TodayQ[] {
  const ok = allQuestions.filter((q) => {
    const en = q.text.en, gu = q.text.gu, hi = q.text.hi;
    if (!en || !gu || !hi) return false;
    if (en.stem.length > 110 || /[\n$*!_^]|\[|\bfig|shown|figure|diagram|following|below|above|given/i.test(en.stem) || !en.quick || en.quick.length > 280) return false;
    return [en, gu, hi].every((t) => t.options?.length === 4 && t.quick);
  });
  return ok.slice(0, 7).map((q) => ({
    id: q.id, url: questionUrl(q), answer: q.answer as TodayQ['answer'], asked: `${getExam(q.examSlug)?.short ?? ''} · ${q.year}`,
    text: Object.fromEntries((['en', 'hi', 'gu'] as const).map((l) => [l, { stem: plain(q.text[l]!.stem), options: q.text[l]!.options.map(plain), quick: plain(q.text[l]!.quick) }])),
  }));
}

/** Every exam a student can pick: live ones carry their papers and packs; the rest offer request + alerts. */
function examCards(): { cards: ExamCard[]; boards: PickerBoard[] } {
  const cards: ExamCard[] = [];
  const boards: PickerBoard[] = BOARDS.map((b) => {
    const exams = boardExams(b).map((e) => {
      const key = e.exam ?? `${b.slug}:${slugify(e.short)}`;
      if (!cards.some((c) => c.key === key)) {
        const ex = e.exam ? getExam(e.exam) : undefined;
        const live = !!ex && papersForExam(ex.slug).some(playable);
        const packs = ex ? (packFor(ex.slug) ? [packFor(ex.slug)!] : bundlesFor(ex.slug)) : [];
        cards.push({
          key, short: e.short, name: e.name, board: b.short === 'Police' ? 'Gujarat Police' : b.short, art: ART[b.slug] ?? 'gradcap', live,
          tsUrl: ex ? `/test-series/${ex.slug}/` : undefined, pyqUrl: ex ? `/pyq/${ex.slug}/` : undefined, mcqUrl: live ? '/mcq/' : undefined,
          reqUrl: requestUrl(b, e),
          papers: ex ? papersForExam(ex.slug).filter(playable).sort((x, y) => y.year - x.year).slice(0, 3).map((p) => ({ t: p.title, u: paperUrl(p), y: p.year, n: questionsForPaper(p).length })) : [],
          packs: [...packs].sort((x, y) => Number(!!y.best) - Number(!!x.best)).slice(0, 2).map((p) => ({ id: p.id, badge: p.badge, price: p.price, was: p.was, best: p.best })),
        });
      }
      return { key, short: e.short, live: cards.find((c) => c.key === key)!.live };
    });
    return { slug: b.slug, short: b.short, name: b.name, scope: b.scope, art: ART[b.slug] ?? 'gradcap', exams: exams.sort((x, y) => Number(y.live) - Number(x.live)) };
  });
  return { cards, boards };
}

export default async function Home() {
  const { board, asOf } = await getBoard();
  const pool = heroPool();
  const { cards, boards } = examCards();
  const quick = ['gsssb-cce', 'guvnl-vidyut-sahayak-je', 'rrb-je', 'gpsc-ae-electrical-class-2'].filter((k) => cards.some((c) => c.key === k));
  const jeet = PLANS.find((p) => p.id === 'jeet-yr')!;
  const combo = BUNDLES.find((b) => b.id === 'vsje-combo')!;
  const cce = BUNDLES.find((b) => b.id === 'cce-pack')!;
  const livePapers = [...papers].filter(playable).sort((a, b) => b.year - a.year).slice(0, 8);
  const subjects = allSubjectStats().filter((s) => s.count > 0).slice(0, 8);
  const series = BUNDLES.filter((b) => !b.loyal);

  return (
    <div className="v2 bg-[#f5f6fb] pb-12">
      <h1 className="sr-only">{SITE.name} – mock tests, solved previous year papers and latest government jobs</h1>
      <div className="mx-auto max-w-[1200px] px-4 pt-4 md:px-6 md:pt-6">

        {/* 1 · Offers — SRO Jeet first */}
        <Banners label="Offers">
          <div className="relative flex h-full min-h-[200px] overflow-hidden rounded-[24px] bg-[#1d1660] p-5 text-paper md:min-h-[230px] md:p-7">
            <div aria-hidden="true" className="absolute -right-10 -top-16 size-56 rounded-full bg-[#5b3df5]/40 blur-2xl" />
            <div className="relative z-10 flex max-w-[64%] flex-col">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 text-[0.75rem] font-bold text-[#1d1660]">Launch offer</span>
              <h2 className="m-0 mt-3 text-[1.7rem] font-[780] leading-[1.05] md:text-[2.2rem]">SRO Jeet <span className="whitespace-nowrap">₹{jeet.price}/year</span></h2>
              <p className="m-0 mt-1.5 text-[0.92rem] leading-snug text-[#d9d4ff]">Full solutions of every PYQ · All-India rank · every exam. Code <b className="text-gold">{LAUNCH_COUPON}</b> = ₹50 off</p>
              <button type="button" data-checkout={jeet.id} className="mt-auto min-h-11 w-fit rounded-xl bg-gold px-4 pt-0.5 font-bold text-[#1d1660] hover:brightness-105">Get SRO Jeet</button>
            </div>
            <I3D name="crown2-lg" size={132} eager className="absolute -right-2 bottom-3 drop-shadow-xl md:right-4 md:size-[160px]" />
            <I3D name="star" size={40} className="absolute right-3 top-4 md:right-8" />
          </div>
          <div className="relative flex h-full min-h-[200px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#1257e8] to-[#3fa3ff] p-5 text-paper md:min-h-[230px] md:p-7">
            <div className="relative z-10 flex max-w-[64%] flex-col">
              <span className="w-fit rounded-full bg-paper/20 px-2.5 py-1 text-[0.75rem] font-bold">GUVNL Vidyut Sahayak JE</span>
              <h2 className="m-0 mt-3 text-[1.6rem] font-[780] leading-[1.05] md:text-[2rem]">Tier 1 + Tier 2 Combo</h2>
              <p className="m-0 mt-1.5 text-[0.92rem] leading-snug text-[#e3efff]">20 full mocks · Gujarati + English solutions · <b>₹{combo.price}</b> <s className="opacity-80">₹{combo.was}</s></p>
              <button type="button" data-checkout="bundle" data-bundle={combo.id} className="mt-auto min-h-11 w-fit rounded-xl bg-paper px-4 font-bold text-[#1257e8]">Buy Combo</button>
            </div>
            <I3D name="voltage-lg" size={120} className="absolute -right-1 bottom-4 drop-shadow-xl md:right-6 md:size-[150px]" />
          </div>
          <div className="relative flex h-full min-h-[200px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#078a5b] to-[#2ccf8b] p-5 text-paper md:min-h-[230px] md:p-7">
            <div className="relative z-10 flex max-w-[64%] flex-col">
              <span className="w-fit rounded-full bg-paper/20 px-2.5 py-1 text-[0.75rem] font-bold">GSSSB CCE 2.0</span>
              <h2 className="m-0 mt-3 text-[1.6rem] font-[780] leading-[1.05] md:text-[2rem]">CCE Selection Pack ₹{cce.price}</h2>
              <p className="m-0 mt-1.5 text-[0.92rem] leading-snug text-[#dcfbe9]">15 full mocks + 111 PYQ papers in real exam mode</p>
              <button type="button" data-checkout="bundle" data-bundle={cce.id} className="mt-auto min-h-11 w-fit rounded-xl bg-paper px-4 font-bold text-[#078a5b]">Buy pack</button>
            </div>
            <I3D name="govt2-lg" size={120} className="absolute -right-1 bottom-4 drop-shadow-xl md:right-6 md:size-[150px]" />
          </div>
          <div className="relative flex h-full min-h-[200px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#ff6a1a] to-[#ffb21a] p-5 text-paper md:min-h-[230px] md:p-7">
            <div className="relative z-10 flex max-w-[64%] flex-col">
              <span className="w-fit rounded-full bg-paper/25 px-2.5 py-1 text-[0.75rem] font-bold">Every day · 7 AM</span>
              <h2 className="m-0 mt-3 text-[1.6rem] font-[780] leading-[1.05] md:text-[2rem]">Daily Quiz: 10 PYQs in 5 minutes</h2>
              <Link href="/daily-quiz/" className="mt-auto inline-flex min-h-11 w-fit items-center rounded-xl bg-paper px-4 font-bold text-[#d4530b]">Play today&apos;s quiz</Link>
            </div>
            <I3D name="fire2-lg" size={116} className="absolute right-1 bottom-4 drop-shadow-xl md:right-6 md:size-[146px]" />
          </div>
        </Banners>

        {/* 2 · Quick actions */}
        <nav aria-label="Quick links" className="mt-5 rounded-[24px] bg-paper p-3 shadow-[var(--shadow-lift)] md:p-4">
          <ul className="m-0 grid list-none grid-cols-4 gap-y-3 p-0 md:grid-cols-8">
            {QUICK.map((q) => (
              <li key={q.href}>
                <a href={q.href} className="flex flex-col items-center gap-1.5 rounded-2xl px-0.5 py-1 text-center text-[0.78rem] font-semibold leading-tight text-text hover:text-ink md:text-[0.88rem]">
                  <span className={`grid size-14 place-items-center rounded-[18px] ${q.bg}`}><I3D name={q.art} size={38} /></span>
                  {q.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* 3 · Your exam + today's question */}
        <div className="mt-5 grid gap-5 md:grid-cols-[1.1fr_1fr]">
          <ForYou cards={cards} quick={quick} />
          {pool.length > 0 && <TodayPYQ pool={pool} />}
        </div>

        {/* 4 · Exams by category (All-India + Gujarat) */}
        <section aria-labelledby="cat-h" className="mt-8">
          <div className="flex items-end justify-between gap-3"><h2 id="cat-h" className="m-0 text-[1.45rem] font-bold md:text-[1.9rem]">Exams for every goal</h2><Link href="/exams/" className="font-semibold text-ink">See all</Link></div>
          <ul className="no-scrollbar -mx-4 mt-3 flex list-none gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
            {BOARDS.map((b, k) => (
              <li key={b.slug} className="w-[38%] shrink-0 sm:w-[28%] md:w-auto">
                <Link href={`/exams/${b.slug}/`} className={`flex h-full flex-col items-center gap-2 rounded-[22px] ${BG[k % BG.length]} px-2 pb-4 pt-3 text-center hover:brightness-[.98]`}>
                  <I3D name={ART[b.slug] ?? 'gradcap'} size={64} />
                  <b className="text-[0.98rem] leading-tight">{b.short === 'Police' ? 'Gujarat Police' : b.short}</b>
                  <span className="text-[0.75rem] leading-snug text-muted">{b.scope === 'Gujarat' ? 'Gujarat' : 'All India'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 5 · Test series */}
        <section aria-labelledby="ts-h" className="mt-8">
          <div className="flex items-end justify-between gap-3"><h2 id="ts-h" className="m-0 text-[1.45rem] font-bold md:text-[1.9rem]">Mock test series</h2><Link href="/test-series/" className="font-semibold text-ink">See all</Link></div>
          <ul className="no-scrollbar -mx-4 mt-3 flex list-none gap-3 overflow-x-auto px-4 pb-2 pt-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {series.map((b, k) => (
              <li key={b.id} className="w-[72%] shrink-0 sm:w-[46%] md:w-auto">
                <article className="flex h-full flex-col overflow-hidden rounded-[22px] bg-paper shadow-[var(--shadow-lift)]">
                  <div className={`flex items-end justify-between gap-2 px-4 pb-3 pt-4 ${BG[(k + 2) % BG.length]}`}>
                    <div className="min-w-0">
                      {b.best && <span className="mb-1.5 inline-block rounded-full bg-[#e8305f] px-2 py-0.5 text-[0.7rem] font-bold text-paper">Bestseller</span>}
                      <p className="m-0 text-[0.8rem] font-semibold text-muted">{getExam(b.exam)?.short}</p><h3 className="m-0 text-[1.15rem] font-bold leading-tight">{b.badge}</h3>
                    </div>
                    <I3D name={b.best ? 'trophy2' : 'stopwatch'} size={48} />
                  </div>
                  <ul className="m-0 flex list-none flex-col gap-1.5 px-4 pt-3 text-[0.88rem] leading-snug text-text">
                    {b.perks.slice(0, 3).map((p) => <li key={p} className="flex gap-2"><span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-pass" />{p}</li>)}
                  </ul>
                  <div className="mt-auto flex items-center gap-2 px-4 pb-4 pt-4">
                    <div className="flex-1 leading-tight"><b className="font-[family-name:var(--font-display)] text-[1.5rem]">₹{b.price}</b>{b.was && <s className="ml-1.5 text-sm text-muted">₹{b.was}</s>}</div>
                    <button type="button" data-checkout="bundle" data-bundle={b.id} className="min-h-11 rounded-xl bg-ink px-4 font-bold text-paper hover:bg-ink-deep">Buy now</button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        {/* 6 · Updates */}
        <section aria-labelledby="upd-h" className="mt-8 grid gap-5 md:grid-cols-[1.25fr_1fr]">
          <div className="min-w-0">
            <h2 id="upd-h" className="m-0 text-[1.45rem] font-bold md:text-[1.9rem]">Sarkari updates</h2>
            <div className="mt-3"><UpdatesBoard initial={board} /></div>
          </div>
          <div className="grid content-start gap-3 md:pt-[3.2rem]">
            <a href={SITE.telegram} className="flex items-center gap-4 rounded-[22px] bg-gradient-to-r from-[#136fb8] to-[#1f95d6] p-4 text-paper">
              <I3D name="bell2" size={56} />
              <span className="min-w-0"><b className="block text-[1.1rem]">Job alerts on Telegram</b><span className="text-[0.9rem] text-[#e4f4ff]">New jobs, results and answer keys the day they are out.</span></span>
            </a>
            <a href="/request-paper/" className="flex items-center gap-4 rounded-[22px] bg-paper p-4 shadow-[var(--shadow-lift)]">
              <I3D name="memo2" size={52} />
              <span className="min-w-0"><b className="block text-[1.05rem]">Paper missing? Send it to us</b><span className="text-[0.9rem] text-muted">We solve every question and publish it in 3 languages.</span></span>
            </a>
          </div>
        </section>

        {/* 7 · Previous papers */}
        <section aria-labelledby="pyq-h" className="mt-8">
          <div className="flex items-end justify-between gap-3"><h2 id="pyq-h" className="m-0 text-[1.45rem] font-bold md:text-[1.9rem]">Previous year papers</h2><Link href="/pyq/" className="font-semibold text-ink">See all</Link></div>
          <ul className="no-scrollbar -mx-4 mt-3 flex list-none gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {livePapers.map((p, k) => (
              <li key={`${p.examSlug}/${p.slug}`} className="w-[64%] shrink-0 sm:w-[40%] md:w-auto">
                <Link href={paperUrl(p)} className="flex h-full flex-col rounded-[22px] bg-paper p-4 shadow-[var(--shadow-lift)]">
                  <div className="flex items-center justify-between"><span className={`rounded-lg px-2 py-1 text-[0.78rem] font-bold ${BG[k % BG.length]}`}>{p.year}</span><I3D name="books2" size={34} /></div>
                  <b className="mt-3 line-clamp-2 text-[0.98rem] leading-snug">{p.title}</b>
                  <span className="mt-1 text-[0.85rem] text-muted">{getExam(p.examSlug)?.short} · {questionsForPaper(p).length} Qs</span>
                  <span className="mt-auto pt-3 font-semibold text-ink">Practise free</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 8 · Practice by subject */}
        <section aria-labelledby="sub-h" className="mt-8">
          <div className="flex items-end justify-between gap-3"><h2 id="sub-h" className="m-0 text-[1.45rem] font-bold md:text-[1.9rem]">Practice by subject</h2><Link href="/mcq/" className="font-semibold text-ink">See all</Link></div>
          <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4">
            {subjects.map(({ subject: s, count }, k) => (
              <li key={s.slug}>
                <Link href={`/mcq/${s.slug}/`} className={`flex h-full items-center gap-3 rounded-[20px] ${BG[(k + 1) % BG.length]} p-3.5`}>
                  <I3D name={s.i3d} size={44} />
                  <span className="min-w-0"><b className="block text-[0.95rem] leading-tight">{s.short}</b><span className="text-[0.8rem] text-muted">{count} MCQs</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 9 · Why students choose us */}
        <section aria-labelledby="why-h" className="mt-8 rounded-[28px] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-8">
          <h2 id="why-h" className="m-0 text-[1.45rem] font-bold md:text-[1.9rem]">Why students prepare on {SITE.name}</h2>
          <ul className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 md:grid-cols-4">
            {[
              ['laptop', 'Real exam screen', 'Timer, palette, mark for review and negative marking — like the real CBT.'],
              ['light-bulb', 'Solutions that teach', 'Concept, steps, shortcuts, common mistake and memory trick.'],
              ['speak', 'Your language', 'English, हिन्दी and ગુજરાતી — switch any time, even mid-test.'],
              ['chart-up', 'All-India rank', 'See where you stand after every test, and what to fix next.'],
            ].map(([a, t, d]) => (
              <li key={t} className="flex gap-3"><I3D name={a} size={48} /><span><b className="block">{t}</b><span className="text-[0.92rem] leading-snug text-muted">{d}</span></span></li>
            ))}
          </ul>
        </section>

        {/* 10 · FAQ */}
        <section aria-labelledby="faq-h" className="mx-auto mt-8 max-w-[820px]">
          <h2 id="faq-h" className="m-0 text-[1.45rem] font-bold md:text-[1.9rem]">Questions</h2>
          <div className="mt-3 divide-y divide-line rounded-[22px] bg-paper shadow-[var(--shadow-lift)]">
            {FAQS.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-semibold">{f.q}<span aria-hidden="true" className="text-xl text-muted group-open:rotate-45">+</span></summary>
                <p className="m-0 mt-2 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <ExamPicker boards={boards} />
      <JsonLd data={graph(
        { '@type': 'WebPage', '@id': `${SITE.url}/#webpage`, url: `${SITE.url}/`, name: SITE.name, dateModified: asOf, isPartOf: { '@id': `${SITE.url}/#website` } },
        itemListLd(board.jobs.slice(0, 8).map((p) => ({ name: p.t, path: p.u }))),
        faqLd(FAQS),
      )} />
    </div>
  );
}
