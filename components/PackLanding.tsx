// Sales + SEO page of an exam pack (e.g. /test-series/gsssb-cce/ → CCE 2.0 Selection Pack, ₹249).
// Every buy button opens the pack checkout directly (data-checkout="bundle"); buyers see "Purchased" (data-own)
// and the test lists let them start at once. Prices shown are the server's (snippet "SRO · CCE 2.0 Selection Pack").
import Link from './SmartLink';
import TrackExam from '@/components/TrackExam';
import Breadcrumbs from './Breadcrumbs';
import JsonLd from './JsonLd';
import I3D from './I3D';
import BoardLogo from './BoardLogo';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { ICheck, ILock, IPlay, IClock, IGlobe, IAward, IZap, IShield } from './Icons';
import { papersForExam, questionsForPaper, paperUrl, mocksForExam, mockUrl, mockSize, lockedSolvedCount, SITE, examUpdated } from '@/lib/data';
import { lockOf, freePaperOf } from '@/lib/locks';
import { bundleById, seriesOf } from '@/lib/bundles';
import { meta, graph, breadcrumbLd, faqLd, itemListLd, abs, seriesLd } from '@/lib/seo';
import type { Paper, Exam } from '@/lib/types';

const FULL_TARGET = 15;
const nf = (n: number) => n.toLocaleString('en-IN');

export type PackCopy = { title: string; desc: string; h1: string; kicker: string; lead: string; gu: { h: string; p: string[] }; pattern: [string, number][]; faqs: { q: string; a: string }[] };
export const PACK_COPY: Record<string, PackCopy> = {
  'gsssb-cce': {
    title: 'CCE Mock Test 2026 Free in Gujarati – 15 GSSSB CCE Full Mocks + 111 PYQs',
    desc: 'GSSSB CCE mock test 2026 in Gujarati + English: 1 full paper free, then the CCE 2.0 Selection Pack — 15 full mock tests (150 Q, 2026 pattern), 111 CCE PYQ papers (40 of 2026 + 71 of 2024) with step-by-step solutions, 34 topic-wise PYQ tests, All-India rank. Gujarati + English. Only ₹249 for 1 year.',
    h1: 'GSSSB CCE 2.0 Selection Pack',
    kicker: 'CCE 2.0 Prelims · 2026 pattern · Gujarati + English',
    lead: '15 full mock tests + 111 previous year papers (40 of 2026 + 71 of 2024) + 34 topic-wise PYQ tests — everything for the CCE Prelims in one pack, in Gujarati + English, for less than ₹2 per test.',
    gu: {
      h: 'CCE મોક ટેસ્ટ 2026 ગુજરાતીમાં — CCE 2.0 સિલેક્શન પેક',
      p: [
        '111 PYQ પેપર — 2026 ના બધા 40 શિફ્ટ + 2024 ના બધા 71 શિફ્ટ, રીયલ એક્ઝામ મોડ સાથે.',
        'GSSSB CCE (સીસીઈ) પ્રિલીમ્સ માટે 15 ફુલ મોક ટેસ્ટ — 2026 ના 40 શિફ્ટના પેપર જોઈને એ જ પેટર્ન (150 પ્રશ્ન, 120 મિનિટ, −0.25) અને એ જ લેવલ પર તૈયાર કરેલ.',
        'CCE 2026 ના બધા 40 શિફ્ટ અને 2024 ના પેપરનું પૂરું સોલ્યુશન (દર અઠવાડિયે નવા ઉમેરાય છે) — સ્ટેપ-બાય-સ્ટેપ રીત, શોર્ટકટ, ક્યાં ભૂલ થાય અને યાદ રાખવાની ટ્રિક સાથે, ગુજરાતી + અંગ્રેજીમાં.',
        'રીઝનિંગ, ગણિત, GK-કરંટ અફેર્સ, અંગ્રેજી અને ગુજરાતી વ્યાકરણના 34 ટોપિકવાર PYQ ટેસ્ટ. દરેક ટેસ્ટ પછી ઓલ ઇન્ડિયા રેન્ક અને નબળા ટોપિકનો રિપોર્ટ.',
        'માત્ર ₹249 માં 1 વર્ષ — UPI થી 10 સેકન્ડમાં પેમેન્ટ, તરત અનલૉક, ઈમેલ પર રસીદ. કોઈ ઓટો-રીન્યુઅલ નહીં.',
      ],
    },
    pattern: [['Reasoning & Data Interpretation', 60], ['Quantitative Aptitude', 30], ['General Knowledge & Current Affairs', 30], ['English', 15], ['Gujarati', 15]],
    faqs: [
      { q: 'What is in the CCE 2.0 Selection Pack?', a: '15 full-length GSSSB CCE Prelims mock tests in the 2026 pattern, all 111 CCE previous year papers (40 shifts of 2026 + 71 shifts of 2024) in real exam mode, the full step-by-step solutions of the CCE 2026 papers (all 40 shifts) and the CCE 2024 papers (more added every week), 34 topic-wise PYQ tests (Reasoning, Maths, GK & Current Affairs, English, Gujarati), real exam mode for every PYQ paper, and All-India rank with a weak-topic report after every test. New tests are added free during your year.' },
      { q: 'What is the GSSSB CCE Prelims exam pattern?', a: 'The CCE 2026 Prelims papers had 150 objective questions in 120 minutes with −0.25 for a wrong answer: Reasoning & data interpretation 60, Quantitative Aptitude 30, General Knowledge & Current Affairs 30, English 15 and Gujarati 15. Our full mocks follow exactly this pattern. Always confirm the pattern in the latest GSSSB notice.' },
      { q: 'Are the mock tests and solutions in Gujarati?', a: 'Yes. Every question and every solution is in Gujarati and English, and you can switch language on any question during the test. English and Gujarati grammar questions stay in their own language, with the explanation in both.' },
      { q: 'How do I pay and how fast is it unlocked?', a: 'Sign in with Google, pay ₹249 by any UPI app (or card / net banking) and the pack unlocks on your account instantly. A receipt is emailed to you. It is a one-time payment for 1 year — no auto-renewal.' },
      { q: 'Can I see the quality before buying?', a: 'Yes. The GSSSB CCE 16 September 2026 Shift 1 paper is completely free with answers, full solutions and real exam mode. On every other paper you can read the questions free; the answers, solutions and tests open with the pack.' },
      { q: 'Is the GSSSB CCE mock test free?', a: 'One full CCE paper (16 September 2026 Shift 1) is free with answers, full solutions, real exam mode and All-India rank — no payment needed. The 15 full mock tests, the other 110 PYQ papers and the topic-wise tests open with the ₹249 pack.' },
      { q: 'Is there a CCE reasoning mock test?', a: 'Yes. The pack has 10 topic-wise reasoning tests built from real CCE previous year questions, plus maths, GK, English and Gujarati tests, each with solutions in Gujarati and English.' },
      { q: 'CCE 2.0 mate kai test series saari che?', a: 'SRO CCE 2.0 Selection Pack: 15 full mock test (2026 pattern), 111 PYQ paper (2026 na 40 + 2024 na 71) solution sathe, 34 topic-wise PYQ test — Gujarati + English ma, All-India rank sathe, fakt ₹249 ma 1 varsh mate.' },
    ],
  },
};

