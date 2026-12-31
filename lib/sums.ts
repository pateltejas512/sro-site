// Sums typed as plain signs, "(12×420)/60=84", are printed like the other formulas: fractions stand over each other, roots
// get their roof, powers go up. Ported from the phone app. Only real sums: dates, years, ranges, codes and words stay as
// they are, and so does every sum that could be read in two ways ("1/2x", "1/2√3"): the printed formula must never say
// something else than the typed one. Tests: node scripts/question-display.test.mjs
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻', SUBS = '₀₁₂₃₄₅₆₇₈₉';
const N = '\\d+(?:,\\d{2,3})*(?:\\.\\d+)?', TAIL = `[${SUPS}${SUBS}]*(?:%|°)?`;
const UNITS = 'km|cm|mm|kg|gm|mg|ml|kw|kv|hr|rs|st|nd|rd|th|am|pm|hp|va|ma|in|ft|sq|cc|min|sec|kwh|ltr|yrs';
/** a number with its letters ("3x", not "3 m" or "15m/s"), or one letter */
const ATOM = `(?:₹ ?)?(?:(?:${N})?√?${N}(?:(?!m/s|k?m/h)[a-z](?![A-Za-z])|(?!(?:${UNITS})(?![A-Za-z]))[a-z]{2,3}(?![A-Za-z]))?|[A-Za-zπθαβλμωΔ](?![A-Za-z]))${TAIL}`;
const UNIT = `[(√∛−\\[]*${ATOM}(?:[)\\]]+${TAIL}|[(]${ATOM}(?: ?[+−×/] ?${ATOM})*[)]${TAIL})*`;
const OP = '(?: ?[×÷+−=≈≠≤≥⇒→·/*^] ?| [-<>] )';
/** never begins or ends inside a longer piece ("1/2π", "1−e^(−t)", "K(s+2)/s²(s+7)") */
const SUM = new RegExp(`(?<![\\p{L}\\p{M}\\w.,/₹%°^_)\\]}√∛${SUPS}${SUBS}])${UNIT}(?:${OP}${UNIT})+(?![\\p{L}\\p{M}\\w^_(\\[{√∛${SUPS}${SUBS}]| ?[/^]|[.,]\\d)`, 'gu');
const FRACTION = /^[−-]?\d{1,4}\/\d{1,4}$/, YEAR = /^(?:19|20)\d\d\/\d\d(?:\d\d)?$/;

