import { practiceKeysFor } from '@/lib/conceptFix';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { passPartsFor } from '@/lib/pass';
import { notFound } from 'next/navigation';
import { type TPaper } from '@/components/TestEngine';
import { hasOptionE } from '@/lib/tpaper';
import PaperTest from '@/components/PaperTest';
import { papers, getExam, getPaper, questionsForPaper, playable, paperUrl, orderLangs, partsOf, partOfQ, topicUrl } from '@/lib/data';
import { meta } from '@/lib/seo';
import Link from '@/components/SmartLink';
import I3D from '@/components/I3D';
import SolLock from '@/components/SolLock';
import { isLockedPaper, offerOf, freePaperOf } from '@/lib/locks';
import { mocksForExam, mockUrl } from '@/lib/data';
import LockedTest from '@/components/LockedTest';

export const dynamicParams = false;
export function generateStaticParams() { return papers.filter(playable).map((p) => ({ exam: p.examSlug, paper: p.slug })); }
export function generateMetadata({ params }: { params: { exam: string; paper: string } }) {
  const p = getPaper(params.exam, params.paper);
  if (!p) return {};
  // App screen: kept out of the index so Google ranks the paper page itself.
  return meta({ title: `${p.title} – Real Exam Mode`, description: `Attempt ${p.title} as a timed CBT.`, path: `${paperUrl(p)}test/`, noindex: true });
}

export default function TestPage({ params }: { params: { exam: string; paper: string } }) {
  const p = getPaper(params.exam, params.paper);
  if (!p) notFound();
  const e = getExam(p.examSlug)!;
  const qs = questionsForPaper(p);
  const parts = partsOf(p, qs);
  const perQ = p.minutes && p.totalQuestions ? (p.minutes * 60) / p.totalQuestions : 60;
  // open each question in the language it was printed in, when that is not simply the site's first language
  const printed = p.languages.length > 1 && qs.some((q) => q.primaryLang !== orderLangs(p.languages)[0]);
  const data: TPaper = {
    key: `${p.examSlug}/${p.slug}`,
    title: p.title,
    examShort: e.short,
    board: (() => { const b = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? ''); return b ? { slug: b.slug, seal: b.seal, short: b.short, ...(b.logo ? { logo: b.logo } : {}) } : undefined; })(),
    examName: e.name,
    paperUrl: paperUrl(p),
    seconds: Math.round(perQ * qs.length),
    negative: p.negative ?? 0,
    ...(hasOptionE(e.slug) ? { optionE: true } : {}),
    qPages: true,
    langs: orderLangs(p.languages),
    ...(printed ? { printed: true } : {}),
    heldOn: p.heldOn,
    cover: { t1: e.cover.t1, t2: e.cover.t2, t3: String(p.year), cls: `c-${e.category}` },
    topicLinks: Object.fromEntries(qs.filter((q) => q.topic).map((q) => [q.topic.toLowerCase(), topicUrl(q)])),
    practice: practiceKeysFor(e.slug, qs.map((q) => q.topic)),
    examSlug: e.slug,
    ...(() => { const pp = passPartsFor(e.slug, p.slug, qs.length); return pp ? { passParts: pp } : {}; })(),
    questions: qs.map((q) => ({
      id: q.id, qNo: q.qNo, section: (parts.length > 1 && partOfQ(parts, q.qNo)?.name) || q.section, chapter: q.chapter, topic: q.topic, answer: q.answer, ...(q.answer2 ? { answer2: q.answer2 } : {}), slug: q.slug,
      ...(q.figure ? { figure: q.figure } : {}),
      ...(printed ? { l: q.primaryLang } : {}),
      ...(q.difficulty ? { d: (({ Easy: 1, Moderate: 2, Hard: 3 } as const)[q.difficulty] ?? 2) as 1 | 2 | 3 } : {}),
      text: Object.fromEntries(Object.entries(q.text).map(([l, t]) => [l, { stem: t!.stem.replace(/\*\*/g, ''), options: t!.options.map((o) => o.replace(/\*\*/g, '')), quick: t!.quick.replace(/\*\*/g, '') }])),
    })),
  };
  const test = { paper: data, perQ, parts: parts.map(({ slug, name, from, to }) => ({ slug, name, from, to })) };
  if (!isLockedPaper(e.slug, p.slug)) return <PaperTest {...test} />;
  // Real exam mode of a sold paper opens for buyers of the exam (LockedTest); everyone else sees the offer.
  const l = offerOf(e.slug);
  const free = getPaper(e.slug, freePaperOf(e.slug) || '');
  const tests = mocksForExam(e.slug).slice(0, 6);
  const gate = (
    <div className="wrap" style={{ maxWidth: 760 }}>
      <div className="card pad-lg section" style={{ marginTop: 24, textAlign: 'center' }}>
        <I3D name="crown" size={72} />
        <span className="chip gold" style={{ margin: '10px auto' }}>{l.name}</span>
        <h1 style={{ fontSize: 'clamp(1.2rem,1rem + 0.8vw,1.55rem)' }}>{p.title} – Real Exam Mode</h1>
        <p className="muted">Timed CBT with −{p.negative ?? 0.25} marking, rank and full solutions is part of {l.name} (₹{l.price}). Already bought? Sign in with the same Google account.</p>
        <div style={{ textAlign: 'left', marginTop: 12 }}><SolLock exam={e.slug} /></div>
        <div className="row" style={{ justifyContent: 'center', gap: 10, marginTop: 14 }}>
          {free && <Link className="btn btn-ghost" href={`${paperUrl(free)}test/`} prefetch={false} rel="nofollow">Try {free.shortTitle} free</Link>}
          <Link className="btn btn-ghost" href={paperUrl(p)}>Back to the paper</Link>
        </div>
        {tests.length > 0 && <p className="small muted" style={{ marginTop: 14 }}>Inside: {tests.map((m, i) => <span key={m.slug}>{i ? ' · ' : ''}<Link href={mockUrl(m)}>{m.shortTitle}</Link></span>)} …</p>}
      </div>
    </div>
  );
  return <LockedTest exam={e.slug} locked={gate} {...test} />;
}