/** Share / schema image of a pack: the one set in Studio, else the generated pack card. */
const packImage = (e: Exam) => e.seriesImage || (e.slug === 'gsssb-cce' ? '/covers/gsssb-cce/cce-selection-pack.webp' : undefined);

export function packMeta(e: Exam) {
  const c = PACK_COPY[e.slug];
  return c ? meta({ title: c.title, description: c.desc, path: `/test-series/${e.slug}/`, image: packImage(e) }) : null;
}

/** 3D icon for a topic-wise test group ("Reasoning", "GK & Current Affairs", …). */
const subjIcon = (k: string) => (/reason/i.test(k) ? 'brain' : /math|quant/i.test(k) ? 'abacus' : /gk|general|current/i.test(k) ? 'globe' : /english/i.test(k) ? 'bookopen' : /gujarati/i.test(k) ? 'write' : 'target');
const yearOf = (p: Paper) => p.year || Number(String(p.slug).slice(0, 4)) || 0;

export default function PackLanding({ e }: { e: Exam }) {
  const c = PACK_COPY[e.slug];
  const l = lockOf(e.slug)!;
  const b = bundleById(l.bundle)!;
  const path = `/test-series/${e.slug}/`;
  const buy = { 'data-checkout': 'bundle', 'data-direct': '1', 'data-bundle': b.id } as Record<string, string>;
  const board = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
  const own = { 'data-own': `exam:${e.slug}`, 'data-own-label': l.pack } as Record<string, string>;

  const ms = mocksForExam(e.slug);
  const group = (id: string) => ms.filter((m) => seriesOf(e.slug, m.slug)?.id === id).sort((a, b2) => a.title.localeCompare(b2.title, 'en', { numeric: true }));
  const fresh = group('full').filter((m) => /prelims-mock-test/.test(m.slug));
  const older = group('full').filter((m) => !/prelims-mock-test/.test(m.slug));
  const full = [...fresh, ...older];
  const subj = group('subject');
  const sect = group('sectional');
  const subjBy: Record<string, Paper[]> = {};
  for (const m of subj) { const k = m.shortTitle.replace(/ PYQ Test \d+$/, ''); (subjBy[k] ||= []).push(m); }

  const pyqs = papersForExam(e.slug).slice().sort((a, b2) => (b2.heldOn || b2.slug).localeCompare(a.heldOn || a.slug));
  const years = [...new Set(pyqs.map(yearOf))].sort((a, b2) => b2 - a);
  const pyqQ = pyqs.reduce((s, p) => s + questionsForPaper(p).length, 0);
  const solved = lockedSolvedCount(e.slug);
  const perYear = years.map((y) => [y, pyqs.filter((p) => yearOf(p) === y).length] as const);
  const yearsText = perYear.map(([y, n]) => `${n} of ${y}`).join(' + ');
  const isSolved = (p: Paper) => { const n = questionsForPaper(p).length; return n > 0 && lockedSolvedCount(`${e.slug}/${p.slug}`) >= n * 0.95; };
  const solvedPapers = pyqs.filter((p) => isSolved(p) || p.slug === freePaperOf(e.slug));
  const free = pyqs.find((p) => p.slug === freePaperOf(e.slug));
  const subjQ = subj.reduce((s, m) => s + mockSize(m), 0);
  const tests = full.length + subj.length + sect.length + pyqs.length;
  const perTest = Math.max(1, Math.round((b.price / Math.max(1, FULL_TARGET + subj.length + pyqs.length)) * 10) / 10);
  const soon = Math.max(0, FULL_TARGET - full.length);

  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Test series', path: '/test-series/' }, { name: `${e.short} Mock Test`, path }];
  const CtaBtn = ({ big = false, label = `Unlock everything · ₹${b.price}` }: { big?: boolean; label?: string }) => (
    <button type="button" className={`btn btn-gold ${big ? 'btn-lg btn-block' : ''}`} {...buy}><ILock size={16} /> {label}</button>
  );

  return (
    <div className="pk" data-own-page={`exam:${e.slug}`}>
      <div className="wrap"><TrackExam exam={e.slug} /><Breadcrumbs items={crumbs} /></div>

      {/* hero */}
      <section className="pk-hero">
        <div className="wrap pk-hero-in">
          <div className="pk-hero-copy">
            <span className="pk-kicker"><IZap size={14} /> {c.kicker}</span>
            <h1>{c.h1}</h1>
            <p className="pk-big">{FULL_TARGET} Full Mocks <i>+</i> {pyqs.length} PYQ Papers{subj.length > 0 && <> <i>+</i> {subj.length} Topic Tests</>}</p>
            <p className="pk-lead">{c.lead}</p>
            <ul className="pk-stats" aria-label="What you get">
              <li><b>{FULL_TARGET}</b><span>full mocks</span></li>
              <li><b>{pyqs.length}</b><span>PYQ papers · {perYear.map(([y, n]) => `${n} (${y})`).join(' + ')}</span></li>
              {subj.length > 0 && <li><b>{subj.length}</b><span>topic-wise tests</span></li>}
              {solved > 0 && <li><b>{nf(solved)}+</b><span>questions solved step by step</span></li>}
            </ul>
            <div className="pk-trust"><span><IShield size={14} /> Secure UPI payment</span><span><IZap size={14} /> Instant unlock</span><span><IGlobe size={14} /> ગુજરાતી + English</span><span><IAward size={14} /> All-India rank</span></div>
          </div>
          <aside className="pk-price" {...own}>
            <span className="pk-ribbon">Best for CCE 2.0</span>
            <I3D name="crown" size={64} />
            <div className="pk-amt"><b>₹{b.price}</b><span>/ 1 year</span></div>
            <p className="pk-per">That is about <b>₹{perTest} per test</b> — less than a cup of tea.</p>
            <ul className="pk-list">{b.perks.map((p) => <li key={p}><ICheck size={16} /> {p}</li>)}</ul>
            <CtaBtn big />
            {free && <Link className="btn btn-ghost btn-block" href={paperUrl(free)}><IPlay size={15} /> See a fully solved paper free</Link>}
            <p className="tiny muted pk-fine">Sign in with Google → pay by UPI → unlocked on your account at once, receipt by email. One-time payment, no auto-renewal.</p>
          </aside>
        </div>
      </section>

      <div className="wrap">
        {/* tests */}
        <section className="section card pad-lg" aria-labelledby="mock-h">
          <h2 id="mock-h" style={{ marginTop: 0 }} className="mk-h">CCE mock test 2026: {e.short} 2.0 full mock tests</h2>
          <ul className="mk-list">
            {full.map((m, i) => {
              const [head, focus] = m.title.split(/\s+[–-]\s+/, 2);
              const no = head.match(/(\d+)\s*$/)?.[1] ?? String(i + 1);
              return (
                <li key={m.slug}>
                  <Link href={mockUrl(m)} className="mk-row">
                    <span className="mk-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="stopwatch" size={40} />}<span className="mk-no">{no}</span></span>
                    <span className="mk-main">
                      <span className="mk-k">Mock test {no}</span>
                      <b className="mk-t">{focus || head}</b>
                      <span className="mk-meta"><span><IClock size={12} /> {m.minutes || 120} min</span><span>{mockSize(m)} Qs</span><span>−0.25</span></span>
                    </span>
                    <span className="mk-go">Start<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg></span>
                  </Link>
                </li>
              );
            })}
            {Array.from({ length: soon }, (_, i) => (
              <li key={`s${i}`}>
                <div className="mk-row is-soon">
                  <span className="mk-logo">{board ? <BoardLogo board={board} size={44} /> : <I3D name="stopwatch" size={40} />}<span className="mk-no">{fresh.length + i + 1}</span></span>
                  <span className="mk-main"><span className="mk-k">Mock test {fresh.length + i + 1}</span><b className="mk-t">Releasing soon</b><span className="mk-meta"><span>Free for pack owners</span></span></span>
                </div>
              </li>
            ))}
          </ul>
          <div className="tw-head">
            <h3>Topic-wise tests: CCE reasoning, maths, GK, English and Gujarati</h3>
            <p>Real CCE questions, one subject at a time — timed, with rank and solutions.</p>
          </div>
          <div className="tw-grid">
            {Object.entries(subjBy).map(([k, v]) => {
              const qn = v.reduce((a, m) => a + mockSize(m), 0);
              return (
                <section key={k} className="tw-card" aria-label={`${k} topic-wise tests`}>
                  <div className="tw-top">
                    <span className="tw-ic"><I3D name={subjIcon(k)} size={30} /></span>
                    <span className="tw-name"><b>{k}</b><small>{v.length} tests · {nf(qn)} questions</small></span>
                    <span className="tw-state" data-own-swap={`exam:${e.slug}`}>
                      <span className="own-off tw-lock"><ILock size={12} /> In pack</span>
                      <span className="own-on tw-open"><ICheck size={12} /> Open</span>
                    </span>
                  </div>
                  <ol className="tw-tests">
                    {v.map((m, i) => (
                      <li key={m.slug}><Link className="tw-t" href={mockUrl(m)} aria-label={`${k} test ${i + 1}`}><span>{m.shortTitle.match(/\d+$/)?.[0] ?? i + 1}</span></Link></li>
                    ))}
                  </ol>
                </section>
              );
            })}
            {sect.length > 0 && (
              <section className="tw-card" aria-label="Sectional tests">
                <div className="tw-top">
                  <span className="tw-ic"><I3D name="stopwatch" size={30} /></span>
                  <span className="tw-name"><b>Sectional tests</b><small>{sect.length} tests</small></span>
                </div>
                <div className="tw-list">{sect.map((m) => <Link key={m.slug} className="tw-pill" href={mockUrl(m)}>{m.shortTitle}</Link>)}</div>
              </section>
            )}
          </div>
        </section>

        {/* inside the pack */}
        <section className="section pk-sell" aria-labelledby="in-h">
          <div className="pk-sh"><h2 id="in-h">What's inside the {l.pack}</h2><p>Three ways to practise, one payment.</p></div>
          <div className="pk-grid3">
            <div className="pk-card">
              <I3D name="stopwatch" size={52} />
              <h3>{FULL_TARGET} full-length mock tests</h3>
              <p>150 questions · 120 minutes · −0.25 — the exact CCE 2026 pattern, built from the 40 shifts of 2026. Each mock has its own focus (latest pattern, reasoning power, Gujarat GK, topper's challenge…) with 30% easy, 50% moderate and 20% hard questions.</p>
              <p className="pk-meta"><b>{full.length} live now</b>{soon ? ` · ${soon} more releasing before the exam` : ''}</p>
            </div>
            <div className="pk-card">
              <I3D name="books" size={52} />
              <h3>{pyqs.length} PYQ papers ({yearsText})</h3>
              <p>Every CCE Prelims shift of 2026 and 2024 in the real exam screen. {solvedPapers.length} papers already have the complete step-by-step solution of every question — concept, method, shortcut, common mistake and memory trick — and the remaining {e.short} 2024 papers are being added every week at no extra cost. Real exam mode for all {pyqs.length} papers.</p>
              <p className="pk-meta"><b>{nf(solved)} solved questions</b> · of {nf(pyqQ)} PYQs · answers matched with the official keys</p>
            </div>
            <div className="pk-card">
              <I3D name="target" size={52} />
              <h3>{subj.length} topic-wise PYQ tests</h3>
              <p>Real CCE questions sorted by subject, so you fix one weak area at a time: {Object.entries(subjBy).map(([k, v]) => `${k} ${v.length}`).join(' · ')}.</p>
              <p className="pk-meta"><b>{nf(subjQ)} questions</b> · timed, with rank and solutions</p>
            </div>
          </div>
        </section>

        {/* free vs pack */}
        <section className="section card pad-lg pk-sell" aria-labelledby="cmp-h">
          <h2 id="cmp-h" style={{ marginTop: 0 }}>Free vs {l.pack}</h2>
          <div className="tbl-wrap">
            <table className="tbl cmp">
              <thead><tr><th scope="col" /><th scope="col">Free</th><th scope="col" className="us">{l.pack} · ₹{b.price}</th></tr></thead>
              <tbody>
                {([
                  ['PYQ questions & options', 'Yes', 'Yes'],
                  ['Correct answer + one-line reason (PYQ)', '1 sample paper', `All ${pyqs.length} papers`],
                  ['Full step-by-step PYQ solutions', `1 sample paper`, `${solvedPapers.length} papers now, more every week`],
                  ['Real exam mode (timed CBT) on PYQ papers', '1 sample paper', `All ${pyqs.length} papers (${yearsText})`],
                  [`${FULL_TARGET} full mock tests (2026 pattern)`, '—', 'All'],
                  [`${subj.length} topic-wise PYQ tests`, '—', 'All'],
                  ['All-India rank & weak-topic report', '—', 'Yes'],
                  ['Gujarati + English on every question', 'Yes', 'Yes'],
                ] as const).map(([k, a, p]) => <tr key={k}><th scope="row">{k}</th><td>{a}</td><td className="us">{p}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="row" style={{ gap: 10, marginTop: 14, flexWrap: 'wrap' }} {...own}><CtaBtn /></div>
        </section>

        {/* free sample */}
        {free && (
          <section className="section pk-sample pk-sell">
            <I3D name="gift" size={64} />
            <div className="grow">
              <h2 style={{ margin: 0 }}>Check the quality first — one paper is fully free</h2>
              <p className="muted" style={{ margin: '6px 0 0' }}>{free.title}: every question with the complete premium solution, and the real exam mode with rank.</p>
            </div>
            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <Link className="btn btn-primary" href={paperUrl(free)}>Open free paper</Link>
              <Link className="btn btn-ghost" href={`${paperUrl(free)}test/`} prefetch={false} rel="nofollow"><IPlay size={15} /> Take it as a test</Link>
            </div>
          </section>
        )}

        {/* how it works */}
        <section className="section pk-sell" aria-labelledby="how-h">
          <div className="pk-sh"><h2 id="how-h">Unlock in under a minute</h2></div>
          <ol className="pk-steps">
            <li><b>1</b><div><h3>Sign in with Google</h3><p>One tap. Your pack stays on this account on every phone and computer.</p></div></li>
            <li><b>2</b><div><h3>Pay ₹{b.price} by UPI</h3><p>Google Pay, PhonePe, Paytm, any UPI app — or card / net banking. Secured by Razorpay.</p></div></li>
            <li><b>3</b><div><h3>Start practising</h3><p>Everything unlocks instantly. A receipt reaches your email. Valid for 1 year, no auto-renewal.</p></div></li>
          </ol>
        </section>

        {/* pattern */}
        <section className="section card pad-lg" aria-labelledby="pat-h">
          <h2 id="pat-h" style={{ marginTop: 0 }}>GSSSB CCE Prelims exam pattern (2026)</h2>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th scope="col">Subject</th><th scope="col" className="num">Questions</th><th scope="col" className="num">Marks</th></tr></thead>
              <tbody>{c.pattern.map(([s, n]) => <tr key={s}><th scope="row">{s}</th><td className="num">{n}</td><td className="num">{n}</td></tr>)}
                <tr><th scope="row">Total · 120 minutes · −0.25 per wrong answer</th><td className="num"><b>150</b></td><td className="num"><b>150</b></td></tr></tbody>
            </table>
          </div>
          <p className="tiny muted">As in the CCE 2026 Prelims shifts. Always confirm in the latest GSSSB notification.</p>
        </section>

        {/* Gujarati */}
        <section className="section card pad-lg pk-sell" aria-labelledby="gu-h" lang="gu">
          <h2 id="gu-h" style={{ marginTop: 0 }}>{c.gu.h}</h2>
          {c.gu.p.map((t) => <p key={t}>✅ {t}</p>)}
          <div {...own}><CtaBtn label={`હમણાં અનલૉક કરો · ₹${b.price}`} /></div>
        </section>

        {/* PYQ papers: official logo rows, newest year open, 8 per year then "show all" */}
        <section className="section card pad-lg pq-sec" aria-labelledby="pyq-h">
          <h2 id="pyq-h" style={{ marginTop: 0 }}>{e.short} previous year papers with solutions</h2>
          <p className="muted small pk-sell-txt">Read any paper's questions free. Answers, full solutions and real exam mode open with the pack — {free ? `the ${free.shortTitle || free.title} paper is a full free sample` : 'one paper is a full free sample'}.</p>
          <p className="muted small pk-own-txt">Every paper below is open for you: full solutions and real exam mode with All-India rank.</p>
          {years.map((y) => {
            const list = pyqs.filter((p) => yearOf(p) === y);
            const row = (p: Paper) => (
              <li key={p.slug} className="pyr">
                <span className="pyr-logo">{board ? <BoardLogo board={board} size={40} /> : <I3D name="books" size={36} />}<em>{y}</em></span>
                <Link href={paperUrl(p)} className="pyr-main"><b className="pyr-t">{p.shortTitle || p.title}</b><span className="pyr-meta"><span>{questionsForPaper(p).length} Qs</span>{p.slug === free?.slug ? <span className="chip gold">Free</span> : isSolved(p) ? <span className="chip good">Solved</span> : <span>solutions coming</span>}</span></Link>
                <Link href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow" className="pyr-go" aria-label={`Attempt ${p.shortTitle || p.title} as a test`}><IPlay size={13} /> Test</Link>
              </li>
            );
            return (
              <details key={y} className="pk-year" open={y === years[0]}>
                <summary>{e.short} {y} · {list.length} papers · {list.filter(isSolved).length} fully solved</summary>
                <ul className="pyr-list">{list.slice(0, 8).map(row)}</ul>
                {list.length > 8 && (
                  <details className="pyr-more"><summary>Show all {list.length} papers of {y}</summary><ul className="pyr-list">{list.slice(8).map(row)}</ul></details>
                )}
              </details>
            );
          })}
        </section>

        {/* FAQ */}
        <section className="section card pad-lg faq" aria-labelledby="faq-h">
          <h2 id="faq-h" style={{ marginTop: 0 }}>Questions students ask</h2>
          {c.faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </section>

        {/* final CTA */}
        <section className="section pk-final pk-sell" {...own}>
          <I3D name="trophy" size={72} />
          <h2>Your CCE 2.0 selection starts today</h2>
          <p>{FULL_TARGET} full mocks · {pyqs.length} PYQ papers ({yearsText}) · {subj.length} topic tests · ₹{b.price} for 1 year</p>
          <CtaBtn big />
        </section>
      </div>

      <div className="buybar" {...own} data-own-variant="compact">
        <I3D name="crown" size={34} />
        <div className="grow"><b>{l.pack} · ₹{b.price}</b><div className="tiny muted">{tests}+ tests · 1 year · instant unlock</div></div>
        <button type="button" className="btn btn-gold" {...buy}>Unlock</button>
      </div>

      <JsonLd data={graph(breadcrumbLd(crumbs), faqLd(c.faqs), itemListLd(full.map((m) => ({ name: m.title, path: mockUrl(m) }))),
        ...seriesLd({
          name: `${l.pack} – ${e.name}`, description: c.desc, path, image: packImage(e), exam: e.short, languages: ['gu', 'en'],
          tests, updated: examUpdated(e.slug), offers: [{ price: b.price }],
        }))} />
    </div>
  );
}
