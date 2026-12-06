// One exam's previous year papers: the free sample paper first, every other paper with an Unlock that opens the
// SRO Jeet offer (owners get "Attempt" instead, components/owned.ts). Bright v2 design, mobile first.
import type { ReactNode } from 'react';
import Link from '@/components/SmartLink';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { pyqSeo } from '@/lib/examSeo';
import I3D from '@/components/I3D';
import BoardLogo from '@/components/BoardLogo';
import {
  exams, getExam, papersForExam, questionsForExam, questionsForPaper, chapterWeightage, difficultySplit, topicGroups,
  playable, paperUrl, topicUrl, examUrl, LANG_LABEL, SITE, formatDate, orderLangs,
} from '@/lib/data';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { meta, graph, breadcrumbLd, itemListLd, faqLd, titles } from '@/lib/seo';
import { freePaperOf, isLockedPaper, unlockAttrs, checkoutAttrs, offerOf } from '@/lib/locks';
import type { Paper } from '@/lib/types';

export const dynamicParams = false;
export function generateStaticParams() { return exams.map((e) => ({ exam: e.slug })); }

export function generateMetadata({ params }: { params: { exam: string } }) {
  const e = getExam(params.exam);
  if (!e) return {};
  const years = papersForExam(e.slug).map((p) => p.year);
  return meta({ title: titles.exam(e, Math.min(...years), Math.max(...years)), description: e.seoDescription || `${e.description} Updated ${formatDate(SITE.updated)}.`, path: examUrl(e) });
}

const BAR = ['#2f3bdb', '#f28a1a', '#0a7a4f', '#d42a45', '#6a35e8', '#0b6fa8', '#c25e00', '#4a5170'];
const Lock = ({ s = 14 }: { s?: number }) => <svg aria-hidden="true" viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10.5" width="16" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>;
const Play = () => <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>;
const Fact = ({ children }: { children: ReactNode }) => <span className="inline-flex items-center gap-1 whitespace-nowrap">{children}</span>;

