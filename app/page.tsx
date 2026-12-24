// Homepage — bright, app-like, mobile first. Follows the exam the student picked (components/home/exam-pref.ts).
import { LrdSlide, LrdCard } from '@/components/home/LrdOffer';
import PackPrice from '@/components/PackPrice';
import Link from '@/components/SmartLink';
import JsonLd from '@/components/JsonLd';
import type { ReactNode } from 'react';
import I3D from '@/components/I3D';
import TopicPicks from '@/components/TopicPicks';
import { topicPickData } from '@/lib/topicPicks';
import BoardLogo, { type LogoBoard } from '@/components/BoardLogo';
import Banners from '@/components/home/Banners';
import ForYou, { type ExamCard } from '@/components/home/ForYou';
import ExamPicker, { type PickerBoard } from '@/components/home/ExamPicker';
import TabSet from '@/components/home/TabSet';
import { BOARDS, boardExams, boardOfExam, boardSlugFor, getBoard as boardBySlug, requestUrl, type Board } from '@/data/boards';
import { IMAGE_BANNERS } from '@/data/banners';
import { BUNDLES, packFor, bundlesFor } from '@/lib/bundles';
import { isLockedPaper } from '@/lib/locks';
import { PLANS } from '@/lib/plans';
import { SITE, exams, getExam, playable, papersForExam, paperUrl, questionsForPaper } from '@/lib/data';
import { WA_EXAM } from '@/lib/waCourse';
import { allSubjectStats } from '@/lib/practice';
import { GROUPS } from '@/lib/taxonomy';
import { slugify } from '@/lib/slug';
import { meta, graph, itemListLd, faqLd } from '@/lib/seo';

export const metadata = meta({
  title: `Sarkari Result 2026, Mock Tests & Solved PYQs | ${SITE.name}`,
  description: 'Latest govt jobs, results and admit cards, plus mock tests and solved PYQs for GSSSB, GUVNL, GPSC, RRB and SSC in English, Hindi and Gujarati.',
  path: '/',
});

const BG = ['bg-sky', 'bg-sun', 'bg-rose', 'bg-mint', 'bg-lilac', 'bg-peach'];
const boardName = (b: Board) => (b.short === 'Police' ? 'Gujarat Police' : b.short);
const logoOf = (b: Board): LogoBoard => ({ slug: b.slug, short: b.short, seal: b.seal, logo: b.logo });

const QUICK = [
  { href: '/updates/#jobs', label: 'Latest Jobs', art: 'megaphone', bg: 'bg-sky' },
  { href: '/updates/#results', label: 'Results', art: 'trophy2', bg: 'bg-sun' },
  { href: '/updates/#admit', label: 'Admit Card', art: 'ticket', bg: 'bg-rose' },
  { href: '/updates/#keys', label: 'Answer Key', art: 'key', bg: 'bg-peach' },
  { href: '/pyq/', label: 'PYQ Papers', art: 'books2', bg: 'bg-lilac' },
  { href: '/test-series/', label: 'Mock Tests', art: 'stopwatch', bg: 'bg-mint' },
  { href: '/mcq/', label: 'Practice', art: 'bullseye', bg: 'bg-rose' },
  { href: '/current-affairs/', label: 'Current Affairs', art: 'newspaper', bg: 'bg-sky' },
];

const FAQS = [
  { q: `What is ${SITE.name}?`, a: `${SITE.name} is a practice platform for government exams across India: solved previous year papers, mock tests with All-India rank, chapter-wise MCQs and daily current affairs in English, Hindi and Gujarati, plus the latest jobs, results and admit cards.` },
  { q: 'What does SRO Jeet include?', a: 'SRO Jeet opens the full step-by-step solution of every previous year question for every exam, every paper as a timed test with All-India rank, and daily practice built from your mistakes. Mock test series are sold per exam.' },
  { q: 'Is anything free?', a: 'Yes — one full previous year paper of every exam, with every solution and real exam mode, so you can check the quality first. Answers, full solutions and real exam mode of all other papers open with SRO Jeet (₹349 for a year).' },
  { q: 'Which language can I practise in?', a: 'English, हिन्दी and ગુજરાતી — switch with one tap, even during a test.' },
];

