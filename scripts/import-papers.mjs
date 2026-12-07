// Import question papers from Excel / CSV into SRO Studio — no browser, no copy-paste.
// Put a file at  imports/<exam-slug>/<paper-slug>.xlsx  (or .csv) and push: the "Import papers" GitHub workflow
// runs this script, which reads the sheet with the same rules as Studio → Import (SRO template headers:
// q_no, language, question, option_a … option_d, answer, explanation, solution, subject, chapter, topic …),
// groups the languages of each question, and sends them to Studio as DRAFTS (nothing goes live until the paper is
// checked and published in Studio). An optional  imports/<exam>/<paper>.key.txt  holds the official answer key
// ("1-B, 2-C …"); the key wins over the sheet. A report is written to imports/<exam>/<paper>.report.txt.
//
// Usage:  SITE=https://mockexam.in/ SRO_DEPLOY_KEY=… node scripts/import-papers.mjs imports/gsssb-cce/2026-12-07-shift-1.xlsx [more files]
//         add --dry to only check the file and print the report.
import fs from 'node:fs';
import path from 'node:path';
import * as XLSX from 'xlsx';

const ORDER = ['A', 'B', 'C', 'D'];
const ALIAS = {
  qno: 'qNo', questionno: 'qNo', questionnumber: 'qNo', qnumber: 'qNo', no: 'qNo', sr: 'qNo', srno: 'qNo', sno: 'qNo', number: 'qNo', q: 'qNo', num: 'qNo',
  language: 'lang', lang: 'lang', bhasha: 'lang',
  question: 'stem', questiontext: 'stem', stem: 'stem', prashna: 'stem', questions: 'stem',
  optiona: 'a', a: 'a', option1: 'a', opt1: 'a', opta: 'a',
  optionb: 'b', b: 'b', option2: 'b', opt2: 'b', optb: 'b',
  optionc: 'c', c: 'c', option3: 'c', opt3: 'c', optc: 'c',
  optiond: 'd', d: 'd', option4: 'd', opt4: 'd', optd: 'd',
  answer: 'answer', ans: 'answer', correct: 'answer', correctanswer: 'answer', correctoption: 'answer', key: 'answer', answerkey: 'answer', rightanswer: 'answer',
  explanation: 'quick', quick: 'quick', shortexplanation: 'quick', reason: 'quick', shortsolution: 'quick', explain: 'quick',
  solution: 'detailed', detailedsolution: 'detailed', fullsolution: 'detailed', steps: 'detailed', detailed: 'detailed', stepbystepsolution: 'detailed',
  tip: 'tip', trick: 'tip', examtip: 'tip', shorttrick: 'tip',
  formula: 'formula', formulas: 'formula', keyformula: 'formula', keyformulas: 'formula',
  subject: 'subject', chapter: 'chapter', unit: 'chapter', topic: 'topic', subtopic: 'subtopic', concept: 'concept',
  difficulty: 'difficulty', level: 'difficulty', figure: 'figure', diagram: 'figure', image: 'figure', hasfigure: 'figure', figureneeded: 'figure',
};
const GU = /[઀-૿]/, DEV = /[ऀ-ॿ]/;
const LANGS = { en: 'en', eng: 'en', english: 'en', hi: 'hi', hin: 'hi', hindi: 'hi', 'हिन्दी': 'hi', 'हिंदी': 'hi', gu: 'gu', guj: 'gu', gujarati: 'gu', 'ગુજરાતી': 'gu' };
const ANS = { A: 'A', B: 'B', C: 'C', D: 'D', 1: 'A', 2: 'B', 3: 'C', 4: 'D', 'क': 'A', 'ख': 'B', 'ग': 'C', 'घ': 'D', 'અ': 'A', 'બ': 'B', 'ખ': 'B', 'ગ': 'C', 'ડ': 'D', 'ઘ': 'D' };
const norm = (k) => String(k || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const cell = (v) => (v == null ? '' : String(v).replace(/\r\n?/g, '\n').replace(/<br\s*\/?>/gi, '\n').trim());
const cleanOpt = (s) => cell(s).replace(/^\s*[([]?\s*(?:[A-Da-d1-4]|[કખગઘઅબડ]|[कखगघअबसद])\s*[)\].:-]\s+/, '').trim();
const lang = (v, text) => LANGS[String(v || '').trim().toLowerCase()] || (GU.test(text) ? 'gu' : DEV.test(text) ? 'hi' : 'en');
function answerOf(v, options) {
  let s = cell(v);
  if (!s) return '';
  const exact = options.findIndex((o) => o && o.toLowerCase() === s.toLowerCase());
  if (exact >= 0) return ORDER[exact];
  s = s.replace(/^(correct\s*)?(answer|ans|option|opt)\s*[:.\-]?\s*/i, '').replace(/[()[\]{}.:\-\s]/g, '');
  s = s.length > 1 ? s[0] : s;
  return ANS[s.toUpperCase()] || ANS[s] || '';
}
const difficulty = (v) => { const s = String(v || '').toLowerCase(); return /easy|simple|saral/.test(s) ? 'Easy' : /hard|difficult|tough|kathin/.test(s) ? 'Hard' : /med|mod|avg|average/.test(s) ? 'Moderate' : ''; };
function readKey(file) {
  const key = {};
  if (!fs.existsSync(file)) return key;
  const re = /(\d{1,3})\s*[).:\-–=]?\s*\(?\s*([A-Da-d1-4])\s*\)?(?![A-Za-z])/g;
  let m;
  const t = fs.readFileSync(file, 'utf8');
  while ((m = re.exec(t))) key[+m[1]] = ANS[m[2].toUpperCase()] || '';
  return key;
}

