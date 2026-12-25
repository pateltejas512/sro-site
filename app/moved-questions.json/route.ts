import { movedQuestions } from '@/lib/data';
export const dynamic = 'force-static';

// Read by scripts/deploy.mjs after the upload (old question address → live address). Not put on the website.
export function GET() {
  return Response.json(movedQuestions());
}
