// Stops a deploy that would put an answer of a sold paper into the public files.
//   node scripts/answer-guard.mjs out
// Sold questions are the ones whose /sol/<id>.json says so (L). Their answer, reason and solution may only come from
// SRO Studio after a purchase check, so none of these files may hold them: pages, page data, /sol, /practice-data, /i18n, quiz.
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] || 'out';
const files = (dir, ok) => (fs.existsSync(path.join(out, dir)) ? fs.readdirSync(path.join(out, dir), { recursive: true }).map(String).filter(ok).map((f) => path.join(out, dir, f)) : []);
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const bad = [];
const say = (f, what) => { if (bad.length < 40) bad.push(`${path.relative(out, f)}: ${what}`); else bad.count = (bad.count ?? 40) + 1; };
const some = (o) => !!o && Object.values(o).some((v) => (Array.isArray(v) ? v.length : String(v ?? '').trim()));
const CANCELLED = /રદ થયો|cancelled in the|रद्द/;

const sold = new Set();
for (const f of files('sol', (x) => x.endsWith('.json') && x !== 'all.json')) {
  const s = json(f);
  if (!s.L) continue;
  sold.add(path.basename(f, '.json'));
  if (some(s.d) || some(s.t) || some(s.f) || s.i?.length || Object.values(s.q ?? {}).some((q) => q && !CANCELLED.test(q))) say(f, 'reason or solution of a sold question');
}
for (const f of files('practice-data', (x) => x.endsWith('.json') && x !== 'index.json'))
  for (const q of json(f).qs ?? []) if (sold.has(q.id) && (q.a || q.a2 || Object.values(q.t).some((t) => t.q && !CANCELLED.test(t.q)))) say(f, `answer of ${q.id}`);
for (const f of files('i18n/q', (x) => x.endsWith('.json') && x !== 'all.json'))
  if (sold.has(path.basename(f, '.json')) && Object.values(json(f)).some((t) => t.formula || (t.quick && !CANCELLED.test(t.quick)))) say(f, 'reason of a sold question');
if (fs.existsSync(path.join(out, 'daily-quiz.json'))) for (const q of json(path.join(out, 'daily-quiz.json'))) if (sold.has(q.id)) say(path.join(out, 'daily-quiz.json'), `answer of ${q.id}`);

// pages and their data (.txt): cards, test data, structured data
let pages = 0;
for (const dir of ['pyq', 'question', 'mcq', 'hi', 'gu']) for (const f of files(dir, (x) => /\.(html|txt)$/.test(x))) {
  const t = fs.readFileSync(f, 'utf8').replace(/\\"/g, '"');
  pages++;
  if (/data-ansl|own-correct/.test(t)) say(f, 'answer on a card');
  if (/data-al-t="?true"?>[^<]/.test(t)) say(f, 'answer in the answer line');
  for (const m of t.matchAll(/"id":"([A-Za-z0-9-]+)","qNo":\d+[^{}]*?"answer2?":"([A-D])"/g)) if (sold.has(m[1])) { say(f, `answer of ${m[1]} in the test data`); break; }
  for (const m of t.matchAll(/<article [^>]*data-q="([A-Za-z0-9-]+)"[^>]*data-ans="/g)) if (sold.has(m[1])) say(f, `answer of ${m[1]} on a card`);
  if (dir !== 'mcq' && t.includes('"isAccessibleForFree":false') && t.includes('"acceptedAnswer"')) say(f, 'answer in structured data');
}
console.log(`Answer guard: ${sold.size} sold questions, ${pages} page files checked.`);
if (bad.length) { console.error(`Answers of sold papers are public in ${bad.count ?? bad.length} places:\n  ${bad.join('\n  ')}`); process.exit(1); }
