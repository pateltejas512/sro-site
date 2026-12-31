// How a question's text is mended when it is PRINTED (the stored text never changes). Ported from the phone app.
// A question typed line by line from the printed paper breaks in the middle of its sentence: here the sentence is made whole
// again, and a missing space after a full stop or a comma comes back. Lists, statements, tables, figures, equations and
// formulas keep their lines. Tests: node scripts/question-display.test.mjs
const END = /[.?!:;।…”"')\]–—-]\s*$|__\s*$/;
const START = /^\s*(?:[(\[]?(?:\d{1,3}|[A-Za-z]|[ivxIVX]{1,4}|[૦-૯]{1,3}|[કખગઘચછજઝ]|[०-९]{1,3})[).\]:]|[-*•–|>#]|!\[|\$\$|\\\[|(?:વિધાન|કારણ|નિવેદન|તારણ|Statement|Reason|Assertion|Conclusion|Note|નોંધ|List|યાદી|જોડકાં)(?![\p{L}\p{M}]))/u;
const ROW = /\|.*\||\t/;
/** "v(t) = 628 sin(…) V": an equation has a line of its own (no real word stands before the "="). */
const EQUATION = /^(?![^=]*[A-Za-z]{3})[^=\u0900-\u0AFF]{1,24}=/;
const wraps = (a: string, b: string) => a.trim().length >= 28 && b.trim().length > 0
  && !END.test(a) && !START.test(b) && !START.test(a.replace(/^\s*\d{1,3}[.)]\s/, '')) && !ROW.test(a) && !ROW.test(b)
  && !EQUATION.test(a) && !EQUATION.test(b)
  && !/^\s*[A-Z‘'“"]/.test(b) && !/^[^:]{1,26}:/.test(b) && !/^\s*પ્રશ્ન\s*:/.test(b) && !/\$\$|!\[/.test(a + b);

/** The spaces of one line. Formulas, web addresses and pictures are left alone. */
const gaps = (l: string) => l.split(/(!\[[^\]]*\]\([^)]*\)|\$[^$]*\$|https?:\S+)/).map((p, i) => i % 2 ? p : p
  .replace(/((?:છે|છો|હતો|હતી|હતું|હતા|નથી|હોય|થાય|કરો|હશે|આવે|મળે)[.?!])(?=[\u0A80-\u0AFFA-Za-z0-9“"(])/g, '$1 ')
  .replace(/([\u0A80-\u0AFF])([,;])(?=[\u0A80-\u0AFFA-Za-z])/g, '$1$2 ')
  .replace(/([a-z]{2,}|\d)([,;])(?=[A-Za-z]{2,})/g, '$1$2 ')
  .replace(/([a-z]{3,}|\d)([.?!])(?=[A-Z][a-z]+ |[A-Z] )/g, '$1$2 ')
  .replace(/([\u0A80-\u0AFFa-z]) {2,}(?=[\u0A80-\u0AFFa-z])/g, '$1 ')).join('');

// "[ડાબે ●, મધ્યમાં ◇, જમણે ▲]" becomes the drawing that it describes.
const AT: [RegExp, number, number][] = [[/^(?:left|ડાબે|ડાબી બાજુ|बाएँ|बाएं|बायें)$/iu, 0, 0], [/^(?:middle|cent(?:re|er)|મધ્યમાં|વચ્ચે|मध्य में|बीच में)$/iu, 1, 1], [/^(?:right|જમણે|જમણી બાજુ|दाएँ|दाएं|दायें)$/iu, 0, 2], [/^(?:top|ઉપર|ऊपर)$/iu, 2, 0], [/^(?:bottom|નીચે|नीचे)$/iu, 2, 2]];
const D: Record<string, string> = { '●': 'c1', '○': 'c0', '◯': 'c0', '■': 's1', '□': 's0', '◆': 'd1', '◇': 'd0', '▲': 'u1', '△': 'u0', '▼': 'v1', '▽': 'v0', '★': 'x1', '☆': 'x0' };
const form = (k: string, x: number, y: number) => { const a = `fill="${k[1] === '1' ? '#0c1b4d' : 'none'}" stroke="#0c1b4d" stroke-width="3" stroke-linejoin="round"`, P = (p: number[][]) => `<polygon points="${p.map(([i, j]) => `${x + i},${y + j}`).join(' ')}" ${a}/>`; return k[0] === 'c' ? `<circle cx="${x}" cy="${y}" r="16" ${a}/>` : P(({ s: [[-15, -15], [15, -15], [15, 15], [-15, 15]], d: [[0, -19], [19, 0], [0, 19], [-19, 0]], u: [[0, -17], [18, 14], [-18, 14]], v: [[0, 17], [18, -14], [-18, -14]], x: Array.from({ length: 10 }, (_v, i) => { const r = i % 2 ? 8 : 19, t = (Math.PI * i) / 5; return [Math.round(r * Math.sin(t) * 10) / 10, Math.round(-r * Math.cos(t) * 10) / 10]; }) } as Record<string, number[][]>)[k[0]]); };
export const shapes = (t: string): string => /[■□▲△▼▽◆◇●○★☆◯]/.test(t) ? t.replace(/\[([^[\]\n]{5,90})\]\s*\.?/g, (all: string, s: string) => {
  const P = s.split(/\s*[,;]\s*/).map((p) => { const m = p.trim().match(/^(.+?)\s*[:=]?\s*([■□▲△▼▽◆◇●○★☆◯])$/u), w = m && AT.find((r) => r[0].test(m[1].trim())); return m && w ? [{ ax: w[1], n: w[2], k: D[m[2]] }] : []; }).flat();
  if (P.length < 2 || P.length > 3 || P.length !== s.split(/\s*[,;]\s*/).length || new Set(P.map((p) => p.n)).size < P.length) return all;
  const up = P.some((p) => p.ax === 2); if (up && P.some((p) => p.ax === 0)) return all; P.sort((a, b) => a.n - b.n);
  const w = up ? 70 : 60 * P.length + 10, h = up ? 60 * P.length + 10 : 70, svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="6" fill="#fff" stroke="#0c1b4d" stroke-width="2"/>${P.map((p, i) => up ? form(p.k, 35, 35 + 60 * i) : form(p.k, 35 + 60 * i, 35)).join('')}</svg>`;
  return `\n![${s.trim()}](data:image/svg+xml,${encodeURIComponent(svg).replace(/\(/g, '%28').replace(/\)/g, '%29')})\n`; }).trim() : t;

/** A figure that was typed into the text as <svg> code becomes a picture: in an <img> it can run nothing. */
export const drawn = (t0: string) => { const t = shapes(t0); return /<svg/i.test(t) ? t.replace(/<svg[\s\S]*?<\/svg>/gi, (s) =>
  `\n![](data:image/svg+xml,${encodeURIComponent(/\sxmlns=/.test(s) ? s : s.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')).replace(/\(/g, '%28').replace(/\)/g, '%29')})\n`) : t; };

/** keepLines: literature (a poem keeps its lines); only the spaces and the figures are mended. */
export function mend(text: string, keepLines = false): string {
  if (!text) return text;
  const t = drawn(text), keep = keepLines || /કાવ્ય|પંક્તિ|દોહ|છંદ|poem|verse|stanza/i.test(text), out: string[] = [];
  let gap = false;
  for (const l of t.replace(/\r/g, '').split('\n')) {
    if (!l.trim()) { gap = true; continue; }
    const a = out[out.length - 1];
    if (a !== undefined && !keep && wraps(a, l)) out[out.length - 1] = `${a.trimEnd()} ${l.trim()}`;
    else { if (gap && out.length) out.push(''); out.push(l.trimEnd()); }
    gap = false;
  }
  return out.map(gaps).join('\n');
}
