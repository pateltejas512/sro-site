import PracticeSet from '@/components/PracticeSet';
import { SITE } from '@/lib/site';
import { meta } from '@/lib/seo';

export const metadata = meta({
  title: 'Concept Fix – practise your weak topic with real PYQs',
  description: `A short, adaptive set of real previous year questions on the topic you got wrong, with instant answers, until the concept is clear. Free on ${SITE.name}.`,
  path: '/practice-set/',
  noindex: true,
});

export default function PracticeSetPage() {
  return <div className="wrap"><PracticeSet /></div>;
}