/** Every exam with solved papers, with its board, paper and question counts. */
function paperExams() {
  return exams.map((e) => {
    const ps = papersForExam(e.slug).filter(playable);
    const board = boardOfExam(e.slug) ?? boardBySlug(boardSlugFor(e) ?? '');
    return { e, board, papers: ps.length, qs: ps.reduce((n, p) => n + questionsForPaper(p).length, 0), years: [...new Set(ps.map((p) => p.year))].sort((a, b) => b - a), latest: ps.sort((a, b) => b.year - a.year)[0] };
  }).filter((x) => x.papers > 0 && x.board).sort((a, b) => b.qs - a.qs) as { e: (typeof exams)[number]; board: Board; papers: number; qs: number; years: number[]; latest: ReturnType<typeof papersForExam>[number] }[];
}

/** Every exam a student can pick: live ones carry their papers and packs; the rest offer request + alerts. */
function examCards(): { cards: ExamCard[]; boards: PickerBoard[] } {
  const cards: ExamCard[] = [];
  const boards: PickerBoard[] = BOARDS.map((b) => {
    const list = boardExams(b).map((e) => {
      const key = e.exam ?? `${b.slug}:${slugify(e.short)}`;
      if (!cards.some((c) => c.key === key)) {
        const ex = e.exam ? getExam(e.exam) : undefined;
        const live = !!ex && papersForExam(ex.slug).some(playable);
        const packs = ex ? (packFor(ex.slug) ? [packFor(ex.slug)!] : bundlesFor(ex.slug)) : [];
        cards.push({
          key, slug: ex?.slug, short: e.short, name: e.name, board: boardName(b), logo: logoOf(b), live,
          tsUrl: ex ? `/test-series/${ex.slug}/` : undefined, pyqUrl: ex ? `/pyq/${ex.slug}/` : undefined, mcqUrl: live ? '/mcq/' : undefined,
          reqUrl: requestUrl(b, e),
          papers: ex ? papersForExam(ex.slug).filter(playable).sort((x, y) => y.year - x.year).slice(0, 3).map((p) => ({ t: p.title, u: paperUrl(p), y: p.year, n: questionsForPaper(p).length, free: !isLockedPaper(p.examSlug, p.slug) })) : [],
          packs: [...packs].sort((x, y) => Number(!!y.best) - Number(!!x.best)).slice(0, 2).map((p) => ({ id: p.id, badge: p.badge, price: p.price, was: p.was, best: p.best })),
        });
      }
      return { key, short: e.short, name: e.name, live: cards.find((c) => c.key === key)!.live };
    });
    return { ...logoOf(b), name: b.name, scope: b.scope, exams: list.sort((x, y) => Number(y.live) - Number(x.live)) };
  });
  return { cards, boards };
}

const H2 = ({ id, children, href, more = 'See all' }: { id: string; children: ReactNode; href?: string; more?: string }) => (
  <div className="flex items-end justify-between gap-3">
    <h2 id={id} className="m-0 text-[1.15rem] font-bold leading-tight md:text-[1.85rem]">{children}</h2>
    {href && <Link href={href} className="shrink-0 font-semibold text-ink">{more}</Link>}
  </div>
);

/** One offer slide: chip, title, price, three short points, coupon and the buy button, with art on the right. */
function Slide({ tone, art, chip, title, price, was, per, points, coupon, cta }: { tone: 'blue' | 'sky' | 'gold' | 'light'; art: ReactNode; chip: string; title: string; price: number; was?: number | null; per: string; points: string[]; coupon?: string; cta: ReactNode }) {
  return (
    <div className={`ofr ofr-${tone}`}>
      <div aria-hidden="true" className="ofr-glow" />
      <div className="ofr-body">
        <span className="ofr-chip">{chip}</span>
        <h2 className="ofr-title">{title}</h2>
        <p className="ofr-price"><b>₹{price}</b><span>{per}</span>{was && was > price ? <s>₹{was}</s> : null}{was && was > price ? <em>{Math.round((1 - price / was) * 100)}% off</em> : null}</p>
        <ul className="ofr-points">{points.map((p) => <li key={p}>{p}</li>)}</ul>
        <div className="ofr-foot">{cta}{coupon && <span className="ofr-coupon">{coupon}</span>}</div>
      </div>
      <div className="ofr-art">{art}</div>
    </div>
  );
}

