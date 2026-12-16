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
import { papersForExam, questionsForPaper, paperUrl, mocksForExam, mockUrl, mockSize, SITE } from '@/lib/data';
import { bundleById, seriesOf } from '@/lib/bundles';
import { meta, graph, breadcrumbLd, faqLd, itemListLd, seriesLd } from '@/lib/seo';
import { WA_EXAM, WA_TARGETS, WA_PATTERN, WA_FAQ, WA_PARTA, WA_CIVIL } from '@/lib/waCourse';
import type { Paper, Exam } from '@/lib/types';

export const WA_SLUG = 'gsssb-work-assistant-class-3';
const TITLE = 'GSSSB Work Assistant Mock Test 2027 (Advt 461) – 15 Full Mocks + 45 Subject Tests, Gujarati';
const DESC = 'GSSSB Work Assistant 461 mock test series in Gujarati + English for the 31 Jan 2027 exam: free Mock Test 1, then the ₹499 Selection Pack — 5 premium + 10 full mocks (210 Q, new pattern), 45 Civil subject tests, PYQ solutions, Part A / Part B 40% check and a day-by-day plan.';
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
  const perTest = Math.round((b.price / totalTests) * 10) / 10;

  const planTests: PlanTest[] = [
    ...subj.map((m) => ({ slug: m.slug, title: m.shortTitle.replace(/^Work Assistant\s+/, ''), href: mockUrl(m), kind: 'subject' as const, subject: subjOf(m), live: true })),
    ...pyqs.map((p) => ({ slug: p.slug, title: `Work Assistant PYQ ${p.shortTitle?.replace(/^Work Assistant · /, '') || p.title}`, href: `${paperUrl(p)}test/`, kind: 'pyq' as const, live: true })),
    ...parta.map((m) => ({ slug: m.slug, title: m.shortTitle, href: mockUrl(m), kind: 'parta' as const, live: true })),
    ...full.map((m) => ({ slug: m.slug, title: m.shortTitle.replace(/^Work Assistant\s+/, ''), href: mockUrl(m), kind: 'full' as const, live: true })),
    ...Array.from({ length: soonFull }, (_, i) => ({ slug: `full-soon-${i}`, title: `Full Mock ${full.length + i}`, href: '#', kind: 'full' as const, live: false })),
    ...prem.map((m) => ({ slug: m.slug, title: m.shortTitle.replace(/^Work Assistant\s+/, ''), href: mockUrl(m), kind: 'premium' as const, live: true })),
    ...Array.from({ length: soonPrem }, (_, i) => ({ slug: `prem-soon-${i}`, title: `Premium Full Mock ${11 + prem.length + i}`, href: '#', kind: 'premium' as const, live: false })),
  ];

  const inside = [
    { icon: 'crown', title: `${T.premium} Premium full mocks`, text: 'Exam-level papers built from the Work Assistant previous papers and the Advt 461 micro syllabus: high-probability questions, deep bilingual solutions with figures, IS-code values, shortcuts and common mistakes.', live: prem.length, of: T.premium },
    { icon: 'stopwatch', title: `${T.full} Full-length mocks`, text: '210 questions · 3 hours · −0.25 — exact Advt 461 pattern (Part A 90 + Part B 120). Mock Test 1 is free for everyone.', live: full.length, of: T.full },
    { icon: 'target', title: `${T.subject} Civil subject tests`, text: '9 technical subjects × 5 tests of 15 questions: Irrigation, WRM & Hydrology, Surveying, Soil, Concrete, Estimation, Hydraulics, Mechanics & SOM, RCC & Materials.', live: subj.length, of: T.subject },
    { icon: 'books', title: 'Work Assistant PYQs with solutions', text: `${pyqs.length} GSSSB Work Assistant papers in real exam mode with the full step-by-step solution of every question.`, live: pyqs.length, of: pyqs.length },
    { icon: 'brain', title: 'Part A tests', text: '10 real Part A PYQ papers of 2026 GSSSB exams (exact 30+30+10+10+10 pattern), Reasoning 10 · Maths 8 · GK & Constitution 6 · English 5 · Gujarati 5 topic tests and 15 practice mocks (150 Q).', live: parta.length, of: T.parta },
    { icon: 'construction', title: `${T.civil} Civil PYQ papers of other exams`, text: 'GSSSB AAE Civil, Municipal Engineer, Surveyor, Senior Surveyor, Tracer, Planning Assistant and GPSSB papers — the same Civil syllabus, with premium solutions and figures.', live: civil.length, of: T.civil },
    { icon: 'calendar', title: 'Day-by-day plan till the exam', text: 'Starts the day you join and ends the day before the exam: more hours as the exam comes closer, every test placed on a date.', live: 1, of: 1 },
    { icon: 'scales', title: 'Part A / Part B 40% check', text: 'Every 210-mark result shows whether you cleared 40% in Part A and in Part B separately, plus All-India rank.', live: 1, of: 1 },
  ];

  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Test series', path: '/test-series/' }, { name: `${e.short} Mock Test`, path }];
  const Cta = ({ big = false, label = `Unlock everything · ₹${b.price}` }: { big?: boolean; label?: string }) => (
    <button type="button" className={`btn btn-gold ${big ? 'btn-lg btn-block' : ''}`} {...buy}><ILock size={16} /> {label}</button>
  );
  const Row = ({ m, n, k }: { m?: Paper; n: number; k: string }) => (
    <li>
      {m ? (
        <Link href={mockUrl(m)} className="mk-row">
          <span className="mk-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="stopwatch" size={40} />}<span className="mk-no">{n}</span></span>
          <span className="mk-main"><span className="mk-k">{k} {n}{!m.premium && <span className="chip gold" style={{ marginLeft: 6 }}>Free</span>}</span><b className="mk-t">{m.shortTitle.replace(/^Work Assistant\s+/, '')}</b>
            <span className="mk-meta"><span><IClock size={12} /> {m.minutes || 180} min</span><span>{mockSize(m) || 210} Qs</span><span>−0.25</span></span></span>
          <span className="mk-go">Start<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg></span>
        </Link>
      ) : (
        <div className="mk-row is-soon">
          <span className="mk-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="stopwatch" size={40} />}<span className="mk-no">{n}</span></span>
          <span className="mk-main"><span className="mk-k">{k} {n}</span><b className="mk-t">Releasing soon</b><span className="mk-meta"><span>Opens free for pack owners</span></span></span>
        </div>
      )}
    </li>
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
              <li><b>13,000+</b><span>questions with PYQs</span></li>
            </ul>
            <div className="pk-trust"><span><IShield size={14} /> Secure UPI payment</span><span><IZap size={14} /> Instant unlock</span><span><IGlobe size={14} /> ગુજરાતી + English</span><span><IAward size={14} /> All-India rank</span></div>
          </div>
          <aside className="pk-price" id="price" {...own}>
            <span className="pk-ribbon">Work Assistant 2027</span>
            <I3D name="crown" size={64} />
            <div className="pk-amt"><b>₹{b.price}</b><span>/ 1 year</span></div>
            <p className="pk-per">About <b>₹{perTest} per test</b> for {totalTests}+ tests · 13,000+ questions.</p>
            <ul className="pk-list">{b.perks.map((p) => <li key={p}><ICheck size={16} /> {p}</li>)}</ul>
            <Cta big />
            {freeMock && <Link className="btn btn-ghost btn-block" href={mockUrl(freeMock)}><IPlay size={15} /> Try Mock Test 1 free</Link>}
            <p className="tiny muted pk-fine">Sign in with Google → pay by UPI → unlocked on your account at once, receipt by email. One-time payment, no auto-renewal.</p>
          </aside>
        </div>
      </section>

      <div className="wrap">
        <section className="section pk-sell" aria-labelledby="in-h">
          <div className="pk-sh"><h2 id="in-h">What&apos;s inside the Work Assistant 461 Selection Pack</h2><p>Live now and releasing soon — everything opens in the same pack, no extra payment.</p></div>
          <div className="wa-inside">
            {inside.map((x) => {
              const soon = x.live < x.of;
              return (
                <div key={x.title} className={`pk-card wa-in${x.live === 0 ? ' is-soon' : ''}`}>
                  <I3D name={x.icon} size={46} />
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                  <p className="pk-meta">{x.live === 0 ? <span className="chip">Coming soon</span> : soon ? <><span className="chip good">{x.live} live</span> <span className="chip">{x.of - x.live} coming soon</span></> : <span className="chip good">Live</span>}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="section card pad-lg" aria-labelledby="plan-h">
          <h2 id="plan-h" style={{ marginTop: 0 }}>Your day-by-day plan to {WA_EXAM.label.split(' · ')[0]}</h2>
          <p className="muted small">Made for the days you have left. Join later and the plan packs the same tests into fewer days with more hours. Finish everything one day before the exam.</p>
          <WaPlan tests={planTests} />
        </section>

        <section className="section card pad-lg" aria-labelledby="mock-h">
          <h2 id="mock-h" style={{ marginTop: 0 }} className="mk-h">Premium full mocks (exam level)</h2>
          <ul className="mk-list">
            {prem.map((m, i) => <Row key={m.slug} m={m} n={noOf(m) || 11 + i} k="Premium mock" />)}
            {Array.from({ length: soonPrem }, (_, i) => <Row key={`ps${i}`} n={11 + prem.length + i} k="Premium mock" />)}
          </ul>
          <h2 className="mk-h">Full-length mocks · Advt 461 pattern</h2>
          <ul className="mk-list">
            {freeMock && <Row m={freeMock} n={1} k="Mock test" />}
            {paidFull.map((m) => <Row key={m.slug} m={m} n={noOf(m)} k="Full mock" />)}
            {Array.from({ length: soonFull }, (_, i) => <Row key={`fs${i}`} n={full.length + i} k="Full mock" />)}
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
          <div className="tw-grid">
            {WA_PARTA.map((g) => {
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
            {WA_CIVIL.map((c, i) => {
              const m = civil.find((x) => x.shortTitle.includes(c.name.split(' · ')[1]) && x.slug.includes(c.exam.replace(/^(gsssb|gpssb)-/, '')));
              return m ? <Row key={c.name} m={m} n={i + 1} k="Civil PYQ" /> : (
                <li key={c.name}><div className="mk-row is-soon"><span className="mk-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="construction" size={40} />}<span className="mk-no">{i + 1}</span></span><span className="mk-main"><span className="mk-k">Civil PYQ {i + 1}</span><b className="mk-t">{c.name}</b><span className="mk-meta"><span>Releasing soon · free for pack owners</span></span></span></div></li>
              );
            })}
          </ul>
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
          <p>✅ 5 પ્રીમિયમ + 10 ફુલ મોક ટેસ્ટ — 210 પ્રશ્ન, 3 કલાક, −0.25, જાહેરાત 461 ની નવી પદ્ધતિ મુજબ. મોક ટેસ્ટ 1 બધા માટે ફ્રી.</p>
          <p>✅ સિંચાઈ, જળ સંસાધન, સર્વેક્ષણ, માટી, કોંક્રીટ, અંદાજ, હાઇડ્રોલિક્સ, મિકેનિક્સ અને RCC ના 45 વિષયવાર ટેસ્ટ — દરેક ઉકેલમાં આકૃતિ, સૂત્ર અને IS કોડ.</p>
          <p>✅ ભાગ A: રીઝનિંગ 10, ગણિત 8, GK 6, અંગ્રેજી 5, ગુજરાતી 5 ટેસ્ટ + 15 પ્રેક્ટિસ મોક + 2026 ની GSSSB પરીક્ષાઓના 10 ભાગ A PYQ પેપર (એ જ 30+30+10+10+10 પદ્ધતિ).</p>
          <p>✅ બીજી GSSSB / GPSSB પરીક્ષાઓના 19 સિવિલ PYQ પેપર પ્રીમિયમ ઉકેલ અને આકૃતિ સાથે — આ જ પેકમાં, વધારાના પૈસા વગર.</p>
          <p>✅ પરીક્ષાના આગલા દિવસ સુધીનો રોજનો સ્ટડી પ્લાન અને દરેક પરિણામમાં ભાગ A / ભાગ B 40% ચેક.</p>
          <div {...own}><Cta label={`હમણાં અનલૉક કરો · ₹${b.price}`} /></div>
        </section>

        {pyqs.length > 0 && (
          <section className="section card pad-lg pq-sec" aria-labelledby="pyq-h">
            <h2 id="pyq-h" style={{ marginTop: 0 }}>GSSSB Work Assistant previous year papers</h2>
            <ul className="pyr-list">{pyqs.map((p) => (
              <li key={p.slug} className="pyr">
                <span className="pyr-logo">{board ? <BoardLogo board={board} size={40} /> : <I3D name="books" size={36} />}<em>{p.year || p.slug.slice(0, 4)}</em></span>
                <Link href={paperUrl(p)} className="pyr-main"><b className="pyr-t">{p.shortTitle || p.title}</b><span className="pyr-meta"><span>{questionsForPaper(p).length} Qs</span></span></Link>
                <Link href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow" className="pyr-go" aria-label={`Attempt ${p.shortTitle || p.title} as a test`}><IPlay size={13} /> Test</Link>
              </li>
            ))}</ul>
          </section>
        )}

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
        ...seriesLd({ name: `${b.short} – ${e.name}`, description: DESC, path, image: image(e), exam: e.short, languages: ['gu', 'en'], tests: totalTests, updated: SITE.updated, offers: [{ price: b.price }] }))} />
    </div>
  );
}
