// /merit-check/lrd/ and /merit-check/work-assistant/: official category cut-off of the last exam + 25 questions to see where
// you stand. Two pages only, each with its own official data; a new exam needs its own cut-off notice first (lib/merit.ts).
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import Link from '@/components/SmartLink';
import ShareBar from '@/components/ShareBar';
import BoardLogo from '@/components/BoardLogo';
import MeritStart from '@/components/MeritStart';
import type { TPaper } from '@/components/TestEngine';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { getExam, getMock, getPaper, mockUrl, orderLangs, paperUrl, questionsForMock, questionsForPaper } from '@/lib/data';
import { isCancelled } from '@/lib/cancelled';
import { graph, breadcrumbLd, meta } from '@/lib/seo';
import { toTQ, hasOptionE } from '@/lib/tpaper';
import { MERITS, MERIT_CATS, meritByKey, meritUrl, mk } from '@/lib/merit';

export const dynamicParams = false;
export function generateStaticParams() { return MERITS.map((m) => ({ key: m.key })); }
export function generateMetadata({ params }: { params: { key: string } }) {
  const m = meritByKey(params.key);
  return m ? meta({ title: m.title, description: m.desc, path: meritUrl(m), image: `/share/merit/${m.key}.jpg`, locale: 'gu_IN' }) : {};
}

export default function MeritPage({ params }: { params: { key: string } }) {
  const m = meritByKey(params.key);
  const e = m && getExam(m.exam);
  if (!m || !e) notFound();
  const { quick } = m;
  const src = quick.mock ? getMock(m.exam, quick.paper) : getPaper(m.exam, quick.paper);
  const pool = src ? (quick.mock ? questionsForMock(src) : questionsForPaper(src)) : [];
  const take = (nos: number[], section: string) => nos.flatMap((no) => { const q = pool.find((x) => x.qNo === no && x.answer && !isCancelled(x)); return q ? [{ ...toTQ(q, false), section }] : []; });
  const a = take(quick.partA, 'ભાગ A'), b = take(quick.partB, 'ભાગ B');
  const ready = a.length === quick.partA.length && b.length === quick.partB.length; // a question taken back in Studio → no half test
  if (src && !ready) console.warn(`[merit] ${m.key}: ${a.length + b.length} of ${quick.partA.length + quick.partB.length} questions found, the test is hidden`);
  const questions = [...a, ...b].map((q, i) => ({ ...q, qNo: i + 1 }));
  const srcUrl = src ? `${quick.mock ? mockUrl(src) : paperUrl(src)}` : `/test-series/${m.exam}/`;
  const bd = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
  const paper: TPaper = {
    key: `merit/${m.key}`, title: `${m.short} મેરિટ ચેક`, examShort: e.short, examName: e.name, examSlug: e.slug,
    board: bd ? { slug: bd.slug, seal: bd.seal, short: bd.short, ...(bd.logo ? { logo: bd.logo } : {}) } : undefined,
    paperUrl: meritUrl(m), backLabel: 'પાછા', tag: 'MERIT', seconds: quick.perQ * questions.length, negative: quick.negative,
    ...(hasOptionE(e.slug) ? { optionE: true } : {}),
    langs: src ? (src.languages.includes('gu') ? ['gu', ...orderLangs(src.languages).filter((l) => l !== 'gu')] : orderLangs(src.languages)) : ['gu'],
    cover: { t1: e.cover.t1, t2: e.cover.t2, t3: 'MERIT', cls: `c-${e.category}` },
    noRank: 'આ 25 પ્રશ્નનો ઝડપી ટેસ્ટ છે. રેન્ક આખા પેપરમાં મળે છે.',
    quick: { merit: m.key }, nextUrl: `${srcUrl}test/`,
    shareText: `${m.short} મેરિટ ચેકમાં મારો સ્કોર {s}. 25 પ્રશ્ન, સત્તાવાર કટ-ઓફ સાથે સરખામણી. તું કટ-ઓફથી ઉપર છે? ફ્રી ચેક કર:`,
    passParts: [{ name: 'ભાગ A', from: 1, to: a.length }, { name: 'ભાગ B', from: a.length + 1, to: a.length + b.length }],
    questions,
  };
  const crumbs = [{ name: 'Home', path: '/' }, { name: `${m.short} Test Series`, path: `/test-series/${m.exam}/` }, { name: 'Merit Check', path: meritUrl(m) }];
  return (
    <div className="wrap mtc" lang="gu">
      <JsonLd data={graph([breadcrumbLd(crumbs)])} />
      <Breadcrumbs items={crumbs} />
      <header className="mtc-hero">
        <div className="mtc-tx">
          {bd && <span className="mtc-logo"><BoardLogo board={bd} size={52} /></span>}
          <h1>{m.h1}</h1>
          <p>{m.lead}</p>
        </div>
        {ready ? <MeritStart k={m.key} paper={paper} /> : <p className="mts"><Link className="btn btn-gold btn-lg btn-block" href={srcUrl}>{m.next}</Link></p>}
      </header>

      <section className="section mtc-cut">
        <h2>{m.short} નો છેલ્લો સત્તાવાર કટ⁠-⁠ઓફ</h2>
        <p className="muted">{m.what}, {m.full} ગુણમાંથી. {m.notice}.</p>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>કેટેગરી</th><th className="num">{m.menLabel}</th><th className="num">મહિલા</th></tr></thead>
          <tbody>{MERIT_CATS.map((c) => <tr key={c.k}><td>{c.gu}</td><td className="num">{mk(m.cut.M[c.k])}</td><td className="num">{mk(m.cut.F[c.k])}</td></tr>)}</tbody>
        </table></div>
        <p className="small muted">સ્ત્રોત: <a href={m.site.url} rel="noopener">{m.site.name}</a></p>
      </section>

      <section className="section mtc-how">
        <h2>આ કટ⁠-⁠ઓફ કેવી રીતે વાંચવો</h2>
        <ul>{m.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        <h2>મેરિટ ચેક કેવી રીતે ગણે છે</h2>
        <p>25 પ્રશ્ન {quick.from} લીધા છે: ભાગ A ના {quick.partA.length} અને ભાગ B ના {quick.partB.length}, આખા પેપર જેટલા જ પ્રમાણમાં અને એક પ્રશ્ન દીઠ એટલા જ સમયમાં. {m.full} ગુણના કટ⁠-⁠ઓફને 25 પ્રશ્નના હિસાબે ગણીએ છીએ. ઉદાહરણ: {mk(m.cut.M.GEN)} ÷ {m.full} × 25 = {mk((m.cut.M.GEN / m.full) * 25)}. 25 પ્રશ્ન ફક્ત અંદાજ આપે છે, પરિણામની ખાતરી નહીં.</p>
        <p><Link href={`/test-series/${m.exam}/`}>{m.short} ના બધા મોક ટેસ્ટ અને જૂના પેપર</Link></p>
      </section>
      <ShareBar path={meritUrl(m)} text={`${m.short} ના સત્તાવાર કટ-ઓફ સાથે તમારો સ્કોર સરખાવો. 25 પ્રશ્ન, ફ્રી, લૉગિન વગર.`} />
    </div>
  );
}
