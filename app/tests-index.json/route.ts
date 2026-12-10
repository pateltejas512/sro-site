import { exams, mocksForExam, papersForExam, playable, mockUrl, paperUrl } from '@/lib/data';
import { seriesOf } from '@/lib/bundles';
import { BOARDS, boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import type { LogoBoard } from '@/components/BoardLogo';
export const dynamic = 'force-static';

// Every test a buyer can take, per exam — read by the home page's "My tests" strip (signed-in buyers only).
// t: [attempt key, title, url, series id ("" for PYQ papers)]
export function GET() {
  const out: Record<string, { short: string; logo?: LogoBoard; t: [string, string, string, string][] }> = {};
  for (const e of exams) {
    const t: [string, string, string, string][] = [
      ...mocksForExam(e.slug).map((p): [string, string, string, string] => [`mock/${p.examSlug}/${p.slug}`, p.title, mockUrl(p), seriesOf(p.examSlug, p.slug)?.id ?? '']),
      ...papersForExam(e.slug).filter(playable).sort((a, b) => b.year - a.year).map((p): [string, string, string, string] => [`${p.examSlug}/${p.slug}`, p.title, paperUrl(p) + 'test/', '']),
    ];
    if (!t.length) continue;
    const b = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '') ?? BOARDS[0];
    out[e.slug] = { short: e.short, logo: { slug: b.slug, short: b.short, seal: b.seal, ...(b.logo ? { logo: b.logo } : {}) }, t };
  }
  return Response.json(out);
}
