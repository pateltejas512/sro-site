// My study: everything a student owns, what to do next, every test with All-India rank (components/StudyHub).
import Breadcrumbs from '@/components/Breadcrumbs';
import StudyHub, { type ExamRef, type PaperRef } from '@/components/StudyHub';
import BoardLogo from '@/components/BoardLogo';
import I3D from '@/components/I3D';
import { exams, papers, mocks, playable, paperUrl, mockUrl, papersForExam, mocksForExam, allQuestions, topicUrl } from '@/lib/data';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { meta } from '@/lib/seo';

export const metadata = meta({ title: 'My Study', description: 'Your papers and mock tests, All-India ranks, revision and purchases in one place.', path: '/my/', noindex: true });

export default function MyPage() {
  const short = Object.fromEntries(exams.map((e) => [e.slug, e.short]));
  // paper key (as sent with test results) → title, page, exam
  const index: Record<string, PaperRef> = {};
  for (const p of papers.filter(playable)) index[`${p.examSlug}/${p.slug}`] = { t: p.title, u: paperUrl(p), e: short[p.examSlug] || '' };
  for (const m of mocks) index[`mock/${m.examSlug}/${m.slug}`] = { t: m.title, u: mockUrl(m), e: short[m.examSlug] || '' };
  // topic name → its practice page, for "Topics to work on"
  const topics: Record<string, string> = {};
  for (const q of allQuestions) { const k = (q.topic || '').toLowerCase(); if (k && !topics[k]) topics[k] = topicUrl(q); }
  const list: ExamRef[] = exams.map((e) => {
    const b = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
    return { slug: e.slug, short: e.short, name: e.name, papers: papersForExam(e.slug).filter(playable).length, mocks: mocksForExam(e.slug).length, logo: b ? <BoardLogo board={b} size={44} /> : <I3D name="books2" size={44} /> };
  });
  return (
    <div className="v2 bg-[#f5f6fb] pb-14">
      <div className="mx-auto max-w-[1100px] px-4 pt-3 md:px-6">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'My Study', path: '/my/' }]} />
        <h1 className="m-0 mt-2 text-[1.3rem] font-[780] md:text-[2rem]">My study</h1>
        <StudyHub index={index} exams={list} topics={topics} />
      </div>
    </div>
  );
}
