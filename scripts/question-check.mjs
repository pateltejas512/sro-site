// Question check for Studio. Finds what a student would notice: a missing figure, "Option 1, 2, 3, 4", a key that the solution contradicts, other numbers in the
// two languages, broken sentences, raw code signs, a missing language, thin solutions. Read only.
//   node scripts/question-check.mjs data/studio/export.json            counts, then the questions paper by paper
//   node scripts/question-check.mjs export.json --paper <paperSlug>    one paper; ends with 1 when it has a hard fault (run it before every publish)
// In the browser: paste this file, then faults(question) for each question of the Studio export.
/* eslint-disable */
var PIC = /!\[[^\]]*\]\((?:https?:\/\/|data:image|\/)[^)]+\)|<svg/i;
var hasPic = (t) => PIC.test(t ?? "");
var NAME = /^\s*[(\[]?\s*(?:(?:answer |venn )?(?:figure|fig\.?|diagram|image|picture|option)|(?:જવાબી |વેન )?(?:આકૃતિ|ચિત્ર|વિકલ્પ)|(?:उत्तर |वेन )?(?:आकृति|चित्र|विकल्प))\s*[-:]?\s*[(\[]?\s*(?:[A-Da-d]|[1-4]|[૧-૪]|[१-४])\s*[)\]]?\s*[.)]?\s*$/iu;
var SIGN = /^\s*[(\[]?\s*(?:[A-Da-d]|[1-4]|[૧-૪]|[१-४])\s*[)\]]?\s*[.)]?\s*$/u;
var E = "(?:figures?|fig\\.|diagrams?)(?!\\w)";
var F = "(?:figures?|fig\\.?|diagrams?|images?|pictures?|sketch(?:es)?)";
var G = "(?:આકૃતિ|ચિત્ર|રેખાકૃતિ|ડાયાગ્રામ)";
var H = "(?:आकृति|चित्र|आरेख)";
var ASKS = new RegExp([
  `\\b(?:given|shown|above|below|adjoining|adjacent|question|problem)\\s+(?:[\\w-]+\\s+){0,2}${F}(?!\\w)`,
  `\\b(?:in|from|for|at|to) the (?:following |answer )?(?:venn )?${E}(?! of)`,
  `\\b(?:of|on) the (?:answer )?${E}(?! of)`,
  `\\b${E}\\s+(?:is |are )?(?:given|shown|below|above)\\b`,
  "\\bcircuit (?:is )?(?:shown|given below)\\b",
  "\\bfig(?:ure)?\\.?\\s*(?:q\\s*)?\\d",
  "\\bembedded in\\b",
  "(?:polygon|બહુકોણ|बहुभुज)\\s+[A-Z]{4,}(?!.*\\d)",
  `\\b(?:see|refer to|observe|study) (?:the )?(?:[\\w-]+ )?${F}\\b`,
  `(?:આપેલ|આપેલી|આપેલા|દર્શાવેલ|દર્શાવેલી|બતાવેલ|બતાવેલી|પ્રશ્ન|ઉપરની|ઉપરના|નીચેની|નીચેના)\\s+(?:(?!કઈ|કય|પૈકી)[\\p{L}\\p{M}]+\\s+){0,2}${G}(?:માં|માંથી|ના|ની|નો|નું|ને|\\s|[.,?])`,
  `${G}\\s*(?:જુઓ|જોઈને)`,
  `${G}\\s+[^.?]{0,40}(?:જડિત|એમ્બેડ|છુપાયેલ)`,
  `(?:दी गई|दिए गए|दर्शाई गई|दिखाई गई|प्रश्न|ऊपर की|नीचे की)\\s+(?:[\\p{L}\\p{M}]+\\s+){0,2}${H}`,
  `${H}\\s*(?:देखें|देखिए)`
].join("|"), "iu");
var ANY = new RegExp(`${F}|venn|${G}|${H}|પૅટર્ન|પેટર્ન|pattern`, "iu");
var TYPED = /[■□▲△▼▽◆◇●○★☆◯]|\|.*\||[┌─│└]/;
var RULES = { name: NAME, sign: SIGN, asks: ASKS, any: ANY, typed: TYPED, pic: PIC };
var needsFig = (x, fig) => {
  const R = Object.values(x);
  if (!R.length || fig || R.some((v) => v.slice(0, 5).some(hasPic))) return false;
  if (R.some((v) => v.slice(1, 5).every((o) => NAME.test(o)))) return true;
  if (R.some((v) => TYPED.test(v.slice(0, 5).join("\n")))) return false;
  return R.some((v) => ASKS.test(v[0])) || R.some((v) => ANY.test(v[0]) && v.slice(1, 5).every((o) => SIGN.test(o)) && !/\d/.test(v[0].replace(/^\s*\d+[.)]/, "")) && /which|select|choose|find the|કઈ|કયો|કયું|પસંદ|શોધો|कौन|चुन/iu.test(v[0]) && !/how many|number of|કેટલ|સંખ્યા|कितन|संख्या/iu.test(v[0]));
};

