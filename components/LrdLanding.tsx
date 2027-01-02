// /test-series/gujarat-police-lrd/ → વર્દીનો વટ 2027 (Gujarat Police LRD course, ₹799). Gujarati first, mobile first.
// What is inside comes from lib/lrdCourse.ts; mocks, PYQ papers and topic tests are counted from SRO Studio, so a test
// published in Studio shows as open on the next build. Every buy button opens the pack checkout (data-checkout="bundle");
// owners see "ખુલ્લો" / Start (data-own, components/owned.ts). Price charged = the server's (Code Snippet sro_packs).
import Link from './SmartLink';
import TrackExam from '@/components/TrackExam';
import Breadcrumbs from './Breadcrumbs';
import JsonLd from './JsonLd';
import PackPrice, { OfferText } from './PackPrice';
import LrdPlan from './LrdPlan';
import LrdBooks, { BOOK_CH } from './LrdBooks';
import I3D from './I3D';
import BoardLogo from './BoardLogo';
import ShareBar from './ShareBar';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { ICheck, ILock, IPlay, IClock } from './Icons';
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
  const image = '/share/lrd/vat-gu.jpg';
  const m = meta({ title: TITLE, description: DESC, path: PATH, image });
  return { ...m, openGraph: { ...m.openGraph, images: [{ url: SITE.url + image, width: 1200, height: 630, alt: TITLE }] } };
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

  // live counts into the course list
  const items = COURSE.filter((it) => it.id !== 'psi' || psi.length).map((it) => {
    if (it.id === 'psi') return { ...it, title: `Gujarat Police PSI ના ${psi.length} જૂના પેપર, ઉકેલ સાથે`, meta: `${psi.map((p) => p.year).join(', ')} · ${nf(psiQ)} પ્રશ્ન`, href: '#psi' };
    if (it.id === 'mocks') return { ...it, meta: `${full.length} ખુલ્લા · ${target - full.length > 0 ? `${target - full.length} ટૂંક સમયમાં` : 'બધા ખુલ્લા'}`, href: '#mocks' };
    if (it.id === 'pyq') return { ...it, title: `LRD ના ${pyqs.length} જૂના પેપર, સંપૂર્ણ ઉકેલ સાથે`, meta: `${span} · ${nf(pyqQ)} પ્રશ્ન`, href: '#pyq' };
    if (it.id === 'topic' && topic.length) return { ...it, status: 'live' as const, meta: `${topic.length} ટેસ્ટ ખુલ્લા` };
    return it;
  });

  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Test Series', path: '/test-series/' }, { name: 'Gujarat Police LRD Mock Test', path: PATH }];
  const Cta = ({ big = false, label = 'વર્દીનો વટ શરૂ કરો' }: { big?: boolean; label?: string }) => (
    <button type="button" className={`btn btn-gold ${big ? 'btn-lg btn-block' : ''}`} {...buy}><ILock size={16} /> {label} · <PackPrice id={b.id} /></button>
  );
  const liveItems = items.filter((it) => it.status === 'live');
  const nextItems = items.filter((it) => it.status !== 'live');

  return (
    <div className="pk lrd" data-own-page={`exam:${e.slug}`}>
      <div className="wrap"><TrackExam exam={e.slug} /><Breadcrumbs items={crumbs} /></div>

      {/* hero */}
      <section className="vg" lang="gu">
        <style>{`
          .vg{background:white;color:#0b2047;border-bottom:1px solid #e1e7f1;padding:clamp(14px,3vw,36px) 0}
          .vg .vg-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:32px;align-items:center}
          .vg .vg-brand{display:flex;align-items:center;gap:7px;font:bold clamp(13px,2vw,18px) Arial,sans-serif}
          .vg-brand img{width:1.8em;height:1.8em;border-radius:6px}
          .vg-brand i{height:1.15em;width:1px;background:#bbc6db;margin:0 5px}
          .vg h1{margin:22px 0 12px;letter-spacing:0;color:#10265a;font-size:clamp(31px,4.1vw,56px);font-weight:800;line-height:1.25}
          .vg h1 span{display:block;color:#164fc4;font-size:.62em;line-height:1.4}
          .vg .vg-intro{font-size:clamp(17px,1.7vw,21px);line-height:1.52;font-weight:600;color:#324568;margin:0 0 16px}
          .vg ul{padding:0;margin:0;list-style:none;display:grid;gap:10px}
          .vg li{display:flex;align-items:flex-start;gap:10px;line-height:1.48;font-size:clamp(16px,1.42vw,19px)}
          .vg li svg{flex:none;color:#087559;margin-top:3px}
          .vg .vg-soon{background:#edf9f6;color:#064c42;padding:15px 17px;border-radius:14px;margin-top:18px;font-size:16px;line-height:1.55}
          .vg-soon b{display:block;font-size:17px;margin-bottom:4px}
          .vg .vg-photo{display:block;width:100%;height:auto;aspect-ratio:1.38;object-fit:cover;object-position:80% 23%;border-radius:20px 20px 0 0}
          .vg .vg-deal{background:#0b2050;color:white;text-align:center;padding:20px;border-radius:0 0 20px 20px}
          .vg .vg-offer{color:#ffdb79;font-size:18px;font-weight:750;line-height:1.45}
          .vg .vg-price{display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0;font-size:18px;flex-wrap:wrap}
          .vg-price strong{font-size:44px;line-height:1.25;color:white}
          .vg-price s{font-size:23px;color:#d4ddf7;text-decoration-color:#ff8080;text-decoration-thickness:3px}
          .vg .vg-buy{background:#ffcd34;color:#081b44;display:block;width:100%;border:0;border-radius:12px;font-size:22px;font-weight:800;line-height:1.4;padding:12px;cursor:pointer;margin:12px 0}
          .vg-buy:hover{filter:brightness(1.08)}
          .vg .vg-free{display:inline-flex;align-items:center;gap:7px;min-height:44px;color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:4px}
          .vg .vg-fine{font-size:14px;color:#d8e3ff;line-height:1.5}
          .vg :focus-visible{outline:3px solid #59cafa;outline-offset:3px}
          @media(max-width:800px){
            .vg .vg-grid{grid-template-columns:minmax(0,1fr);gap:0;max-width:570px}
            .vg .vg-side,.vg .vg-copy{display:contents}
            .vg .vg-brand{order:-4}
            .vg h1{order:-3}
            .vg .vg-photo{order:-2}
            .vg .vg-deal{order:-1}
            .vg .vg-intro{margin-top:18px}
            .vg .vg-offer{font-size:16px;text-wrap:balance}
            .vg .vg-price{gap:8px}
            .vg .vg-price strong{font-size:36px}
            .vg .vg-photo{aspect-ratio:1.85;object-position:75% 21%;border-radius:15px 15px 0 0}
            .vg h1{margin:14px 0 6px}
            .vg .vg-deal{margin-top:0;border-radius:0 0 16px 16px;padding:14px 10px}
            .vg ul{gap:7px}
            .vg .vg-soon{margin-top:12px;padding:12px}
          }
        `}</style>
        <div className="wrap vg-grid">
          <div className="vg-copy">
            <div className="vg-brand" lang="en"><img src="/brand-mark.webp" alt="" width={34} height={34} />SarkariResultOut<i /><img src="/share/lrd/mockexam.webp" width={34} height={34} alt="" />MockExam</div>
            <h1><span>ગુજરાત પોલીસ LRD 2027</span>વર્દીનો વટ</h1>
            <p className="vg-intro">150 દિવસનો અભ્યાસ પ્લાન · રોજ શું વાંચવું, કઈ ટેસ્ટ આપવી અને ક્યારે રિવિઝન કરવું તે જાણો.</p>
            <ul>
              <li><ICheck size={19} /><span><b>9 વિષયનાં ડિજિટલ પુસ્તકો</b> · {BOOK_CH} પ્રકરણો અને 5,700થી વધુ પ્રશ્નો</span></li>
              <li><ICheck size={19} /><span><b>{full.length} ફુલ મોક ટેસ્ટ</b> · દરેકમાં 200 પ્રશ્નો, સમય 3 કલાક</span></li>
              <li><ICheck size={19} /><span><b>{papersN} જૂનાં પેપર</b> · LRDનાં {pyqs.length} અને PSIનાં {psi.length}, ગુજરાતીમાં વિગતવાર ઉકેલ સાથે</span></li>
              <li><ICheck size={19} /><span><b>દરેક ટેસ્ટ પછી</b> તમારી રૅન્ક, ભાગ A અને Bના ગુણ અને કયા વિષયમાં વધુ મહેનત કરવી તેનો રિપોર્ટ</span></li>
              <li><ICheck size={19} /><span><b>છેલ્લા 30 દિવસનો ક્રૅશ કોર્સ</b> · રિવિઝન અને મોક ટેસ્ટ</span></li>
            </ul>
            <div className="vg-soon"><b>ટૂંક સમયમાં · વધારાની ફી વગર</b>
              <strong>દર અઠવાડિયે કરંટ અફેર્સની PDF અને ટેસ્ટ</strong> · ગુજરાત અને ભારતની મહત્ત્વની ઘટનાઓ પર આધારિત પ્રશ્નો.<br />સાથે વિષયવાર અને પ્રકરણવાર ટેસ્ટ, ભાગ A અને Bની અલગ ટેસ્ટ અને રિવિઝન નોટ્સની PDF.
            </div>
          </div>
          <div className="vg-side">
            <img className="vg-photo" src="/share/lrd/vat-officers.webp" width={1000} height={1000} fetchPriority="high" alt="ગુજરાત પોલીસના ગણવેશમાં બે યુવાનો" />
            <aside id="price" className="vg-deal" {...own}>
              <OfferText id={b.id} on={<div className="vg-offer">પ્રથમ {b.offer?.seats} વિદ્યાર્થીઓ માટે ₹{b.price - (b.offer?.price ?? b.price)}ની બચત</div>} />
              <div className="vg-price"><OfferText id={b.id} on={<s>₹{b.price}</s>} /><strong><PackPrice id={b.id} was={false} /></strong><span>એક વર્ષ માટે</span></div>
              <button type="button" className="vg-buy" {...buy}>હમણાં ખરીદો →</button>
              <div className="vg-fine">એક જ વાર ચુકવણી · ઑટો-રિન્યૂઅલ નહીં</div>
              {freeMock && <Link className="vg-free" href={mockUrl(freeMock)}><IPlay size={16} /> પહેલાં એક મોક ટેસ્ટ મફત આપો</Link>}
              <Link className="vg-free" href="/merit-check/lrd/"><ICheck size={16} /> 25 પ્રશ્નમાં કટ⁠-⁠ઓફ સાથે સરખાવો, ફ્રી</Link>
            </aside>
          </div>
        </div>
      </section>


      <div className="wrap" lang="gu">
        <ShareBar path={PATH} text={`${LRD.name} – Gujarat Police LRD 2027 મોક ટેસ્ટ સીરિઝ ગુજરાતીમાં. મોક ટેસ્ટ 1 ફ્રી:`} />

        <LrdBooks />

        {/* the week */}
        <section className="section lw" aria-labelledby="wk-h">
          <div className="pk-sh"><h2 id="wk-h">તમારે ફક્ત તૈયારી કરવાની, ગોઠવણ અમારી</h2></div>
          <ol className="lw-list">
            <li><I3D name="calendar" size={52} /><div><em>સોમથી શનિ</em><b>આજનું કામ લખેલું તૈયાર</b><p>ભાગ A અને ભાગ B નું એક-એક પ્રકરણ, પછી તેની ટેસ્ટ અને યાદ કાર્ડ. રોજ 2.5 થી 3 કલાક.</p></div></li>
            <li><I3D name="trophy" size={52} /><div><em>દર રવિવારે <i>આવી રહ્યું છે</i></em><b>મહામોક, આખા ગુજરાત સાથે</b><p>એક જ સમયે 200 પ્રશ્નનું પેપર અને તમારો રેન્ક. ત્યાં સુધી 30 ફુલ મોક આજથી જ ખુલ્લા છે.</p></div></li>
            <li><I3D name="newspaper" size={52} /><div><em>દર અઠવાડિયે <i>આવી રહ્યું છે</i></em><b>કરંટ અફેર્સ PDF અને ટેસ્ટ</b><p>ગુજરાત અને ભારતના કામના બનાવ જ, પરીક્ષાના પ્રશ્ન સાથે.</p></div></li>
            <li><I3D name="alarm" size={52} /><div><em>છેલ્લા 30 દિવસ</em><b>ક્રૅશ પ્લાન</b><p>22 ફુલ મોક અને {BOOK_CH} પ્રકરણનું “એક નજરમાં” રિવિઝન. <a href="#plan">આખો પ્લાન જુઓ</a></p></div></li>
          </ol>
          <div className="lw-cta" {...own}><Cta big label="હમણાં ખરીદો" /></div>
        </section>

        {/* what is inside */}
        <section className="section" aria-labelledby="in-h">
          <div className="pk-sh"><h2 id="in-h">કોર્સમાં શું શું મળશે</h2></div>
          {([['આજે જોડાઓ, આજે જ ખુલે', liveItems], ['હવે આવી રહ્યું છે, આ જ પેકમાં વધારાના પૈસા વગર', nextItems]] as const).map(([head, list]) => <div key={head} className="lrd-part"><h3>{head}</h3>
          <ul className="lrd-grid">
            {list.map((it) => {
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
          </ul></div>)}
        </section>

        {/* 150-day plan */}
        <section className="section card pad-lg" id="plan" aria-labelledby="plan-h">
          <h2 id="plan-h" style={{ marginTop: 0 }}>150 દિવસનો પ્લાન: રોજ શું વાંચવું, કયું પેપર આપવું</h2>
          <ol className="lp-steps">
            <li><b>દિવસ 1 થી 120</b><span>રોજ ભાગ A અને ભાગ B નું એક-એક કામ, આશરે 2.5 થી 3 કલાક. દર સાતમા દિવસે આખું પેપર. 142 પ્રકરણ પૂરાં.</span></li>
            <li><b>દિવસ 121 થી 150</b><span>ક્રૅશ કોર્સ: 22 ફુલ મોક અને બધાં પ્રકરણનું “એક નજરમાં” રિવિઝન, આશરે 5 કલાક.</span></li>
            <li><b>મોડા શરૂ કરો છો?</b><span>પરીક્ષાને 30 દિવસ બાકી હોય તો સીધા દિવસ 121 થી શરૂ કરો.</span></li>
          </ol>
          <p className="small muted">પ્લાન બધા માટે ખુલ્લો છે. પ્રકરણ અને પેઇડ ટેસ્ટ પેકમાં ખુલે છે. <a href="/share/vardi-no-vat-150-day-plan.pdf" rel="nofollow"><b>પ્લાનની PDF ડાઉનલોડ કરો</b></a></p>
          <LrdPlan />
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
              <thead><tr><th scope="col" /><th scope="col">ફ્રી</th><th scope="col" className="us"><PackPrice id={b.id} /></th></tr></thead>
              <tbody>
                {([
                  ['9 વિષય પુસ્તક, 142 પ્રકરણ', '—', 'બધાં'],
                  ['150 દિવસનો પ્લાન', 'હા', 'હા'],
                  ['ફુલ મોક ટેસ્ટ', freeMock ? 'મોક 1' : '—', `બધા ${target}`],
                  ['જૂના પેપરના પ્રશ્ન અને વિકલ્પ', 'બધા', 'બધા'],
                  ['જૂના પેપરના જવાબ અને સંપૂર્ણ ઉકેલ', free ? `${free.year} નું પેપર` : '—', `બધા ${papersN} પેપર`],
                  ['રીયલ એક્ઝામ મોડ, રેન્ક, ભાગ A/B 40% ચેક', '1 મોક + 1 પેપર', 'દરેક ટેસ્ટ'],
                  ['વિષયવાર ટેસ્ટ, નોટ્સ, દર અઠવાડિયે કરંટ અફેર્સ', '—', 'તૈયાર થતાં ઉમેરાશે'],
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
            <li><b>2</b><div><h3><PackPrice id={b.id} was={false} /> UPI થી ચૂકવો</h3><p>Google Pay, PhonePe, Paytm કે કોઈ પણ UPI એપ — અથવા કાર્ડ / નેટ બેંકિંગ. Razorpay થી સુરક્ષિત.</p></div></li>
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
          <h2>દિવસ 1 આજે જ શરૂ થઈ શકે</h2>
          <p>9 પુસ્તક · {target} ફુલ મોક · {papersN} જૂના પેપર ઉકેલ સાથે · 150 દિવસનો પ્લાન · 1 વર્ષ</p>
          <Cta big />
        </section>
      </div>

      <div className="buybar" {...own} data-own-variant="compact">
        <I3D name="police" size={34} />
        <div className="grow"><b>{LRD.name} · <PackPrice id={b.id} /></b><div className="tiny muted"><OfferText id={b.id} on={`પહેલા ${b.offer?.seats ?? 100} વિદ્યાર્થી માટે · 1 વર્ષ`} off="પુસ્તકો, મોક, પેપર · 1 વર્ષ" /></div></div>
        <button type="button" className="btn btn-gold" {...buy}>જોડાઓ</button>
      </div>

      <JsonLd data={graph(breadcrumbLd(crumbs), faqLd([...LRD_EN.faqs, ...LRD_FAQ]), itemListLd(full.map((m) => ({ name: m.title, path: mockUrl(m) }))),
        ...seriesLd({
          name: `${LRD.name} – Gujarat Police LRD Mock Test Series 2027`, description: DESC, path: PATH, image: '/share/lrd/vat-gu.jpg', exam: e.short, languages: ['gu', 'en'],
          tests: full.length + papersN + topic.length, updated: examUpdated(e.slug), offers: [{ price: b.price }],
        }))} />
    </div>
  );
}
