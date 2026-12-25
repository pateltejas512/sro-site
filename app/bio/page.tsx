// A partner's own page (opened by /u/<name>). Filled in the browser; noindex and never in the sitemap: the content is
// a short list of links typed by a partner, with nothing for a search visitor.
import BioPage from '@/components/BioPage';
import { meta } from '@/lib/seo';
export const metadata = { ...meta({ title: 'Partner page: mock tests and group test', description: 'Mock tests and the open group test from a partner.', path: '/bio/' }), robots: { index: false, follow: false } };
export default function Page() { return <BioPage />; }
