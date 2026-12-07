// Site-wide QA bot: opens every built page on a phone screen, as a visitor and as a buyer, and fails on the
// bugs that keep coming back. Run after a build, against the static export served locally:
//
//   npx serve out -l 4400   (or: cd out && python3 -m http.server 4400)
//   node scripts/qa-crawl.mjs http://localhost:4400 [routes.txt]
//
// Checks per page: JS errors, sideways scroll (text wider than the phone), text split into columns by a flex box,
// unreadable text (low contrast), text under 10.5px, broken images, internal links that lead nowhere,
// missing <title>/<h1>/meta description/canonical, more than one <h1>.
import fs from 'node:fs';
import path from 'node:path';

const base = (process.argv[2] || 'http://localhost:4400').replace(/\/$/, '');
const pw = process.env.PLAYWRIGHT || 'playwright';
const { chromium } = await import(pw);

function routesFromOut(dir = 'out') {
  const out = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name === 'index.html') out.push('/' + path.relative(dir, d).split(path.sep).join('/') + (d === dir ? '' : '/')); } };
  walk(dir);
  return out.map((r) => r.replace(/^\/\/$/, '/')).filter((r) => !/\/_\//.test(r) && !/^\/404/.test(r)).sort();
}
const routes = process.argv[3] ? fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean) : routesFromOut();
const known = new Set(routes);

const buyer = { id: 1, name: 'QA', email: 'qa@example.com', plan: 'jeet-yr', planUntil: '2099-12-31', refCode: 'QA' };
const browser = await chromium.launch();
const problems = [];

async function check(page, r, who) {
  const errs = [];
  const onErr = (e) => errs.push('js: ' + String(e.message || e).slice(0, 140));
  const onCon = (m) => { if (m.type() === 'error' && !/ERR_TUNNEL|ERR_NAME|Failed to load resource|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 140)); };
  page.on('pageerror', onErr); page.on('console', onCon);
  const res = await page.goto(base + r, { waitUntil: 'load', timeout: 30000 }).catch((e) => ({ status: () => 'NAV ' + e.message.slice(0, 60) }));
  await page.waitForTimeout(500);
  const found = await page.evaluate(() => {
    const out = [];
    const W = innerWidth;
    const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; let [r, g, b, a = 1] = m.map(Number); if (/^okl(ab|ch)\(/.test(c)) return { L: Math.min(1, r ** 3), a: /\//.test(c) ? a : 1 }; if (/^color\(/.test(c)) { r *= 255; g *= 255; b *= 255; } const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return { L: 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b), a }; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const l = lum(s.backgroundColor); if (l && l.a > 0.9) return l.L; } return 1; };
    if (document.scrollingElement.scrollWidth > W + 1) {
      const wide = [];
      document.querySelectorAll('body *').forEach((el) => { const b = el.getBoundingClientRect(); if (b.width && b.right > W + 2) { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX)) return; wide.push((typeof el.className === 'string' && el.className.split(' ')[0]) || el.tagName); } });
      out.push('sideways scroll: ' + [...new Set(wide)].slice(0, 4).join(', '));
    }
    let split = 0, faint = 0, tiny = 0;
    const sample = [];
    document.querySelectorAll('body *').forEach((el) => {
      const s = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      if (!box.width || s.visibility === 'hidden' || s.display === 'none') return;
      if ((s.display === 'flex' || s.display === 'inline-flex') && s.flexDirection.startsWith('row')) {
        const kids = [...el.childNodes];
        const txt = kids.some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
        const inl = kids.some((n) => n.nodeType === 1 && /^(B|STRONG|EM|I|A|CODE)$/.test(n.tagName) && n.textContent.trim());
        if (txt && inl && el.textContent.trim().length > 24) { split++; if (sample.length < 3) sample.push(el.textContent.trim().slice(0, 40)); }
      }
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own) return;
      if (parseFloat(s.fontSize) < 10.5) tiny++;
      const fg = lum(s.color); const bg = el.closest('.logo, [class*="lw-"], .brand-word') ? null : bgOf(el);
      if (fg && bg !== null && fg.a > 0.5) { const [a, b] = [fg.L, bg].sort((x, y) => y - x); if ((a + 0.05) / (b + 0.05) < 2.6) faint++; }
    });
    if (split) out.push(`text split into columns (${split}): ${sample.join(' | ')}`);
    if (faint) out.push(`hard-to-read text: ${faint} element(s)`);
    if (tiny > 2) out.push(`text under 10.5px: ${tiny}`);
    const bad = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && !/^data:/.test(i.src) && new URL(i.src).host === location.host).map((i) => i.src.split('/').pop());
    if (bad.length) out.push('broken images: ' + bad.slice(0, 3).join(', '));
    const h1 = document.querySelectorAll('h1').length;
    if (h1 !== 1) out.push(`h1 count ${h1}`);
    if (!document.title || document.title.length < 15) out.push('weak <title>');
    if (!document.querySelector('meta[name=description]')?.content) out.push('no meta description');
    if (!document.querySelector('link[rel=canonical]')) out.push('no canonical');
    const links = [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href').split('#')[0].split('?')[0]).filter((h) => h && !/\.(json|xml|txt|png|jpg|webp|svg|pdf)$/.test(h));
    return { out, links: [...new Set(links)] };
  });
  page.off('pageerror', onErr); page.off('console', onCon);
  const st = typeof res?.status === 'function' ? res.status() : 200;
  if (st !== 200 && st !== 304) found.out.unshift('status ' + st);
  const dead = found.links.map((h) => (h.endsWith('/') ? h : h + '/')).filter((h) => !known.has(h) && !/^\/(question|hi|gu|en|sol|my|test|api|wp-|about-us|contact-us|privacy-policy|terms-and-condition|disclaimer|rank-predictor)\//.test(h) && !/\/test\/$/.test(h) && !/(recruitment|bharti|result|admit-card|answer-key|notification|call-letter|exam-date|^\/category\/)/.test(h)); // job posts live on WordPress
  if (dead.length) found.out.push('links to missing pages: ' + dead.slice(0, 4).join(', '));
  for (const e of errs) found.out.push(e);
  if (found.out.length) problems.push(`[${who}] ${r}\n   - ${found.out.join('\n   - ')}`);
}

for (const who of ['visitor', 'buyer']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.goto(base + '/');
  await page.evaluate((u) => { localStorage.clear(); if (u) localStorage.setItem('sro:demo-user', JSON.stringify(u)); }, who === 'buyer' ? buyer : null);
  for (const r of routes) await check(page, r, who);
  await ctx.close();
}
await browser.close();
console.log(`${routes.length} pages × 2 checked. ${problems.length ? problems.length + ' with problems:' : 'No problems.'}`);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
