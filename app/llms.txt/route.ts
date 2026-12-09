import { exams, papersForExam, playable, mocksForExam, questionsForExam, subjects, totalStats, examUrl, chapterWeightage, SITE } from '@/lib/data';
export const dynamic = 'force-static';

// llms.txt (llmstxt.org): a short, plain map of the site for AI assistants and answer engines (ChatGPT, Gemini,
// Perplexity, Copilot). It says what each section holds, with the canonical links, so an assistant can cite the
// right page. Everything here is generated from the same data as the pages, so it never goes stale.
export function GET() {
  const s = totalStats();
  const u = (p: string) => `${SITE.url}${p}`;
  const lines: string[] = [];
  lines.push(`# ${SITE.name}`, '');
  lines.push(`> Free solved previous year question papers (PYQs), topic-wise MCQs and full mock tests for Indian government job exams — Gujarat (GSSSB, GPSC, GPSSB, GUVNL/GETCO, Gujarat Police) and All-India (RRB, SSC, Banking). ${s.questions.toLocaleString('en-IN')} real exam questions with verified answers and step-by-step solutions in English, Hindi and Gujarati; ${s.papers} papers in a real CBT exam screen with All-India rank.`, '');
  lines.push('Every answer is checked against the official answer key by our editorial team. Questions come from public examination papers. Exam facts on each page (pattern, negative marking, most asked topics) are computed from the real papers.', '');
  lines.push('## Main sections', '');
  lines.push(`- [Previous year papers](${u('/pyq/')}): every exam, every shift, with answers and solutions`);
  lines.push(`- [Mock test series](${u('/test-series/')}): full-length mocks in the latest pattern, timer, negative marking, All-India rank`);
  lines.push(`- [Topic-wise MCQs](${u('/mcq/')}): real PYQs grouped by subject → chapter → topic`);
  lines.push(`- [Daily quiz](${u('/daily-quiz/')}): 10 real PYQs every day`);
  lines.push(`- [Current affairs](${u('/current-affairs/')})`);
  lines.push(`- [Sarkari updates](${u('/updates/')}): latest government jobs, results, admit cards and answer keys`, '');
  lines.push('## Exams', '');
  for (const e of exams) {
    const ps = papersForExam(e.slug).filter(playable);
    const ms = mocksForExam(e.slug);
    const n = questionsForExam(e.slug).length;
    if (!ps.length && !ms.length) continue;
    const top = chapterWeightage(e.slug).slice(0, 3).map((c) => c.chapter).join(', ');
    const parts = [`${e.name} (${e.authority})`, ps.length ? `${ps.length} solved papers, ${n.toLocaleString('en-IN')} questions` : '', ms.length ? `${ms.length} mock tests` : '', top ? `most asked: ${top}` : ''].filter(Boolean);
    lines.push(`- [${e.short} previous year papers](${u(examUrl(e))}): ${parts.join('; ')}`);
    if (ms.length) lines.push(`- [${e.short} mock test series](${u(`/test-series/${e.slug}/`)})`);
  }
  lines.push('', '## Subjects (topic-wise practice)', '');
  for (const sub of subjects().sort((a, b) => b.count - a.count)) lines.push(`- [${sub.subject}](${u(`/mcq/${sub.slug}/`)}): ${sub.count.toLocaleString('en-IN')} questions in ${sub.topics.length} topics`);
  lines.push('', '## About', '');
  lines.push(`- [About and editorial policy](${u('/about-us/')})`);
  lines.push(`- [Contact](${u('/contact-us/')})`);
  lines.push(`- [Sitemap](${u('/sitemaps/index.xml')})`, '');
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
