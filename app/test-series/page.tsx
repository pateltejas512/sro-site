import Link from '@/components/SmartLink';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import I3D from '@/components/I3D';
import BoardLogo from '@/components/BoardLogo';
import { exams, categories, papersForExam, playable, SITE, formatDate, mocksForExam } from '@/lib/data';
import { BUNDLES } from '@/lib/bundles';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { meta, graph, breadcrumbLd, itemListLd } from '@/lib/seo';

const YEAR = Number(SITE.updated.slice(0, 4));
export const metadata = meta({
  title: `Online Test Series ${YEAR} – Mock Tests for Govt Exams with All-India Rank`,
  description: `Full-length mock tests and previous year papers in real exam mode for GSSSB, GPSC, GUVNL, RRB, SSC and more — Gujarati, English & Hindi, All-India rank, step-by-step solutions, 1 free test per exam. Updated ${formatDate(SITE.updated)}.`,
  path: '/test-series/',
});

const Arrow = () => <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>;

/** The exam year a series is for: its newest mock's year when that is ahead of the site year (LRD mocks are for 2027). */
const yearOf = (exam: string) => Math.max(YEAR, ...mocksForExam(exam).map((m) => m.year || 0));

export default function TestSeriesHub() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Test Series', path: '/test-series/' }];
  const rows = exams.map((e) => {
    const pyq = papersForExam(e.slug).filter(playable).length;
    const mocks = mocksForExam(e.slug).length;
    const bs = BUNDLES.filter((b) => b.exam === e.slug);
    const from = bs.length ? Math.min(...bs.map((b) => b.price)) : null;
    const board = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
    return { e, pyq, mocks, from, board, own: bs.map((b) => `bundle:${b.id}`).join('|'), best: bs.some((b) => b.best), score: (bs.length ? 1e6 : 0) + mocks * 1000 + pyq };
  });
  const totalMocks = rows.reduce((n, r) => n + r.mocks, 0);
  const totalPyq = rows.reduce((n, r) => n + r.pyq, 0);
  const liveExams = rows.filter((r) => r.mocks || r.pyq).length;
  return (
    <div className="wrap">
      <Breadcrumbs items={crumbs} />
      <header className="pq-hero mt-2 p-5 md:p-8">
        <p className="pq-kicker m-0"><i aria-hidden="true" />Updated {formatDate(SITE.updated)}</p>
        <h1 className="pq-h1 m-0 mt-2 text-[1.3rem] font-[800] leading-[1.15] md:text-[2.2rem]">Online test series {YEAR} with All-India rank</h1>
        <p className="m-0 mt-2 max-w-[640px] text-[0.92rem] leading-relaxed text-[#3d4566]">Full-length mocks on the latest pattern and every previous year paper in the real exam screen — timer, negative marking, Gujarati + English, rank and step-by-step solutions. One test of every exam is free.</p>
        <dl className="pq-stats md:max-w-[620px]">
          {(([['stopwatch', totalMocks, 'full mocks'], ['pages', totalPyq, 'PYQ papers'], ['bullseye', liveExams, 'exams live']] as const).filter((x) => x[1] > 0)).map(([ic, v, l]) => (
            <div key={l} className="pq-stat"><I3D name={ic} size={32} /><div className="min-w-0"><dt className="sr-only">{l}</dt><dd className="v">{v}</dd><dd className="l">{l}</dd></div></div>
          ))}
        </dl>
      </header>

      {categories.filter((c) => rows.some((r) => r.e.category === c.slug)).map((c) => {
        const list = rows.filter((r) => r.e.category === c.slug).sort((a, b) => b.score - a.score);
        const live = list.filter((r) => r.mocks || r.pyq);
        const soon = list.filter((r) => !r.mocks && !r.pyq);
        if (!live.length && !soon.length) return null;
        return (
          <section key={c.slug} className="tsh-sec" aria-labelledby={`c-${c.slug}`}>
            <h2 id={`c-${c.slug}`}><I3D name={c.i3d} size={28} /> {c.name} test series</h2>
            {live.length > 0 && (
              <ul className="tsh-list">
                {live.map(({ e, pyq, mocks, from, board, best, own }) => (
                  <li key={e.slug}>
                    <Link href={`/test-series/${e.slug}/`} className="tsh-row">
                      {board ? <BoardLogo board={board} size={48} /> : <I3D name={e.i3d} size={44} />}
                      <span className="tsh-main">
                        <b>{e.short} Mock Test {yearOf(e.slug)}</b>
                        <span className="tsh-chips">
                          {best && <span className="hot">Bestseller</span>}
                          {mocks > 0 && <span className="live">{mocks} full mocks</span>}
                          {pyq > 0 && <span>{pyq} PYQ paper{pyq === 1 ? '' : 's'}</span>}
                          {pyq > 0 && <span>1 free test</span>}
                        </span>
                      </span>
                      <span className="tsh-end">
                        {from ? <span data-own-swap={own} className="tsh-price"><span className="own-off"><small>from</small><b>₹{from}</b></span><span className="own-on tsh-own">✓ Purchased</span></span> : null}
                        <span className="tsh-go"><Arrow /></span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {soon.length > 0 && (
              <div className="tsh-soon" aria-label="Coming soon">
                {soon.map(({ e, board }) => <Link key={e.slug} href={`/test-series/${e.slug}/`}>{board ? <BoardLogo board={board} size={22} /> : null}{e.short} · soon</Link>)}
              </div>
            )}
          </section>
        );
      })}
      <JsonLd data={graph(breadcrumbLd(crumbs), itemListLd(rows.filter((r) => r.mocks || r.pyq).map(({ e }) => ({ name: `${e.short} Mock Test ${yearOf(e.slug)}`, path: `/test-series/${e.slug}/` }))))} />
    </div>
  );
}
