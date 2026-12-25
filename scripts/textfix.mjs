// Question text that came out of a PDF often keeps the PDF's line wraps: "… T કરતા મોટો\n\nછે. P એ …" — one sentence
// cut in two. joinBrokenLines() puts such sentences back together and leaves every real line break alone: lists,
// statements, "Label: value" rows, tables, formulas, pictures, headings, lines ending in a comma (verse, addresses),
// quoted verse and instructions ("… પસંદ કરો"). Not used for the Gujarati (literature) section, where line breaks are poetry.
// Same code as lib/textfix.ts (the site uses that copy) — keep them identical.
const END = /[.?!:;,।॥|)\]}"'’”*…$]\s*$|[\u{1F300}-\u{1FAFF}]\s*$|(?:કરો|આપો|વાંચો|શોધો|જણાવો|લખો|ઓળખો|ગોઠવો|આપ્યા છે|આપેલ છે)\s*$/u;
const LISTY = /^\s*(?:[-–•*>]|\(?(?:\d{1,3}|[૦-૯]{1,3}|[ivxIVX]{1,4}|[a-hA-H]|[ક-હ])[.)]|\|\||\||#{1,6}\s|!\[|\$\$|\\\[|(?:Statement|Assertion|Reason|Conclusion|Assumption|Column|List|Code|Note|Direction|Instruction|કથન|વિધાન|તારણ|નિષ્કર્ષ|ધારણા|કારણ|સૂચિ|યાદી|કોડ|નોંધ|નિર્દેશ|સ્તંભ|પ્રશ્ન|દલીલ|કાર્યવાહી|પગલાં))/;
const LABEL = /^[^.?!।:\n]{1,32}\s*[:：]\s*\S/; // "Grade Y: 18 kg", "સેલ્સ વિભાગ : 25%"
const LETTER = /^[a-z઀-૿ऀ-ॿ]/;
const LETTER_END = /[a-z઀-૿ऀ-ॿ]$/;
const openQuote = (s) => { const m = s.match(/^['"‘“]/); if (!m) return false; const close = ({ "'": "'", '"': '"', '‘': '’', '“': '”' })[m[0]]; return !s.slice(1).includes(close); };

/** Gujarati words a PDF copy split in two: "ઊં ચાઈ" → "ઊંચાઈ", "ડ્રોઈં ગ" → "ડ્રોઈંગ", "છૂ ટક" → "છૂટક". */
export function joinSplitWords(text) {
  if (!text || !/[\u0A80-\u0AFF]/.test(text)) return text;
  return text
    // "ઉં" at the end of a word is a whole word (ઘઉં માટે, જાઉં છું): keep that space
    .replace(/((?:[\u0A85-\u0A88\u0A8A-\u0A94]|(?<![\u0A80-\u0AFF])\u0A89)\u0A82) (?=[\u0A95-\u0AB9])/g, '$1')
    .replace(/(^|[^\u0A80-\u0AFF])(છૂ|છુ) (?=ટ|પાય)/g, '$1$2');
}

export function joinBrokenLines(text) {
  if (!text || !text.includes('\n')) return text;
  const lines = text.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i];
    let j = i + 1;
    while (j < lines.length && !lines[j].trim()) j++; // the PDF often leaves a blank line between the two halves
    const a = cur.trim(), b = j < lines.length ? lines[j].trim() : '';
    const join = !!a && !!b && j - i <= 3 && a.length >= 30 && LETTER_END.test(a)
      && !END.test(a) && !LISTY.test(a) && !LABEL.test(a) && !openQuote(a) && !a.includes('|')
      && LETTER.test(b) && !LISTY.test(b) && !LABEL.test(b) && !b.includes('|') && !/[:：]$/.test(b);
    if (join) { lines[j] = cur.replace(/\s+$/, '') + ' ' + b; i = j - 1; continue; } // carry the joined text on; drop the blanks between
    out.push(cur);
  }
  return out.join('\n');
}

/** Subjects whose text is literature (poems keep their lines). */
export const keepsLines = (subject) => /^gujarati$|^hindi$|^sanskrit$/i.test((subject || '').trim());