var flat = (t) => String(t ?? "").replace(/[\s*.,;:()[\]{}$'"“”‘’]+/gu, " ").trim().toLowerCase();
var nums = (t) => new Set((t ?? "").replace(/[૦-૯]/g, (c) => c.charCodeAt(0) - 2790).replace(/!\[[^\]]*\]\([^)]*\)|(?<=\d),(?=\d)/g, "").match(/\d+(?:\.\d+)?/g) ?? []);
var names = (o, bare) => o.length === 4 && o.every((t) => RULES.name.test(t) || bare && RULES.sign.test(t));
var COUNT = /how many|number of|total|કેટલ|સંખ્યા|कितन|संख्या/iu;
function faults(q) {
  const x = {}, F2 = /* @__PURE__ */ new Set(), subject = `${q.subject ?? ""} ${q.chapter ?? ""}`, fig = q.figure || "";
  for (const [l, t] of Object.entries(q.text ?? {})) if (t && t.options?.length === 4) x[l] = [t.stem ?? "", ...t.options, t.quick ?? "", t.detailed ?? ""];
  else if (t) F2.add("options");
  const V = Object.values(x), gu = x.gu, en = x.en;
  if (!V.length) return ["options"];
  const any = V.some((v) => v.slice(0, 5).some(hasPic)), lang = /english|gujarati|ગુજરાતી|અંગ્રેજી|hindi|sanskrit|grammar|વ્યાકરણ/iu.test(subject), k = "ABCD".indexOf(q.answer);
  if (needsFig(x, fig)) F2.add("fig_none");
  else if (fig || any) {
    if (V.some((v) => names(v.slice(1, 5), !COUNT.test(v[0])))) F2.add("fig_names");
    if (!fig && new Set(V.map((v) => `${hasPic(v[0])}${hasPic(v[1])}`)).size > 1) F2.add("fig_lang");
  }
  if (!fig && !any && V.some((v) => /\[[^\]\n]*[■□▲△▼▽◆◇●○★☆◯][^\]\n]*\]/.test(v.slice(0, 5).join("\n")))) F2.add("fig_words");
  for (const v of V) {
    const s = v[0], o = v.slice(1, 5).map(flat), has = fig || any || /\|.*\||\t/.test(s), t = v.join("\n").replace(/!\[[^\]]*\]\([^)]*\)/g, "");
    if (!any && new Set(v.slice(1, 5).map((z) => z.replace(/\s+/g, " ").trim())).size < 4) F2.add("same");
    if (v.slice(1, 5).some((z) => !z.trim()) || !s.trim()) F2.add("options");
    if (!has && s.length < 320 && /\b(?:in|from|given|following|study|read|above) (?:the )?(?:given |following |above )?(?:table|passage|paragraph|bar graph|pie chart)\b|(?:આપેલ|નીચેના|નીચેનો|ઉપરના)\s+(?:કોષ્ટક|કોઠા|ફકર|ગદ્યખંડ|પરિચ્છેદ)/iu.test(s)) F2.add("table");
    if (!has && s.length < 160 && s.split("\n").length < 3 && /match (?:the )?(?:following|list|column)|જોડકાં જોડો|યોગ્ય જોડ/iu.test(s)) F2.add("table");
    if (/(?:\(|\b(?:which|when|that)|અને|તથા|અથવા)\s*$/iu.test(s)) F2.add("cut");
    if (/&(?:nbsp|amp|lt|gt|quot|#\d+);|<\/?(?:p|br|div|span|b|strong|sub|sup|table|td|tr|li|ul)\b[^>]*>|\\n(?![a-z])|\uFFFD|Ã.|â€/u.test(t) || (t.replace(/\\\$/g, "").split("$").length - 1) % 2) F2.add("raw");
    if (/[\p{L}\p{M},]\n(?![\n\-*|#>\d(૦-૯]|!\[|[A-DIVX]+[.)]|[Ii]+[.)]|વિધાન|કારણ|Statement|Assertion|Reason|List|યાદી)[\p{Ll}\p{Script=Gujarati}]/u.test(s) && !/\n\s*\n/.test(s)) F2.add("broken");
    if (/\*\*\s*\*\*|[^\s*]\s{3,}\S/.test(s) || v.slice(1, 5).some((z) => /\S\s{3,}\S/.test(z))) F2.add("spaces");
    if (k >= 0) {
      const Q = v[5], m = Q.match(/^\s*\**\(?([A-D])\)?\**\s*[—–:.)-]/u) ?? Q.match(/(?:correct answer|answer|સાચો જવાબ|જવાબ|सही उत्तर)\s*(?:is|છે|:|–|—)?\s*\**\s*(?:option|વિકલ્પ)?\s*\(?([A-D])\)?(?![\p{L}\p{M}\d])/u);
      if (m) {
        if (m[1] !== q.answer) F2.add("key");
      } else {
        const n = [...Q.matchAll(/\*\*([^*]{1,90})\*\*/gu)].map((z) => flat(z[1])), g = o.map((z, i) => z && n.includes(z) ? i : -1).filter((i) => i >= 0);
        if (g.length && !g.includes(k)) F2.add("key");
      }
    }
  }
  if (k < 0) F2.add("no_key");
  if (gu && en && !lang) for (let i = 0; i < 5; i++) {
    const a = nums(gu[i]), b = nums(en[i]);
    if ([...a].some((z) => !b.has(z)) && [...b].some((z) => !a.has(z))) {
      F2.add("numbers");
      break;
    }
  }
  const gj = (t) => (t.match(/\p{Script=Gujarati}/gu) ?? []).length, la = (t) => (t.replace(/!\[[^\]]*\]\([^)]*\)|\$[^$]*\$/g, "").match(/\p{Script=Latin}/gu) ?? []).length;
  if (!gu) F2.add("gu_none");
  else {
    if (!/english|અંગ્રેજી/iu.test(subject) && la(gu[0]) > 20 && gj(gu[0]) < 8) F2.add("gu_en");
    const s = gu[5] + gu[6];
    if (s.length > 80 && gj(s) < s.length * 0.12) F2.add("sol_gu_en");
  }
  if (!en) F2.add("en_none");
  else {
    if (!/gujarati|ગુજરાતી|વ્યાકરણ/iu.test(subject) && gj(en[0]) > 20) F2.add("en_gu");
  }
  const S = V.map((v) => (v[5] + v[6]).trim());
  if (S.every((s) => !s)) F2.add("sol_none");
  else if (!V.some((v) => /^### /m.test(v[6]))) F2.add("sol_old");
  else if (gu && en && S.some((s) => s.length < 200)) F2.add("sol_one_lang");
  return [...F2];
}
var SAY = { fig_none: "asks about a figure, there is none", fig_names: 'options only say "Option 1, 2, 3, 4", the figures are in one picture', fig_words: "a figure written in words", fig_lang: "the figure is there in one language only", table: "speaks of a table, passage or list that is not there", key: "the solution names another option than the key", no_key: "no answer key", same: "two options are the same", options: "an option or the question is empty", numbers: "other numbers in Gujarati and English", cut: "the question is cut off", broken: "a sentence broken over two lines", spaces: "wide gaps in the text", raw: "raw code signs or broken letters", gu_en: "the Gujarati text is English", en_gu: "the English text is Gujarati", sol_gu_en: "the Gujarati solution is English", gu_none: "no Gujarati", en_none: "no English", sol_none: "no solution", sol_one_lang: "a proper solution in one language only", sol_old: "solution not in the format of docs/SOLUTIONS.md" };
var HARD = ["fig_none", "fig_names", "fig_words", "table", "key", "no_key", "same", "options", "numbers", "cut", "raw", "gu_en", "en_gu", "sol_none"];
export {
  HARD,
  SAY,
  faults
};

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('question-check.mjs') && process.argv[2]) {
  const { readFileSync } = await import('node:fs'), d = JSON.parse(readFileSync(process.argv[2], 'utf8')), all = Array.isArray(d) ? d : d.questions, i = process.argv.indexOf('--paper'), only = i > 0 ? process.argv[i + 1] : '';
  const C = {}, P = {}; let hard = 0, n = 0;
  for (const q of all) {
    if (only && q.paperSlug !== only) continue; n++;
    const f = faults(q); for (const k of f) { C[k] = (C[k] ?? 0) + 1; ((P[`${q.examSlug ?? ''}/${q.paperSlug ?? ''}`] ??= {})[k] ??= []).push(q.qNo ?? q.id); }
    if (f.some((k) => HARD.includes(k))) hard++;
  }
  console.log(`${n} questions, ${hard} with a hard fault`); for (const k of Object.keys(SAY)) if (C[k]) console.log(String(C[k]).padStart(6), k.padEnd(13), SAY[k]);
  for (const [p, F] of Object.entries(P)) { const L = Object.entries(F).filter(([k]) => only || HARD.includes(k)); if (L.length) console.log(`\n${p}`); for (const [k, v] of L) console.log(`  ${k}: ${v.join(', ')}`); }
  if (only && hard) process.exitCode = 1;
}
