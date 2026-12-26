import { questionsForExam, askedIn, questionUrl, withAnswer } from '@/lib/data';
import { PACK_EXAMS } from '@/lib/partnerPacks';
export const dynamic = 'force-static';
export const dynamicParams = false;
// Question-of-the-day pool for Partner Studio: /partner-kit/<exam>.json. 150 previous-year questions per exam that partners post
// in public with the answer, short enough for a poster and a Telegram quiz (question 300, option 100 letters),
// and plain text only (no figure, table, formula or line-by-line statements).
export function generateStaticParams() {
  return PACK_EXAMS.map((e) => ({ key: `${e}.json` }));
}
const clean = (s: string) => s.replace(/\*\*/g, '').replace(/[ \t]+/g, ' ').trim();
const ODD = /[$\\|\n]|!\[|\]\(|<\w|_{3,}/;
const VISUAL = /\b(chart|graph|diagram|figure|histogram|passage|table)\b|ચાર્ટ|આલેખ|આકૃતિ|કોષ્ટક|ટેબલ|ગ્રાફ|ફકરા|ફકરો|ગદ્યાંશ|आलेख|चार्ट|ग्राफ|आकृति|तालिका|सारणी|गद्यांश/i;
/** The one-line reason without its "C — " start; without the option it repeats; empty when little is left. */
const reason = (s: string, opt: string) => { let r = clean(s).replace(/^[A-D]\s*[—–:.-]+\s*/, ''); if (r.startsWith(opt)) r = r.slice(opt.length).replace(/^[\s.।,:;]+/, ''); return ODD.test(r) || r.length < 25 ? '' : r; };
/** Our own note says the key or an option is doubtful: never a public quiz question. */
const DOUBT = /supplied|intended|ambigu|disput|provisional|closest|official key|cancel|strictly|wording|વિવાદ|રદ|સૌથી નજીક|विवाद|रद्द|सबसे निकट/i;
const mix = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export function GET(_req: Request, { params }: { params: { key: string } }) {
  const pool = questionsForExam(params.key.replace(/\.json$/, '')).map(withAnswer)
    .filter((q) => !q.figure && !q.figureMissing && !!q.answer && 'ABCD'.includes(q.answer) && !q.answer2 && !Object.values(q.text).some((t) => DOUBT.test(t!.quick)))
    .map((q) => ({
      id: q.id, u: questionUrl(q), a: q.answer, from: askedIn(q),
      t: Object.fromEntries((['gu', 'hi', 'en'] as const).flatMap((l) => {
        const t = q.text[l];
        if (!t) return [];
        const s = clean(t.stem), o = t.options.map(clean);
        const fits = s.length >= 12 && s.length <= 170 && o.length === 4 && o.every((x) => x && x.length <= 48) && new Set(o).size === 4;
        return fits && ![s, ...o].some((x) => ODD.test(x)) && !VISUAL.test(s) ? [[l, { s, o, q: reason(t.quick, o['ABCD'.indexOf(q.answer)]) }]] : [];
      })),
    }))
    .filter((q) => Object.keys(q.t).length > 0)
    .sort((a, b) => mix(a.id) - mix(b.id))
    .slice(0, 150);
  return Response.json(pool);
}
