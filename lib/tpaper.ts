// Turns site questions into the test engine's compact shape (shared by the PYQ and mock test screens,
// and by the mock runner for questions that arrive from the API).
import type { Question } from './types';
import type { TQ } from '@/components/TestEngine';
import { settle } from './figures';
import { joinBrokenLines, joinSplitWords, keepsLines } from './textfix';

const strip = (s: string) => s.replace(/\*\*/g, '');

export function toTQ(q0: Question, withSlug = true): TQ {
  const q = settle(q0);
  return {
    id: q.id, qNo: q.qNo, section: q.section || q.subject, chapter: q.chapter, topic: q.topic, answer: q.answer, ...(q.answer2 ? { answer2: q.answer2 } : {}), slug: withSlug ? q.slug : '',
    ...(q.figure ? { figure: q.figure } : {}),
    ...(q.difficulty ? { d: (({ Easy: 1, Moderate: 2, Hard: 3 } as const)[q.difficulty] ?? 2) as 1 | 2 | 3 } : {}),
    text: Object.fromEntries(Object.entries(q.text).map(([l, t]) => [l, {
      // mock questions come straight from Studio (not through the build), so mend PDF line wraps here too
      stem: joinSplitWords(keepsLines(q.subject) ? strip(t!.stem) : joinBrokenLines(strip(t!.stem))),
      options: t!.options.map((o) => joinSplitWords(keepsLines(q.subject) ? strip(o) : joinBrokenLines(strip(o)))),
      quick: strip(t!.quick || ''),
      // mocks have no solution page, so the engine shows the whole step-by-step explanation (markdown, rendered by Md)
      ...(!withSlug && (t!.detailed || t!.tip) ? { detailed: [t!.detailed, t!.tip ? `**Tip:** ${t!.tip}` : ''].filter(Boolean).join('\n\n') } : {}),
    }])),
  };
}

/** Exams whose OMR has a fifth bubble E "Not attempted": E = 0 marks, a question with no bubble filled = −negative
 *  (Gujarat Police Recruitment Board papers — Lokrakshak, PSI …, as in the official notifications). */
export const hasOptionE = (exam?: string) => !!exam && /^gujarat-police-/.test(exam);
