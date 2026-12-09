// IndexNow: tells Bing, Yandex, Seznam, Naver (and through Bing: ChatGPT search, Copilot, DuckDuckGo) which pages
// are new, minutes after a deploy, instead of waiting for a crawl.
//   node scripts/indexnow.mjs prepare out   → before upload: new URLs = this build's sitemap − the live sitemap
//   node scripts/indexnow.mjs send          → after upload: submit them (10,000 per request)
// The key file (public/<key>.txt) is deployed with the site; the key is not a secret.
import fs from 'node:fs';
import path from 'node:path';

const KEY = fs.readdirSync(path.join(process.cwd(), 'public')).find((f) => /^[a-f0-9]{32}\.txt$/.test(f))?.slice(0, 32);
const SITE = (process.env.SITE || 'https://sarkariresultout.com/').replace(/\/?$/, '/');
const LIST = process.env.INDEXNOW_LIST || path.join(process.env.RUNNER_TEMP || '/tmp', 'indexnow-urls.json');
const HUBS = ['', 'pyq/', 'test-series/', 'mcq/', 'updates/', 'exams/', 'current-affairs/', 'daily-quiz/'];
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());

async function liveUrls() {
  const get = async (u) => { try { const r = await fetch(u, { headers: { 'user-agent': 'SRO-IndexNow/1.0' } }); return r.ok ? await r.text() : ''; } catch { return ''; } };
  const idx = await get(`${SITE}sitemaps/index.xml`);
  const maps = idx ? locs(idx) : [`${SITE}pyq/sitemap.xml`];
  const out = new Set();
  for (const m of maps) for (const u of locs(await get(m))) out.add(u);
  return out;
}
function buildUrls(dir) {
  const sm = path.join(dir, 'sitemaps');
  const files = fs.existsSync(sm) ? fs.readdirSync(sm).filter((f) => /^site-\d+\.xml$/.test(f)).map((f) => path.join(sm, f)) : [path.join(dir, 'pyq', 'sitemap.xml')];
  return files.filter((f) => fs.existsSync(f)).flatMap((f) => locs(fs.readFileSync(f, 'utf8')));
}

const [mode, dir = 'out'] = process.argv.slice(2);
if (!KEY) { console.log('IndexNow: no key file in public/, skipped.'); process.exit(0); }
if (mode === 'prepare') {
  const now = buildUrls(dir);
  const old = await liveUrls();
  // first run (or live sitemap unreachable): send everything once; afterwards only what is new
  const fresh = old.size ? now.filter((u) => !old.has(u)) : now;
  const list = [...new Set([...HUBS.map((h) => SITE + h), ...fresh])].filter((u) => u.startsWith(SITE));
  fs.writeFileSync(LIST, JSON.stringify(list));
  console.log(`IndexNow: ${list.length} URLs to submit (${fresh.length} new of ${now.length}; live had ${old.size}).`);
} else if (mode === 'send') {
  if (!fs.existsSync(LIST)) { console.log('IndexNow: nothing prepared.'); process.exit(0); }
  const list = JSON.parse(fs.readFileSync(LIST, 'utf8'));
  const host = new URL(SITE).host;
  for (let i = 0; i < list.length; i += 10000) {
    const urlList = list.slice(i, i + 10000);
    try {
      const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList }) });
      console.log(`IndexNow: ${urlList.length} URLs → HTTP ${r.status}`);
    } catch (e) { console.log(`IndexNow: failed (${e.message}) — the next deploy tries again.`); }
  }
} else console.log('usage: indexnow.mjs prepare <out> | send');
