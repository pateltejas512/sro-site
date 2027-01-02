// Sales + SEO page of the GSSSB Work Assistant 461 Selection Pack (/test-series/gsssb-work-assistant-class-3/, ₹499).
// Same look as the CCE pack page (pk-* styles). Live tests come from SRO Studio at build time; what is not out yet
// shows as "Releasing soon" (lib/waCourse.ts targets). Price shown = the server's (Code Snippet "SRO · exam packs").
import Link from './SmartLink';
import TrackExam from '@/components/TrackExam';
import Breadcrumbs from './Breadcrumbs';
import JsonLd from './JsonLd';
import I3D from './I3D';
import BoardLogo from './BoardLogo';
import WaPlan, { type PlanTest } from './WaPlan';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { ICheck, ILock, IPlay, IClock, IGlobe, IAward, IZap, IShield } from './Icons';
import { papersForExam, questionsForPaper, paperUrl, mocksForExam, mockUrl, mockSize, SITE, examUpdated } from '@/lib/data';
import { bundleById, seriesOf } from '@/lib/bundles';
import { meta, graph, breadcrumbLd, faqLd, itemListLd, seriesLd } from '@/lib/seo';
import { WA_EXAM, WA_TARGETS, WA_QUESTIONS, WA_PATTERN, WA_FAQ, WA_PARTA, WA_CIVIL } from '@/lib/waCourse';
import type { Paper, Exam } from '@/lib/types';

export const WA_SLUG = 'gsssb-work-assistant-class-3';
const TITLE = 'GSSSB Work Assistant Mock Test 2027 (Advt 461) – 16 Full Mocks, Gujarati';
const DESC = 'GSSSB Work Assistant 461 mock test series in Gujarati + English for the 21 Feb 2027 exam: free Mock Test 1, then the ₹499 Selection Pack — 15 more full mocks (210 Q, new pattern), 45 Civil subject tests, PYQ solutions, Part A / Part B 40% check and a day-by-day plan.';
const image = (e: Exam) => e.seriesImage || '/covers/gsssb-work-assistant-class-3/wa-pack.webp';

export function waMeta(e: Exam) { return meta({ title: TITLE, description: DESC, path: `/test-series/${e.slug}/`, image: image(e) }); }

const subjOf = (m: Paper) => m.shortTitle.replace(/^Work Assistant\s+/, '').replace(/\s+Test\s+\d+$/, '').replace(/&amp;/g, '&');
const noOf = (m: Paper) => Number(m.slug.match(/(\d+)$/)?.[1] || 0);
const icon = (k: string) => (/irrig/i.test(k) ? 'droplet' : /water|hydrol/i.test(k) ? 'droplet' : /survey/i.test(k) ? 'compass' : /soil/i.test(k) ? 'rock' : /concrete/i.test(k) ? 'bricks' : /estim/i.test(k) ? 'clipboard' : /hydraul/i.test(k) ? 'droplet' : /mechan/i.test(k) ? 'setsquare' : /rcc|material/i.test(k) ? 'construction' : 'target');

