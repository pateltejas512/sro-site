import type { MetadataRoute } from 'next';
import { SUBJECTS } from '@/lib/taxonomy';
import { currentAffairs } from '@/data/current-affairs';
import { BOARDS } from '@/data/boards';
import { MERITS, meritUrl } from '@/lib/merit';
import { subjectStats, chapterPages, chapterPageUrl } from '@/lib/practice';
import { exams, papers, mocks, mockUrl, allQuestions, topicPageGroups, topicGroupUrl, chapterUrl, playable, paperUrl, questionUrl, questionUrlIn, pageLangs, defaultLang, indexableQ, MCQ_PRACTICE_INDEXED, SITE, LAST_UPDATED, examUpdated, paperUpdated } from '@/lib/data';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  // lastmod = the real date the page's content last changed (Studio publish dates), never one fixed date for every URL
  const u = (p: string, priority: number, lastModified: string = LAST_UPDATED) => ({ url: `${SITE.url}${p}`, lastModified, priority });
  return [
    u('/', 1),
    u('/pyq/', 1),
    u('/exams/', 0.95),
    ...BOARDS.map((b) => u(`/exams/${b.slug}/`, 0.85)),
    u('/updates/', 0.95),
    u('/request-paper/', 0.5),
    u('/partner/', 0.4),
    u('/daily-quiz/', 0.8),
    u('/jeet/', 0.7),
    ...MERITS.map((m) => u(meritUrl(m), 0.8)),
    ...exams.map((e) => u(`/pyq/${e.slug}/`, 0.9, examUpdated(e.slug))),
    ...papers.filter(playable).map((p) => u(paperUrl(p), 0.8, paperUpdated(p))),
    u('/test-series/', 0.9),
    ...exams.map((e) => u(`/test-series/${e.slug}/`, 0.9, examUpdated(e.slug))),
    ...mocks.map((p) => u(mockUrl(p), 0.85, paperUpdated(p))),
    u('/mcq/', 0.8),
    ...SUBJECTS.map((s) => u(`/mcq/${s.slug}/`, 0.7)),
    u('/current-affairs/', 0.8),
    ...currentAffairs.map((d) => u(`/current-affairs/${d.date}/`, 0.6, d.date)),
    ...(!MCQ_PRACTICE_INDEXED ? [] : SUBJECTS.flatMap((s) => subjectStats(s.slug)!.chapters.filter((c) => c.count > 0).flatMap((c) => [u(chapterUrl(s.slug, c.slug), 0.7), ...Array.from({ length: chapterPages(s.slug, c.slug) - 1 }, (_, i) => u(chapterPageUrl(s.slug, c.slug, i + 2), 0.5))]))),
    ...(!MCQ_PRACTICE_INDEXED ? [] : topicPageGroups().map((g) => u(topicGroupUrl(g), 0.6))),
    ...allQuestions.filter((q) => indexableQ(q)).map((q) => ({ ...u(questionUrl(q), 0.5), lastModified: q.updated ?? LAST_UPDATED })),
    ...allQuestions.flatMap((q) => pageLangs(q).filter((l) => l !== defaultLang(q) && indexableQ(q, l)).map((l) => ({ ...u(questionUrlIn(q, l), 0.5), lastModified: q.updated ?? LAST_UPDATED }))),
  ];
}
