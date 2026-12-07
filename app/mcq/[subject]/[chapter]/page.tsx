import { SUBJECTS } from '@/lib/taxonomy';
import { subjectStats } from '@/lib/practice';
import ChapterView, { chapterMeta } from '@/components/ChapterView';

export const dynamicParams = false;
export function generateStaticParams() {
  return SUBJECTS.flatMap((s) => subjectStats(s.slug)!.chapters.filter((c) => c.count > 0).map((c) => ({ subject: s.slug, chapter: c.slug })));
}
export function generateMetadata({ params }: { params: { subject: string; chapter: string } }) { return chapterMeta(params, 1); }
export default function ChapterPage({ params }: { params: { subject: string; chapter: string } }) { return <ChapterView params={params} page={1} />; }