export default function Home() {
  const { cards, boards } = examCards();
  const pe = paperExams();
  const quick = ['gsssb-work-assistant-class-3', 'gsssb-cce', 'guvnl-vidyut-sahayak-je', 'rrb-je', 'gpsc-ae-electrical-class-2'].filter((k) => cards.some((c) => c.key === k));
  const jeet = PLANS.find((p) => p.id === 'jeet-yr')!;
  const combo = BUNDLES.find((b) => b.id === 'vsje-combo')!;
  const wa = BUNDLES.find((b) => b.id === 'wa-pack')!;
  const totalQs = pe.reduce((n, x) => n + x.qs, 0);
  const totalPapers = pe.reduce((n, x) => n + x.papers, 0);
  const series = BUNDLES.filter((b) => !b.loyal).sort((x, y) => Number(y.id === 'wa-pack') - Number(x.id === 'wa-pack')); // trending first
  const subjects = allSubjectStats();
  const pyqBoards = BOARDS.map((b) => ({ b, list: pe.filter((x) => x.board.slug === b.slug) })).filter((x) => x.list.length)
    .sort((a, b) => b.list.reduce((n, x) => n + x.qs, 0) - a.list.reduce((n, x) => n + x.qs, 0));
  const live = (b: Board) => boardExams(b).filter((e) => e.exam && pe.some((x) => x.e.slug === e.exam)).length;

  const ExamPaperCard = ({ x }: { x: (typeof pe)[number] }) => (
    <Link href={`/pyq/${x.e.slug}/`} className="group flex h-full items-center gap-3 rounded-[18px] border border-line bg-paper p-3 transition-shadow hover:shadow-[var(--shadow-lift)] sm:flex-col sm:items-stretch sm:rounded-[20px] sm:p-4">
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-none sm:items-start">
        <BoardLogo board={logoOf(x.board)} size={44} />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[0.98rem] leading-tight sm:whitespace-normal">{x.e.short}</b>
          <span className="mt-0.5 hidden text-[0.8rem] leading-snug text-muted sm:line-clamp-2">{x.e.name}</span>
          <span className="mt-0.5 block text-[0.8rem] text-muted sm:hidden"><b className="text-text">{x.papers}</b> {x.papers === 1 ? 'paper' : 'papers'} · {x.qs.toLocaleString('en-IN')} Qs · <b className="text-[#1c2a74]">1 free</b></span>
        </div>
      </div>
      <div className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
        {x.years.slice(0, 4).map((y) => <span key={y} className="rounded-md bg-[#f2f3f8] px-1.5 py-0.5 text-[0.75rem] font-semibold text-text">{y}</span>)}
      </div>
      <div className="flex shrink-0 items-center justify-between gap-2 sm:mt-auto sm:pt-3">
        <span className="hidden text-[0.85rem] text-muted sm:inline"><b className="text-text">{x.papers}</b> {x.papers === 1 ? 'paper' : 'papers'} · <b className="text-text">{x.qs.toLocaleString('en-IN')}</b> Qs · <b className="text-[#1c2a74]">1 free</b></span>
        {x.papers > 1
          ? <span data-own-swap={`pyq:${x.e.slug}`} className="shrink-0"><span className="own-off"><span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f28a1a] to-[#ffb21a] px-3 py-1.5 text-[0.84rem] font-bold text-[#2b1600] shadow-[0_6px_14px_-7px_rgba(242,138,26,.8)] group-hover:brightness-105"><svg aria-hidden="true" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><rect x="4" y="10.5" width="16" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>Unlock</span></span><span className="own-on own-chip"><i aria-hidden="true">✓</i>Open papers</span></span>
          : <span className="free-chip">Free paper</span>}
      </div>
    </Link>
  );

  return (
    <div className="v2 bg-[#f5f6fb] pb-12">
      <h1 className="sr-only">Sarkari Result 2026 – latest govt jobs, results, admit cards, answer keys, mock tests and solved previous year papers | {SITE.name}</h1>
      <div className="mx-auto max-w-[1200px] px-4 pt-4 md:px-6 md:pt-6">

        {/* 1 · Offers — SRO Jeet first, then banners uploaded in Studio */}
        <Banners label="Offers">
          <LrdSlide />
          <Slide tone="blue" art={<I3D name="crown2-lg" size={112} eager className="drop-shadow-xl md:size-[210px]" />}
            chip="Launch offer · every exam" title="SRO Jeet" price={jeet.price} was={499} per="/year"
            points={['All PYQ solutions', 'All-India rank', 'Real exam mode']}
            cta={<button type="button" data-checkout={jeet.id} className="ofr-cta pq-btn-gold">Get SRO Jeet</button>} />
          <Slide tone="gold" art={<BoardLogo board={logoOf(boardBySlug('gsssb')!)} size={104} className="shadow-xl ring-4 ring-white/50 md:size-[180px]" />}
            chip={`🔥 Trending · GSSSB Work Assistant · Exam ${WA_EXAM.short}`} title="Work Assistant 461 Selection Pack" price={wa.price} was={wa.was} per="/year"
            points={['16 full mocks · Mock 1 free', '45 Civil tests + 59 Part A', '13,000+ Qs · PYQs']}
            cta={<a href="/test-series/gsssb-work-assistant-class-3/" className="ofr-cta pq-btn-blue">View pack</a>} />
          {IMAGE_BANNERS.map((b) => {
            const img = (
              <picture>
                {b.mobile && <source media="(max-width: 767px)" srcSet={b.mobile} />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.image} alt={b.alt} className="block h-[168px] w-full object-cover md:h-[224px]" loading="lazy" decoding="async" />
              </picture>
            );
            return <div key={b.image}>{b.link ? <a href={b.link} className="block">{img}</a> : img}</div>;
          })}
          <Slide tone="light" art={<BoardLogo board={logoOf(boardBySlug('guvnl')!)} size={104} className="shadow-xl ring-4 ring-[#eef1ff] md:size-[180px]" />}
            chip="MGVCL JE · GUVNL Vidyut Sahayak" title="Tier 1 + Tier 2 Combo" price={combo.price} was={combo.was} per=" till exam"
            points={['20 full mocks', 'Old GETCO · MGVCL papers', 'ગુજરાતી + English']}
            cta={<button type="button" data-checkout="bundle" data-bundle={combo.id} className="ofr-cta pq-btn-blue">Buy Combo</button>} />
        </Banners>

        {/* 2 · Quick actions */}
        <nav aria-label="Quick links" className="mt-4 rounded-[24px] bg-paper p-3 shadow-[var(--shadow-lift)] md:p-4">
          <ul className="m-0 grid list-none grid-cols-4 gap-y-3 p-0 md:grid-cols-8">
            {QUICK.map((q) => (
              <li key={q.href}>
                <a href={q.href} className="flex flex-col items-center gap-1.5 rounded-2xl px-0.5 py-1 text-center text-[0.74rem] font-semibold leading-tight text-text hover:text-ink md:text-[0.88rem]">
                  <span className={`grid size-12 place-items-center rounded-[16px] md:size-14 md:rounded-[18px] ${q.bg}`}><I3D name={q.art} size={32} /></span>
                  {q.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* 2b · Sarkari Result board — latest jobs / results / admit cards / answer keys (SEO: the home page's core topic) */}

        {/* 3 · Your exam */}
        <div className="mt-5"><ForYou cards={cards} quick={quick} /></div>

        {/* 3b · LRD course */}
        <LrdCard />

        {/* 4 · Exams by board, with official logos */}
        <section aria-labelledby="cat-h" className="mt-8">
          <H2 id="cat-h" href="/exams/">Exams for every goal</H2>
          <ul className="m-0 mt-3 grid list-none grid-cols-3 gap-2.5 p-0 sm:grid-cols-4 md:grid-cols-5 md:gap-3">
            {BOARDS.map((b) => (
              <li key={b.slug}>
                <Link href={`/exams/${b.slug}/`} className="flex h-full flex-col items-center gap-2 rounded-[20px] border border-line bg-paper px-2 pb-3.5 pt-4 text-center transition-shadow hover:shadow-[var(--shadow-lift)]">
                  <BoardLogo board={logoOf(b)} size={60} />
                  <b className="text-[0.92rem] leading-tight md:text-[1rem]">{boardName(b)}</b>
                  <span className="text-[0.72rem] leading-snug text-muted md:text-[0.8rem]">{boardExams(b).length} exams{live(b) ? <> · <span className="font-semibold text-[#1c2a74]">{live(b)} live</span></> : ''}</span>
                </Link>
              </li>
            ))}
            <li className="col-span-3 sm:col-span-3 md:col-span-1">
              <Link href="/exams/" className="allx">
                <span className="allx-logos" aria-hidden="true">{boards.slice(0, 4).map((b) => <BoardLogo key={b.slug} board={b} size={30} />)}</span>
                <span className="allx-t"><b>See all {boards.reduce((n, b) => n + b.exams.length, 0)}+ exams</b><small>Central, state, banking, engineering, teaching</small></span>
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
              </Link>
            </li>
          </ul>
        </section>

        {/* 5 · Test series */}
        <section aria-labelledby="ts-h" className="mt-8">
          <H2 id="ts-h" href="/test-series/">Mock test series</H2>
          <ul className="no-scrollbar -mx-4 mt-3 flex list-none gap-3 overflow-x-auto px-4 pb-2 pt-1 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {series.map((b, k) => {
              const bd = boardOfExam(b.exam) ?? boardBySlug(boardSlugFor({ slug: b.exam }) ?? '');
              return (
                <li key={b.id} className="w-[74%] shrink-0 sm:w-[46%] md:w-auto">
                  <article className="srs-card">
                    <div className={`flex items-center gap-3 px-4 pb-3 pt-4 bg-gradient-to-br from-[#eef1ff] via-[#f6f7ff] to-[#fff4dc]`}>
                      {bd ? <BoardLogo board={logoOf(bd)} size={46} /> : <I3D name="stopwatch" size={46} />}
                      <div className="min-w-0 flex-1">
                        <p className="m-0 text-[0.8rem] font-semibold text-muted">{getExam(b.exam)?.short}</p>
                        <h3 className="m-0 text-[1.02rem] font-bold leading-tight text-[#0e1a44]">{b.badge}</h3>
                      </div>
                      {b.id === 'wa-pack' ? <span className="self-start rounded-full bg-gradient-to-b from-[#ff9a6b] to-[#f2511e] px-2 py-0.5 text-[0.7rem] font-bold text-white">🔥 Trending</span> : b.best && <span className="self-start rounded-full bg-gradient-to-b from-[#ffe08a] to-[#f2a91e] px-2 py-0.5 text-[0.7rem] font-bold text-[#5a3800]">Bestseller</span>}
                    </div>
                    <ul className="srs-perks">
                      {b.perks.slice(0, 3).map((p) => <li key={p}><svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg><span>{p}</span></li>)}
                    </ul>
                    <div className="srs-foot">
                      <div className="srs-price"><b>{b.offer ? <PackPrice id={b.id} /> : `₹${b.price}`}</b>{b.was && b.was > b.price ? <><s>₹{b.was}</s><em>Save ₹{b.was - b.price}</em></> : <span>· one-time payment</span>}</div>
                      <button type="button" data-checkout="bundle" data-bundle={b.id} className="pq-btn-gold srs-buy">Buy now</button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 6 · Previous papers by board */}
        <section aria-labelledby="pyq-h" className="mt-8">
          <H2 id="pyq-h" href="/pyq/">Previous year papers</H2>
          <p className="m-0 mt-1 text-[0.95rem] text-muted">{totalPapers} solved papers · {totalQs.toLocaleString('en-IN')} questions · 1 paper of every exam free</p>
          <TabSet id="pyq" label="Papers by board" className="mt-3"
            tabs={[{ key: 'all', label: 'All' }, ...pyqBoards.map(({ b }) => ({ key: b.slug, label: <><BoardLogo board={logoOf(b)} size={26} />{boardName(b)}</> }))]}>
            <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
              {pe.slice(0, 9).map((x) => <li key={x.e.slug}><ExamPaperCard x={x} /></li>)}
            </ul>
            {pyqBoards.map(({ b, list }) => (
              <ul key={b.slug} className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
                {list.map((x) => <li key={x.e.slug}><ExamPaperCard x={x} /></li>)}
                <li><Link href={`/exams/${b.slug}/`} className="flex h-full min-h-[72px] flex-col items-center justify-center gap-0.5 rounded-[20px] border-2 border-dashed border-line p-4 text-center font-semibold text-ink sm:min-h-[120px]">All {boardName(b)} exams<span className="text-[0.85rem] font-normal text-muted">Request a paper we don&apos;t have yet</span></Link></li>
              </ul>
            ))}
          </TabSet>
        </section>

        {/* 6b · Practise by topic, picked for this student */}
        <section aria-labelledby="tp-h" className="mt-8">
          <H2 id="tp-h" href="/mcq/">Practise by topic</H2>
          <p className="m-0 mt-1 text-[0.9rem] text-muted">Ranked for your exam: what you bought, what you open and what you got wrong.</p>
          <div className="mt-3"><TopicPicks data={topicPickData()} /></div>
        </section>

        {/* 7 · Practice by subject */}
        <section aria-labelledby="sub-h" className="mt-8">
          <H2 id="sub-h" href="/mcq/">Practice by subject</H2>
          <TabSet id="sub" label="Subject groups" className="mt-3" tabs={GROUPS.map((g) => ({ key: g.id, label: g.id === 'general' ? 'General Studies' : g.name }))}>
            {GROUPS.map((g) => (
              <div key={g.id}>
                <p className="m-0 mb-3 text-[0.92rem] text-muted">{g.blurb}</p>
                <ul className="no-scrollbar -mx-4 m-0 flex list-none snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
                  {subjects.filter((s) => s.subject.group === g.id).map(({ subject: s, count, chapters }, k) => (
                    <li key={s.slug} className="w-[42%] shrink-0 snap-start md:w-auto">
                      <Link href={`/mcq/${s.slug}/`} className="flex h-full flex-col gap-2 rounded-[20px] border border-line bg-paper p-3.5 transition-shadow hover:shadow-[var(--shadow-lift)]">
                        <span className={`grid size-12 place-items-center rounded-2xl ${BG[(k + 1) % BG.length]}`}><I3D name={s.i3d} size={34} /></span>
                        <b className="text-[0.98rem] leading-tight">{s.name}</b>
                        <span className="line-clamp-2 text-[0.78rem] leading-snug text-muted">{chapters.filter((c) => c.count > 0).slice(0, 3).map((c) => c.chapter.name).join(' · ') || 'Chapters coming soon'}</span>
                        <span className={`mt-auto text-[0.82rem] font-bold ${count ? 'text-[#1c2a74]' : 'text-muted'}`}>{count ? `${count.toLocaleString('en-IN')} MCQs` : 'Coming soon'}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </TabSet>
        </section>

        {/* 8 · Why students choose us */}
        <section aria-labelledby="why-h" className="mt-8 rounded-[28px] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-8">
          <h2 id="why-h" className="m-0 text-[1.15rem] font-bold md:text-[1.85rem]">Why students prepare on {SITE.name}</h2>
          <ul className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 md:grid-cols-4">
            {[
              ['laptop', 'Real exam screen', 'Timer, palette, mark for review and negative marking — like the real CBT.'],
              ['light-bulb', 'Solutions that teach', 'Concept, steps, shortcuts, common mistake and memory trick.'],
              ['speak', 'Your language', 'English, हिन्दी and ગુજરાતી — switch any time, even mid-test.'],
              ['chart-up', 'All-India rank', 'See where you stand after every test, and what to fix next.'],
            ].map(([a, t, d]) => (
              <li key={t} className="flex gap-3"><I3D name={a} size={48} /><span><b className="block">{t}</b><span className="text-[0.84rem] leading-snug text-muted">{d}</span></span></li>
            ))}
          </ul>
        </section>

        {/* 9 · FAQ */}
        <section aria-labelledby="faq-h" className="mx-auto mt-8 max-w-[820px]">
          <h2 id="faq-h" className="m-0 text-[1.15rem] font-bold md:text-[1.85rem]">Questions</h2>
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
        { '@type': 'WebPage', '@id': `${SITE.url}/#webpage`, url: `${SITE.url}/`, name: SITE.name, isPartOf: { '@id': `${SITE.url}/#website` } },
        itemListLd(pe.slice(0, 10).map((x) => ({ name: `${x.e.short} previous year papers`, path: `/pyq/${x.e.slug}/` }))),
        faqLd(FAQS),
      )} />
    </div>
  );
}
