// Joins the question bank to the subject → chapter taxonomy (counts, topic links, "coming soon" chapters).
import { topicGroups, subtopicGroups, topicGroupUrl, chapterUrl, MIN_TOPIC_PAGE, type TopicGroup } from './data';
import type { Question } from './types';
import { SUBJECTS, chapterSlug, getSubject, type Chapter, type Subject } from './taxonomy';

export interface ChapterStat { chapter: Chapter; slug: string; topics: TopicGroup[]; count: number; planned: string[] }
export interface SubjectStat { subject: Subject; chapters: ChapterStat[]; count: number; topics: number }

const STATS = new Map<string, SubjectStat | undefined>();
export function subjectStats(slug: string): SubjectStat | undefined {
  if (STATS.has(slug)) return STATS.get(slug);
  const r = computeStats(slug);
  STATS.set(slug, r);
  return r;
}
function computeStats(slug: string): SubjectStat | undefined {
  const subject = getSubject(slug);
  if (!subject) return undefined;
  const groups = topicGroups().filter((g) => g.subjectSlug === slug);
  const chapters: ChapterStat[] = subject.chapters.map((c) => ({ chapter: c, slug: chapterSlug(c), topics: [], count: 0, planned: [] }));
  for (const g of groups) {
    const st = chapters.find((x) => x.slug === g.chapterSlug) ?? chapters[0];
    st.topics.push(g);
    st.count += g.questions.length;
  }
  for (const st of chapters) st.planned = (st.chapter.topics ?? []).filter((t) => !st.topics.some((g) => g.topic.toLowerCase() === t.toLowerCase()));
  return { subject, chapters, count: chapters.reduce((a, c) => a + c.count, 0), topics: groups.length };
}

export const allSubjectStats = () => SUBJECTS.map((s) => subjectStats(s.slug)!);

/** One chapter with its questions, for /mcq/{subject}/{chapter}/. */
export function chapterStat(subjectSlug: string, chapter: string) {
  const st = subjectStats(subjectSlug);
  const c = st?.chapters.find((x) => x.slug === chapter);
  return st && c ? { subject: st.subject, ...c, others: st.chapters.filter((x) => x.slug !== chapter) } : undefined;
}

type ChapterData = NonNullable<ReturnType<typeof chapterStat>>;

/** Questions per chapter page — keeps each page light enough to open fast on a phone. */
export const CH_PAGE = Number(process.env.SRO_CH_PAGE) || 30; // env override only for QA builds
export const chapterPageUrl = (subject: string, chapter: string, page: number) => (page <= 1 ? chapterUrl(subject, chapter) : `${chapterUrl(subject, chapter)}p/${page}/`);
export function chapterPages(subject: string, chapter: string) { const c = chapterStat(subject, chapter); return c ? Math.max(1, Math.ceil(c.count / CH_PAGE)) : 0; }

/** Topics sorted biggest first; questions flattened in that order (stable across builds). */
export function orderedChapter(c: ChapterData) {
  const topics = [...c.topics].sort((a, b) => b.questions.length - a.questions.length || a.topic.localeCompare(b.topic));
  const flat: { q: Question; t: (typeof topics)[number] }[] = [];
  for (const t of topics) for (const g of subtopicGroups(t.questions)) for (const q of g.questions) flat.push({ q, t });
  const first = new Map<string, number>();
  flat.forEach((x, i) => { if (!first.has(x.t.topicSlug)) first.set(x.t.topicSlug, i); });
  return { topics, flat, first };
}

/** Link to a topic inside the paginated chapter (right page + anchor); topics big enough get their own page. */
export function topicHref(g: TopicGroup) {
  if (g.questions.length >= MIN_TOPIC_PAGE) return topicGroupUrl(g);
  const c = chapterStat(g.subjectSlug, g.chapterSlug);
  if (!c) return chapterUrl(g.subjectSlug, g.chapterSlug);
  const i = orderedChapter(c).first.get(g.topicSlug) ?? 0;
  return `${chapterPageUrl(g.subjectSlug, g.chapterSlug, Math.floor(i / CH_PAGE) + 1)}#${g.topicSlug}`;
}

