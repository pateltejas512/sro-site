import Link from '@/components/SmartLink';
import { notFound } from 'next/navigation';
import TrackExam from '@/components/TrackExam';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { pyqSeo } from '@/lib/examSeo';
import I3D from '@/components/I3D';
import ExamCover from '@/components/ExamCover';
import BoardLogo from '@/components/BoardLogo';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { IPlay, ICheck, ILock, IClock, IList, IGlobe, IAward } from '@/components/Icons';
import { exams, getExam, papersForExam, questionsForPaper, playable, paperUrl, examUrl, LANG_SHORT, LANG_LABEL, orderLangs, SITE, formatDate, mocksForExam, mockUrl, mockSize, LAST_UPDATED, examUpdated } from '@/lib/data';
import { planById } from '@/lib/plans';
import { seriesLd, meta, graph, breadcrumbLd, faqLd, itemListLd, abs } from '@/lib/seo';
import { coverOf } from '@/lib/covers';
import ShareBar from '@/components/ShareBar';
import { bundlesFor, seriesOf, bundleForMock, SERIES, SERIES_NAME } from '@/lib/bundles';
import BatchPlans from '@/components/BatchPlans';
import { lockOf } from '@/lib/locks';
import PackLanding, { packMeta } from '@/components/PackLanding';
import WaLanding, { WA_SLUG, waMeta } from '@/components/WaLanding';
import LrdLanding, { lrdMeta } from '@/components/LrdLanding';

const YEAR = Number(LAST_UPDATED.slice(0, 4));
export const dynamicParams = false;
export function generateStaticParams() { return exams.map((e) => ({ exam: e.slug })); }

const neg = (n?: number) => (!n ? 'No negative' : `−${Math.abs(n - 1 / 3) < 1e-6 ? '1/3' : n}`);

export function generateMetadata({ params }: { params: { exam: string } }) {
  const e = getExam(params.exam);
  if (!e) return {};
  const ms = mocksForExam(e.slug);
  const pyq = papersForExam(e.slug).filter(playable).length;
  const n = ms.length + pyq;
  if (e.slug === WA_SLUG) return waMeta(e);
  if (e.slug === 'gujarat-police-lrd') return lrdMeta(e);
  const pm = packMeta(e);
  if (pm) return pm;
  const sn = SERIES_NAME[e.slug] ?? e.short;
  const freeN = ms.filter((m) => !m.premium).length;
  const EN: Record<string, string> = { en: 'English', hi: 'Hindi', gu: 'Gujarati' };
  const langs = orderLangs([...new Set((ms.length ? ms : papersForExam(e.slug)).flatMap((p) => p.languages))]).map((l) => EN[l] ?? l);
  const tests = (k: number, w: string) => `${k} ${w}${k === 1 ? '' : 's'}`;
  return meta({
    title: `${sn} Mock Test Series ${YEAR} – ${n ? `${tests(n, 'Test')}${freeN ? ` (${freeN} Free)` : ''}, ` : ''}All-India Rank & Solutions`,
    description: `${sn} mock test series ${YEAR}: ${ms.length ? tests(ms.length, 'full-length mock test') : 'full mock tests'}${pyq ? ` + ${tests(pyq, 'previous year paper')} as timed tests` : ''}${langs.length ? ` in ${langs.join(' & ')}` : ''}, All-India rank and step-by-step solutions.${freeN ? ` ${freeN === 1 ? 'One mock' : `${freeN} mocks`} free.` : ''} Updated ${formatDate(examUpdated(e.slug))}.`,
    path: `/test-series/${e.slug}/`,
    image: e.seriesImage || (ms[0] ? coverOf(ms[0]) : undefined),
  });
}

