// Sarkari updates hub: every new job, result, admit card, answer key, syllabus and admission notice on one page.
// The posts themselves stay on WordPress (their URLs keep their rankings); this page links to them.
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import I3D from '@/components/I3D';
import UpdatesHub from '@/components/UpdatesHub';
import { getBoard, BOARDS } from '@/lib/wp';
import { SITE } from '@/lib/site';
import { meta, graph, breadcrumbLd, itemListLd, faqLd } from '@/lib/seo';

export const metadata = meta({
  title: 'Sarkari Updates Today – All Govt Jobs, Results, Admit Cards, Answer Keys & Syllabus 2026',
  description: 'All sarkari updates in one place: latest government jobs, results, admit cards, answer keys, syllabus and admissions for Gujarat (GSSSB, GPSC, GPSSB, Police, OJAS) and All-India (SSC, RRB, Banking), updated every day.',
  path: '/updates/',
});

const FAQS = [
  { q: 'How often are sarkari updates posted?', a: 'Every day. New jobs, results, admit cards and answer keys are added the day the board releases them, and this page refreshes on its own.' },
  { q: 'How do I get alerts on my phone?', a: `Join the ${SITE.name} Telegram channel — every new job, result and answer key is sent there the moment it is posted.` },
  { q: 'Can I see only Gujarat jobs?', a: 'Yes. Tap “Gujarat” above the lists to see only GSSSB, GPSC, GPSSB, Gujarat Police, OJAS and other Gujarat updates.' },
];

export default async function UpdatesPage() {
  const { board, asOf } = await getBoard();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Sarkari Updates', path: '/updates/' }];
  const all = BOARDS.flatMap((b) => (board[b.key] ?? []).slice(0, 5).map((p) => ({ name: p.t, path: p.u })));

  return (
    <div className="v2 bg-[#f5f6fb] pb-12">
      <div className="mx-auto max-w-[1200px] px-4 pt-3 md:px-6">
        <Breadcrumbs items={crumbs} />
        <header className="relative mt-2 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#1d3bd1] via-[#2563eb] to-[#1592e6] p-5 text-paper md:flex md:items-center md:p-8">
          <div aria-hidden="true" className="absolute -right-12 -top-20 size-72 rounded-full bg-white/10" />
          <div className="relative min-w-0 pr-16 md:flex-1 md:pr-0">
            <p className="m-0 text-[0.85rem] font-semibold text-[#cfd3ff]">Updated {new Date(asOf + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <h1 className="m-0 mt-1 text-[1.35rem] font-[780] leading-[1.08] md:text-[2.5rem]">Sarkari Updates</h1>
            <p className="m-0 mt-2 max-w-[560px] text-[0.98rem] leading-snug text-[#e4e6ff]">Latest jobs, results, admit cards and answer keys — Gujarat and All-India, the day they are out.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={SITE.telegram} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-paper px-4 font-bold text-[#136fb8]">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M9.8 15.3 9.6 19c.4 0 .6-.2.8-.4l2-1.9 4.1 3c.8.4 1.3.2 1.5-.7l2.7-12.7c.3-1.1-.4-1.6-1.1-1.3L3.7 10.9c-1.1.4-1.1 1-.2 1.3l4.1 1.3 9.5-6c.4-.3.9-.1.5.2z" /></svg>
                Get alerts on Telegram
              </a>
              <a href="/pyq/" className="inline-flex min-h-11 items-center rounded-xl border border-paper/50 px-4 font-semibold text-paper hover:bg-paper/10">Practise previous papers</a>
            </div>
          </div>
          <I3D name="megaphone" size={84} lg eager className="absolute right-3 top-3 md:static md:size-[170px]" />
        </header>

        <div className="mt-4"><UpdatesHub initial={board} /></div>

        <section aria-labelledby="faq-h" className="mx-auto mt-8 max-w-[820px]">
          <h2 id="faq-h" className="m-0 text-[1.15rem] md:text-[1.35rem] font-bold">Questions</h2>
          <div className="mt-3 divide-y divide-line rounded-[22px] bg-paper shadow-[var(--shadow-lift)]">
            {FAQS.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-semibold">{f.q}<span aria-hidden="true" className="text-xl text-muted group-open:rotate-45">+</span></summary>
                <p className="m-0 mt-2 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
      <JsonLd data={graph(
        { '@type': 'CollectionPage', '@id': `${SITE.url}/updates/#webpage`, url: `${SITE.url}/updates/`, name: 'Sarkari Updates', dateModified: asOf, isPartOf: { '@id': `${SITE.url}/#website` } },
        breadcrumbLd(crumbs),
        itemListLd(all),
        faqLd(FAQS),
      )} />
    </div>
  );
}
