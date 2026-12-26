import Link from '@/components/SmartLink';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import QuestionCard from '@/components/QuestionCard';
import FeedPromo from '@/components/FeedPromo';
import Practice from '@/components/Practice';
import I3D from '@/components/I3D';
import { chapterStat, CH_PAGE, chapterPageUrl, orderedChapter as ordered } from '@/lib/practice';
export { CH_PAGE, chapterPageUrl, chapterPages, topicHref } from '@/lib/practice';
import { subjectUrl, chapterUrl, topicGroupUrl, subtopicGroups, paperOf, examOf, paperUrl, SITE, formatDate, MIN_TOPIC_PAGE, MCQ_PRACTICE_INDEXED, LAST_UPDATED } from '@/lib/data';
import type { Question } from '@/lib/types';
import { meta, graph, breadcrumbLd, quizLds, faqLd, itemListLd, titles } from '@/lib/seo';

function papersOf(qs: Question[]) {
  const m = new Map<string, { label: string; url: string; n: number; year: number }>();
  for (const q of qs) {
    const p = paperOf(q);
    const k = `${p.examSlug}/${p.slug}`;
    if (!m.has(k)) m.set(k, { label: `${examOf(q).short} · ${p.shortTitle}`, url: paperUrl(p), n: 0, year: p.year });
    m.get(k)!.n++;
  }
  return [...m.values()].sort((a, b) => b.n - a.n || b.year - a.year);
}

export function chapterMeta(params: { subject: string; chapter: string }, page = 1) {
  const c = chapterStat(params.subject, params.chapter);
  if (!c) return {};
  const pages = Math.max(1, Math.ceil(c.count / CH_PAGE));
  if (page > pages) return {};
  const ex = [...new Set(c.topics.flatMap((t) => t.questions.map((q) => examOf(q).short)))];
  return meta({
    title: page > 1 ? `${c.chapter.name} MCQ – Page ${page} of ${pages}` : titles.topic(c.chapter.name, c.count),
    description: `${page > 1 ? `Page ${page}: ` : ''}${c.count} ${c.chapter.name} MCQs with answers from ${ex.slice(0, 3).join(', ')} papers – ${c.topics.slice(0, 4).map((t) => t.topic).join(', ')} and more. Topic-wise, with exam name and step-by-step solution.`,
    path: chapterPageUrl(params.subject, params.chapter, page),
    noindex: !MCQ_PRACTICE_INDEXED,
  });
}

