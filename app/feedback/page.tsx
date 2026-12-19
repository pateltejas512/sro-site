import Breadcrumbs from '@/components/Breadcrumbs';
import FeedbackBox from '@/components/FeedbackBox';
import { SITE } from '@/lib/site';
import { meta } from '@/lib/seo';

export const metadata = {
  ...meta({
    title: 'Feedback – Tell Us How Our Tests and Solutions Can Be Better',
    description: `Tell ${SITE.name} how you found our mock tests, PYQ papers and solutions. Our team reads every message.`,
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
        <p className="lead">Tell us how you found our mock tests, PYQ papers, solutions and result analysis — what you liked and what we should make better.</p>
      </header>
      <div style={{ maxWidth: 640 }}>
        <FeedbackBox about="General feedback" />
      </div>
    </div>
  );
}
