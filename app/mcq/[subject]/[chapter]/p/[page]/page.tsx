import { notFound } from 'next/navigation';
import { SUBJECTS } from '@/lib/taxonomy';
import { subjectStats } from '@/lib/practice';
import ChapterView, { chapterMeta, chapterPages } from '@/components/ChapterView';

type P = { subject: string; chapter: string; page: string };
export const dynamicParams = false;
export function generateStaticParams() {
  return SUBJECTS.flatMap((s) => subjectStats(s.slug)!.chapters.filter((c) => c.count > 0).flatMap((c) => {
    const n = chapterPages(s.slug, c.slug);
    return Array.from({ length: Math.max(0, n - 1) }, (_, i) => ({ subject: s.slug, chapter: c.slug, page: String(i + 2) }));
  }));
}
const num = (p: string) => (/^[0-9]{1,4}$/.test(p) ? Number(p) : 0);
export function generateMetadata({ params }: { params: P }) { const n = num(params.page); return n >= 2 ? chapterMeta(params, n) : {}; }
export default function ChapterPagedPage({ params }: { params: P }) {
  const n = num(params.page);
  if (n < 2) notFound();
  return <ChapterView params={params} page={n} />;
}
