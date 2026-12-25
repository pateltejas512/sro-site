// A group's live test (opened by a partner's /go/<code> link). Filled in the browser; noindex and never in the sitemap.
import GroupTestPlay from '@/components/GroupTestPlay';
import { meta } from '@/lib/seo';
export const metadata = { ...meta({ title: 'Group test: play and see your rank', description: 'Answer the same questions as your group and see your live rank. Free, no sign-in.', path: '/challenge/' }), robots: { index: false, follow: false } };
export default function Page() { return <GroupTestPlay />; }
