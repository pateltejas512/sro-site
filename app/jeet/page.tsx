import Link from '@/components/SmartLink';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import I3D from '@/components/I3D';
import { ICheck, IShield, ILock, IZap } from '@/components/Icons';
import { SITE } from '@/lib/site';
import { JEET_PLANS, FREE, saving } from '@/lib/plans';
import BoardLogo from '@/components/BoardLogo';
import { BOARDS, boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { papers, playable, questionsForPaper, getExam } from '@/lib/data';
import { meta, graph, breadcrumbLd, faqLd, offerLd, DEFAULT_PRODUCT_IMAGE, productIds } from '@/lib/seo';

export const metadata = meta({
  title: 'SRO Jeet – Every Previous Year Paper with Solutions, ₹349/year',
  description: 'SRO Jeet unlocks every previous year paper of every exam — answers, step-by-step solutions in Gujarati, Hindi & English, real exam mode with All-India rank and topic-wise paper analysis. ₹349 for a year (₹29/month), no auto-renewal. Mock test series are sold separately.',
  path: '/jeet/',
});

const FAQS = [
  { q: 'What is free and what needs SRO Jeet?', a: 'One full previous year paper of every exam is free — with every solution and real exam mode — so you can check the quality first. The answers, step-by-step solutions, real exam mode and topic-wise analysis of every other paper open with SRO Jeet. Mock test series are sold separately for each exam.' },
  { q: 'Which plan should I take?', a: 'Most students take 1 year: it is ₹29 a month, less than a third of the monthly plan, and covers the whole exam season including new papers added during the year.' },
  { q: 'Which exams does SRO Jeet cover?', a: `Every exam on ${SITE.name} — Railway, SSC, Engineering JE/AE, Banking, Police, Teaching and State exams. New previous year papers are included at no extra cost.` },
  { q: 'How do I pay?', a: 'Tap Get SRO Jeet, sign in with Google in one tap and pay with any UPI app (Google Pay, PhonePe, Paytm, BHIM), card or net banking. SRO Jeet unlocks the moment payment succeeds.' },
  { q: 'Which languages are the tests in?', a: 'English and Hindi, plus Gujarati for Gujarat state papers. Switch language on any question inside the test.' },
  { q: 'Does SRO Jeet renew automatically?', a: 'No. You pay once for the period you choose. When it ends, your attempts and analysis stay in your account and free features keep working.' },
];

const live = papers.filter(playable);
const qs = live.reduce((n, p) => n + questionsForPaper(p).length, 0);
/** Exams with solved papers, biggest first, with their board (for the logo wall). */
const exams = [...new Set(live.map((p) => p.examSlug))]
  .map((slug) => ({ e: getExam(slug)!, b: boardOfExam(slug) ?? getBoard(boardSlugFor({ slug, ...getExam(slug) }) ?? ''), n: live.filter((p) => p.examSlug === slug).length }))
  .filter((x) => x.e).sort((a, b) => b.n - a.n);

export default function JeetPage() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'SRO Jeet', path: '/jeet/' }];
  return (
    <div className="wrap has-buybar">
      <Breadcrumbs items={crumbs} />
      <section className="hero">
        <div className="hero-in">
          <div>
            <span className="eyebrow"><span className="live" /> Launch price · first 10,000 students</span>
            <h1>Every previous year paper. <em>One plan.</em></h1>
            <p className="lead">{live.length} solved papers and {qs.toLocaleString('en-IN')} questions from {exams.length} exams — answers, step-by-step solutions, real exam mode with All-India rank and topic-wise paper analysis. New papers are added free while your plan runs.</p>
            <div className="row">
              <button type="button" className="btn btn-gold btn-lg" data-checkout="jeet-yr"><IZap /> Get SRO Jeet · ₹349/year</button>
              <Link className="btn btn-glass btn-lg" href="#plans">See all plans</Link>
            </div>
            <div className="row tiny" style={{ marginTop: 12, color: '#3d4566', gap: 14 }}>
              <span className="row" style={{ gap: 6 }}><ILock size={14} /> Secure UPI payment</span>
              <span className="row" style={{ gap: 6 }}><IZap size={14} /> Unlocks instantly</span>
              <span className="row" style={{ gap: 6 }}><IShield size={14} /> No auto-renewal</span>
            </div>
            <div className="hero-stats">
              <div><I3D name="money" size={32} eager /><span><b>₹29</b><span>a month, billed yearly</span></span></div>
              <div><I3D name="medal" size={32} eager /><span><b>All-India rank</b><span>on every test</span></span></div>
              <div><I3D name="chart-up" size={32} eager /><span><b>Analysis</b><span>topic & marks wise</span></span></div>
              <div><I3D name="robot" size={32} eager /><span><b>Daily drill</b><span>from your mistakes</span></span></div>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <span className="halo" />
            <I3D name="crown" lg size={200} eager className="trophy" />
            <div className="float-card fc-1"><I3D name="medal" size={36} eager /><div><b>All-India rank</b><span>see where you stand</span></div></div>
            <div className="float-card fc-2"><I3D name="chart" size={36} eager /><div><b>Topper comparison</b><span>time & accuracy</span></div></div>
          </div>
        </div>
      </section>

      <section id="plans" className="section" aria-labelledby="plans-h" style={{ marginTop: 40, scrollMarginTop: 90 }}>
        <div className="sec-head"><div><h2 id="plans-h"><I3D name="ticket" size={30} /> Choose your plan</h2><p>Same SRO Jeet in every plan — only the length changes. Pay once with UPI, no auto-renewal.</p></div></div>
        <div className="jp-grid">
          {[...JEET_PLANS].reverse().map((p) => (
            <div key={p.id} className={`card jp${p.best ? ' best' : ''}`}>
              {p.best && <span className="jp-tag">Most students choose this</span>}
              <b className="jp-len">{p.short}</b>
              <div className="jp-price">₹{p.price}{p.was ? <s>₹{p.was}</s> : null}</div>
              <div className="jp-per">{p.per}</div>
              {saving(p) > 0 ? <span className="jp-save">Save {saving(p)}%</span> : <span className="jp-save muted">—</span>}
              <button type="button" className={`btn ${p.best ? 'btn-gold' : 'btn-soft'} btn-block`} data-checkout={p.id}>{p.best ? 'Get 1 year' : `Get ${p.short}`}</button>
            </div>
          ))}
        </div>
        <ul className="jp-yes">{JEET_PLANS[3].yes.map((f) => <li key={f}><ICheck size={15} /> {f}</li>)}</ul>
        <p className="small muted" style={{ marginTop: 8 }}>Free without a plan: {FREE.yes[0].toLowerCase()}.</p>
      </section>

      <section className="section" aria-labelledby="exams-h">
        <div className="sec-head"><div><h2 id="exams-h"><I3D name="books2" size={30} /> What you unlock</h2><p>Every paper below, with every new one we add.</p></div></div>
        <div className="jp-exams">
          {exams.map(({ e, b, n }) => (
            <Link key={e.slug} href={`/pyq/${e.slug}/`} className="card jp-ex">
              {b ? <BoardLogo board={b} size={40} /> : <I3D name="books2" size={40} />}
              <span className="grow"><b>{e.short}</b><small>{n} {n === 1 ? 'paper' : 'papers'}</small></span>
            </Link>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>Boards: {BOARDS.map((b) => b.short === 'Police' ? 'Gujarat Police' : b.short).join(' · ')}.</p>
      </section>

      <section className="section card pad-lg" aria-labelledby="how-h">
        <h2 id="how-h" className="row" style={{ gap: 10 }}><I3D name="rocket" size={30} /> Jeet in 30 seconds</h2>
        <div className="grid g3" style={{ marginTop: 12 }}>
          {[
            ['phone', '1. Tap Get SRO Jeet', 'Sign in with Google in one tap — no long sign-up form.'],
            ['money', '2. Pay with UPI', 'Google Pay, PhonePe, Paytm, BHIM, card or net banking.'],
            ['party', '3. Start ranking', 'Jeet unlocks instantly on phone and laptop.'],
          ].map(([i, t, d]) => (<div key={t} className="feat card" style={{ boxShadow: 'none' }}><I3D name={i} size={44} /><div><b>{t}</b><p>{d}</p></div></div>))}
        </div>
      </section>

      <section className="section" aria-labelledby="inside-h">
        <div className="sec-head"><div><h2 id="inside-h"><I3D name="gift" size={30} /> Everything inside SRO Jeet</h2><p>Everything here is about previous year papers — the questions boards actually ask.</p></div></div>
        <div className="grid g4">
          {[
            ['key', 'Every answer', 'Verified against the official final key of each paper.'],
            ['light-bulb', 'Step-by-step solutions', 'Method, shortcut, common mistake and memory trick for every question.'],
            ['stopwatch', 'Real exam mode', 'Every paper with timer, palette and negative marking — like the CBT.'],
            ['medal', 'All-India rank', 'Rank and percentile among everyone who took the same paper.'],
            ['chart-up', 'Paper analysis', 'How many marks came from each topic — know what to study first.'],
            ['speak', 'Your language', 'English, हिन्दी and ગુજરાતી — switch any time, even mid-test.'],
            ['chart', 'Topic-wise practice', 'Every PYQ sorted by chapter and topic for revision.'],
            ['sparkles', 'New papers free', 'Every paper we add during your plan is included.'],
          ].map(([i, t, d]) => (<div key={t} className="card feat"><I3D name={i} size={44} /><div><b>{t}</b><p>{d}</p></div></div>))}
        </div>
      </section>

      <section className="section card pad-lg faq" aria-labelledby="pfaq-h">
        <h2 id="pfaq-h" className="row" style={{ gap: 10 }}><I3D name="chat" size={30} /> SRO Jeet FAQs</h2>
        {FAQS.map((f) => (<details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>))}
      </section>

      <div className="buybar" data-own="jeet" data-own-variant="compact"><I3D name="crown" size={34} /><div className="grow"><b>SRO Jeet ₹349</b> <s className="muted small">₹499</s><div className="tiny muted">1 year · ₹29/month · every exam</div></div><button type="button" className="btn btn-primary" data-checkout="jeet-yr">Get SRO Jeet</button></div>
      <JsonLd data={graph(breadcrumbLd(crumbs), faqLd(FAQS), {
        '@type': 'Product', name: 'SRO Jeet', description: 'Every previous year paper of every exam with answers, full solutions, real exam mode and paper analysis.', brand: { '@type': 'Brand', name: SITE.name },
        image: DEFAULT_PRODUCT_IMAGE, url: `${SITE.url}/jeet/`, ...productIds('/jeet/'),
        offers: offerLd({ price: 349, url: `${SITE.url}/jeet/` }),
      })} />
    </div>
  );
}
