import Dashboard from '@/components/dash/Dashboard';
import { meta } from '@/lib/seo';

// The site owner's dashboard (sales, sources, groups, tests, students). Data only for the owner Gmail.
export const metadata = meta({ title: 'Owner dashboard', description: 'Private dashboard for the site owner.', path: '/dashboard/', noindex: true });

export default function Page() {
  return <Dashboard />;
}
