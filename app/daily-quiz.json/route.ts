import { allQuestions, questionUrl, getExam } from '@/lib/data';
export const dynamic = 'force-static';
// Question pool for the Daily Quiz. Every visitor's browser picks the same 10 for the date (seeded),
// so the whole state plays the same quiz and scores are comparable — with no server work.
export function GET() {
  // A question that points at a chart / graph / table / figure is only shown when its picture is uploaded
  // (it travels as `f` and the quiz draws it under the question). Picture options stay out of the text-only quiz.
  const VISUAL = /\b(bar|pie|line)?\s*(chart|graph|diagram|figure|histogram)\b|\b(following|given|above|below) table\b|ચાર્ટ|આલેખ|આકૃતિ|કોષ્ટક|ટેબલ|ગ્રાફ|आलेख|चार्ट|ग्राफ|आकृति|तालिका|सारणी/i;
  const strip = (s: string) => s.replace(/\*\*/g, '');
  // The answers travel with the quiz, so it is made from the free papers only; sold papers have no answer here.
  const pool = allQuestions
    .filter((q) => !q.locked)
    .filter((q) => !q.figureMissing && !Object.values(q.text).some((t) => t!.options.some((o) => o.includes('](')) || /\]\(|<svg/i.test(t!.stem)))
    .filter((q) => q.figure || !Object.values(q.text).some((t) => VISUAL.test(t!.stem)))
    .map((q) => ({
      id: q.id, u: questionUrl(q), ex: getExam(q.examSlug)!.short, tp: q.topic, a: q.answer, ...(q.answer2 ? { a2: q.answer2 } : {}), ...(q.figure ? { f: q.figure } : {}),
      t: Object.fromEntries(Object.entries(q.text).map(([l, t]) => [l, { s: strip(t!.stem), o: t!.options.map(strip), q: strip(t!.quick) }])),
    }));
  return Response.json(pool);
}
