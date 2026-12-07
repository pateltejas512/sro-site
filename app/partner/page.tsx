// MockExam Partner: students share test series links and earn up to 45% commission. The page shell (levels,
// how it works, the links to share) is static; the dashboard with the student's own numbers is client-side.
import Breadcrumbs from '@/components/Breadcrumbs';
import PartnerDashboard, { type ShareItem } from '@/components/PartnerDashboard';
import { exams, mocksForExam, SITE } from '@/lib/data';
import { bundlesFor } from '@/lib/bundles';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { meta } from '@/lib/seo';
import BoardLogo from '@/components/BoardLogo';
import I3D from '@/components/I3D';

export const metadata = {
  ...meta({
    title: `MockExam Partner – Share Test Series, Earn up to 45% Commission`,
    description: `Share ${SITE.name} mock test series with your friends, groups and students. Earn 20% on every sale, up to 45% as a Legend partner. Withdraw by UPI from ₹500.`,
    path: '/partner/',
  }),
  robots: { index: true, follow: true },
};

export default function PartnerPage() {
  const items: ShareItem[] = exams
    .filter((e) => mocksForExam(e.slug).length > 0 || bundlesFor(e.slug).length > 0)
    .map((e) => {
      const b = bundlesFor(e.slug);
      const top = b.find((x) => x.best) || b[0];
      const board = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
      return { exam: e.slug, short: e.short, name: top ? top.name : `${e.short} Mock Test Series`, price: top?.price, tests: mocksForExam(e.slug).length, logo: board ? <BoardLogo board={board} size={44} /> : <I3D name="books2" size={44} />, path: `/test-series/${e.slug}/` };
    })
    .sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  return (
    <div className="v2 bg-[#f5f6fb] pb-14">
      <div className="mx-auto max-w-[1200px] px-4 pt-3 md:px-6">
        <Breadcrumbs items={[{ name: 'Home', path: '/' }, { name: 'MockExam Partner', path: '/partner/' }]} />
        <PartnerDashboard items={items} />
      </div>
    </div>
  );
}
