import { isRight, rightKeys } from '@/lib/answer';
import AnswerText from './AnswerText';
import Link from '@/components/SmartLink';
import type { Question, Lang } from '@/lib/types';
import { LANG_SHORT, langsOf, questionUrl, topicUrl, chapterInfo, chapterUrlOf, subtopicAnchor, paperUrl, paperOf, examOf, truncate, stemText, SITE } from '@/lib/data';
import { ICheckCircle, IShield, IBookmark, IShare, IFlag } from './Icons';
import Md, { Inline, Stem } from './Md';
import { keepsLines } from '@/lib/textfix';
import I3D from './I3D';
import LazyPane from './LazyPane';
import FullSolution from './FullSolution';
import { qui as ui } from '@/lib/qui';
import SolLock from './SolLock';
import { isCancelled } from '@/lib/cancelled';
import { isLockedPaper, buyUrlOf, lockKeyOf } from '@/lib/locks';

const KEYS = ['A', 'B', 'C', 'D'] as const;
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === '1';
// Labels follow the language of the question pane, so a Hindi question reads fully in Hindi.


/**
 * One question. mode:
 *  - paper: inside a paper (number = paper question no.)
 *  - list:  inside a chapter/topic page (shows where it was asked + topic › subtopic)
 *  - page:  the question's own page (solution open, stem is the H1)
 */
