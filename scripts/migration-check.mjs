// Domain-move safety net (sarkariresultout.com → mockexam.in). Runs in GitHub Actions (.github/workflows/migration-check.yml).
//
//   node scripts/migration-check.mjs snapshot            → reads every sitemap of OLD and writes data/migration/url-inventory.txt
//   node scripts/migration-check.mjs check [sample]       → for the inventory (all, or a sample incl. every WordPress post/page):
//        OLD + path must answer 301 in ONE hop to NEW + same path (or to the page the old /pyq/ rules point at),
//        and that URL must answer 200. Writes data/migration/report.json and fails the job on any error.
//   node scripts/migration-check.mjs live [sample]        → before go-live: every inventory URL must answer 200 on OLD (finds 404s now).
//
// Env: OLD (default https://sarkariresultout.com), NEW (default https://mockexam.in), CONCURRENCY (default 4 — Hostinger rate-limits).
import fs from 'node:fs';
import path from 'node:path';

const OLD = (process.env.OLD || 'https://sarkariresultout.com').replace(/\/$/, '');
const NEW = (process.env.NEW || 'https://mockexam.in').replace(/\/$/, '');
const CONC = Number(process.env.CONCURRENCY || 4);
const DIR = 'data/migration';
const INV = path.join(DIR, 'url-inventory.txt');
const UA = 'Mozilla/5.0 (compatible; MockExamMigrationCheck/1.0; +https://mockexam.in)';
const [mode = 'check', sampleArg] = process.argv.slice(2);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, opts = {}) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': UA }, ...opts });
      if (r.status === 429 || r.status === 503) { await sleep(2000 * (i + 1)); continue; }
      return r;
    } catch (e) { if (i === 3) throw e; await sleep(1500 * (i + 1)); }
  }
  return fetch(url, { redirect: 'manual', headers: { 'user-agent': UA }, ...opts });
}
const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);

async function snapshot() {
  const seen = new Set();
  const sitemaps = [...locs(await (await get(`${OLD}/sitemap_index.xml`, { redirect: 'follow' })).text()), `${OLD}/pyq/sitemap.xml`];
  const counts = {};
  for (const sm of sitemaps) {
    const r = await get(sm, { redirect: 'follow' });
    if (!r.ok) { counts[sm] = `HTTP ${r.status}`; continue; }
    const xml = await r.text();
    // A nested sitemap index (e.g. /pyq/sitemap.xml split into parts) is followed one level down.
    const inner = /<sitemapindex/i.test(xml) ? locs(xml) : null;
    const list = inner ? (await Promise.all(inner.map(async (u) => locs(await (await get(u, { redirect: 'follow' })).text())))).flat() : locs(xml);
    counts[new URL(sm).pathname] = list.length;
    for (const u of list) { try { const x = new URL(u); seen.add(x.pathname + x.search); } catch {} }
  }
  seen.add('/'); seen.add('/robots.txt'); seen.add('/sitemap_index.xml');
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(INV, [...seen].sort().join('\n') + '\n');
  console.log(JSON.stringify({ total: seen.size, counts }, null, 2));
}

function pick(all, n) {
  if (!n || n >= all.length) return all;
  const wp = all.filter((p) => !/^\/(question|gu|hi|pyq|mcq|test-series|exams|current-affairs|daily-quiz)\//.test(p)); // WordPress posts/pages: always all
  const rest = all.filter((p) => !wp.includes(p));
  const step = Math.max(1, Math.floor(rest.length / Math.max(1, n - wp.length)));
  return [...wp, ...rest.filter((_, i) => i % step === 0)];
}

async function pool(items, fn) {
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: CONC }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

async function check(live) {
  const all = fs.readFileSync(INV, 'utf8').split('\n').filter(Boolean);
  const list = pick(all, Number(sampleArg) || 0);
  console.log(`${live ? 'live' : 'check'}: ${list.length} of ${all.length} URLs, concurrency ${CONC}`);
  const t0 = Date.now();
  const rows = await pool(list, async (p) => {
    try {
      const r1 = await get(OLD + p);
      if (live) return { p, ok: r1.status === 200, s: r1.status, why: r1.status === 200 ? '' : 'sitemap URL not 200', to: r1.headers.get('location') || '' };
      const loc = r1.headers.get('location') || '';
      const target = loc ? new URL(loc, OLD + p).href : '';
      const sameHost = target.startsWith(NEW + '/');
      const samePath = target === NEW + p || target === NEW + p.replace(/\/?$/, '/');
      if (r1.status !== 301 || !sameHost) return { p, ok: false, s: r1.status, to: target, why: r1.status !== 301 ? 'not 301' : 'wrong host' };
      const r2 = await get(target);
      const ok = r2.status === 200;
      return { p, ok, s: r1.status, to: target, s2: r2.status, why: ok ? (samePath ? '' : 'path changed (old rule)') : (r2.status >= 300 && r2.status < 400 ? 'redirect chain' : `final ${r2.status}`) };
    } catch (e) { return { p, ok: false, why: String(e.message || e) }; }
  });
  const bad = rows.filter((r) => !r.ok);
  const report = { at: new Date().toISOString(), mode: live ? 'live' : 'check', old: OLD, new: NEW, tested: rows.length, failed: bad.length, seconds: Math.round((Date.now() - t0) / 1000), failures: bad.slice(0, 500), pathChanged: rows.filter((r) => r.why === 'path changed (old rule)').slice(0, 200) };
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, `report-${report.mode}.json`), JSON.stringify(report, null, 2));
  console.log(`tested ${rows.length}, failed ${bad.length} in ${report.seconds}s`);
  bad.slice(0, 40).forEach((r) => console.log('FAIL', r.p, r.s ?? '', r.s2 ?? '', r.to ?? '', r.why ?? ''));
  if (bad.length) process.exitCode = 1;
}

if (mode === 'snapshot') await snapshot();
else if (mode === 'live') await check(true);
else await check(false);
