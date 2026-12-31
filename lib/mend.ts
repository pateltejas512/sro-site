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

/** A figure that was typed into the text as <svg> code becomes a picture: in an <img> it can run nothing. */
export const drawn = (t: string) => (/<svg/i.test(t) ? t.replace(/<svg[\s\S]*?<\/svg>/gi, (s) =>
  `\n![](data:image/svg+xml,${encodeURIComponent(/\sxmlns=/.test(s) ? s : s.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')).replace(/\(/g, '%28').replace(/\)/g, '%29')})\n`) : t);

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
