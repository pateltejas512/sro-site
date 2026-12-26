// Concept Fix — practice sets built from the real PYQ bank, one static JSON file per topic
// (/practice-data/<key>.json). The result screen sends a student to /practice-set/?k=<key>&n=<count>,
// and the browser picks the questions (lib/practicePick.ts). A question of a sold paper (lk) comes without
// its answer: the player asks SRO Studio for that one answer when the student taps an option (/pyq-answer).
import { allQuestions, getExam, questionUrl, topicGroups, topicUrl, type TopicGroup } from './data';
import type { Question } from './types';

/** Stable file key of a topic: subject--chapter--topic (all slugs, ASCII). */
export const practiceKey = (g: Pick<TopicGroup, 'subjectSlug' | 'chapterSlug' | 'topicSlug'>) => `${g.subjectSlug}--${g.chapterSlug}--${g.topicSlug}`;

/** A topic needs a handful of questions to make a set worth opening. */
const MIN_POOL = 4;

let cache: TopicGroup[] | null = null;
export function practiceGroups(): TopicGroup[] {
  if (!cache) cache = topicGroups(allQuestions).filter((g) => g.questions.length >= MIN_POOL);
  return cache;
}

const strip = (s: string) => s.replace(/\*\*/g, '');
const DIFF: Record<string, 1 | 2 | 3> = { Easy: 1, Moderate: 2, Hard: 3 };

/** What one practice question carries to the browser. */
export interface PQ { id: string; u: string; a?: string; a2?: string; d: 1 | 2 | 3; y?: number; ex: string; e: string; st?: string; c?: string; f?: string; lk?: 1; t: Record<string, { s: string; o: string[]; q: string }> }
export interface PracticeFile { key: string; topic: string; chapter: string; subject: string; url: string; qs: PQ[] }

export function practiceFile(g: TopicGroup): PracticeFile {
  const qs = g.questions
    .filter((q) => !q.figureMissing)
    .map((q: Question): PQ => ({
      id: q.id, u: questionUrl(q), ...(q.answer ? { a: q.answer } : {}), ...(q.answer2 ? { a2: q.answer2 } : {}), d: DIFF[q.difficulty] ?? 2, ...(q.year ? { y: q.year } : {}),
      ex: getExam(q.examSlug)?.short ?? '', e: q.examSlug,
      ...(q.subtopic ? { st: q.subtopic } : {}), ...(q.concept ? { c: q.concept } : {}), ...(q.figure ? { f: q.figure } : {}), ...(q.locked ? { lk: 1 as const } : {}),
      t: Object.fromEntries(Object.entries(q.text).map(([l, t]) => [l, { s: strip(t!.stem), o: t!.options.map(strip), q: strip(t!.quick) }])),
    }));
  return { key: practiceKey(g), topic: g.topic, chapter: g.chapter, subject: g.subject, url: topicUrl(g.questions[0]), qs };
}

/**
 * topic (lower case) → { k: file key, n: questions in it } for the topics of one test.
 * The same topic name can live in several chapters; the student's exam wins, then the biggest pool.
 */
export function practiceKeysFor(examSlug: string, topics: string[]): Record<string, { k: string; n: number }> {
  const want = new Set(topics.filter(Boolean).map((t) => t.toLowerCase()));
  const best = new Map<string, { k: string; n: number; mine: number }>();
  for (const g of practiceGroups()) {
    const t = g.topic.toLowerCase();
    if (!want.has(t)) continue;
    const mine = g.questions.filter((q) => q.examSlug === examSlug).length;
    const cur = best.get(t);
    if (!cur || mine > cur.mine || (mine === cur.mine && g.questions.length > cur.n)) best.set(t, { k: practiceKey(g), n: g.questions.length, mine });
  }
  return Object.fromEntries([...best].map(([t, v]) => [t, { k: v.k, n: v.n }]));
}

/** Topic (lower case) → every practice file for it: [file key, questions, exams in it]. Lets mock tests (whose
 *  questions load in the browser) find their practice sets without carrying the map in every page. */
export function practiceIndex(): Record<string, [string, number, string[]][]> {
  const out: Record<string, [string, number, string[]][]> = {};
  for (const g of practiceGroups()) {
    const t = g.topic.toLowerCase();
    (out[t] ??= []).push([practiceKey(g), g.questions.length, [...new Set(g.questions.map((q) => q.examSlug))]]);
  }
  return out;
}
