// /test-series/gujarat-police-lrd/ → વર્દીનો વટ 2027 (Gujarat Police LRD course, ₹799). Gujarati first, mobile first.
// What is inside comes from lib/lrdCourse.ts; mocks, PYQ papers and topic tests are counted from SRO Studio, so a test
// published in Studio shows as open on the next build. Every buy button opens the pack checkout (data-checkout="bundle");
// owners see "ખુલ્લો" / Start (data-own, components/owned.ts). Price charged = the server's (Code Snippet sro_packs).
import Link from './SmartLink';
import TrackExam from '@/components/TrackExam';
import Breadcrumbs from './Breadcrumbs';
import JsonLd from './JsonLd';
import I3D from './I3D';
import BoardLogo from './BoardLogo';
import ShareBar from './ShareBar';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { ICheck, ILock, IPlay, IClock, IZap, IShield, IAward } from './Icons';
import { papersForExam, questionsForPaper, paperUrl, mocksForExam, mockUrl, mockSize, SITE, examUpdated } from '@/lib/data';
import { lockOf, freePaperOf } from '@/lib/locks';
import { bundleById, seriesOf } from '@/lib/bundles';
import { meta, graph, breadcrumbLd, faqLd, itemListLd, seriesLd } from '@/lib/seo';
import { LRD, COURSE, LRD_PATTERN, LRD_FAQ, LRD_EN, type CourseItem } from '@/lib/lrdCourse';
import type { Paper, Exam } from '@/lib/types';

const PATH = `/test-series/${LRD.exam}/`;
const TITLE = 'Gujarat Police LRD Mock Test 2027 in Gujarati – 30 Mocks + PYQ';
const DESC = 'Gujarat Police LRD constable mock test 2027 in Gujarati: 30 full mocks in the new GPRB pattern, LRD papers 2012–2026 with solutions, Part A/B check. Mock 1 free.';

export function lrdMeta(e: Exam) {
  return meta({ title: TITLE, description: DESC, path: PATH, image: e.seriesImage });
}

const nf = (n: number) => n.toLocaleString('en-IN');
const STATUS: Record<CourseItem['status'], { label: string; cls: string }> = {
  live: { label: 'ચાલુ છે', cls: 'is-live' },
  soon: { label: 'ટૂંક સમયમાં', cls: 'is-soon' },
  examday: { label: 'પરીક્ષાના દિવસે', cls: 'is-day' },
};
const numOf = (slug: string) => Number(slug.match(/(\d+)$/)?.[1] || 0);

