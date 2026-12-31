// Technical papers open in the language each question was printed in (Tejas, 31 Dec 2026): Gujarati questions first in
// Gujarati, English ones first in English. The other language is one tap away on the language switch of the question.
// All other papers keep the site order (English first). A student who has picked a language once keeps that choice.
// New technical exam: add its slug here, and set the right "original language" of its questions in Studio.
const PRINTED_FIRST = new Set([
  'gpssb-aae-civil', 'gpssb-aae-electrical', 'gpssb-female-health-worker', 'gpssb-gram-sevak', 'gpssb-mphw', 'gpssb-mukhya-sevika', 'gpssb-tracer',
  'gssb-supervisor-instructor-electrical', 'gsssb-advt-303-civil', 'gsssb-advt-327-science', 'gsssb-advt-423', 'gsssb-municipal-engineer',
  'gsssb-municipal-sanitary-inspector', 'gsssb-planning-assistant', 'gsssb-senior-surveyor', 'gsssb-supervisor-instructor-fabrication',
  'gsssb-surveyor', 'gsssb-tracer', 'gsssb-wireman-rnb', 'gsssb-work-assistant', 'gsssb-work-assistant-class-3',
  'guvnl-vidyut-sahayak-je', 'rrb-je', 'ssc-je',
]);
export const printedFirst = (examSlug: string) => PRINTED_FIRST.has(examSlug);
