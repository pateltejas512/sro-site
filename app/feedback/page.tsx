import Breadcrumbs from '@/components/Breadcrumbs';
import FeedbackBox from '@/components/FeedbackBox';
import { SITE } from '@/lib/site';
import { meta } from '@/lib/seo';

export const metadata = {
  ...meta({
    title: 'Feedback – Tell Us How Our Tests and Solutions Can Be Better',
    description: `Rate ${SITE.name} mock tests, PYQ papers and solutions, or report a mistake. Our editors read every message and fix reported questions within 24 hours.`,
    path: '/feedback/',
  }),
  robots: { index: false, follow: true },
};

export default function FeedbackPage() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Feedback', path: '/feedback/' }];
  return (
    <div className="wrap">
      <Breadcrumbs items={crumbs} />
      <header className="page-head">
        <h1>Feedback</h1>
        <p className="lead">Tell us what you liked and what we should improve in our mock tests, PYQ papers and solutions. Found a wrong answer? Write the test name and question number — we check and fix it within 24 hours.</p>
      </header>
      <div style={{ maxWidth: 640 }}>
        <FeedbackBox about="General feedback" />
      </div>
    </div>
  );
}
