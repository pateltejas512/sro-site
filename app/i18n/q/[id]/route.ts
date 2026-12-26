import { allQuestions } from '@/lib/data';
import type { Question } from '@/lib/types';

export const dynamic = 'force-static';
export const dynamicParams = false;

// Every language of a question whose list pages ship only one (components/LazyPane): /i18n/q/<id>.json.
// Made from the same questions as the pages, so a sold paper's question has no answer or reason here either.
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === '1';
const lazy = allQuestions.filter((q) => q.lazyLangs);
const panes = (q: Question) => Object.fromEntries(Object.entries(q.text).map(([l, t]) => [l, { stem: t!.stem, options: t!.options, ...(t!.quick ? { quick: t!.quick } : {}), ...(t!.formula ? { formula: t!.formula } : {}) }]));

export function generateStaticParams() {
  return PREVIEW ? [{ id: 'all.json' }] : lazy.map((q) => ({ id: `${q.id}.json` }));
}

export function GET(_req: Request, { params }: { params: { id: string } }) {
  if (params.id === 'all.json') return Response.json(Object.fromEntries(lazy.map((q) => [q.id, panes(q)]))); // the shareable preview has a file limit
  const q = lazy.find((x) => `${x.id}.json` === params.id);
  return q ? Response.json(panes(q)) : new Response('Not found', { status: 404 });
}
