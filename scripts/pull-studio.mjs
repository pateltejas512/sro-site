// Pulls everything published in SRO Studio into the site build.
//
//   node scripts/pull-studio.mjs [url-or-file]
//   default: https://sarkariresultout.com/wp-json/sro-studio/v1/export
//
// Writes data/studio/export.json (read by lib/data.ts and data/boards.ts) and public/studio-build.json
// (Studio reads it back to show "Website is up to date").
import fs from 'node:fs';
import { joinBrokenLines, joinSplitWords, keepsLines } from './textfix.mjs';

const src = process.argv[2] || 'https://sarkariresultout.com/wp-json/sro-studio/v1/export';
let data;
try {
  if (/^https?:/.test(src)) {
    // the export holds full solutions of sold papers: Studio only gives it to the deploy key
    const r = await fetch(src, { headers: { 'Cache-Control': 'no-cache', ...(process.env.SRO_DEPLOY_KEY ? { 'X-SRO-Deploy-Key': process.env.SRO_DEPLOY_KEY } : {}) } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    data = JSON.parse(await r.text());
  } else data = JSON.parse(fs.readFileSync(src, 'utf8'));
} catch (e) {
  // Studio unreachable: build with the committed export only when it is exactly what the website already shows
  // (same version), so a WordPress hiccup can never wipe published content from the site.
  const site = new URL('/', /^https?:/.test(src) ? src : 'https://sarkariresultout.com/').href;
  const live = await fetch(site + 'studio-build.json?t=' + Date.now()).then((r) => r.json()).catch(() => null);
  const committed = JSON.parse(fs.readFileSync('data/studio/export.json', 'utf8'));
  if (!live || committed.version !== live.version) throw new Error(`Studio export unavailable (${e.message}) and the committed copy is not the live version`);
  console.warn(`Studio export unavailable (${e.message}); using the committed copy (version ${committed.version}, same as the website).`);
  data = committed;
}
if (!Array.isArray(data.exams) || !Array.isArray(data.papers) || !Array.isArray(data.questions)) throw new Error('Not a Studio export');

const problems = [];
const slugs = new Set();
const paperKeys = new Set(data.papers.map((p) => `${p.examSlug}/${p.slug}`));
for (const q of data.questions) {
  if (!q.slug) problems.push(`${q.id}: no slug`);
  if (slugs.has(q.slug)) problems.push(`${q.id}: duplicate slug ${q.slug}`);
  slugs.add(q.slug);
  if (!paperKeys.has(`${q.examSlug}/${q.paperSlug}`)) problems.push(`${q.id}: paper ${q.examSlug}/${q.paperSlug} is not published`);
  if (!['A', 'B', 'C', 'D'].includes(q.answer)) problems.push(`${q.id}: no answer`);
  if (q.answer2 && (!['A', 'B', 'C', 'D'].includes(q.answer2) || q.answer2 === q.answer)) problems.push(`${q.id}: second accepted answer is wrong`);
  for (const [l, t] of Object.entries(q.text || {})) if (!t.stem || (t.options || []).length !== 4) problems.push(`${q.id}: ${l} text incomplete`);
}
if (problems.length) {
  console.error('Studio export problems:\n  ' + problems.join('\n  '));
  data.questions = data.questions.filter((q) => !problems.some((p) => p.startsWith(q.id + ':')));
}
// Scanner (OCR) reads θ as a capital "S": "\tan^2 S", "\sec S" → "\tan^2\theta", "\sec\theta" (only right after a trig function).
let thetaFixed = 0;
const TRIG_S = /\\(sin|cos|tan|sec|cosec|csc|cot)(\^\{?\d\}?)?\s*S(?![A-Za-z])/g;
// An apostrophe saved with its escape ("sun\'s") shows the backslash on the site: drop it between letters.
const fixStr = (t) => t.replace(TRIG_S, (_m, f, p = '') => { thetaFixed++; return `\\${f}${p}\\theta`; }).replace(/(\p{L})\\'(\p{L})/gu, "$1'$2");
const walk = (v) => (typeof v === 'string' ? fixStr(v) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v);
data.questions = data.questions.map((q) => ({ ...q, text: walk(q.text) }));
if (thetaFixed) console.log(`Fixed ${thetaFixed} θ written as S`);
// PDF line wraps inside a sentence ("… મોટો\n\nછે.") → one line again (lists, statements, tables and poems untouched).
let joined = 0;
data.questions = data.questions.map((q) => {
  if (keepsLines(q.subject)) return q;
  const text = Object.fromEntries(Object.entries(q.text || {}).map(([l, t]) => {
    const stem = joinBrokenLines(t.stem || '');
    if (stem !== t.stem) joined++;
    return [l, { ...t, stem, options: (t.options || []).map((o) => joinBrokenLines(o)) }];
  }));
  return { ...q, text };
});
if (joined) console.log(`Joined broken lines in ${joined} question texts`);
// PDF-split Gujarati words ("ઊં ચાઈ", "ડ્રોઈં ગ") → one word, in questions and solutions alike.
let split = 0;
const fxs = (v) => (typeof v === 'string' ? joinSplitWords(v) : v);
data.questions = data.questions.map((q) => {
  const text = Object.fromEntries(Object.entries(q.text || {}).map(([l, t]) => [l, { ...t, stem: fxs(t.stem), options: (t.options || []).map(fxs), quick: fxs(t.quick), detailed: fxs(t.detailed) }]));
  if (JSON.stringify(text) !== JSON.stringify(q.text || {})) split++;
  return { ...q, text };
});
if (split) console.log(`Joined PDF-split Gujarati words in ${split} questions`);
data.hidden = data.hidden || { exams: [], papers: [] };
fs.mkdirSync('data/studio', { recursive: true });
fs.writeFileSync('data/studio/export.json', JSON.stringify(data));
fs.writeFileSync('public/studio-build.json', JSON.stringify({ version: data.version, stamp: data.stamp || '', builtAt: new Date().toISOString(), questions: data.questions.length }));
console.log(`Studio v${data.version}: ${data.exams.length} exams, ${data.papers.length} papers, ${data.questions.length} questions${problems.length ? ` (${problems.length} skipped)` : ''}`);