export default function QuestionCard({ q, mode = 'paper', number, first, showTopic = true }: { q: Question; mode?: 'paper' | 'page' | 'list'; number?: number; first?: Lang; showTopic?: boolean }) {
  const all = langsOf(q);
  const langs = first && all.includes(first) ? [first, ...all.filter((l) => l !== first)] : all;
  const open = mode === 'page';
  const p = paperOf(q);
  const e = examOf(q);
  const ch = chapterInfo(q);
  // Locked PYQ (lib/locks.ts): answer, reason and solution only for buyers, and never in the page itself. The card is
  // marked data-lock; once the student is known to own the exam (components/owned.ts) it gets .is-own, the answer is
  // fetched from SRO Studio (lib/pyqAnswers.ts) into the empty answer line, and the .own-only parts show.
  const lock = isLockedPaper(q.examSlug, q.paperSlug) ? lockKeyOf(q.examSlug, q.subject) : ''; // "exam" or "exam|tech" (Tier batches)
  // Cancelled by the board: no option is marked right or wrong, and the card says so (lib/cancelled.ts).
  const off = isCancelled(q);
  const ansAttr = off ? { 'data-cx': '1', ...(lock ? { 'data-lock': lock, 'data-buy': buyUrlOf(q.examSlug) } : {}) } : lock ? { 'data-lock': lock, 'data-p': `${q.examSlug}/${q.paperSlug}`, ...(open ? { 'data-open': '1' } : {}), 'data-buy': buyUrlOf(q.examSlug) } : { 'data-ans': rightKeys(q) };
  return (
    <article className={`q card${lock ? ' is-locked' : ''}`} id={mode === 'paper' ? `q${q.qNo}` : `q-${q.slug}`} data-q={q.id} {...ansAttr} translate="no">
      <div className="q-head">
        <span className="q-no">Q{number ?? q.qNo}</span>
        <span className={`chip ${q.difficulty === 'Easy' ? 'good' : q.difficulty === 'Hard' ? 'bad' : 'warn'}`}>{q.difficulty}</span>
        {off && <span className="chip gold">{ui(langs[0]).offTag}</span>}
        {mode !== 'list' && <Link href={topicUrl(q)} className="chip">{q.topic}</Link>}
        <div className="q-tools no-print">
          {langs.length > 1 && (
            <div className="seg" role="group" aria-label="Question language">
              {langs.map((l, i) => (<button key={l} type="button" data-setlang={l} aria-pressed={i === 0}>{LANG_SHORT[l]}</button>))}
            </div>
          )}
          <button type="button" className="tool" data-bm={q.id} data-url={questionUrl(q)} data-text={truncate(stemText(q), 90)} data-topic={q.topic} aria-pressed="false" aria-label="Bookmark question"><IBookmark /> <span className="hide-sm">Save</span></button>
          <button type="button" className="tool" data-share={questionUrl(q)} aria-label="Copy link to this question"><IShare /></button>
        </div>
      </div>

      {mode !== 'paper' && (
        <div className="q-meta">
          {mode === 'list' && <Link href={paperUrl(p)} className="asked"><I3D name="pages" size={18} /> <span>Asked in: <b>{e.short}</b> · {p.shortTitle}{q.year && !p.shortTitle.includes(String(q.year)) ? ` · ${q.year}` : ''}</span></Link>}
          {showTopic && (
            <nav className="q-path" aria-label="Topic">
              {mode === 'page' && <><Link href={chapterUrlOf(q)}>{ch.name}</Link><span aria-hidden="true">›</span></>}
              <Link href={topicUrl(q)}>{q.topic}</Link>
              {q.subtopic && <><span aria-hidden="true">›</span><Link href={`${chapterUrlOf(q)}#${subtopicAnchor(q)}`}>{q.subtopic}</Link></>}
            </nav>
          )}
        </div>
      )}

      {q.figureMissing && (
        <div className="notice light" style={{ marginBottom: 12 }}>This question uses a figure from the original paper. The figure is being added; the answer and explanation are already verified.</div>
      )}

      {q.figure && (
        // eslint-disable-next-line @next/next/no-img-element
        <figure className="q-fig"><img src={q.figure} alt={`${q.topic}${q.concept ? ` – ${q.concept}` : ''}: figure for question ${q.qNo}`} loading="lazy" decoding="async" /></figure>
      )}

      <p className="lang-miss no-print" hidden aria-live="polite" />

      {langs.map((l, i) => {
        // Long lists ship only the first language; the others load on demand (see LazyPane).
        if (i > 0 && mode !== 'page' && q.lazyLangs) {
          return <LazyPane key={l} id={q.id} lang={l} answer={rightKeys(q)} lock={lock} off={off} />;
        }
        const t = q.text[l]!;
        const u = ui(l);
        const detailed = t.detailed ?? (l !== q.primaryLang ? q.text[q.primaryLang]?.detailed : undefined);
        const borrowed = !t.detailed && !!detailed;
        return (
          <div key={l} data-lang={l} hidden={i > 0} lang={l}>
            {mode === 'page' ? <h1 className={`q-stem ${l}`} style={{ fontSize: '1.14rem', fontWeight: 700 }}><Stem text={t.stem} keep={keepsLines(q.subject)} /></h1> : <div className={`q-stem ${l}`}><Stem text={t.stem} keep={keepsLines(q.subject)} /></div>}
            <ul className="opts">
              {t.options.map((o, k) => (
                <li key={k}>
                  <button type="button" className={`opt${open && !off && isRight(q, KEYS[k]) ? ' is-correct' : ''}`} data-k={KEYS[k]}>
                    <span className="k">{KEYS[k]}</span><span><Inline text={o} /></span>
                  </button>
                </li>
              ))}
            </ul>
            <details className="sol" open={open}>
              <summary>{open ? u.full : u.view}</summary>
              {lock ? <div className="sol-body lock-only"><SolLock exam={lock} compact /></div> : null}
              <div className={`sol-body${lock ? ' own-only' : ''}`}>
                {off ? <div className="answer-line is-off"><IFlag size={18} /> {u.off}</div>
                  : lock ? <><div className="answer-line" data-al><ICheckCircle size={18} /> {u.ans}: <span data-al-t /></div><p className="al-why" data-al-q /></>
                    : <div className="answer-line"><ICheckCircle size={18} /> {u.ans}: <AnswerText answer={rightKeys(q)} options={t.options} /></div>}
                {mode !== 'paper' && !lock && <div className="callout concept"><div><b>{u.quick}</b><Md text={t.quick} className="md-quick" /></div></div>}
                {mode !== 'paper' && t.formula && <div className="formula" aria-label={u.formula}>{t.formula.map((f, i) => <div key={i}><Inline text={/\$|\\\(/.test(f) ? f : `$${f}$`} /></div>)}</div>}
                {open ? (
                  <>
                    {borrowed && <p className="dh-note">{u.detailIn}</p>}
                    {detailed && <div lang={borrowed ? q.primaryLang : l}><Md text={detailed} /></div>}
                    {!PREVIEW && q.solutionImages?.map((src) => (
                      <figure key={src} className="sol-img"><img src={src} alt={`Solution diagram – ${truncate(stemText(q, l), 80)}`} loading="lazy" decoding="async" width={720} height={405} /></figure>
                    ))}
                    {t.tip && <div className="callout tip"><div><b>{u.tip}</b><Inline text={t.tip} /></div></div>}
                    {lock && <FullSolution id={q.id} lang={l} eager withQuick />}
                  </>
                ) : (
                  <FullSolution id={q.id} lang={l} withQuick={mode === 'paper' || !!lock} />
                )}
              </div>
            </details>
          </div>
        );
      })}

      <div className="q-foot">
        {off ? <span className="muted">Cancelled in the official final answer key</span>
          : <span className="verified"><IShield /> Verified · {q.verifiedBy.replace(/^SRO\b/, SITE.name)}</span>}
        {mode === 'paper' && <Link href={questionUrl(q)}>Open as a page →</Link>}
        {mode === 'list' && <Link href={questionUrl(q)}>Solution page →</Link>}
        <a href={`/request-paper/?report=${encodeURIComponent(q.id)}#rq`} className="muted" rel="nofollow"><IFlag /> Report</a>
      </div>
    </article>
  );
}
