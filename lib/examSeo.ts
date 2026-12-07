// SEO content for every exam's PYQ page, written from the exam's own data, so each page says something true and
// specific (counts, years, languages, pattern, topic weightage) and every exam added later in SRO Studio gets it too.
// Hand-written FAQs from Studio (e.faqs) always come first; generated ones only fill the gaps.
import { papersForExam, questionsForExam, playable, chapterWeightage, orderLangs, formatDate } from './data';
import { freePaperOf } from './locks';
import type { Exam, Paper } from './types';

const LANG_NAME: Record<string, string> = { en: 'English', hi: 'Hindi', gu: 'Gujarati', mr: 'Marathi', bn: 'Bengali', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', pa: 'Punjabi', or: 'Odia', ml: 'Malayalam', ur: 'Urdu' };
const nf = (n: number) => n.toLocaleString('en-IN');
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const plural = (n: number, w: string) => `${nf(n)} ${w}${n === 1 ? '' : 's'}`;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export interface ExamSeo { paras: string[]; steps: string[]; native?: string; faqs: { q: string; a: string }[] }

export function pyqSeo(e: Exam): ExamSeo | null {
  const ps = papersForExam(e.slug);
  const live = ps.filter(playable);
  if (!live.length) return null;
  const qs = questionsForExam(e.slug);
  const years = [...new Set(live.map((p) => p.year))].sort((a, b) => b - a);
  const span = years.length > 1 ? `${years[years.length - 1]} to ${years[0]}` : String(years[0]);
  const perYear = years.map((y) => `${live.filter((p) => p.year === y).length} of ${y}`);
  const langs = orderLangs([...new Set(live.flatMap((p) => p.languages))]);
  const langNames = langs.map((l) => LANG_NAME[l] || l);
  const latest = [...live].sort((a, b) => (b.heldOn || String(b.year)).localeCompare(a.heldOn || String(a.year)))[0];
  const pat = [...live].sort((a, b) => b.year - a.year).find((p) => p.totalQuestions && p.minutes) as Paper | undefined;
  const w = chapterWeightage(e.slug).slice(0, 5);
  const top3 = w.slice(0, 3);
  const topShare = Math.round(top3.reduce((s, x) => s + x.share, 0) * 100);
  const free = live.find((p) => p.slug === freePaperOf(e.slug));
  const paperName = (p: Paper) => `${e.short} ${p.heldOn ? formatDate(p.heldOn) : p.year}${p.shift ? ` ${p.shift.replace(/\s*\(.*\)/, '')}` : ''}`;

  const paras: string[] = [
    `This page has ${plural(live.length, `${e.short} previous year question paper`)} from ${span} (${perYear.join(', ')}), with ${nf(qs.length)} questions set by ${e.authority} for the ${e.name}. Every paper is the real shift-wise question paper with the official answer key, available in ${list(langNames)}.`,
    `You can read every question here and attempt any paper online in the same computer-based test screen as the real exam: a timer, a question palette, mark for review and negative marking, followed by your score, All-India rank and a topic-wise report.`,
  ];
  if (pat) paras.push(`The latest ${e.short} paper we have (${paperName(pat)}) had ${pat.totalQuestions} questions${pat.marks ? ` for ${pat.marks} marks` : ''} in ${pat.minutes} minutes${pat.negative ? `, with ${pat.negative} mark${pat.negative === 1 ? '' : 's'} cut for every wrong answer` : ''}. Always confirm the pattern in the latest official notification.`);
  if (top3.length >= 2) paras.push(`Across all ${e.short} papers, the most asked areas are ${list(top3.map((x) => `${x.chapter} (${Math.round(x.share * 100)}%)`))}. Together they carry about ${topShare}% of the questions, so practise them first.`);

  const steps = [
    free ? `Attempt the free ${paperName(free)} paper in real exam mode to know where you stand.` : `Attempt the latest ${e.short} paper in real exam mode to know where you stand.`,
    'Read the solution of every question you got wrong or guessed, and note the concept behind it.',
    `Solve the papers year by year, latest first${years.length > 1 ? ` (${years.join(' → ')})` : ''}, under the real time limit.`,
    'Open My study after each test: it lists the topics where you lose the most marks, with practice questions for each.',
  ];

  const native = langs.includes('gu')
    ? `${e.short} ના જૂના પેપર (Previous Year Question Paper) જવાબ સાથે — ${span} ના ${nf(live.length)} પેપર, ઓનલાઇન રીયલ એક્ઝામ મોડમાં.`
    : langs.includes('hi')
      ? `${e.short} पिछले वर्ष के प्रश्न पत्र उत्तर सहित — ${span} के ${nf(live.length)} पेपर, ऑनलाइन रियल एग्ज़ाम मोड में।`
      : undefined;

  const auto: { q: string; a: string }[] = [
    { q: `How many ${e.short} previous year papers are available?`, a: `${plural(live.length, 'paper')} from ${span} (${perYear.join(', ')}) with ${nf(qs.length)} questions. New shifts are added as soon as the official papers are released.` },
    { q: `Are ${e.short} question papers available in ${langNames.length > 1 ? list(langNames) : langNames[0]}?`, a: `Yes. The papers are available in ${list(langNames)}${langs.length > 1 ? ', and you can switch language on any question' : ''}.` },
  ];
  if (pat) auto.push({ q: `What is the ${e.short} exam pattern?`, a: `The latest paper (${paperName(pat)}) had ${pat.totalQuestions} questions${pat.marks ? ` for ${pat.marks} marks` : ''} in ${pat.minutes} minutes${pat.negative ? ` with −${pat.negative} for a wrong answer` : ''}. Always confirm in the latest official notification.` });
  if (pat && pat.negative) auto.push({ q: `Is there negative marking in the ${e.short} exam?`, a: `Yes. In the latest paper ${pat.negative} mark${pat.negative === 1 ? ' was' : 's were'} cut for every wrong answer; an unanswered question gets zero.` });
  if (w.length >= 3) auto.push({ q: `Which topics are most important for ${e.short}?`, a: `By the number of questions asked in the previous papers: ${list(w.map((x) => `${x.chapter} (${x.n} questions)`))}.` });
  if (free) auto.push({ q: `Can I attempt a ${e.short} previous year paper free?`, a: `Yes. The ${paperName(free)} paper is free with answers and full solutions, and you can attempt it online in real exam mode with All-India rank.` });
  if (latest) auto.push({ q: `Which is the latest ${e.short} paper on this page?`, a: `${paperName(latest)}. Papers are listed year-wise, latest first.` });

  const have = new Set((e.faqs ?? []).map((f) => norm(f.q)));
  const faqs = [...(e.faqs ?? []), ...auto.filter((f) => !have.has(norm(f.q)))];
  return { paras, steps, native, faqs };
}