export default function ChapterView({ params, page = 1 }: { params: { subject: string; chapter: string }; page?: number }) {
  const c = chapterStat(params.subject, params.chapter);
  if (!c) notFound();
  const pages = Math.max(1, Math.ceil(c.count / CH_PAGE));
  if (page < 1 || page > pages) notFound();
  const { topics, flat, first } = ordered(c);
  const start = (page - 1) * CH_PAGE;
  const slice = flat.slice(start, start + CH_PAGE);
  const at = (slug: string) => { const i = first.get(slug) ?? 0; const p = Math.floor(i / CH_PAGE) + 1; return `${p === page ? '' : chapterPageUrl(c.subject.slug, c.slug, p)}#${slug}`; };
  const TOP = 10;
  const s = c.subject;
  const name = c.chapter.name;
  const path = chapterPageUrl(s.slug, c.slug, page);
  const all = c.topics.flatMap((t) => t.questions);
  const papers = papersOf(all);
  const exams = [...new Set(all.map((q) => examOf(q).short))];
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Practice MCQs', path: '/mcq/' }, { name: s.name, path: subjectUrl(s.name) }, { name, path: chapterUrl(s.slug, c.slug) }, ...(page > 1 ? [{ name: `Page ${page}`, path }] : [])];
  const faqs = [
    { q: `How many ${name} MCQs are on ${SITE.name}?`, a: `${c.count} previous year ${name} questions across ${c.topics.length} topics, each with the exam it was asked in, the verified answer and a step-by-step solution.` },
    { q: `Which exams asked these ${name} questions?`, a: `${papers.slice(0, 5).map((p) => p.label).join('; ')}${papers.length > 5 ? ' and more' : ''}.` },
  ];
  return (
    <div className="wrap">
      <Breadcrumbs items={crumbs} />
      <header className="phead">
        <div className="phead-in" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
          <div>
            <span className="chip gold" style={{ marginBottom: 10 }}>{s.name} · updated {formatDate(LAST_UPDATED)}</span>
            <h1>{name} MCQ – {c.count} previous year questions with solutions{page > 1 ? ` (page ${page})` : ''}</h1>
            <p>Every {name} question asked in {exams.slice(0, 4).join(', ')}{exams.length > 4 ? ' and more' : ''} — arranged topic by topic, with the exam and paper shown on each question.</p>
            <div className="facts"><span>{c.count} PYQs</span><span>{c.topics.length} topics</span><span>{papers.length} paper{papers.length > 1 ? 's' : ''}</span>{pages > 1 && <span>Page {page} of {pages}</span>}</div>
          </div>
          <I3D name={c.chapter.i3d} size={120} className="side-art" />
        </div>
      </header>

      <nav className="chx-nav no-print" aria-label={`${name} topics`}>
        <div className="chx-row">
          {topics.slice(0, TOP).map((t) => <a key={t.topicSlug} href={at(t.topicSlug)} className="chx-chip"><span>{t.topic}</span><em>{t.questions.length}</em></a>)}
        </div>
        {topics.length > TOP && (
          <details className="chx-more">
            <summary>+{topics.length - TOP} more topics</summary>
            <div className="chx-all">{topics.slice(TOP).map((t) => <a key={t.topicSlug} href={at(t.topicSlug)}>{t.topic} <em>{t.questions.length}</em></a>)}</div>
          </details>
        )}
      </nav>

      <div className="layout section" style={{ marginTop: 16 }}>
        <div>
          <div className="practice-bar"><I3D name="target" size={28} /><b>Chapter practice</b><span className="grow" /><Practice storageKey={`chapter/${s.slug}/${c.slug}`} total={c.count} recent={{ url: path, title: `${name} MCQ`, exam: s.name }} /></div>
          {(() => {
            const out: JSX.Element[] = [];
            let cur = '';
            slice.forEach(({ q, t }, i) => {
              const n = start + i + 1;
              if (t.topicSlug !== cur) {
                cur = t.topicSlug;
                const cont = (first.get(t.topicSlug) ?? 0) < start + i;
                out.push(
                  <div key={`h-${t.topicSlug}`} id={cont ? undefined : t.topicSlug} className="topic-head chx-head">
                    <h2>{t.topic} MCQs{cont ? ' (contd.)' : ''} <span className="chip">{t.questions.length}</span></h2>
                    {t.questions.length >= MIN_TOPIC_PAGE && <Link href={topicGroupUrl(t)} className="small">All {t.topic} →</Link>}
                  </div>,
                );
              }
              out.push(
                <Fragment key={q.id}>
                  <QuestionCard q={q} mode="list" number={n} />
                  {(i === 1 || (i + 1) % 8 === 0) && i < slice.length - 1 && <FeedPromo n={i === 1 ? 1 : (i + 1) / 8 + 1} ctx={{ exam: examOf(q).short, url: path, title: `${name} PYQs` }} />}
                </Fragment>,
              );
            });
            return <div className="stack">{out}</div>;
          })()}
          {pages > 1 && (
            <nav className="chx-pager no-print" aria-label="Pages">
              {page > 1 ? <Link href={chapterPageUrl(s.slug, c.slug, page - 1)} rel="prev" className="chx-pg chx-step">← Prev</Link> : <span className="chx-pg chx-step is-off">← Prev</span>}
              <span className="chx-nums">
                {Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1).map((p, i, arr) => (
                  <Fragment key={p}>
                    {i > 0 && p - arr[i - 1] > 1 && <span className="chx-gap">…</span>}
                    {p === page ? <span className="chx-pg is-on" aria-current="page">{p}</span> : <Link href={chapterPageUrl(s.slug, c.slug, p)} className="chx-pg">{p}</Link>}
                  </Fragment>
                ))}
              </span>
              {page < pages ? <Link href={chapterPageUrl(s.slug, c.slug, page + 1)} rel="next" className="chx-pg chx-step">Next →</Link> : <span className="chx-pg chx-step is-off">Next →</span>}
            </nav>
          )}
        </div>
        <aside className="aside">
          <div className="card pad"><h3 className="row" style={{ gap: 8 }}><I3D name="pages" size={24} /> Asked in these papers</h3>
            <ul className="list-plain">{papers.slice(0, 10).map((p) => (<li key={p.url}><Link href={p.url}><span className="grow">{p.label}</span><span className="chip brand">{p.n}</span></Link></li>))}</ul>
          </div>
          <div className="card pad"><h3>More {s.short} chapters</h3>
            <ul className="list-plain">{c.others.filter((o) => o.count > 0).map((o) => (<li key={o.slug}><Link href={chapterUrl(s.slug, o.slug)}><I3D name={o.chapter.i3d} size={22} /><span className="grow">{o.chapter.name}</span><span className="chip brand">{o.count}</span></Link></li>))}</ul>
          </div>
          <div className="promo dark"><div className="content"><h3>{name} chapter test</h3><p>Timed test with All-India rank in SRO Jeet.</p><button type="button" className="btn btn-gold btn-sm" data-checkout="jeet-yr">Get SRO Jeet ₹349</button></div><I3D name="trophy" size={96} className="art" /></div>
        </aside>
      </div>

      {page === 1 && <section className="section card pad-lg faq" aria-labelledby="cfaq">
        <h2 id="cfaq">{name} MCQ FAQs</h2>
        {faqs.map((f) => (<details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>))}
      </section>}
      <JsonLd data={graph(
        breadcrumbLd(crumbs),
        ...quizLds(slice.map((x) => x.q), `${name} previous year questions`, s.name, path),
        itemListLd(topics.filter((t) => t.questions.length >= MIN_TOPIC_PAGE).map((t) => ({ name: `${t.topic} MCQ`, path: topicGroupUrl(t) }))),
        ...(page === 1 ? [faqLd(faqs)] : []),
      )} />
    </div>
  );
}