function parse(file) {
  const wb = XLSX.read(fs.readFileSync(file), { type: 'buffer' });
  const table = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
  const hi = table.findIndex((r) => r.some((c) => ['question', 'questiontext', 'stem'].includes(norm(c))));
  if (hi < 0) throw new Error('No "question" column found. Use the SRO template headers (q_no, language, question, option_a …).');
  const head = table[hi].map((c) => ALIAS[norm(c)] || null);
  const rows = [];
  table.slice(hi + 1).forEach((r, i) => {
    if (!r || r.every((c) => !cell(c))) return;
    const o = { row: hi + i + 2 };
    head.forEach((k, j) => { if (k && o[k] === undefined) o[k] = cell(r[j]); });
    if (!o.stem && !o.a) return;
    const options = [o.a, o.b, o.c, o.d].map(cleanOpt);
    let quick = o.quick || '', detailed = o.detailed || '';
    if (!quick && detailed && detailed.length < 450) { quick = detailed; detailed = ''; }
    rows.push({ ...o, qNo: parseInt(String(o.qNo || '').replace(/[^0-9]/g, ''), 10) || 0, lang: lang(o.lang, o.stem || ''), options, answer: answerOf(o.answer, options), quick, detailed });
  });
  return rows;
}

function build(rows, key) {
  const errors = [], warns = [], items = {};
  const seen = new Set();
  for (const r of rows) {
    const where = `row ${r.row} (Q${r.qNo || '?'} ${r.lang})`;
    if (!r.qNo) { errors.push(`${where}: Q.No missing`); continue; }
    if (!r.stem) { errors.push(`${where}: question text empty`); continue; }
    if (r.options.some((o) => !o)) { errors.push(`${where}: an option is empty`); continue; }
    if (seen.has(`${r.qNo}|${r.lang}`)) { errors.push(`${where}: appears twice`); continue; }
    seen.add(`${r.qNo}|${r.lang}`);
    let answer = r.answer;
    if (key[r.qNo] && answer && key[r.qNo] !== answer) { warns.push(`${where}: sheet says ${answer}, official key says ${key[r.qNo]} → using the key`); answer = key[r.qNo]; }
    else if (key[r.qNo]) answer = key[r.qNo];
    if (!answer) warns.push(`${where}: no answer`);
    if (r.quick.split(/\s+/).filter(Boolean).length < 15) warns.push(`${where}: explanation under 15 words`);
    if (!r.subject || !r.chapter || !r.topic) warns.push(`${where}: subject/chapter/topic missing`);
    const it = items[r.qNo] = items[r.qNo] || { qNo: r.qNo, text: {}, primaryLang: r.lang };
    it.text[r.lang] = { stem: r.stem, options: r.options, quick: r.quick, ...(r.detailed ? { detailed: r.detailed } : {}), ...(r.tip ? { tip: r.tip } : {}), ...(r.formula ? { formula: r.formula.split(/\n/).map((x) => x.trim()).filter(Boolean).slice(0, 8) } : {}) };
    for (const k of ['subject', 'chapter', 'topic', 'subtopic', 'concept']) if (r[k] && !it[k]) it[k] = r[k];
    if (difficulty(r.difficulty) && !it.difficulty) it.difficulty = difficulty(r.difficulty);
    if (answer) {
      if (it.answer && it.answer !== answer) errors.push(`Q${r.qNo}: answers differ between languages (${it.answer} / ${answer})`);
      it.answer = answer;
    }
    if (/^(y|yes|true|1|haan|ha)$/i.test(r.figure || '')) it.figureNeeded = true;
  }
  return { items: Object.values(items), errors, warns };
}

