// Data for the personalised "Practise by topic" block (components/TopicPicks.tsx).
// Built at build time: the most asked topics of every exam, plus which exam each batch belongs to.
import { exams, questionsForExam, topicGroups, topicUrl, allQuestions } from '@/lib/data';
import { BUNDLES } from '@/lib/bundles';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import type { LogoBoard } from '@/components/BoardLogo';

export interface PickTopic { t: string; u: string; n: number }
export interface PickExam { slug: string; short: string; total: number; logo?: LogoBoard; topics: PickTopic[] }
export interface PickData { exams: PickExam[]; bundles: Record<string, string>; global: PickTopic[] }

export function topicPickData(perExam = 10, global = 8): PickData {
  const list: PickExam[] = [];
  for (const e of exams) {
    const qs = questionsForExam(e.slug);
    if (qs.length < 20) continue;
    const b = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
    list.push({
      slug: e.slug, short: e.short, total: qs.length,
      logo: b ? { slug: b.slug, short: b.short, seal: b.seal, ...(b.logo ? { logo: b.logo } : {}) } : undefined,
      topics: topicGroups(qs).filter((g) => g.topic).slice(0, perExam).map((g) => ({ t: g.topic, u: topicUrl(g.questions[0]), n: g.questions.length })),
    });
  }
  return {
    exams: list,
    bundles: Object.fromEntries(BUNDLES.map((b) => [b.id, b.exam])),
    global: topicGroups(allQuestions).filter((g) => g.topic).slice(0, global).map((g) => ({ t: g.topic, u: topicUrl(g.questions[0]), n: g.questions.length })),
  };
}