export default function ExamTestSeries({ params }: { params: { exam: string } }) {
  const e = getExam(params.exam);
  if (!e) notFound();
  const sn = SERIES_NAME[e.slug] ?? e.short; // e.g. VS-JE is sold as "MGVCL JE"
  if (e.slug === WA_SLUG) return <WaLanding e={e} />; // Work Assistant 461 Selection Pack page
  if (e.slug === 'gujarat-police-lrd') return <LrdLanding e={e} />; // વર્દીનો વટ 2027: Gujarati course page
  if (lockOf(e.slug) && !lockOf(e.slug)!.batches) return <PackLanding e={e} />; // exam sold as a pack: dedicated sales page
  const path = `/test-series/${e.slug}/`;
  const ps = papersForExam(e.slug);
  const pyqs = ps.filter(playable);
  const lockedEx = !!lockOf(e.slug);
  const board = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
  const pyqN = lockedEx ? 0 : pyqs.length; // pack exams: PYQ real exam mode is not a separate test (answers stay free on the paper pages)
  const allMs = mocksForExam(e.slug);
  const ms = [...allMs.filter((m) => !m.premium), ...allMs.filter((m) => m.premium)]; // the free test first
  const freeMock = ms.find((m) => !m.premium);
  const freePyq = pyqs[0];
  const price = planById('jeet-exam')?.price ?? 149;
  const was = planById('jeet-exam')?.was;
  const separate = ms.reduce((s, m) => s + (m.price ?? 0), 0); // what the tests cost one by one
  const save = separate > price ? separate - price : 0;
  const attempts = ms.reduce((s, m) => s + (m.legacyAttempts ?? 0), 0);
  // languages the TESTS are in (a PYQ paper in Hindi does not make the mock series Hindi)
  const langs = orderLangs([...new Set((ms.length ? ms : ps).flatMap((p) => p.languages))]);
  const totalQs = ms.reduce((s, m) => s + mockSize(m), 0);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Test Series', path: '/test-series/' }, { name: `${sn} Mock Test`, path }];
  // Exams sold as batches (VS-JE: Tier 1 / Tier 2 / Combo) instead of one "all tests" plan
  const batches = bundlesFor(e.slug);
  const combo = batches.find((b) => b.best) || batches[0];
  const tiers = SERIES[e.slug] || [];
  const num = (slug: string) => Number(slug.match(/(\d+)$/)?.[1] || 0);
  const tierCounts: Record<string, number> = {};
  for (const m of allMs) { const sr = m.premium ? seriesOf(e.slug, m.slug) : null; if (sr) tierCounts[sr.id] = (tierCounts[sr.id] || 0) + 1; }
  const groups = tiers.length
    ? tiers.map((t) => ({ id: t.id, name: t.name, list: ms.filter((m) => (seriesOf(e.slug, m.slug)?.id ?? (t.id === tiers[0].id && !m.premium ? t.id : null)) === t.id).sort((a, b) => Number(!!a.premium) - Number(!!b.premium) || num(a.slug) - num(b.slug) || a.title.localeCompare(b.title, 'en', { numeric: true })) }))
      .filter((g) => g.list.length)
    : [{ id: 'all', name: '', list: ms }];
  const fullN = tiers.length ? groups.filter((g) => !['subject', 'sectional', 'parta', 'civil'].includes(g.id)).reduce((s, g) => s + g.list.length, 0) : ms.length;
  const feature = e.seriesImage || (ms[0] ? coverOf(ms[0]) : undefined);
  const buy = (combo
    ? { 'data-checkout': 'bundle', 'data-direct': '1', 'data-bundle': combo.id }
    : { 'data-checkout': 'jeet-exam', 'data-direct': '1', 'data-exam': e.slug }) as Record<string, string>;

  const faqs = [
    { q: `What is included in the ${sn} mock test series ${YEAR}?`, a: `${ms.length} full-length mock tests (${totalQs.toLocaleString('en-IN')} questions) in the latest ${sn} pattern${pyqN ? `, plus ${pyqN} previous year paper${pyqN === 1 ? '' : 's'} as timed tests` : ''}. Every test has step-by-step solutions, All-India rank and a weak-topic report.` },
    combo
      ? { q: `How much does the ${sn} test series cost?`, a: `${batches.map((b) => `${b.name}: ₹${b.price}`).join('; ')}${combo.was ? ` (₹${combo.was - combo.price} less than buying Tier 1 and Tier 2 separately)` : ''}. Each batch stays open till your exam date (Tier 1 till the Tier 1 exam, Tier 2 and Combo till the Tier 2 exam). No auto-renewal, pay once by UPI.` }
      : { q: `How much does the ${sn} test series cost?`, a: `₹${price} for one year for every ${sn} test${save ? ` (buying the tests one by one would cost ₹${separate})` : ''}. Single tests are also sold separately. No auto-renewal, pay once by UPI.` },
    ...(combo ? [{ q: `What is the difference between the Tier 1 and Tier 2 batches?`, a: `The Tier 1 batch has the Tier 1 full mock tests (reasoning, quantitative aptitude, English, Gujarati, general knowledge and computer). The Tier 2 batch has the Tier 2 Electrical Engineering technical mock tests with step-by-step numerical solutions. The Combo includes both. Always check the subjects and marks in the latest official notification.` }] : []),
    { q: `Can I try the ${sn} mock test before paying?`, a: freeMock ? `Yes. ${freeMock.title} is completely free — all ${mockSize(freeMock)} questions with result and rank. The other ${sn} mock tests are premium.` : `Yes. Practise the ${sn} previous year papers free${pyqN ? ' — they also run as timed tests in the same exam screen' : lockedEx && lockOf(e.slug)?.free[0] ? ' with answers, and attempt one full paper with complete solutions free' : ''}. The full mock tests are premium.` },
    { q: `Is the ${sn} mock test based on the latest pattern?`, a: `Yes. Tests follow the official ${sn} pattern${e.pattern ? ` (${e.pattern.map((p) => `${p.label.toLowerCase()}: ${p.value}`).join('; ')})` : ''}. Always confirm details in the latest official notification.` },
    { q: `In which languages can I attempt the ${sn} tests?`, a: `${langs.map((l) => LANG_LABEL[l]).join(', ')}. You can switch the language of any question during the test.` },
    // exam facts from the real papers (negative marking, most asked topics) — specific to this exam
    ...(pyqSeo(e)?.faqs ?? []).filter((f) => /negative marking|most important/i.test(f.q)),
    { q: 'Will I get my All-India rank?', a: 'Yes. Your first attempt of every test is scored on our server and ranked among every student who took it, with percentile and topper comparison.' },
    { q: 'What if a test does not open after paying?', a: 'Tests unlock instantly on your account. If a test does not open, message us with your payment ID and we unlock it the same day.' },
    { q: 'Can I get a refund after buying?', a: `No. All test series and single-test purchases are final and non-refundable. ${freeMock ? `Attempt the free ${freeMock.title}` : `Practise the free ${sn} previous year papers`} first to see the exam screen before you buy.` },
  ];

  return (
    <div className="wrap has-buybar" data-own-page={combo ? `bundle:${combo.id}` : `exam:${e.slug}`}>
      <TrackExam exam={e.slug} /><Breadcrumbs items={crumbs} />

      <header className="series-hero">
        <div className="sh-main">
          <div className="row" style={{ gap: 6, marginBottom: 10 }}>
            <span className="chip gold">Premium test series</span>
            <span className="chip">Updated {formatDate(examUpdated(e.slug))}</span>
          </div>
          <div className="sh-title">
            <ExamCover exam={e} tag="TEST" />
            <div style={{ minWidth: 0 }}>
              <h1>{sn} Mock Test Series {YEAR}</h1>
              <p className="muted" style={{ margin: 0 }}>{e.authority}. Latest pattern, real exam screen, All-India rank and solutions for every question.</p>
            </div>
          </div>
          <div className="sh-stats">
            <div><b>{ms.length + pyqN}</b><span>total tests</span></div>
            {fullN > 0 && <div><b>{fullN}</b><span>full mocks</span></div>}
            <div><b>{lockedEx ? pyqs.length : pyqN}</b><span>{lockedEx ? 'PYQ papers' : 'PYQ tests'}</span></div>
            {attempts >= 20 ? <div><b>{attempts.toLocaleString('en-IN')}+</b><span>attempts</span></div> : <div><b>{langs.map((l) => LANG_SHORT[l]).join(' · ')}</b><span>languages</span></div>}
          </div>
          {feature && (
            <figure className="sh-feature">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={feature} alt={`${e.short} mock test series ${YEAR} — what is inside`} width={1200} height={630} fetchPriority="high" decoding="async" />
            </figure>
          )}
          <ul className="mh-points sh-points">
            {totalQs > 0 && <li><ICheck size={15} /> {totalQs.toLocaleString('en-IN')} exam-level questions with step-by-step solutions</li>}
            <li><ICheck size={15} /> All-India rank, percentile and topper comparison on every test</li>
            <li><ICheck size={15} /> Weak-topic report after each test — know exactly what to revise</li>
            <li><ICheck size={15} /> {langs.map((l) => LANG_LABEL[l]).join(' + ')} · works on any phone</li>
          </ul>
        </div>

        {combo ? (
        <aside className="sh-buy" data-own={`bundle:${combo.id}`} data-own-label={combo.short}>
          <div className="sb-tag">Best value</div>
          <div className="sb-title">{combo.badge} Combo · {(tierCounts['tier-1'] || 0) + (tierCounts['tier-2'] || 0)} full mocks</div>
          <div className="sb-price"><b>₹{combo.price}</b>{combo.was ? <s>₹{combo.was}</s> : null}<span>till exam</span></div>
          {combo.was ? <div className="sb-save">You save ₹{combo.was - combo.price} vs buying Tier 1 and Tier 2 separately</div> : null}
          <button type="button" className="btn btn-primary btn-lg btn-block" {...buy}><ILock size={15} /> Get Complete Combo @ ₹{combo.price}</button>
          <a className="bb-free" href="#batches">Only need one tier? See Tier 1 ₹{batches.find((b) => b.series.join() === 'tier-1')?.price} · Tier 2 ₹{batches.find((b) => b.series.join() === 'tier-2')?.price}</a>
          {freeMock ? <Link className="bb-free" href={mockUrl(freeMock)}><IPlay /> Attempt the free mock test first</Link> : freePyq ? <Link className="bb-free" href={paperUrl(freePyq)}><IPlay /> Practise free previous year papers</Link> : null}
          <div className="bb-trust"><span>UPI in 10 seconds</span><span>Instant unlock</span><span>Secure Razorpay</span></div>
        </aside>
        ) : (
        <aside className="sh-buy" data-own={`exam:${e.slug}`} data-own-label={sn}>
          <div className="sb-tag">Best value</div>
          <div className="sb-title">All {ms.length + pyqN} {sn} tests</div>
          <div className="sb-price"><b>₹{price}</b>{save ? <s>₹{separate}</s> : was ? <s>₹{was}</s> : null}<span>/ year</span></div>
          {save ? <div className="sb-save">You save ₹{save} vs buying tests one by one</div> : null}
          <button type="button" className="btn btn-primary btn-lg btn-block" {...buy}><ILock size={15} /> Unlock full series</button>
          {freeMock ? <Link className="bb-free" href={mockUrl(freeMock)}><IPlay /> Attempt the free mock test first</Link> : freePyq ? <Link className="bb-free" href={paperUrl(freePyq)}><IPlay /> Practise free previous year papers</Link> : null}
          <div className="bb-trust"><span>UPI in 10 seconds</span><span>Instant unlock</span><span>Secure Razorpay</span></div>
        </aside>
        )}
      </header>

      <ShareBar path={`/test-series/${e.slug}/`} text={`${e.short} Mock Test Series ${YEAR} — ${ms.length + pyqN} tests with solutions and All-India rank on ${SITE.name}`} />

      {combo && <div className="pk-sell"><BatchPlans exam={e.slug} counts={tierCounts} /></div>}

      {ms.length > 0 && (
        <section className="section" aria-labelledby="mock-h">
          <div className="sec-head"><div><h2 id="mock-h">{sn} full mock tests {YEAR}</h2><p>Each test: real exam screen, timer, negative marking, rank and solutions.</p></div></div>
          {groups.map((g) => (<div key={g.id}>
          {g.name && <h3 className="tier-h">{g.name} mock tests <span className="chip">{g.list.length}</span></h3>}
          <div className="series-grid">
            {g.list.map((m, i) => {
              const tierBundle = bundleForMock(e.slug, m.slug);
              const cv = coverOf(m);
              return (
                <article key={m.slug} className="sg-card">
                  <Link href={mockUrl(m)} className="sg-media" aria-label={m.title}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {cv ? <img src={cv} alt="" width={400} height={225} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" /> : (() => {
                      const tier = m.title.match(/Tier\s*\d/i)?.[0];
                      const no = m.title.match(/(Mock Test|Test)\s*\d+/i)?.[0];
                      const subj = m.title.match(/\(([^)]+)\)/)?.[1];
                      return (
                        <span className="sgc" aria-hidden="true">
                          <span className="sgc-top">{board ? <BoardLogo board={board} size={30} /> : null}<span><b>{SITE.name}</b><small>Mock test · {YEAR}</small></span></span>
                          <span className="sgc-k">{sn}</span>
                          <b className="sgc-t">{tier && no ? `${tier} ${no}` : m.shortTitle || m.title}</b>
                          {subj && <span className="sgc-s">{subj}</span>}
                          <span className="sgc-chips"><i>{mockSize(m)} Questions</i>{m.minutes ? <i>{m.minutes} Minutes</i> : null}<i>{m.negative ? `${neg(m.negative)} Negative` : "No negative"}</i></span>
                          <span className="sgc-foot"><span>✓ Real exam interface</span><span>✓ All-India rank</span><span>✓ Full solutions</span></span>
                        </span>
                      );
                    })()}
                    {m.premium ? <span className="sg-lock" data-own-swap={`mock:${m.examSlug}/${m.slug}`}><span className="own-off"><ILock size={13} /> Premium</span><span className="own-on"><ICheck size={13} /> Unlocked</span></span> : <span className="sg-lock sg-free">FREE TEST</span>}
                  </Link>
                  <div className="sg-body">
                    <h3><Link href={mockUrl(m)}>{m.title}</Link></h3>
                    <div className="ts-facts small muted"><span><IList /> {mockSize(m)} Qs</span>{m.minutes && <span><IClock /> {m.minutes} min</span>}<span><IAward /> {neg(m.negative)}</span><span><IGlobe /> {orderLangs(m.languages).map((l) => LANG_SHORT[l]).join(' · ')}</span></div>
                    <div className="sg-foot">
                      {!m.premium ? <Link className="btn btn-gold btn-sm" href={`${mockUrl(m)}test/`} prefetch={false} rel="nofollow"><IPlay /> Start free test</Link>  : tierBundle ? <button type="button" className="btn btn-primary btn-sm" data-checkout="bundle" data-direct="1" data-bundle={tierBundle.id} data-owned-href={`${mockUrl(m)}test/`}>Unlock {tierBundle.badge} · ₹{tierBundle.price}</button> : m.price ? <button type="button" className="btn btn-primary btn-sm" data-checkout="mock" data-direct="1" data-paper={`${m.examSlug}/${m.slug}`} data-price={m.price} data-title={m.title} data-exam={e.slug} data-exam-short={sn}>Unlock · ₹{m.price}</button> : <button type="button" className="btn btn-primary btn-sm" {...buy}>Unlock</button>}
                      <Link className="btn btn-ghost btn-sm" href={mockUrl(m)}>Details</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          </div>))}
        </section>
      )}

      {pyqs.length > 0 && (
        <section className="section" aria-labelledby="pyq-h">
          <div className="sec-head"><div><h2 id="pyq-h">{lockedEx ? `${sn} previous year papers with answers` : `${sn} previous year papers as timed tests`}</h2><p>{lockedEx ? 'Question, options, correct answer and a one-line reason are free on every paper. Full solutions are inside the pack tests.' : 'The real papers in exam mode — shift-wise rank and analysis.'}</p></div></div>
          <div className="stack">
            {pyqs.map((p) => (
              <div key={p.slug} className="pyr">
                <span className="pyr-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="books" size={40} />}<em>{p.year}</em></span>
                <div className="pyr-main">
                  <Link className="pyr-t" href={paperUrl(p)}>{p.title}</Link>
                  <div className="pyr-meta"><span><IList size={12} /> {questionsForPaper(p).length}{p.totalQuestions && p.totalQuestions !== questionsForPaper(p).length ? ` of ${p.totalQuestions}` : ''} questions</span>{p.minutes ? <span><IClock size={12} /> {p.minutes} min</span> : null}<span><IGlobe size={12} /> {orderLangs(p.languages).map((l) => LANG_SHORT[l]).join(' · ')}</span></div>
                </div>
                <div className="pyr-act">
                  {lockedEx ? <Link className="pyr-btn" href={paperUrl(p)}>View answers</Link> : <><Link className="pyr-btn pyr-go" href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow"><IPlay /> Attempt</Link><Link className="pyr-btn" href={paperUrl(p)}>Answers</Link></>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}


      <section className="section card pad-lg pk-sell" aria-labelledby="why-h">
        <h2 id="why-h">Why students choose the SRO {sn} test series</h2>
        <div className="grid g3 why-grid">
          {[
            ['stopwatch', 'Exactly like the real exam', 'Same pattern, timer, palette, mark-for-review and negative marking as the computer-based test.'],
            ['medal', 'Real All-India rank', 'Your first attempt is scored on our server — no fake ranks — with percentile and topper comparison.'],
            ['bulb', 'Solution for every question', 'Step-by-step explanations, short tricks and formulas, in your language.'],
            ['target', 'Weak-topic report', 'After every test you see which chapters cost you marks and what to revise next.'],
            ['speak', 'Gujarati + English', 'Switch the language of any question during the test.'],
            ['gift', 'Pay once, no auto-renewal', combo ? `Tier 1 ₹${batches.find((b) => b.series.join() === 'tier-1')?.price}, Tier 2 ₹${batches.find((b) => b.series.join() === 'tier-2')?.price} or both for ₹${combo.price}. UPI in 10 seconds.` : `₹${price} a year for every ${sn} test. UPI in 10 seconds, instant unlock.`],
          ].map(([i, t, d]) => (<div key={t} className="feat"><I3D name={i} size={40} /><div><b>{t}</b><p>{d}</p></div></div>))}
        </div>
      </section>

      <section className="section card pad-lg prose-sec" aria-labelledby="about-h">
        <h2 id="about-h">About the {sn} mock test series {YEAR}</h2>
        <p>The {sn} mock test series is built for the {e.name} conducted by {e.authority}. Every test follows the latest official pattern and syllabus, so you face the same mix of questions, the same time pressure and the same negative marking as in the real exam. Attempting full mocks regularly is the fastest way to improve speed, accuracy and the order in which you attempt sections.</p>
        <h3>Test structure</h3>
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th scope="col">Test type</th><th scope="col">Tests</th><th scope="col">What it does</th></tr></thead><tbody>
          <tr><th scope="row">Full-length mock tests</th><td className="num">{ms.length}</td><td>Complete paper in the exact pattern and difficulty, with rank</td></tr>
          <tr><th scope="row">Previous year papers</th><td className="num">{pyqs.length}</td><td>{lockedEx ? `Real questions asked in earlier ${sn} exams, with answers (free)` : `Real questions asked in earlier ${sn} exams, as timed tests`}</td></tr>
          {freeMock ? <tr><th scope="row">Free mock test</th><td className="num">1</td><td>The complete {freeMock.title} free — try the exam screen before you buy</td></tr> : <tr><th scope="row">Free practice</th><td className="num">{ps.length} PYQ</td><td>Previous year papers with answers, free on the {sn} papers page</td></tr>}
        </tbody></table></div>
        {e.pattern && (<>
          <h3>{sn} exam pattern</h3>
          <div className="tbl-wrap"><table className="tbl"><tbody>{e.pattern.map((r) => (<tr key={r.label}><th scope="row">{r.label}</th><td>{r.value}</td></tr>))}</tbody></table></div>
        </>)}
        <h3>How to prepare with {sn} mock tests</h3>
        <div className="tbl-wrap"><table className="tbl"><tbody>
          <tr><th scope="row">Every day</th><td>Revise one subject for 1–2 hours, solve 20–30 previous year questions and read the solutions of every mistake.</td></tr>
          <tr><th scope="row">Every week</th><td>Attempt one full mock test in exam conditions, then spend as long analysing it as you spent attempting it.</td></tr>
          <tr><th scope="row">Last 30 days</th><td>Attempt 2–3 full mocks a week, track your score and rank trend, and revise only the weak topics the report shows.</td></tr>
        </tbody></table></div>
        <p className="small muted">Then read every question with its solution on the <Link href={examUrl(e)}>{sn} previous year papers</Link> page.</p>
      </section>

      <section className="section card pad-lg faq" aria-labelledby="tfaq">
        <h2 id="tfaq">{sn} mock test series — FAQs</h2>
        {faqs.map((f) => (<details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>))}
      </section>

      <section className="section">
        <div className="sec-head"><h2>More test series</h2></div>
        <div className="row" style={{ gap: 8 }}>{exams.filter((x) => x.slug !== e.slug).map((x) => <Link key={x.slug} className="chip brand" href={`/test-series/${x.slug}/`}>{x.short} Mock Test</Link>)}</div>
      </section>

      {combo ? (
      <div className="buybar" data-own={`bundle:${combo.id}`} data-own-label={combo.short} data-own-variant="compact">
        <I3D name="crown" size={34} />
        <div className="grow"><b>Tier 1 + Tier 2 Combo · ₹{combo.price}</b><div className="tiny muted">{combo.was ? `save ₹${combo.was - combo.price} · ` : ''}till exam date · pay once</div></div>
        <button type="button" className="btn btn-primary" {...buy}>Unlock</button>
      </div>
      ) : (
      <div className="buybar" data-own={`exam:${e.slug}`} data-own-label={sn} data-own-variant="compact">
        <I3D name="crown" size={34} />
        <div className="grow"><b>All {ms.length + pyqN} {sn} tests · ₹{price}</b><div className="tiny muted">{save ? `save ₹${save} · ` : ''}1 year · instant unlock</div></div>
        <button type="button" className="btn btn-primary" {...buy}>Unlock</button>
      </div>
      )}
      <JsonLd data={graph(breadcrumbLd(crumbs), faqLd(faqs), ...(ms.length ? [itemListLd(ms.map((m) => ({ name: m.title, path: mockUrl(m) })))] : []),
        ...seriesLd({
          name: `${sn} Mock Test Series ${YEAR}`, path,
          description: `${ms.length} full-length ${sn} mock tests${pyqs.length ? ` and ${pyqs.length} previous year papers` : ''} in real exam mode, with All-India rank, topic-wise report and step-by-step solutions in ${langs.map((l) => LANG_LABEL[l]).join(' + ')}.`,
          image: e.seriesImage || (ms[0] ? coverOf(ms[0]) : undefined), exam: sn, languages: langs, tests: ms.length + pyqs.length, updated: examUpdated(e.slug),
          offers: combo ? batches.map((b) => ({ name: b.name, price: b.price, url: `${path}#batches` })) : [{ price }],
        }))} />
    </div>
  );
}