export default function ExamPage({ params }: { params: { exam: string } }) {
  const e = getExam(params.exam);
  if (!e) notFound();
  const ps = papersForExam(e.slug);
  const live = ps.filter(playable);
  const qs = questionsForExam(e.slug);
  const years = [...new Set(ps.map((p) => p.year))].sort((a, b) => b - a);
  const weight = chapterWeightage(e.slug);
  const diff = difficultySplit(qs);
  const topics = topicGroups(qs);
  const langs = orderLangs([...new Set(ps.flatMap((p) => p.languages))]);
  const board = boardOfExam(e.slug) ?? getBoard(boardSlugFor(e) ?? '');
  const freeSlug = freePaperOf(e.slug);
  const free = live.find((p) => p.slug === freeSlug);
  const locked = live.filter((p) => isLockedPaper(e.slug, p.slug));
  const related = exams.filter((x) => x.slug !== e.slug && papersForExam(x.slug).some(playable)).slice(0, 6);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Previous Year Papers', path: '/pyq/' }, { name: `${e.short} PYQ`, path: examUrl(e) }];
  const h1 = titles.exam(e, Math.min(...years), Math.max(...years));
  const o = offerOf(e.slug);
  const seo = pyqSeo(e);
  const faqs = seo?.faqs ?? e.faqs ?? [];

  const Logo = ({ size }: { size: number }) => (board ? <BoardLogo board={board} size={size} /> : <I3D name="books2" size={size} />);

  const PaperTile = ({ p }: { p: Paper }) => {
    const pq = questionsForPaper(p);
    const n = pq.length;
    const nt = new Set(pq.map((q) => q.topic || q.chapter)).size;
    const isFree = p.slug === freeSlug;
    const ready = playable(p);
    return (
      <article className={`group relative flex gap-3 rounded-[20px] border bg-paper p-3.5 transition-shadow hover:shadow-[var(--shadow-lift)] md:p-4 ${isFree ? 'border-pass/40' : 'border-line'}`}>
        <div className="relative shrink-0 self-start">
          <Logo size={46} />
          {!isFree && ready && <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-[#15226b] text-paper ring-2 ring-paper"><Lock s={11} /></span>}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[0.98rem] font-bold leading-snug">
            {ready ? <Link href={paperUrl(p)} className="hover:text-ink">{p.shortTitle && p.shortTitle !== p.slug ? `${e.short} ${p.shortTitle}` : p.title}</Link> : p.title}
          </h3>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[0.8rem] text-muted">
            <Fact>{p.heldOn ? formatDate(p.heldOn) : p.year}{p.shift ? ` · ${p.shift.replace(/\s*\(.*\)/, '')}` : ''}</Fact>
            {ready && <Fact>{n} Qs</Fact>}
            {ready && nt > 1 && <Fact>{nt} topics</Fact>}
            {p.minutes ? <Fact>{p.minutes} min</Fact> : null}
            <Fact>{orderLangs(p.languages).map((l) => LANG_LABEL[l]).join(' · ')}</Fact>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {!ready ? (
              <span className="rounded-lg bg-[#f2f3f8] px-2.5 py-1.5 text-[0.82rem] font-semibold text-muted">Coming this week</span>
            ) : isFree ? (
              <>
                <span className="rounded-md bg-pass px-1.5 py-0.5 text-[0.7rem] font-bold tracking-wide text-paper">FREE</span>
                <Link href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-pass px-3.5 text-[0.88rem] font-bold text-paper hover:brightness-110"><Play /> Attempt free</Link>
                <Link href={paperUrl(p)} className="inline-flex min-h-10 items-center rounded-xl bg-pass-soft px-3.5 text-[0.88rem] font-bold text-pass">Solutions</Link>
              </>
            ) : (
              <>
                <button type="button" {...unlockAttrs(e.slug, `${paperUrl(p)}test/`)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f28a1a] to-[#ffb21a] px-3.5 text-[0.88rem] font-bold text-[#2b1600] shadow-[0_6px_14px_-6px_rgba(242,138,26,.7)] hover:brightness-105"><Lock /> Unlock</button>
                <Link href={paperUrl(p)} className="inline-flex min-h-10 items-center rounded-xl bg-[#f2f3f8] px-3.5 text-[0.88rem] font-semibold text-text">See questions</Link>
              </>
            )}
          </div>
        </div>
      </article>
    );
  };

  const UnlockBanner = ({ compact = false }: { compact?: boolean }) => (
    <div className={`relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#15226b] via-[#1f3aa8] to-[#2f3bdb] text-paper ${compact ? 'p-4' : 'p-5 md:p-6'}`} data-own={`pyq:${e.slug}`} data-own-label={`${e.short}`} data-own-variant="compact">
      <div aria-hidden="true" className="absolute -right-10 -top-12 size-44 rounded-full bg-[#f28a1a]/25 blur-2xl" />
      <div className="relative flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[0.8rem] font-semibold text-[#ffd59a]">SRO Jeet · every exam</p>
          <h2 className="m-0 mt-0.5 text-[1.2rem] font-bold leading-tight md:text-[1.45rem]">Unlock all {live.length} {e.short} papers</h2>
          {!compact && <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-[0.88rem] text-[#dfe3ff]">{o.perks.slice(0, 3).map((x) => <li key={x} className="flex gap-2"><span aria-hidden="true" className="text-[#ffd59a]">✓</span>{x}</li>)}</ul>}
          <button type="button" {...checkoutAttrs(e.slug)} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#f28a1a] to-[#ffc21a] px-5 font-bold text-[#2b1600] hover:brightness-105"><Lock s={16} /> Unlock all papers</button>
        </div>
        <I3D name="crown2-lg" size={compact ? 72 : 104} className="shrink-0 drop-shadow-xl" />
      </div>
    </div>
  );

  return (
    <div className="v2 bg-[#f5f6fb] pb-12">
      <div className="mx-auto max-w-[1200px] px-4 pt-3 md:px-6">
        <Breadcrumbs items={crumbs} />

        {/* hero */}
        <header className="relative mt-2 overflow-hidden rounded-[26px] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-8">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#15226b] via-[#2f3bdb] to-[#f28a1a]" />
          <div className="flex items-start gap-4">
            <Logo size={72} />
            <div className="min-w-0 flex-1">
              <p className="m-0 text-[0.85rem] font-semibold text-muted">{board?.name ?? e.authority}</p>
              <h1 className="m-0 mt-1 text-[1.2rem] font-[780] leading-[1.12] md:text-[2.1rem]">{h1}</h1>
            </div>
          </div>
          <p className="m-0 mt-3 line-clamp-3 max-w-[760px] text-[0.88rem] leading-relaxed text-muted md:text-[0.95rem]">{e.description}</p>
          <dl className="m-0 mt-4 grid grid-cols-4 gap-2 md:max-w-[620px]">
            {[[live.length, 'papers'], [qs.length.toLocaleString('en-IN'), 'questions'], [years.length > 1 ? `${String(years.at(-1)).slice(2)}–${String(years[0]).slice(2)}` : years[0], 'years'], [langs.length, langs.length > 1 ? 'languages' : 'language']].map(([v, l]) => (
              <div key={String(l)} className="rounded-2xl bg-[#f5f6fb] px-2 py-2.5 text-center">
                <dt className="sr-only">{l}</dt>
                <dd className="m-0 font-[family-name:var(--font-display)] text-[1.08rem] font-bold leading-none text-[#15226b] md:text-[1.25rem]">{v}</dd>
                <dd className="m-0 mt-1 text-[0.72rem] text-muted">{l}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
            {free && <Link href={`${paperUrl(free)}test/`} prefetch={false} rel="nofollow" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-pass px-4 font-bold text-paper hover:brightness-110"><Play /> Attempt free paper</Link>}
            {locked.length > 0 && <button type="button" {...checkoutAttrs(e.slug)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f28a1a] to-[#ffc21a] px-4 font-bold text-[#2b1600] hover:brightness-105"><Lock s={16} /> Unlock all {live.length} papers</button>}
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            {/* free sample */}
            {free && live.length > 1 && (
              <section aria-labelledby="free-h">
                <h2 id="free-h" className="m-0 flex items-center gap-2 text-[1.25rem] font-bold">Start here — free paper</h2>
                <p className="m-0 mt-0.5 text-[0.9rem] text-muted">Every question with answer and full solution, plus real exam mode.</p>
                <div className="mt-3"><PaperTile p={free} /></div>
              </section>
            )}

            {locked.length > 0 && <div className="mt-6"><UnlockBanner /></div>}

            {/* every paper, year by year */}
            <section id="papers" aria-labelledby="papers-h" className="mt-7 scroll-mt-24">
              <h2 id="papers-h" className="m-0 text-[1.25rem] font-bold">All {e.short} question papers</h2>
              {years.length > 1 && (
                <nav aria-label="Jump to year" className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
                  {years.map((y) => <a key={y} href={`#y${y}`} className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-line bg-paper px-4 font-semibold hover:border-ink/40">{y} <span className="ml-1.5 text-[0.8rem] text-muted">{ps.filter((p) => p.year === y).length}</span></a>)}
                </nav>
              )}
              {years.map((y, i) => {
                const list = ps.filter((p) => p.year === y);
                return (
                  <div key={y} id={`y${y}`} className="mt-5 scroll-mt-24">
                    <h3 className="m-0 mb-2.5 text-[1.02rem] font-bold text-[#15226b]">{e.short} {y} <span className="font-normal text-muted">· {list.length} {list.length > 1 ? 'papers' : 'paper'}</span></h3>
                    <div className="grid gap-2.5 md:grid-cols-2">{list.slice(0, 6).map((p) => <PaperTile key={p.slug} p={p} />)}</div>
                    {list.length > 6 && (
                      <details className="group mt-2.5">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center rounded-xl border border-line bg-paper font-semibold text-ink group-open:hidden">Show all {list.length} papers of {y}</summary>
                        <div className="grid gap-2.5 md:grid-cols-2">{list.slice(6).map((p) => <PaperTile key={p.slug} p={p} />)}</div>
                      </details>
                    )}
                    {i === 0 && years.length > 2 && locked.length > 0 && <div className="mt-5 lg:hidden"><UnlockBanner compact /></div>}
                  </div>
                );
              })}
            </section>

            {weight.length > 0 && (
              <section id="weightage" aria-labelledby="wt-h" className="mt-8 scroll-mt-24 rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-6">
                <h2 id="wt-h" className="m-0 text-[1.2rem] font-bold">{e.short} topic weightage</h2>
                <p className="m-0 mt-0.5 text-[0.88rem] text-muted">From {qs.length.toLocaleString('en-IN')} questions — grows with every new shift.</p>
                <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
                  {weight.slice(0, 10).map((w, k) => (
                    <li key={w.chapter} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
                      <span className="truncate text-[0.92rem] font-semibold">{w.chapter}</span>
                      <span className="text-[0.85rem] tabular-nums text-muted">{w.n} · {Math.round(w.share * 100)}%</span>
                      <span className="col-span-2 h-2 overflow-hidden rounded-full bg-[#eef0f6]"><span className="block h-full rounded-full" style={{ width: `${Math.max(3, Math.round(w.share * 100))}%`, background: BAR[k % BAR.length] }} /></span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2 text-[0.82rem] font-semibold">
                  <span className="rounded-lg bg-pass-soft px-2 py-1 text-pass">Easy {diff.Easy}</span>
                  <span className="rounded-lg bg-[#fff3d1] px-2 py-1 text-[#8a5a00]">Moderate {diff.Moderate}</span>
                  <span className="rounded-lg bg-omr-soft px-2 py-1 text-omr">Hard {diff.Hard}</span>
                </div>
              </section>
            )}

            {e.pattern && (
              <section id="pattern" aria-labelledby="pt-h" className="mt-6 scroll-mt-24 rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-6">
                <h2 id="pt-h" className="m-0 text-[1.2rem] font-bold">{e.short} exam pattern</h2>
                <dl className="m-0 mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                  {e.pattern.map((r) => (<div key={r.label} className="rounded-2xl bg-[#f5f6fb] p-3"><dt className="text-[0.75rem] text-muted">{r.label}</dt><dd className="m-0 mt-0.5 font-bold">{r.value}</dd></div>))}
                </dl>
                <p className="m-0 mt-3 text-[0.8rem] text-muted">Always confirm with the latest official notification.</p>
              </section>
            )}

            {seo && (
              <section id="guide" aria-labelledby="gd-h" className="mt-6 scroll-mt-24 overflow-hidden rounded-[22px] bg-paper shadow-[var(--shadow-lift)]">
                <div className="bg-gradient-to-r from-[#eef1ff] via-[#f6f0ff] to-[#fff4e8] px-5 py-4 md:px-6">
                  <h2 id="gd-h" className="m-0 text-[1.08rem] font-bold md:text-[1.2rem]">{e.short} previous year question papers: complete guide</h2>
                  {seo.native && <p className="m-0 mt-1 text-[0.88rem] font-semibold text-[#15226b]">{seo.native}</p>}
                </div>
                <div className="px-5 pb-5 pt-4 md:px-6">
                  {seo.paras.map((t) => <p key={t.slice(0, 40)} className="m-0 mb-3 text-[0.92rem] leading-relaxed text-text md:text-[0.95rem]">{t}</p>)}
                  <h3 className="m-0 mt-4 text-[1rem] font-bold">How to use {e.short} previous papers</h3>
                  <ol className="m-0 mt-2 grid list-none gap-2 p-0">
                    {seo.steps.map((t, i) => (
                      <li key={t.slice(0, 30)} className="flex gap-3 text-[0.9rem] leading-relaxed"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#15226b] text-[0.8rem] font-bold text-paper">{i + 1}</span><span className="pt-0.5">{t}</span></li>
                    ))}
                  </ol>
                </div>
              </section>
            )}

            {faqs.length > 0 && (
              <section id="faq" aria-labelledby="fq-h" className="mt-6 scroll-mt-24">
                <h2 id="fq-h" className="m-0 text-[1.2rem] font-bold">{e.short} previous paper FAQs</h2>
                <div className="mt-3 divide-y divide-line rounded-[22px] bg-paper shadow-[var(--shadow-lift)]">
                  {faqs.map((f) => (
                    <details key={f.q} className="group px-5 py-4">
                      <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-semibold">{f.q}<span aria-hidden="true" className="text-xl text-muted group-open:rotate-45">+</span></summary>
                      <p className="m-0 mt-2 leading-relaxed text-muted">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="grid content-start gap-4 lg:sticky lg:top-24">
            {locked.length > 0 && <div className="hidden lg:block"><UnlockBanner compact /></div>}
            {topics.length > 0 && (
              <div className="rounded-[22px] bg-paper p-4 shadow-[var(--shadow-lift)]">
                <h2 className="m-0 text-[1.02rem] font-bold">Most asked topics</h2>
                <ul className="m-0 mt-2 list-none divide-y divide-line p-0">
                  {topics.slice(0, 6).map((t) => (
                    <li key={t.topicSlug}><Link href={topicUrl(t.questions[0])} className="flex min-h-11 items-center justify-between gap-2 py-1.5 text-[0.92rem] hover:text-ink"><span className="truncate">{t.topic}</span><span className="shrink-0 rounded-md bg-ink-soft px-1.5 text-[0.78rem] font-bold text-ink">{t.questions.length}</span></Link></li>
                  ))}
                </ul>
              </div>
            )}
            {related.length > 0 && (
              <div className="rounded-[22px] bg-paper p-4 shadow-[var(--shadow-lift)]">
                <h2 className="m-0 text-[1.02rem] font-bold">Other exams</h2>
                <ul className="m-0 mt-2 list-none divide-y divide-line p-0">
                  {related.map((r) => { const b = boardOfExam(r.slug) ?? getBoard(boardSlugFor(r) ?? ''); return (
                    <li key={r.slug}><Link href={examUrl(r)} className="flex min-h-12 items-center gap-3 py-1.5 hover:text-ink">{b ? <BoardLogo board={b} size={32} /> : <I3D name="books2" size={32} />}<span className="min-w-0 flex-1 truncate font-semibold">{r.short}</span><span aria-hidden="true" className="text-muted">›</span></Link></li>
                  ); })}
                </ul>
              </div>
            )}
            <a href={SITE.telegram} className="flex items-center gap-3 rounded-[22px] bg-gradient-to-r from-[#136fb8] to-[#1f95d6] p-4 text-paper"><I3D name="bell2" size={44} /><span><b className="block">{e.short} alerts on Telegram</b><span className="text-[0.85rem] text-[#e4f4ff]">New shifts, answer keys, cut-offs.</span></span></a>
          </aside>
        </div>
      </div>

      <JsonLd data={graph(
        breadcrumbLd(crumbs),
        { '@type': 'CollectionPage', name: h1, url: `${SITE.url}${examUrl(e)}`, dateModified: SITE.updated, about: { '@type': 'Thing', name: e.name } },
        itemListLd(live.map((p) => ({ name: p.title, path: paperUrl(p) }))),
        ...(faqs.length ? [faqLd(faqs)] : []),
      )} />
    </div>
  );
}