const CLOSE: Record<string, string> = { '(': ')', '[': ']', '{': '}' }, OPEN: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const balanced = (s: string) => { const st: string[] = []; for (const c of s) { if (CLOSE[c]) st.push(CLOSE[c]); else if (OPEN[c] && st.pop() !== c) return false; } return !st.length; };
const real = (s: string) => balanced(s) && /\d/.test(s) && !/^\d{1,4}(?:\/\d{1,4}){1,2}$/.test(s) && !/→/.test(s) && !/\d{4}[-/−]\d{2}\b(?! ?[×÷=+])/.test(s)
  && (/[×÷√∛]/.test(s) || new RegExp(`[${SUPS}]`).test(s) || (/[=≈⇒]/.test(s) && /[+−/*]|\d[a-z]|[a-z)]\(/.test(s)) || (s.match(/[+−/*]/g) ?? []).length >= 2);

/** the place of the bracket that belongs to the one at i (dir 1: forwards, -1: backwards); -1 when there is none */
function partner(s: string, i: number, dir: 1 | -1): number {
  const a = s[i], b = dir === 1 ? CLOSE[a] : OPEN[a];
  let d = 0;
  for (let j = i; j >= 0 && j < s.length; j += dir) { if (s[j] === a) d++; else if (s[j] === b && !--d) return j; }
  return -1;
}
const PIECE = /[\w.,%Α-ω]/;
/** where the piece before a "/" begins: "3x", "G(s)", "(a+b)^{2}", "\sqrt{…}" */
function left(s: string, end: number): number {
  let j = end;
  while (j > 0) {
    const c = s[j - 1];
    if (OPEN[c]) { const p = partner(s, j - 1, -1); if (p < 0) break; j = p; } else if (PIECE.test(c) || /[\\^_]/.test(c)) j--; else break;
  }
  return j;
}
/** where the piece after a "/" or a root ends; -1 when it could be read in two ways */
function right(s: string, from: number): number {
  let j = from;
  const raised = () => { while (/[\^_]/.test(s[j] ?? '') && s[j + 1] === '{') j = partner(s, j + 1, 1) + 1; };
  if (s[j] === '(' || s[j] === '[') { j = partner(s, j, 1) + 1; if (!j) return -1; raised(); } else if (s.startsWith('\\sqrt', j)) { j = s.indexOf('{', j); j = partner(s, j, 1) + 1; raised(); } else {
    while (j < s.length && PIECE.test(s[j])) j++;
    const x = s.slice(from, j);
    if (!x || /\d[A-Za-z]/.test(x)) return -1;
    if (/^[A-Za-z]$/.test(x)) { const f = s.slice(j).match(/^\([A-Za-z\d]\)/); if (f) j += f[0].length; }
    raised();
  }
  return /[\\(\[{\w^Α-ω]/.test(s[j] ?? '') ? -1 : j;
}
const bare = (x: string) => (x[0] === '(' && partner(x, 0, 1) === x.length - 1 ? x.slice(1, -1) : x);
/** About how many signs wide a piece of TeX is printed (a fraction is as wide as its wider half). */
function width(x: string): number {
  let s = x;
  for (let i = s.lastIndexOf('\\frac'); i >= 0; i = s.lastIndexOf('\\frac')) {
    const a = s.indexOf('{', i), b = partner(s, a, 1), c = partner(s, b + 1, 1), n = s.slice(a + 1, b), d = s.slice(b + 2, c);
    s = s.slice(0, i) + (width(n) > width(d) ? n : d) + s.slice(c + 1);
  }
  return s.replace(/\\[A-Za-z]+/g, 'x').replace(/[{}^_\\ ]/g, '').length;
}
/** A fraction or a root cannot go on to the next line: wider than this it would be cut off on a phone. */
const WIDEST = 28, WIDEST_LINE = 24;
const SIGNS: [RegExp, string][] = [
  [/(\d),(?=\d)/g, '$1{,}'], [/%/g, '\\%'], [/°/g, '^{\\circ}'], [/₹ ?/g, '\\text{₹}'], [/×/g, '\\times '], [/\*/g, '\\ast '], [/÷/g, '\\div '], [/−/g, '-'],
  [/≈/g, '\\approx '], [/≠/g, '\\ne '], [/≤/g, '\\le '], [/≥/g, '\\ge '], [/⇒/g, '\\Rightarrow '], [/·/g, '\\cdot '], [/π/g, '\\pi '], [/θ/g, '\\theta '],
  [/α/g, '\\alpha '], [/β/g, '\\beta '], [/λ/g, '\\lambda '], [/μ/g, '\\mu '], [/ω/g, '\\omega '], [/Δ/g, '\\Delta '],
];

/** The sum as TeX, or null when it is better left as it was typed. */
export function toTex(t: string): string | null {
  let s = t.replace(new RegExp(`[${SUPS}]+`, 'g'), (m) => `^{${[...m].map((c) => (c === 'ⁿ' ? 'n' : c === '⁻' ? '-' : SUPS.indexOf(c))).join('')}}`)
    .replace(new RegExp(`[${SUBS}]+`, 'g'), (m) => `_{${[...m].map((c) => SUBS.indexOf(c)).join('')}}`);
  // powers typed with ^: "x^2", "x^10", "2^(n+1)", "e^−3"; anything longer is not clear enough
  for (let i = s.search(/ ?\^ ?(?!\{)/); i >= 0; i = s.search(/ ?\^ ?(?!\{)/)) {
    const lead = s.slice(i).match(/^ ?\^ ?/)![0].length, b = i + lead;
    let e: number, p: string;
    if (s[b] === '(') { e = partner(s, b, 1) + 1; if (!e) return null; p = s.slice(b + 1, e - 1); if (/[/^√∛]/.test(p)) return null; } else {
      const m = s.slice(b).match(/^[−-]?(?:\d+(?:\.\d+)?|[A-Za-z])/); if (!m) return null; e = b + m[0].length; p = m[0];
    }
    if (/[\w(\[.^{]/.test(s[e] ?? '')) return null;
    s = `${s.slice(0, i)}^{${p}}${s.slice(e)}`;
  }
  for (let i = s.search(/[√∛]/); i >= 0; i = s.search(/[√∛]/)) {
    const b = i + 1 + (s[i + 1] === ' ' ? 1 : 0), e = right(s, b);
    if (e < 0 || width(s.slice(b, e)) > WIDEST) return null;
    s = `${s.slice(0, i)}${s[i] === '∛' ? '\\sqrt[3]{' : '\\sqrt{'}${bare(s.slice(b, e))}}${s.slice(e)}`;
  }
  for (let i = s.indexOf('/'); i >= 0; i = s.indexOf('/')) {
    const e = s[i - 1] === ' ' ? i - 1 : i, a = left(s, e), b = i + 1 + (s[i + 1] === ' ' ? 1 : 0), z = right(s, b);
    if (a === e || z < 0 || Math.max(width(s.slice(a, e)), width(s.slice(b, z))) > WIDEST) return null;
    s = `${s.slice(0, a)}\\frac{${bare(s.slice(a, e))}}{${bare(s.slice(b, z))}}${s.slice(z)}`;
  }
  return SIGNS.reduce((x, [r, v]) => x.replace(r, v), s);
}

const big = (tex: string) => tex.replace(/\\frac/g, '\\dfrac');

/** One sum of a text: how it was typed, and its TeX. */
export type Sum = { raw: string; tex: string };
/** A text in pieces: plain text and sums. */
export function cut(t: string): (string | Sum)[] {
  const one = t.trim();
  if (FRACTION.test(one) && !YEAR.test(one)) { const tex = toTex(one), at = t.indexOf(one); return tex ? [t.slice(0, at), { raw: one, tex: big(tex) }, t.slice(at + one.length)] : [t]; }
  if (!/[=×÷√∛⇒≈+−/*⁰¹²³⁴-⁹ⁿ]/.test(t)) return [t];
  const out: (string | Sum)[] = [];
  let k = 0;
  for (const m of t.matchAll(SUM)) {
    const raw = m[0].trim(), at = m.index! + m[0].indexOf(raw);
    // not a part of a longer root or power: "√(S²−P² cosφ)", "e^(−t/2)"
    if (!real(raw) || /[√∛^] ?[(\[][^)\]]*$/.test(t.slice(0, at))) continue;
    const tex = toTex(raw);
    if (!tex) continue;
    out.push(t.slice(k, at), { raw, tex });
    k = at + raw.length;
  }
  out.push(t.slice(k));
  return out;
}

/** A line that is nothing but one sum stands on its own, in the size of a formula. A long one is left to the text, where it can go on to
 *  the next line. */
export function alone(line: string): Sum | null {
  const l = line.replace(/^\s+|[\s.]+$/g, '');
  if (l.length < 7 || !/[=≈]/.test(l)) return null;
  const c = cut(l), s = c[1];
  return c.length === 3 && !c[0] && !c[2] && typeof s === 'object' && width(s.tex) <= WIDEST_LINE ? { raw: l, tex: big(s.tex) } : null;
}