export default function LrdLanding({ e }: { e: Exam }) {
  const l = lockOf(e.slug)!;
  const b = bundleById(l.bundle)!;
  const buy = { 'data-checkout': 'bundle', 'data-direct': '1', 'data-bundle': b.id } as Record<string, string>;
  const own = { 'data-own': `exam:${e.slug}`, 'data-own-label': b.short } as Record<string, string>;
  const board = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
  const Logo = ({ size }: { size: number }) => (board ? <BoardLogo board={board} size={size} /> : <I3D name="police" size={size} />);

  const ms = mocksForExam(e.slug);
  const full = ms.filter((m) => seriesOf(e.slug, m.slug)?.id === 'full').sort((a, c) => numOf(a.slug) - numOf(c.slug));
  const topic = ms.filter((m) => seriesOf(e.slug, m.slug)?.id === 'subject');
  const freeMock = full.find((m) => !m.premium);
  const target = Math.max(LRD.fullTarget, full.length);
  const taken = new Set(full.map((m) => numOf(m.slug)));
  const soonNos = Array.from({ length: target }, (_, i) => i + 1).filter((n) => !taken.has(n)).slice(0, Math.max(0, target - full.length));

  const pyqs = papersForExam(e.slug).filter((p) => p.kind !== 'mock').slice().sort((a, c) => (c.heldOn || c.slug).localeCompare(a.heldOn || a.slug));
  const pyqQ = pyqs.reduce((s, p) => s + questionsForPaper(p).length, 0);
  const free = pyqs.find((p) => p.slug === freePaperOf(e.slug));
  // PSI papers in the same pack
  const psi = papersForExam(LRD.psiExam).filter((p) => p.kind !== 'mock').slice().sort((a, c) => (c.heldOn || c.slug).localeCompare(a.heldOn || a.slug));
  const psiQ = psi.reduce((s, p) => s + questionsForPaper(p).length, 0);
  const psiFree = freePaperOf(LRD.psiExam);
  const papersN = pyqs.length + psi.length;
  const yrs = pyqs.map((p) => p.year).filter(Boolean);
  const span = yrs.length ? `${Math.min(...yrs)}–${Math.max(...yrs)}` : '';
  const perMock = Math.round(b.price / target);

  // live counts into the course list
  const items = COURSE.filter((it) => it.id !== 'psi' || psi.length).map((it) => {
    if (it.id === 'psi') return { ...it, title: `Gujarat Police PSI ના ${psi.length} જૂના પેપર, ઉકેલ સાથે`, meta: `${psi.map((p) => p.year).join(', ')} · ${nf(psiQ)} પ્રશ્ન`, href: '#psi' };
    if (it.id === 'mocks') return { ...it, meta: `${full.length} ખુલ્લા · ${target - full.length > 0 ? `${target - full.length} ટૂંક સમયમાં` : 'બધા ખુલ્લા'}`, href: '#mocks' };
    if (it.id === 'pyq') return { ...it, title: `LRD ના ${pyqs.length} જૂના પેપર, સંપૂર્ણ ઉકેલ સાથે`, meta: `${span} · ${nf(pyqQ)} પ્રશ્ન`, href: '#pyq' };
    if (it.id === 'topic' && topic.length) return { ...it, status: 'live' as const, meta: `${topic.length} ટેસ્ટ ખુલ્લા` };
    return it;
  });

  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Test Series', path: '/test-series/' }, { name: 'Gujarat Police LRD Mock Test', path: PATH }];
  const Cta = ({ big = false, label = `${b.short} · ₹${b.price} માં જોડાઓ` }: { big?: boolean; label?: string }) => (
    <button type="button" className={`btn btn-gold ${big ? 'btn-lg btn-block' : ''}`} {...buy}><ILock size={16} /> {label}</button>
  );

  return (
    <div className="pk lrd" data-own-page={`exam:${e.slug}`}>
      <div className="wrap"><TrackExam exam={e.slug} /><Breadcrumbs items={crumbs} /></div>

      {/* hero */}
      <section className="pk-hero lrd-hero" lang="gu">
        <div className="wrap pk-hero-in">
          <div className="pk-hero-copy">
            <div className="lrd-brand">
              <span className="lrd-logo"><Logo size={56} /></span>
              <span className="pk-kicker"><IZap size={14} /> GPRB · LRD 2027 · નવી પદ્ધતિ</span>
            </div>
            <h1><span className="lrd-name">{LRD.name}</span><span className="lrd-sub" lang="en">Gujarat Police LRD Constable Mock Test Series 2027</span></h1>
            <p className="pk-big">{target} ફુલ મોક <i>+</i> {papersN} જૂના પેપર <i>+</i> સંપૂર્ણ ગુજરાતી ઉકેલ</p>
            <p className="pk-lead">લોકરક્ષક લેખિત પરીક્ષાની સત્તાવાર પદ્ધતિ (ભાગ A + ભાગ B, 200 પ્રશ્ન, 3 કલાક, −0.25 અને વિકલ્પ E) મુજબ બનેલો આખો કોર્સ — મોક, જૂના પેપર, ઉકેલ અને રેન્ક એક જ જગ્યાએ.</p>
            <ul className="pk-stats" aria-label="કોર્સમાં">
              <li><b>{full.length}<small>/{target}</small></b><span>ફુલ મોક ખુલ્લા</span></li>
              <li><b>{papersN}</b><span>{psi.length ? `જૂના પેપર (LRD ${pyqs.length} + PSI ${psi.length})` : `જૂના પેપર (${span})`}</span></li>
              <li><b>{nf(pyqQ + psiQ + full.reduce((s, m) => s + mockSize(m), 0))}+</b><span>પ્રશ્ન ઉકેલ સાથે</span></li>
              <li><b>200<small> પ્રશ્ન</small></b><span>દરેક મોક · 180 મિનિટ</span></li>
            </ul>
            <div className="pk-trust"><span><IShield size={14} /> સુરક્ષિત UPI પેમેન્ટ</span><span><IZap size={14} /> તરત અનલૉક</span><span><IAward size={14} /> રેન્ક + ભાગ A/B ચેક</span></div>
          </div>
          <aside className="pk-price" id="price" {...own}>
            <span className="pk-ribbon">LRD 2027 માટે</span>
            <I3D name="police" size={64} />
            <b className="lrd-pname">{b.short}</b>
            <div className="pk-amt"><b>₹{b.price}</b><span>/ 1 વર્ષ</span></div>
            <p className="pk-per">એક ફુલ મોક આશરે <b>₹{perMock}</b> — ઉપરાંત બધા જૂના પેપર ઉકેલ સાથે અને નવી સુવિધા એ જ પેકમાં.</p>
            <ul className="pk-list">{b.perks.map((p) => <li key={p}><ICheck size={16} /> {p}</li>)}</ul>
            <Cta big label={`હમણાં જોડાઓ · ₹${b.price}`} />
            {freeMock && <Link className="btn btn-ghost btn-block" href={mockUrl(freeMock)}><IPlay size={15} /> મોક ટેસ્ટ 1 ફ્રીમાં આપો</Link>}
            <p className="tiny muted pk-fine">Google થી સાઇન ઇન → UPI થી ચુકવણી → તરત તમારા એકાઉન્ટ પર ખુલે, ઈમેલ પર રસીદ. એક વખતની ચુકવણી, ઓટો-રીન્યુઅલ નહીં.</p>
          </aside>
        </div>
      </section>

      <div className="wrap" lang="gu">
        <ShareBar path={PATH} text={`${LRD.name} – Gujarat Police LRD 2027 મોક ટેસ્ટ સીરિઝ ગુજરાતીમાં. મોક ટેસ્ટ 1 ફ્રી:`} />

        {/* what is inside */}
        <section className="section" aria-labelledby="in-h">
          <div className="pk-sh"><h2 id="in-h">કોર્સમાં શું શું મળશે</h2><p>જે ચાલુ છે તે અત્યારે જ ખુલે; “ટૂંક સમયમાં” વાળી સુવિધા તૈયાર થતાં આ જ પેકમાં વધારાના પૈસા વગર ઉમેરાશે.</p></div>
          <ul className="lrd-grid">
            {items.map((it) => {
              const st = STATUS[it.status];
              const body = (
                <>
                  <span className="lrd-ic"><I3D name={it.icon} size={40} /></span>
                  <span className="lrd-t">
                    <span className={`lrd-st ${st.cls}`}>{st.label}{it.free ? ' · બધા માટે ફ્રી' : ''}</span>
                    <b>{it.title}</b>
                    <span className="lrd-x">{it.text}</span>
                    {'meta' in it && it.meta ? <span className="lrd-m">{it.meta as string}</span> : null}
                  </span>
                </>
              );
              return <li key={it.id} className={`lrd-item ${st.cls}`}>{it.href?.startsWith('/books/') ? <a href={it.href} rel="nofollow" className="lrd-in">{body}</a> : it.href && it.status === 'live' ? <Link href={it.href} className="lrd-in">{body}</Link> : <div className="lrd-in">{body}</div>}</li>;
            })}
          </ul>
        </section>

        {/* mocks */}
        <section className="section card pad-lg" id="mocks" aria-labelledby="mock-h">
          <h2 id="mock-h" style={{ marginTop: 0 }} className="mk-h">LRD 2027 ફુલ મોક ટેસ્ટ <span className="muted" style={{ fontWeight: 600, fontSize: '.9rem' }}>· {full.length} ખુલ્લા, {target - full.length} ટૂંક સમયમાં</span></h2>
          <p className="muted small" style={{ margin: '0 0 12px' }}>દરેક મોક: 200 પ્રશ્ન · 180 મિનિટ · −0.25 અને વિકલ્પ E · ભાગ A/B ગુણ સત્તાવાર પદ્ધતિ મુજબ · 30% સરળ, 50% મધ્યમ, 20% અઘરા.</p>
          <ul className="mk-list">
            {full.map((m) => {
              const no = numOf(m.slug);
              return (
                <li key={m.slug}>
                  <Link href={mockUrl(m)} className="mk-row">
                    <span className="mk-logo"><Logo size={44} /><span className="mk-no">{no}</span></span>
                    <span className="mk-main">
                      <span className="mk-k">મોક ટેસ્ટ {no}</span>
                      <b className="mk-t">LRD 2027 નવી પદ્ધતિ · ફુલ પેપર</b>
                      <span className="mk-meta"><span><IClock size={12} /> {m.minutes || 180} મિનિટ</span><span>{mockSize(m)} પ્રશ્ન</span><span>−0.25</span>
                        {m.premium ? <span className="lrd-own" data-own-swap={`exam:${e.slug}`}><span className="own-off chip">પેકમાં</span><span className="own-on chip lrd-open">ખુલ્લો</span></span> : <span className="chip gold">ફ્રી</span>}
                      </span>
                    </span>
                    <span className="mk-go">{m.premium ? 'જુઓ' : 'શરૂ કરો'}<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg></span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {soonNos.length > 0 && (
            <div className="lrd-soon" aria-label="આવનારા મોક ટેસ્ટ">
              <p><b>ટૂંક સમયમાં:</b> મોક ટેસ્ટ {soonNos[0]}–{soonNos[soonNos.length - 1]} · દર અઠવાડિયે નવા ઉમેરાશે અને પેક લેનારને આપોઆપ ખુલશે</p>
              <ol>{soonNos.map((no) => <li key={no}>{no}</li>)}</ol>
            </div>
          )}
        </section>

        {/* pattern */}
        <section className="section card pad-lg" aria-labelledby="pat-h">
          <h2 id="pat-h" style={{ marginTop: 0 }}>LRD 2027 લેખિત પરીક્ષા પદ્ધતિ</h2>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th scope="col">ભાગ</th><th scope="col">વિષય</th><th scope="col" className="num">ગુણ</th></tr></thead>
              <tbody>
                {LRD_PATTERN.map((r) => <tr key={r.subject}><td>{r.part}</td><th scope="row">{r.subject}</th><td className="num">{r.marks}</td></tr>)}
                <tr><td /><th scope="row">કુલ · 200 પ્રશ્ન · 3 કલાક · OMR</th><td className="num"><b>200</b></td></tr>
              </tbody>
            </table>
          </div>
          <ul className="lrd-rules">
            <li>ખોટો જવાબ, કોરો છોડેલ પ્રશ્ન, એકથી વધુ વિકલ્પ કે વ્હાઇટ ઇન્ક પર <b>0.25 ગુણ કપાય</b>.</li>
            <li>જવાબ ન આવડે તો <b>વિકલ્પ E</b> (Not attempted) પસંદ કરો — 0 ગુણ, કપાત નહીં.</li>
            <li>ભાગ A અને ભાગ B <b>દરેકમાં અલગથી ઓછામાં ઓછા 40%</b> ગુણ ફરજિયાત; મેરિટ કુલ 200 ગુણ પર.</li>
          </ul>
          <p className="tiny muted">GPRB ની 2026-27 ભરતી જાહેરાત મુજબ. સત્તાવાર જાહેરાત જરૂર તપાસો.</p>
        </section>

        {/* free vs pack */}
        <section className="section card pad-lg pk-sell" aria-labelledby="cmp-h">
          <h2 id="cmp-h" style={{ marginTop: 0 }}>ફ્રી અને {b.short}</h2>
          <div className="tbl-wrap">
            <table className="tbl cmp">
              <thead><tr><th scope="col" /><th scope="col">ફ્રી</th><th scope="col" className="us">₹{b.price}</th></tr></thead>
              <tbody>
                {([
                  ['ફુલ મોક ટેસ્ટ', freeMock ? 'મોક 1' : '—', `બધા ${target}`],
                  ['જૂના પેપરના પ્રશ્ન અને વિકલ્પ', 'બધા', 'બધા'],
                  ['જૂના પેપરના જવાબ અને સંપૂર્ણ ઉકેલ', free ? `${free.year} નું પેપર` : '—', `બધા ${papersN} પેપર`],
                  ['રીયલ એક્ઝામ મોડ, રેન્ક, ભાગ A/B 40% ચેક', '1 મોક + 1 પેપર', 'દરેક ટેસ્ટ'],
                  ['વિષયવાર ટેસ્ટ, નોટ્સ, 150 દિવસનો પ્લાન, દર અઠવાડિયે કરંટ અફેર્સ', '—', 'તૈયાર થતાં ઉમેરાશે'],
                  ['દર રવિવારે મહામોક અને શારીરિક કસોટી ગાઇડ', 'ટૂંક સમયમાં · ફ્રી', 'ટૂંક સમયમાં · ફ્રી'],
                ] as const).map(([k, a, p]) => <tr key={k}><th scope="row">{k}</th><td>{a}</td><td className="us">{p}</td></tr>)}
              </tbody>
            </table>
          </div>
          <div className="row" style={{ gap: 10, marginTop: 14, flexWrap: 'wrap' }} {...own}><Cta /></div>
        </section>

        {/* previous papers: plain rows, the free one is a normal row with a tag */}
        <section className="section card pad-lg" id="pyq" aria-labelledby="pyq-h">
          <h2 id="pyq-h" style={{ marginTop: 0 }}>LRD જૂના પેપર ({span})</h2>
          <p className="muted small pk-sell-txt">દરેક પેપરના પ્રશ્ન ફ્રીમાં વાંચો. જવાબ, સંપૂર્ણ ઉકેલ અને રીયલ એક્ઝામ મોડ પેકમાં{free ? ` — ${free.year} નું પેપર આખું ફ્રી છે` : ''}.</p>
          <p className="muted small pk-own-txt">નીચેના બધા પેપર તમારા માટે ખુલ્લા છે: સંપૂર્ણ ઉકેલ અને રીયલ એક્ઝામ મોડ.</p>
          <ul className="pyr-list">
            {pyqs.map((p: Paper) => (
              <li key={p.slug} className="pyr">
                <span className="pyr-logo"><Logo size={40} /><em>{p.year}</em></span>
                <Link href={paperUrl(p)} className="pyr-main"><b className="pyr-t">LRD {p.shortTitle || p.title}</b><span className="pyr-meta"><span>{questionsForPaper(p).length} પ્રશ્ન</span>{p.slug === free?.slug ? <span className="chip gold">ફ્રી · ઉકેલ સાથે</span> : <span className="chip" data-own-swap={`exam:${e.slug}`}><span className="own-off">ઉકેલ પેકમાં</span><span className="own-on">ઉકેલ ખુલ્લો</span></span>}</span></Link>
                <Link href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow" className="pyr-go" aria-label={`${p.title} ટેસ્ટ તરીકે આપો`}><IPlay size={13} /> ટેસ્ટ</Link>
              </li>
            ))}
          </ul>
          {psi.length > 0 && <>
            <h3 id="psi" style={{ margin: '22px 0 8px' }}>PSI ના જૂના પેપર, આ જ પેકમાં</h3>
            <ul className="pyr-list">
              {psi.map((p: Paper) => (
                <li key={p.slug} className="pyr">
                  <span className="pyr-logo"><Logo size={40} /><em>{p.year}</em></span>
                  <Link href={paperUrl(p)} className="pyr-main"><b className="pyr-t">PSI {p.shortTitle || p.title}</b><span className="pyr-meta"><span>{questionsForPaper(p).length} પ્રશ્ન</span>{p.slug === psiFree ? <span className="chip gold">ફ્રી · ઉકેલ સાથે</span> : <span className="chip" data-own-swap={`exam:${e.slug}`}><span className="own-off">ઉકેલ પેકમાં</span><span className="own-on">ઉકેલ ખુલ્લો</span></span>}</span></Link>
                  <Link href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow" className="pyr-go" aria-label={`${p.title} ટેસ્ટ તરીકે આપો`}><IPlay size={13} /> ટેસ્ટ</Link>
                </li>
              ))}
            </ul>
          </>}
        </section>

        {/* how to buy */}
        <section className="section pk-sell" aria-labelledby="how-h">
          <div className="pk-sh"><h2 id="how-h">1 મિનિટમાં જોડાઓ</h2></div>
          <ol className="pk-steps">
            <li><b>1</b><div><h3>Google થી સાઇન ઇન</h3><p>એક ટેપ. પેક આ એકાઉન્ટ પર દરેક ફોન અને કમ્પ્યુટરમાં ખુલે.</p></div></li>
            <li><b>2</b><div><h3>₹{b.price} UPI થી ચૂકવો</h3><p>Google Pay, PhonePe, Paytm કે કોઈ પણ UPI એપ — અથવા કાર્ડ / નેટ બેંકિંગ. Razorpay થી સુરક્ષિત.</p></div></li>
            <li><b>3</b><div><h3>તૈયારી શરૂ</h3><p>બધું તરત ખુલે, ઈમેલ પર રસીદ આવે. 1 વર્ષ માટે, ઓટો-રીન્યુઅલ નહીં.</p></div></li>
          </ol>
        </section>

        {/* English: the course in English for English searches (all LRD searches in Search Console are English) */}
        <section className="section card pad-lg faq lrd-en" aria-labelledby="en-h" lang="en">
          <h2 id="en-h" style={{ marginTop: 0 }}>{LRD_EN.h}</h2>
          {LRD_EN.p.map((t) => <p key={t.slice(0, 30)}>{t}</p>)}
          <h3>Gujarat Police LRD mock test – FAQs</h3>
          {LRD_EN.faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </section>

        {/* FAQ */}
        <section className="section card pad-lg faq" aria-labelledby="faq-h">
          <h2 id="faq-h" style={{ marginTop: 0 }}>વિદ્યાર્થીઓના પ્રશ્ન</h2>
          {LRD_FAQ.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </section>

        {/* final CTA */}
        <section className="section pk-final pk-sell" {...own}>
          <I3D name="trophy" size={72} />
          <h2>વર્દી પહેરવાની તૈયારી આજથી</h2>
          <p>{target} ફુલ મોક · {papersN} જૂના પેપર ઉકેલ સાથે · ભાગ A/B 40% ચેક · ₹{b.price} માં 1 વર્ષ</p>
          <Cta big label={`${b.short} · ₹${b.price}`} />
        </section>
      </div>

      <div className="buybar" {...own} data-own-variant="compact">
        <I3D name="police" size={34} />
        <div className="grow"><b>{LRD.name} · ₹{b.price}</b><div className="tiny muted">{target} મોક + {papersN} પેપર · 1 વર્ષ · તરત અનલૉક</div></div>
        <button type="button" className="btn btn-gold" {...buy}>જોડાઓ</button>
      </div>

      <JsonLd data={graph(breadcrumbLd(crumbs), faqLd([...LRD_EN.faqs, ...LRD_FAQ]), itemListLd(full.map((m) => ({ name: m.title, path: mockUrl(m) }))),
        ...seriesLd({
          name: `${LRD.name} – Gujarat Police LRD Mock Test Series 2027`, description: DESC, path: PATH, image: e.seriesImage, exam: e.short, languages: ['gu', 'en'],
          tests: full.length + papersN + topic.length, updated: examUpdated(e.slug), offers: [{ price: b.price }],
        }))} />
    </div>
  );
}
