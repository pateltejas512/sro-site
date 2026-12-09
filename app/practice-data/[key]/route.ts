import { practiceGroups, practiceFile, practiceKey, practiceIndex } from '@/lib/conceptFix';
export const dynamic = 'force-static';
export const dynamicParams = false;
// One JSON file per topic for Concept Fix practice sets: /practice-data/<subject>--<chapter>--<topic>.json
export function generateStaticParams() {
  return [{ key: 'index.json' }, ...practiceGroups().map((g) => ({ key: `${practiceKey(g)}.json` }))];
}
export function GET(_req: Request, { params }: { params: { key: string } }) {
  if (params.key === 'index.json') return Response.json(practiceIndex());
  const g = practiceGroups().find((x) => `${practiceKey(x)}.json` === params.key);
  return Response.json(g ? practiceFile(g) : { qs: [] });
}