export default function WaLanding({ e }: { e: Exam }) {
  const b = bundleById('wa-pack')!;
  const path = `/test-series/${e.slug}/`;
  const buy = { 'data-checkout': 'bundle', 'data-direct': '1', 'data-bundle': b.id } as Record<string, string>;
  const own = { 'data-own': `exam:${e.slug}`, 'data-own-label': b.short } as Record<string, string>;
  const board = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');

  const ms = mocksForExam(e.slug);
  const group = (id: string) => ms.filter((m) => seriesOf(e.slug, m.slug)?.id === id).sort((a, c) => noOf(a) - noOf(c) || a.slug.localeCompare(c.slug));
  const prem = group('premium');
  const full = group('full');
  const freeMock = full.find((m) => !m.premium);
  const paidFull = full.filter((m) => m.premium);
  const subj = group('subject');
  const parta = group('parta');
  const civil = group('civil');
  const subjBy: Record<string, Paper[]> = {};
  for (const m of subj) (subjBy[subjOf(m)] ||= []).push(m);
  const pyqs = papersForExam(e.slug).slice().sort((a, c) => (c.heldOn || c.slug).localeCompare(a.heldOn || a.slug));

  const T = WA_TARGETS;
  const soonPrem = Math.max(0, T.premium - prem.length);
  const soonFull = Math.max(0, T.full - full.length);
  const totalTests = T.premium + T.full + T.subject + T.parta + T.civil + pyqs.length;
  // question counts from the tests that are live in Studio (a test not out yet counts at its planned size)
  const qOf = (xs: Paper[], target: number, each: number) => xs.reduce((s, m) => s + (mockSize(m) || each), 0) + Math.max(0, target - xs.length) * each;
  const qFull = qOf(full, T.full, 210);
  const qPrem = qOf(prem, T.premium, 210);
  const qSubj = qOf(subj, T.subject, 15);
  const qParta = parta.length ? qOf(parta, T.parta, Math.round(WA_QUESTIONS.parta / T.parta)) : WA_QUESTIONS.parta;
  const qCivil = civil.length ? qOf(civil, T.civil, Math.round(WA_QUESTIONS.civil / T.civil)) : WA_QUESTIONS.civil;
  const freePyqs = pyqs.filter((p) => p.free).length;
  const perTest = Math.round((b.price / totalTests) * 10) / 10;

  /** CCE-style test row: exam logo + number badge, title, time · questions · negative, Start */
  const Row = ({ m, n, k, t, mins, qs, free }: { m?: Paper; n: number | string; k: string; t?: string; mins?: number; qs?: number; free?: boolean }) => (
    <li>
      {m ? (
        <Link href={mockUrl(m)} className="mk-row">
          <span className="mk-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="stopwatch" size={40} />}<span className="mk-no">{n}</span></span>
          <span className="mk-main"><span className="mk-k">{k}{free && <span className="chip gold" style={{ marginLeft: 6 }}>Free</span>}</span><b className="mk-t">{t || m.shortTitle.replace(/^Work Assistant\s+/, '')}</b>
            <span className="mk-meta"><span><IClock size={12} /> {mins || m.minutes || 180} min</span><span>{qs || mockSize(m) || 210} Qs</span><span>−0.25</span></span></span>
          <span className="mk-go">Start<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg></span>
        </Link>
      ) : (
        <div className="mk-row is-soon">
          <span className="mk-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="stopwatch" size={40} />}<span className="mk-no">{n}</span></span>
          <span className="mk-main"><span className="mk-k">{k}</span><b className="mk-t">{t || 'Releasing soon'}</b><span className="mk-meta"><span>Coming soon · free for pack owners</span></span></span>
        </div>
      )}
    </li>
  );

  const planTests: PlanTest[] = [
    ...subj.map((m) => ({ slug: m.slug, title: m.shortTitle.replace(/^Work Assistant\s+/, ''), href: mockUrl(m), kind: 'subject' as const, subject: subjOf(m), live: true })),
    ...pyqs.map((p) => ({ slug: p.slug, title: `Work Assistant PYQ ${p.shortTitle?.replace(/^Work Assistant · /, '') || p.title}`, href: `${paperUrl(p)}test/`, kind: 'pyq' as const, live: true })),
    ...parta.map((m) => ({ slug: m.slug, title: m.shortTitle, href: mockUrl(m), kind: 'parta' as const, live: true })),
    ...full.map((m) => ({ slug: m.slug, title: m.shortTitle.replace(/^Work Assistant\s+/, ''), href: mockUrl(m), kind: 'full' as const, live: true })),
    ...Array.from({ length: soonFull }, (_, i) => ({ slug: `full-soon-${i}`, title: `Full Mock ${full.length + i}`, href: '#', kind: 'full' as const, live: false })),
    ...prem.map((m) => ({ slug: m.slug, title: m.shortTitle.replace(/^Work Assistant\s+/, ''), href: mockUrl(m), kind: 'premium' as const, live: true })),
    ...Array.from({ length: soonPrem }, (_, i) => ({ slug: `prem-soon-${i}`, title: `Premium Full Mock ${11 + prem.length + i}`, href: '#', kind: 'premium' as const, live: false })),
  ];

  const nf = (n: number) => n.toLocaleString('en-IN');
  const pyqQ = pyqs.reduce((t, p) => t + questionsForPaper(p).length, 0) || WA_QUESTIONS.pyq;
  const totalQ = qFull + qPrem + qSubj + qParta + qCivil + pyqQ;
  const roundQ = `${nf(Math.floor(totalQ / 100) * 100)}+`;
  const inside = [
    { icon: 'books', title: 'Work Assistant PYQs (same exam pattern)', text: 'Every Work Assistant paper in real exam mode with the full solution of each question', tests: pyqs.length, q: nf(pyqQ), live: pyqs.length, of: pyqs.length },
    { icon: 'stopwatch', title: 'Full-length mocks (Mock 1–10 + Mock Test 1)', text: '210 Q · 3 hours · −0.25 · Part A 90 + Part B 120 · Mock Test 1 free', tests: T.full, q: nf(qFull), live: full.length, of: T.full },
    { icon: 'crown', title: 'Premium full mocks (Mock 11–15)', text: 'High-probability questions from Work Assistant PYQs + Advt 461 micro syllabus · deep solutions with figures, IS codes, shortcuts', tests: T.premium, q: nf(qPrem), live: prem.length, of: T.premium },
    { icon: 'target', title: 'Civil subject tests', text: '9 subjects × 5 tests: Irrigation, WRM & Hydrology, Surveying, Soil, Concrete, Estimation, Hydraulics, Mechanics & SOM, RCC & Materials', tests: T.subject, q: nf(qSubj), live: subj.length, of: T.subject },
    { icon: 'brain', title: 'Part A tests', text: '10 real Part A PYQ papers (2026 GSSSB) · Reasoning 10 · Maths 8 · GK 6 · English 5 · Gujarati 5 · 15 practice mocks', tests: T.parta, q: nf(qParta), live: parta.length, of: T.parta },
    { icon: 'construction', title: 'Civil PYQ papers of other exams', text: 'AAE Civil, Municipal Engineer, Surveyor, Senior Surveyor, Planning Assistant, Tracer, GPSSB papers · premium solutions + figures', tests: T.civil, q: nf(qCivil), live: civil.length, of: T.civil },
  ];


  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Test series', path: '/test-series/' }, { name: `${e.short} Mock Test`, path }];
  const Cta = ({ big = false, label = `Unlock everything · ₹${b.price}` }: { big?: boolean; label?: string }) => (
    <button type="button" className={`btn btn-gold ${big ? 'btn-lg btn-block' : ''}`} {...buy}><ILock size={16} /> {label}</button>
  );

  return (
    <div className="pk" data-own-page={`exam:${e.slug}`}>
      <div className="wrap"><TrackExam exam={e.slug} /><Breadcrumbs items={crumbs} /></div>

      <section className="pk-hero">
        <div className="wrap pk-hero-in">
          <div className="pk-hero-copy">
            <span className="pk-kicker"><IZap size={14} /> Advt 461/2026-27 · Exam {WA_EXAM.label}</span>
            <h1>GSSSB Work Assistant 461 Selection Pack</h1>
            <p className="pk-big">{T.premium + T.full} Full Mocks <i>+</i> {T.subject} Subject Tests <i>+</i> Part A <i>+</i> Civil PYQs</p>
            <p className="pk-lead">Everything for the Work Assistant exam in one pack — premium mocks from the previous papers, every Civil subject test-wise, PYQ solutions and a plan that takes you to the exam day. Gujarati + English.</p>
            <ul className="pk-stats" aria-label="What you get">
              <li><b>{T.premium + T.full}</b><span>full mocks · 210 Q</span></li>
              <li><b>{T.subject}</b><span>Civil subject tests</span></li>
              <li><b>{T.parta}</b><span>Part A tests</span></li>
              <li><b>{T.civil}</b><span>Civil PYQ papers</span></li>
              <li><b>{roundQ}</b><span>questions with PYQs</span></li>
            </ul>
            <div className="pk-trust"><span><IShield size={14} /> Secure UPI payment</span><span><IZap size={14} /> Instant unlock</span><span><IGlobe size={14} /> ગુજરાતી + English</span><span><IAward size={14} /> All-India rank</span></div>
          </div>
          <aside className="pk-price" id="price" {...own}>
            <span className="pk-ribbon">Work Assistant 2027</span>
            <I3D name="crown" size={64} />
            <div className="pk-amt"><b>₹{b.price}</b><span>/ 1 year</span></div>
            <p className="pk-per">About <b>₹{perTest} per test</b> for {totalTests} tests · {roundQ} questions.</p>
            <ul className="pk-list">{[
              `Free Mock Test 1 + ${T.premium + T.full - 1} more full mocks · 210 Q · Advt 461 pattern`,
              `${T.subject} Civil subject tests with figures, formulas & IS values`,
              `Work Assistant PYQs with full solutions · ${T.parta} Part A tests · ${T.civil} Civil PYQ papers${civil.length + parta.length < T.civil + T.parta ? ' (rest opening soon)' : ''}`,
              `Part A / Part B 40% check, All-India rank, day-by-day plan till ${WA_EXAM.label.split(' · ')[0]}`,
            ].map((p) => <li key={p}><ICheck size={16} /> {p}</li>)}</ul>
            <Cta big />
            {freeMock && <Link className="btn btn-ghost btn-block" href={mockUrl(freeMock)}><IPlay size={15} /> Try Mock Test 1 free</Link>}
            <Link className="btn btn-ghost btn-block" href="/merit-check/work-assistant/"><ICheck size={15} /> Compare yourself with the last cut-off</Link>
            <p className="tiny muted pk-fine">Sign in with Google → pay by UPI → unlocked on your account at once, receipt by email. One-time payment, no auto-renewal.</p>
          </aside>
        </div>
      </section>

      <div className="wrap">
        <section className="section card pad-lg wa-box" aria-labelledby="in-h">
          <h2 id="in-h" style={{ marginTop: 0 }}>What&apos;s inside the pack</h2>
          <p className="muted small">{totalTests} tests · {nf(totalQ)} questions · Gujarati + English · premium step-by-step solutions · 1 year access. New tests open in the same pack, no extra payment.</p>
          <ul className="wa-rows">
            {inside.map((x) => (
              <li key={x.title} className="wa-row">
                <I3D name={x.icon} size={34} />
                <div className="wa-rb">
                  <b>{x.title}</b>
                  <small>{x.text}</small>
                  <span className="wa-nums"><span><b>{x.tests}</b> tests</span><span><b>{x.q}</b> questions</span>{x.live >= x.of ? <span className="chip good">Live</span> : x.live === 0 ? <span className="chip">Coming soon</span> : <><span className="chip good">{x.live} live</span><span className="chip">{x.of - x.live} soon</span></>}</span>
                </div>
              </li>
            ))}
            <li className="wa-row wa-tot"><I3D name="trophy" size={34} /><div className="wa-rb"><b>Total in one pack</b><span className="wa-nums"><span><b>{totalTests}</b> tests</span><span><b>{nf(totalQ)}</b> questions</span><span className="chip gold">₹{b.price} · 1 year</span></span></div></li>
          </ul>
          <ul className="wa-extra">
            <li><ICheck size={15} /> Day-by-day study plan till {WA_EXAM.label.split(' · ')[0]} — more hours as the exam comes closer</li>
            <li><ICheck size={15} /> Part A / Part B 40% passing check on every 210-mark result</li>
            <li><ICheck size={15} /> All-India rank, percentile and weak-topic report after each test</li>
            <li><ICheck size={15} /> Figures, formulas and IS-code values inside Civil solutions</li>
          </ul>
          <div className="row" style={{ gap: 10, marginTop: 12, flexWrap: 'wrap' }} {...own}><Cta /></div>
        </section>

        <section className="section card pad-lg" aria-labelledby="mock-h">
          <h2 id="pyq-h" style={{ marginTop: 0 }} className="mk-h">Work Assistant PYQ papers · same exam pattern</h2>
          <p className="muted small">Start here: the real GSSSB Work Assistant papers in exam mode, with the full solution of every question.</p>
          <ul className="pyr-list">{pyqs.map((p) => (
              <li key={p.slug} className="pyr">
                <span className="pyr-logo">{board ? <BoardLogo board={board} size={40} /> : <I3D name="books" size={36} />}<em>{p.year || p.slug.slice(0, 4)}</em></span>
                <Link href={paperUrl(p)} className="pyr-main"><b className="pyr-t">{p.shortTitle || p.title}</b><span className="pyr-meta"><span>{questionsForPaper(p).length} Qs</span></span></Link>
                <Link href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow" className="pyr-go" aria-label={`Attempt ${p.shortTitle || p.title} as a test`}><IPlay size={13} /> Test</Link>
              </li>
            ))}</ul>
          <h2 id="mock-h" className="mk-h" style={{ marginTop: 18 }}>Full mock tests · free Mock Test 1 + Mock 1 to 15 · 210 Q · 3 hours</h2>
          <ul className="mk-list">
            {freeMock && <Row m={freeMock} n="F" k="Mock Test 1" t="Mock Test 1 · Advt 461 pattern" free />}
            {Array.from({ length: 10 }, (_, i) => { const m = paidFull.find((x) => noOf(x) === i + 1); return <Row key={`f${i}`} m={m} n={i + 1} k={`Full mock ${i + 1}`} t={`Full Mock Test ${i + 1}`} />; })}
            {Array.from({ length: 5 }, (_, i) => { const m = prem.find((x) => noOf(x) === 11 + i); return <Row key={`p${i}`} m={m} n={11 + i} k={`Premium mock ${11 + i}`} t={`Premium Full Mock ${11 + i} · exam level`} />; })}
          </ul>
          <div className="tw-head"><h3>Civil subject tests · 15 questions each</h3><p>One subject at a time, with figures, formulas and IS-code values in every solution.</p></div>
          <div className="tw-grid">
            {Object.entries(subjBy).map(([k, v]) => (
              <section key={k} className="tw-card" aria-label={`${k} tests`}>
                <div className="tw-top">
                  <span className="tw-ic"><I3D name={icon(k)} size={30} /></span>
                  <span className="tw-name"><b>{k}</b><small>{v.length} tests · {v.reduce((s, m) => s + (mockSize(m) || 15), 0)} questions</small></span>
                  <span className="tw-state" data-own-swap={`exam:${e.slug}`}><span className="own-off tw-lock"><ILock size={12} /> In pack</span><span className="own-on tw-open"><ICheck size={12} /> Open</span></span>
                </div>
                <ol className="tw-tests">{v.map((m, i) => <li key={m.slug}><Link className="tw-t" href={mockUrl(m)} aria-label={`${k} test ${i + 1}`}><span>{noOf(m) || i + 1}</span></Link></li>)}</ol>
              </section>
            ))}
          </div>
          <div className="tw-head"><h3>Part A tests · Reasoning, Maths, GK & Constitution, English, Gujarati</h3><p>Real Part A of 2026 GSSSB papers (same pattern as Work Assistant), topic-wise PYQ tests and 150-question practice mocks — 40% check on every Part A test.</p></div>
          <h3 className="mk-h" style={{ marginTop: 6 }}>Part A PYQ papers · 90 Q · 2026 GSSSB exams</h3>
          <ul className="mk-list">
            {parta.filter((m) => /^Part A PYQ/i.test(m.shortTitle)).sort((a, c) => noOf(a) - noOf(c)).map((m, i) => <Row key={m.slug} m={m} n={i + 1} k={`Part A PYQ ${i + 1}`} t={m.shortTitle.replace(/^Part A PYQ (Paper|Test) \d+\s*[·:-]?\s*/i, '') || m.shortTitle} mins={m.minutes || 75} qs={90} />)}
          </ul>
          <div className="tw-grid">
            {WA_PARTA.filter((g) => g.key !== 'PYQ').map((g) => {
              const v = parta.filter((m) => new RegExp(`^Part A ${g.key}`, 'i').test(m.shortTitle)).sort((a, c) => noOf(a) - noOf(c));
              return (
                <section key={g.key} className={`tw-card${v.length ? '' : ' is-soon'}`} aria-label={`Part A ${g.key}`}>
                  <div className="tw-top">
                    <span className="tw-ic"><I3D name={/reason/i.test(g.key) ? 'brain' : /math/i.test(g.key) ? 'abacus' : /gk/i.test(g.key) ? 'globe' : /english/i.test(g.key) ? 'bookopen' : /gujarati/i.test(g.key) ? 'write' : 'stopwatch'} size={30} /></span>
                    <span className="tw-name"><b>{g.key === 'Practice Mock' ? 'Part A practice mocks' : g.key === 'PYQ' ? 'Part A PYQ papers (90 Q)' : `${g.key} tests`}</b><small>{v.length ? `${v.length} live` : `${g.n} coming soon`} · {g.text}</small></span>
                    {v.length > 0 && <span className="tw-state" data-own-swap={`exam:${e.slug}`}><span className="own-off tw-lock"><ILock size={12} /> In pack</span><span className="own-on tw-open"><ICheck size={12} /> Open</span></span>}
                  </div>
                  {v.length > 0 && <ol className="tw-tests">{v.map((m, i) => <li key={m.slug}><Link className="tw-t" href={mockUrl(m)} aria-label={`${g.key} test ${i + 1}`}><span>{noOf(m) || i + 1}</span></Link></li>)}</ol>}
                </section>
              );
            })}
          </div>
          <div className="tw-head"><h3>Civil PYQ papers of other GSSSB / GPSSB exams</h3><p>Same Civil syllabus, real exam timer, premium solutions with figures — {civil.length} live, {Math.max(0, T.civil - civil.length)} coming soon.</p></div>
          <ul className="mk-list">
            {WA_CIVIL.map((c, i) => { const [g, when] = c.name.split(' · '); const m = civil.find((x) => x.shortTitle.includes(when) && x.slug.includes(c.exam.replace(/^(gsssb|gpssb)-/, ''))); return <Row key={c.exam + when} m={m} n={i + 1} k={`Civil PYQ ${i + 1}`} t={`${g} · ${when}`} />; })}
          </ul>
        </section>

        <section className="section card pad-lg pk-sell" aria-labelledby="cmp-h">
          <h2 id="cmp-h" style={{ marginTop: 0 }}>Free vs {b.short}</h2>
          <div className="tbl-wrap">
            <table className="tbl cmp">
              <thead><tr><th scope="col" /><th scope="col">Free</th><th scope="col" className="us">Pack · ₹{b.price}</th></tr></thead>
              <tbody>
                {([
                  ['Full mock tests (210 Q, Advt 461 pattern)', 'Mock Test 1', `All ${T.premium + T.full}`],
                  ['Civil subject tests', '—', `All ${T.subject}`],
                  ['Part A tests (PYQ papers, topic tests, practice mocks)', '—', `All ${T.parta}`],
                  ['Civil PYQ papers of other exams', '—', `All ${T.civil}`],
                  ['Work Assistant PYQ — full solutions + exam mode', freePyqs ? `${freePyqs} paper${freePyqs > 1 ? 's' : ''}` : '—', `All ${pyqs.length}`],
                  ['Premium solutions with figures', 'Mock Test 1', 'Every test'],
                  ['Part A / Part B 40% check + All-India rank', 'Mock Test 1', 'Every test'],
                  ['Day-by-day plan till the exam', 'Yes', 'Yes'],
                ] as const).map(([k, f, pk]) => <tr key={k}><th scope="row">{k}</th><td>{f}</td><td className="us">{pk}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="row" style={{ gap: 10, marginTop: 14, flexWrap: 'wrap' }} {...own}><Cta />{freeMock && <Link className="btn btn-ghost" href={mockUrl(freeMock)}><IPlay size={15} /> Try Mock Test 1 free</Link>}</div>
        </section>

        <section className="section card pad-lg" aria-labelledby="plan-h">
          <h2 id="plan-h" style={{ marginTop: 0 }}>Your day-by-day plan to {WA_EXAM.label.split(' · ')[0]}</h2>
          <p className="muted small">Made for the days you have left. Join later and the plan packs the same tests into fewer days with more hours. Finish everything one day before the exam.</p>
          <WaPlan tests={planTests} />
        </section>

        <section className="section pk-sell" aria-labelledby="how-h">
          <div className="pk-sh"><h2 id="how-h">Unlock in under a minute</h2></div>
          <ol className="pk-steps">
            <li><b>1</b><div><h3>Sign in with Google</h3><p>One tap. Your pack stays on this account on every phone and computer.</p></div></li>
            <li><b>2</b><div><h3>Pay ₹{b.price} by UPI</h3><p>Google Pay, PhonePe, Paytm, any UPI app — or card / net banking. Secured by Razorpay.</p></div></li>
            <li><b>3</b><div><h3>Start practising</h3><p>Everything unlocks instantly. A receipt reaches your email. Valid for 1 year, no auto-renewal.</p></div></li>
          </ol>
        </section>

        <section className="section card pad-lg" aria-labelledby="pat-h">
          <h2 id="pat-h" style={{ marginTop: 0 }}>GSSSB Work Assistant exam pattern (Advt 461)</h2>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th scope="col">Part</th><th scope="col">Subject</th><th scope="col" className="num">Marks</th></tr></thead>
              <tbody>{WA_PATTERN.map((r) => <tr key={r.subject}><td>{r.part}</td><th scope="row">{r.subject}</th><td className="num">{r.marks}</td></tr>)}
                <tr><td /><th scope="row">Total · 3 hours · −0.25 per wrong answer · 40% needed in each Part</th><td className="num"><b>210</b></td></tr></tbody>
            </table>
          </div>
          <p className="tiny muted">From the official Advt 461/2026-27 (OJAS). Always confirm in the latest GSSSB notice.</p>
        </section>

        <section className="section card pad-lg pk-sell" aria-labelledby="gu-h" lang="gu">
          <h2 id="gu-h" style={{ marginTop: 0 }}>વર્ક આસિસ્ટન્ટ 461 મોક ટેસ્ટ ગુજરાતીમાં — સિલેક્શન પેક ₹{b.price}</h2>
          <p>✅ ફ્રી મોક ટેસ્ટ 1 + 15 ફુલ મોક ટેસ્ટ (10 ફુલ + 5 પ્રીમિયમ) — 210 પ્રશ્ન, 3 કલાક, −0.25, જાહેરાત 461 ની નવી પદ્ધતિ મુજબ. મોક ટેસ્ટ 1 બધા માટે ફ્રી.</p>
          <p>✅ સિંચાઈ, જળ સંસાધન, સર્વેક્ષણ, માટી, કોંક્રીટ, અંદાજ, હાઇડ્રોલિક્સ, મિકેનિક્સ અને RCC ના 45 વિષયવાર ટેસ્ટ — દરેક ઉકેલમાં આકૃતિ, સૂત્ર અને IS કોડ.</p>
          <p>✅ ભાગ A: રીઝનિંગ 10, ગણિત 8, GK 6, અંગ્રેજી 5, ગુજરાતી 5 ટેસ્ટ + 15 પ્રેક્ટિસ મોક + 2026 ની GSSSB પરીક્ષાઓના 10 ભાગ A PYQ પેપર (એ જ 30+30+10+10+10 પદ્ધતિ).</p>
          <p>✅ બીજી GSSSB / GPSSB પરીક્ષાઓના 19 સિવિલ PYQ પેપર પ્રીમિયમ ઉકેલ અને આકૃતિ સાથે — આ જ પેકમાં, વધારાના પૈસા વગર.</p>
          <p>✅ પરીક્ષાના આગલા દિવસ સુધીનો રોજનો સ્ટડી પ્લાન અને દરેક પરિણામમાં ભાગ A / ભાગ B 40% ચેક.</p>
          <div {...own}><Cta label={`હમણાં અનલૉક કરો · ₹${b.price}`} /></div>
        </section>

        <section className="section card pad-lg faq" aria-labelledby="faq-h">
          <h2 id="faq-h" style={{ marginTop: 0 }}>Questions students ask</h2>
          {WA_FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </section>

        <section className="section pk-final pk-sell" {...own}>
          <I3D name="trophy" size={72} />
          <h2>Your Work Assistant selection starts today</h2>
          <p>{T.premium + T.full} full mocks · {T.subject} subject tests · Part A + Civil PYQs · plan till {WA_EXAM.label.split(' · ')[0]} · ₹{b.price}</p>
          <Cta big />
        </section>
      </div>

      <div className="buybar" {...own} data-own-variant="compact">
        <I3D name="crown" size={34} />
        <div className="grow"><b>{b.short} · ₹{b.price}</b><div className="tiny muted">{totalTests}+ tests · 1 year · instant unlock</div></div>
        <button type="button" className="btn btn-gold" {...buy}>Unlock</button>
      </div>

      <JsonLd data={graph(breadcrumbLd(crumbs), faqLd(WA_FAQ), itemListLd([...prem, ...full].map((m) => ({ name: m.title, path: mockUrl(m) }))),
        ...seriesLd({ name: `${b.short} – ${e.name}`, description: DESC, path, image: image(e), exam: e.short, languages: ['gu', 'en'], tests: totalTests, updated: examUpdated(e.slug), offers: [{ price: b.price }] }))} />
    </div>
  );
}
