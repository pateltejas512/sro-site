// SEO guard: runs after `next build` + split-sitemap, before upload. It stops a deploy that would repeat the
// November/December 2026 mistake (tens of thousands of thin auto-generated pages sent to Google) and reports
// on-page problems in the GitHub job summary.
//
//   node scripts/seo-guard.mjs out
//
// Hard stops (deploy fails):
//   1. A URL in the sitemap whose page says noindex (sitemap and robots disagree).
//   2. The sitemap grows by more than 15% and more than 300 URLs in one deploy compared with the live site.
//      A big, deliberate launch is allowed with a commit message containing [seo-growth-ok]
//      or the repository variable SEO_ALLOW_GROWTH=1.
// Reported only (job summary): missing or duplicate titles, missing/short/long meta descriptions,
// missing or wrong canonical, thin pages (under 200 words of visible text).
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.argv[2] || 'out');
const SITE = (process.env.SITE || 'https://sarkariresultout.com/').replace(/\/?$/, '/');
const GROWTH_PCT = 0.15;
const GROWTH_MIN = 300;
const THIN_WORDS = 200;
const allowGrowth = process.env.SEO_ALLOW_GROWTH === '1' || /\[seo-growth-ok\]/i.test(process.env.COMMIT_MSG || '');

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

function buildUrls() {
  const sm = path.join(OUT, 'sitemaps');
  const files = fs.existsSync(sm) ? fs.readdirSync(sm).filter((f) => /^site-\d+\.xml$/.test(f)).map((f) => path.join(sm, f)) : [path.join(OUT, 'pyq', 'sitemap.xml')];
  return [...new Set(files.filter((f) => fs.existsSync(f)).flatMap((f) => locs(fs.readFileSync(f, 'utf8'))))];
}
async function liveCount() {
  const get = async (u) => { try { const r = await fetch(u, { headers: { 'user-agent': 'SRO-SEO-Guard/1.0' }, signal: AbortSignal.timeout(30000) }); return r.ok ? await r.text() : ''; } catch { return ''; } };
  const idx = await get(`${SITE}sitemaps/index.xml`);
  if (!idx) return -1;
  const seen = new Set();
  for (const m of locs(idx)) for (const u of locs(await get(m))) seen.add(u);
  return seen.size;
}
function fileFor(url) {
  const p = decodeURIComponent(new URL(url).pathname).replace(/^\/+/, '');
  const cands = p === '' ? ['index.html'] : [path.join(p, 'index.html'), p.replace(/\/$/, '') + '.html', p];
  return cands.map((c) => path.join(OUT, c)).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
}

const urls = buildUrls();
const issues = { noindex: [], missingFile: [], noTitle: [], dupTitle: [], badDesc: [], badCanonical: [], thin: [] };
const titles = new Map();
for (const u of urls) {
  if (!u.startsWith(SITE)) continue; // WordPress posts live in Rank Math's own sitemap, not in this build
  const f = fileFor(u);
  if (!f) { issues.missingFile.push(u); continue; }
  const html = fs.readFileSync(f, 'utf8');
  const robots = (html.match(/<meta[^>]+name=["']robots["'][^>]*>/i) || [''])[0];
  if (/noindex/i.test(robots)) issues.noindex.push(u);
  const title = decode(((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').trim());
  if (!title) issues.noTitle.push(u); else titles.set(title, [...(titles.get(title) || []), u]);
  const desc = decode(((html.match(/<meta[^>]+name=["']description["'][^>]+content=(["'])([\s\S]*?)\1/i) || [])[2] || '').trim());
  if (desc.length < 70 || desc.length > 160) issues.badDesc.push(`${u} (${desc.length})`);
  const canon = (html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) || [])[1];
  if (!canon || new URL(canon, SITE).href.replace(/\/?$/, '/') !== u.replace(/\/?$/, '/')) issues.badCanonical.push(`${u} → ${canon || 'none'}`);
  const body = (html.match(/<main[\s\S]*?<\/main>/i) || html.match(/<body[\s\S]*<\/body>/i) || [html])[0]
    .replace(/<(script|style|noscript|svg|nav|header|footer)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
  const words = decode(body).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  if (words < THIN_WORDS) issues.thin.push(`${u} (${words} words)`);
}
for (const [t, list] of titles) if (list.length > 1) issues.dupTitle.push(`"${t}" ×${list.length}: ${list.slice(0, 3).join(', ')}`);

const live = process.env.SEO_LIVE_COUNT ? Number(process.env.SEO_LIVE_COUNT) : await liveCount(); // SEO_LIVE_COUNT: tests only
const now = urls.length;
const grew = live > 0 && now > live * (1 + GROWTH_PCT) && now - live > GROWTH_MIN;

const fails = [];
if (issues.noindex.length) fails.push(`${issues.noindex.length} sitemap URL(s) say noindex — remove them from the sitemap or index them`);
if (grew && !allowGrowth) fails.push(`sitemap grows from ${live} to ${now} URLs (+${now - live}). Mass page launches caused the Nov–Dec 2026 traffic crash. If this launch is deliberate and every new page is full-quality, put [seo-growth-ok] in the commit message.`);

const sec = (name, list) => (list.length ? `\n### ${name}: ${list.length}\n${list.slice(0, 15).map((x) => `- ${x}`).join('\n')}${list.length > 15 ? `\n- … ${list.length - 15} more` : ''}\n` : '');
const report = `## SEO guard\n\nSitemap URLs: **${now}** (live: ${live < 0 ? 'unreachable' : live})${grew ? ` — growth over ${GROWTH_PCT * 100}%${allowGrowth ? ' (allowed)' : ''}` : ''}\n\n${fails.length ? `**Stopped:**\n${fails.map((f) => `- ${f}`).join('\n')}\n` : 'No hard problems.\n'}`
  + sec('Sitemap URL says noindex', issues.noindex) + sec('Sitemap URL with no built page', issues.missingFile) + sec('No title', issues.noTitle)
  + sec('Duplicate titles', issues.dupTitle) + sec('Meta description not 70–160 chars', issues.badDesc) + sec('Canonical missing or not self', issues.badCanonical)
  + sec(`Thin pages (< ${THIN_WORDS} words)`, issues.thin);
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
if (fails.length) process.exit(1);
