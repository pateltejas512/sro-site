// Splits the static site's sitemap (out/pyq/sitemap.xml, one file with every page) into files of at most
// 10,000 URLs — out/sitemaps/site-1.xml, site-2.xml … — plus out/sitemaps/index.xml. Google's limit is
// 50,000 URLs / 50 MB per file; smaller files are read faster and show per-file index coverage in
// Search Console. The WordPress plugin (sro-api SRO_SEO) lists these files in robots.txt and in the
// Rank Math sitemap index. Run after `next build`:  node scripts/split-sitemap.mjs [outDir]
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(process.argv[2] || 'out');
const src = path.join(OUT, 'pyq', 'sitemap.xml');
if (!fs.existsSync(src)) { console.log('No pyq/sitemap.xml — nothing to split.'); process.exit(0); }
const xml = fs.readFileSync(src, 'utf8');
const urls = xml.match(/<url>[\s\S]*?<\/url>/g) || [];
const site = (xml.match(/<loc>(https?:\/\/[^/<]+)/) || [])[1] || '';
const PER = 10000;
const dir = path.join(OUT, 'sitemaps');
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (/^site-\d+\.xml$/.test(f)) fs.unlinkSync(path.join(dir, f));
const files = [];
for (let i = 0; i * PER < urls.length; i++) {
  const name = `site-${i + 1}.xml`;
  const part = urls.slice(i * PER, (i + 1) * PER);
  const last = part.map((u) => (u.match(/<lastmod>([^<]+)/) || [])[1]).filter(Boolean).sort().pop() || new Date().toISOString();
  fs.writeFileSync(path.join(dir, name), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${part.join('\n')}\n</urlset>\n`);
  files.push({ name, last });
}
// The deploy does not delete server files, and the WordPress plugin lists every site-N.xml it finds. When the
// sitemap shrinks (thin question pages left out), overwrite the old higher-numbered files with an empty urlset so
// none of the removed URLs stays submitted.
for (let i = files.length + 1; i <= 20; i++) {
  fs.writeFileSync(path.join(dir, `site-${i}.xml`), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n');
}
fs.writeFileSync(path.join(dir, 'index.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files.map((f) => `<sitemap><loc>${site}/sitemaps/${f.name}</loc><lastmod>${f.last}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
console.log(`${urls.length} URLs → ${files.length} sitemap file(s) in sitemaps/`);
