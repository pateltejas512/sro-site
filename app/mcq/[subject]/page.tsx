import Link from '@/components/SmartLink';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import I3D from '@/components/I3D';
import { SUBJECTS } from '@/lib/taxonomy';
import { subjectStats, topicHref } from '@/lib/practice';
import { SITE, formatDate, chapterUrl, LAST_UPDATED } from '@/lib/data';

import { meta, graph, breadcrumbLd, itemListLd, faqLd } from '@/lib/seo';

export const dynamicParams = false;
export function generateStaticParams() { return SUBJECTS.map((s) => ({ subject: s.slug })); }
export function generateMetadata({ params }: { params: { subject: string } }) {
  const st = subjectStats(params.subject);
  if (!st) return {};
  const s = st.subject;
  return meta({
    title: `${s.name} MCQ – Chapter-wise Objective Questions with Answers`,
    description: `${s.name} MCQs for every government exam: ${s.chapters.slice(0, 5).map((c) => c.name).join(', ')} and more. Previous year questions with answers and solutions, topic by topic.`,
    path: `/mcq/${s.slug}/`,
  });
}

export default function SubjectPage({ params }: { params: { subject: string } }) {
  const st = subjectStats(params.subject);
  if (!st) notFound();
  const s = st.subject;
  const path = `/mcq/${s.slug}/`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Practice MCQs', path: '/mcq/' }, { name: s.name, path }];
  const live = st.chapters.filter((c) => c.count > 0);
  const faqs = [
    { q: `Are these ${s.name} MCQs from real exams?`, a: `Yes. Every question is a previous year question from a real paper; the exam and shift are shown on each question with a verified answer and solution.` },
    { q: `Which exams ask ${s.name} questions?`, a: s.group === 'engineering' ? 'SSC JE, RRB JE, state AE/JE exams, PSU and electricity board recruitments ask these chapters.' : 'SSC, Railway, Banking, Police, Teaching and state PSC/SSB exams ask these chapters.' },
  ];
  return (
    <div className="wrap">
      <Breadcrumbs items={crumbs} />
      <header className="phead">
        <div className="phead-in" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
          <div>
            <span className="chip gold" style={{ marginBottom: 10 }}>{s.chapters.length} chapters · updated {formatDate(LAST_UPDATED)}</span>
            <h1>{s.name} MCQ — chapter-wise objective questions</h1>
            <p>{s.blurb}. Every chapter with previous year questions, answers and solutions.</p>
            <div className="facts"><span>{st.count} solved PYQs</span><span>{live.length} chapters live</span></div>
          </div>
          <I3D name={s.i3d} size={120} className="side-art" />
        </div>
      </header>

      <div className="grid g3 section" style={{ marginTop: 18 }}>
        {[...st.chapters].sort((a, b) => Number(b.count > 0) - Number(a.count > 0)).map((c) => (
          <section key={c.slug} id={c.slug} className={`card chap${c.count ? ' live' : ' soon'}`} aria-labelledby={`h-${c.slug}`}>
            <div className="chap-top">
              <span className={`ic ${s.tint}`}><I3D name={c.chapter.i3d} size={40} /></span>
              <div style={{ minWidth: 0 }}>
                <h2 id={`h-${c.slug}`}>{c.count ? <Link href={chapterUrl(s.slug, c.slug)} className="stretch">{c.chapter.name}</Link> : c.chapter.name}</h2>
                <span className="tiny muted">{c.count ? `${c.count} PYQs · ${c.topics.length} topic${c.topics.length > 1 ? 's' : ''}` : 'Adding questions now'}</span>
              </div>
              {c.count > 0 && <span className="chap-go" aria-hidden="true">→</span>}
            </div>
            {(() => {
              const top = [...c.topics].sort((x, y) => y.questions.length - x.questions.length).slice(0, 6);
              const rest = c.topics.length - top.length;
              return (
                <div className="chap-topics chx-row">
                  {top.map((t) => <Link key={t.topicSlug} className="chx-chip" href={topicHref(t)}><span>{t.topic}</span><em>{t.questions.length}</em></Link>)}
                  {rest > 0 && <Link className="chx-chip chx-plus" href={chapterUrl(s.slug, c.slug)}><span>+{rest} more topics</span></Link>}
                  {!c.count && c.planned.slice(0, 6).map((t) => <span key={t} className="chip">{t}</span>)}
                </div>
              );
            })()}
          </section>
        ))}
      </div>

      <section className="section promo dark" style={{ padding: 24 }}>
        <div className="content"><h3>Chapter tests with All-India rank</h3><p>SRO Jeet adds timed chapter tests, and full PYQ solutions for every {s.short} chapter.</p><button type="button" className="btn btn-gold btn-sm" data-checkout="jeet-yr">Get SRO Jeet · ₹349/yr</button></div>
        <I3D name="crown" lg size={120} className="art" />
      </section>

      <section className="section card pad-lg faq" aria-labelledby="sfaq">
        <h2 id="sfaq">{s.name} MCQ FAQs</h2>
        {faqs.map((f) => (<details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>))}
      </section>
      <JsonLd data={graph(breadcrumbLd(crumbs), itemListLd(live.map((c) => ({ name: `${c.chapter.name} MCQ`, path: chapterUrl(s.slug, c.slug) }))), faqLd(faqs))} />
    </div>
  );
}
