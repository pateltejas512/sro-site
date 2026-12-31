// Figures of a question. A question that asks about a figure nobody uploaded cannot be solved, so it is marked; a figure that is there in one language
// only is shown in the others too; a row of shapes that was typed in words is drawn. Made for the phone app (mobile/app/src/figs.js);
// the app plugin has the same rules. Change all three together. Tests: node --test scripts/question-display.test.mjs
const PIC = /!\[[^\]]*\]\((?:https?:\/\/|data:image|\/)[^)]+\)|<svg/i, PICS = /!\[[^\]]*\]\((?:https?:\/\/|data:image|\/)[^)]+\)|<svg[\s\S]*?<\/svg>/gi;
type Rows = Record<string, string[]>;
export const hasPic = (t?: string) => PIC.test(t ?? '');
// "આકૃતિ (A)", "Figure 2", "વિકલ્પ 3", "Option 4": the name of a picture, not an answer.
const NAME = /^\s*[(\[]?\s*(?:(?:answer |venn )?(?:figure|fig\.?|diagram|image|picture|option)|(?:જવાબી |વેન )?(?:આકૃતિ|ચિત્ર|વિકલ્પ)|(?:उत्तर |वेन )?(?:आकृति|चित्र|विकल्प))\s*[-:]?\s*[(\[]?\s*(?:[A-Da-d]|[1-4]|[૧-૪]|[१-४])\s*[)\]]?\s*[.)]?\s*$/iu;
const SIGN = /^\s*[(\[]?\s*(?:[A-Da-d]|[1-4]|[૧-૪]|[१-४])\s*[)\]]?\s*[.)]?\s*$/u;
const E = '(?:figures?|fig\\.|diagrams?)(?!\\w)', F = '(?:figures?|fig\\.?|diagrams?|images?|pictures?|sketch(?:es)?)', G = '(?:આકૃતિ|ચિત્ર|રેખાકૃતિ|ડાયાગ્રામ)', H = '(?:आकृति|चित्र|आरेख)';
// The text points at one certain figure. "Which of the following figures has four sides?" does not.
const ASKS = new RegExp([
  `\\b(?:given|shown|above|below|adjoining|adjacent|question|problem)\\s+(?:[\\w-]+\\s+){0,2}${F}(?!\\w)`, `\\b(?:in|from|for|at|to) the (?:following |answer )?(?:venn )?${E}(?! of)`, `\\b(?:of|on) the (?:answer )?${E}(?! of)`, `\\b${E}\\s+(?:is |are )?(?:given|shown|below|above)\\b`,
  '\\bcircuit (?:is )?(?:shown|given below)\\b', '\\bfig(?:ure)?\\.?\\s*(?:q\\s*)?\\d', '\\bembedded in\\b', '(?:polygon|બહુકોણ|बहुभुज)\\s+[A-Z]{4,}(?!.*\\d)', `\\b(?:see|refer to|observe|study) (?:the )?(?:[\\w-]+ )?${F}\\b`,
  `(?:આપેલ|આપેલી|આપેલા|દર્શાવેલ|દર્શાવેલી|બતાવેલ|બતાવેલી|પ્રશ્ન|ઉપરની|ઉપરના|નીચેની|નીચેના)\\s+(?:(?!કઈ|કય|પૈકી)[\\p{L}\\p{M}]+\\s+){0,2}${G}(?:માં|માંથી|ના|ની|નો|નું|ને|\\s|[.,?])`, `${G}\\s*(?:જુઓ|જોઈને)`, `${G}\\s+[^.?]{0,40}(?:જડિત|એમ્બેડ|છુપાયેલ)`,
  `(?:दी गई|दिए गए|दर्शाई गई|दिखाई गई|प्रश्न|ऊपर की|नीचे की)\\s+(?:[\\p{L}\\p{M}]+\\s+){0,2}${H}`, `${H}\\s*(?:देखें|देखिए)`].join('|'), 'iu');
const ANY = new RegExp(`${F}|venn|${G}|${H}|પૅટર્ન|પેટર્ન|pattern`, 'iu');
// The figure is written out: shapes as signs, or a table made of lines.
const TYPED = /[■□▲△▼▽◆◇●○★☆◯]|\|.*\||[┌─│└]/;
// x: { gu: [question, A, B, C, D, …], en: […] }, fig: the picture that belongs to the whole question.
export const needsFig = (x: Rows, fig?: unknown): boolean => { const R = Object.values(x); if (!R.length || fig || R.some((v) => v.slice(0, 5).some(hasPic))) return false; if (R.some((v) => v.slice(1, 5).every((o) => NAME.test(o)))) return true; if (R.some((v) => TYPED.test(v.slice(0, 5).join('\n')))) return false; return R.some((v) => ASKS.test(v[0])) || R.some((v) => ANY.test(v[0]) && v.slice(1, 5).every((o) => SIGN.test(o)) && !/\d/.test(v[0].replace(/^\s*\d+[.)]/, '')) && /which|select|choose|find the|કઈ|કયો|કયું|પસંદ|શોધો|कौन|चुन/iu.test(v[0]) && !/how many|number of|કેટલ|સંખ્યા|कितन|संख्या/iu.test(v[0])); };
// What one language has and another lacks: the figure of the question, and options that are pictures.
export const share = (x: Rows): Rows => { const L = Object.keys(x); if (L.length < 2) return x; const q = L.find((l) => hasPic(x[l][0])), o = L.find((l) => x[l].slice(1, 5).every(hasPic)); if (!q && !o) return x; const pics = q ? (x[q][0].match(PICS) ?? []).join('\n') : ''; return Object.fromEntries(L.map((l) => { const v = [...x[l]]; if (pics && !hasPic(v[0])) v[0] = `${v[0].trimEnd()}\n${pics}`; if (o && o !== l && v.slice(1, 5).every((t) => !hasPic(t) && (NAME.test(t) || SIGN.test(t)))) for (let i = 1; i < 5; i++) v[i] = x[o][i]; return [l, v]; })); };
/** A question as the pages use it: figures shared between its languages, and marked when its figure was never uploaded. */
export function settle<T extends { text: Partial<Record<string, { stem: string; options: string[] }>>; figure?: string; figureMissing?: boolean }>(q: T): T {
  const L = Object.entries(q.text).filter((e): e is [string, { stem: string; options: string[] }] => !!e[1] && e[1].options?.length === 4);
  if (!L.length) return q;
  const x: Rows = Object.fromEntries(L.map(([l, t]) => [l, [t.stem, ...t.options]])), y = share(x), miss = !q.figureMissing && needsFig(y, q.figure);
  if (y === x && !miss) return q;
  return { ...q, ...(miss ? { figureMissing: true } : {}), text: y === x ? q.text : { ...q.text, ...Object.fromEntries(L.map(([l, t]) => [l, { ...t, stem: y[l][0], options: y[l].slice(1, 5) }])) } };
}