async function send(site, keyHeader, exam, paper, items) {
  let created = 0, updated = 0; const errors = [];
  for (let i = 0; i < items.length; i += 50) {
    const res = await fetch(`${site}wp-json/sro-studio/v1/questions/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-SRO-Deploy-Key': keyHeader },
      body: JSON.stringify({ exam, paper, items: items.slice(i, i + 50) }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Studio said ${res.status}: ${body.message || 'unknown error'}`);
    created += body.created || 0; updated += body.updated || 0; errors.push(...(body.errors || []));
  }
  return { created, updated, errors };
}

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const files = args.filter((a) => !a.startsWith('--') && /\.(xlsx|xls|csv)$/i.test(a));
const site = (process.env.SITE || 'https://sarkariresultout.com/').replace(/\/?$/, '/');
let failed = false;
for (const file of files) {
  const exam = path.basename(path.dirname(file));
  const paper = path.basename(file).replace(/\.(xlsx|xls|csv)$/i, '');
  const lines = [`File: ${file}`, `Exam: ${exam} · Paper: ${paper}`];
  try {
    const { items, errors, warns } = build(parse(file), readKey(file.replace(/\.(xlsx|xls|csv)$/i, '.key.txt')));
    lines.push(`${items.length} questions read · ${errors.length} errors · ${warns.length} warnings`);
    if (errors.length) { failed = true; lines.push('', 'ERRORS (fix these, nothing was imported):', ...errors); }
    else if (!dry) {
      if (!process.env.SRO_DEPLOY_KEY) throw new Error('SRO_DEPLOY_KEY is not set');
      const r = await send(site, process.env.SRO_DEPLOY_KEY, exam, paper, items);
      lines.push(`Imported to Studio as drafts: ${r.created} new, ${r.updated} updated.`, ...(r.errors.length ? ['Studio errors:', ...r.errors] : []));
      lines.push('Next: open Studio → this paper → check the questions → Publish.');
    }
    if (warns.length) lines.push('', 'Warnings:', ...warns);
  } catch (e) { failed = true; lines.push(`FAILED: ${e.message}`); }
  const report = lines.join('\n');
  console.log(report + '\n');
  fs.writeFileSync(file.replace(/\.(xlsx|xls|csv)$/i, '.report.txt'), report + '\n');
}
process.exit(failed ? 1 : 0);
