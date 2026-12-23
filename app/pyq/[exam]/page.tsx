// One exam's previous year papers: the free sample paper is a normal row in its year (FREE tag), every other paper
// has an Unlock that opens the exam's offer (lib/locks.ts offerOf: its own pack / full exam plan, else SRO Jeet) (owners get "Attempt" instead, components/owned.ts). Bright v2 design, mobile first.
import type { ReactNode } from 'react';
import Link from '@/components/SmartLink';
import { notFound } from 'next/navigation';
import TrackExam from '@/components/TrackExam';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import { pyqSeo } from '@/lib/examSeo';
import { hasBundles, SERIES_NAME } from '@/lib/bundles';
import I3D from '@/components/I3D';
import BoardLogo from '@/components/BoardLogo';
import { exams, getExam, papersForExam, questionsForExam, questionsForPaper, chapterWeightage, difficultySplit, topicGroups, playable, paperUrl, topicUrl, examUrl, LANG_LABEL, SITE, formatDate, orderLangs, mocksForExam, examUpdated, truncate } from '@/lib/data';
import { boardOfExam, boardSlugFor, getBoard } from '@/data/boards';
import { meta, graph, breadcrumbLd, itemListLd, faqLd, titles } from '@/lib/seo';
import { freePaperOf, isLockedPaper, unlockAttrs, checkoutAttrs, offerOf } from '@/lib/locks';
import type { Paper } from '@/lib/types';

export const dynamicParams = false;
export function generateStaticParams() { return exams.map((e) => ({ exam: e.slug })); }

export function generateMetadata({ params }: { params: { exam: string } }) {
  const e = getExam(params.exam);
  if (!e) return {};
  const ps = papersForExam(e.slug);
  const years = ps.map((p) => p.year);
  const from = years.length ? Math.min(...years) : 0, to = years.length ? Math.max(...years) : 0;
  const auto = ps.length
    ? `${e.name} previous year question papers${from ? ` ${from === to ? to : `${from}–${to}`}` : ''} with official answer keys and solutions — ${ps.length} paper${ps.length > 1 ? 's' : ''}, attempt online in real exam mode.`
    : `${e.name} previous year question papers with answer keys and solutions.`;
  const desc = e.seoDescription || (e.description?.trim() ? `${e.description.trim()} Updated ${formatDate(examUpdated(e.slug))}.` : `${auto} Updated ${formatDate(examUpdated(e.slug))}.`);
  return meta({ title: titles.exam(e, from, to), description: truncate(desc, 158), path: examUrl(e) });
}

const Lock = ({ s = 14 }: { s?: number }) => <svg aria-hidden="true" viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="10.5" width="16" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>;
const Play = () => <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>;
const Fact = ({ children, className = '' }: { children: ReactNode; className?: string }) => <span className={className}>{children}</span>;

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
      <article className={`pq-tile group ${isFree ? 'is-free' : ''}`}>
        <div className="relative shrink-0 self-start">
          <Logo size={46} />
          {!isFree && ready && <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-[#15226b] text-paper ring-2 ring-paper"><Lock s={11} /></span>}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[0.98rem] font-bold leading-snug">
            {ready ? <Link href={paperUrl(p)} className="hover:text-ink">{p.shortTitle && p.shortTitle !== p.slug ? `${e.short} ${p.shortTitle}` : p.title}</Link> : p.title}
          </h3>
          <div className="pq-meta">
            <Fact className="d">{p.heldOn ? formatDate(p.heldOn) : p.year}{p.shift ? ` · ${p.shift.replace(/\s*\(.*\)/, '')}` : ''}</Fact>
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
                <span className="pq-free">FREE</span>
                <Link href={`${paperUrl(p)}test/`} prefetch={false} rel="nofollow" className="pq-btn-blue inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-[0.88rem] font-bold"><Play /> Attempt free</Link>
                <Link href={paperUrl(p)} className="pq-ghost inline-flex min-h-10 items-center rounded-xl px-3.5 text-[0.88rem] font-bold">Solutions</Link>
              </>
            ) : (
              <>
                <button type="button" {...unlockAttrs(e.slug, `${paperUrl(p)}test/`)} className="pq-btn-gold inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 text-[0.88rem] font-bold"><Lock /> Unlock</button>
                <Link href={paperUrl(p)} className="pq-ghost inline-flex min-h-10 items-center rounded-xl px-3.5 text-[0.88rem] font-semibold">See questions</Link>
              </>
            )}
          </div>
        </div>
      </article>
    );
  };

  const UnlockBanner = ({ compact = false }: { compact?: boolean }) => (
    <div className={`relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#1c2a74] via-[#1c2a74] to-[#1592e6] text-paper ${compact ? 'own-hide p-4' : 'p-5 md:p-6'}`} data-own={`pyq:${e.slug}`} data-own-label={`${live.length} ${e.short}`}>
      <div aria-hidden="true" className="absolute -right-10 -top-12 size-44 rounded-full bg-[#f28a1a]/25 blur-2xl" />
      <div className="relative flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[0.8rem] font-semibold text-[#ffd59a]">{o.kind === 'jeet' ? 'SRO Jeet · every exam' : `${o.name} · ₹${o.price}`}</p>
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
        <TrackExam exam={e.slug} />

        {/* hero */}
        <header className="pq-hero mt-2 p-5 md:p-8">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#15226b] via-[#1c2a74] to-[#f28a1a]" />
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_290px] lg:items-center lg:gap-8">
          <div className="min-w-0">
          <div className="flex items-start gap-4">
            <span className="pq-logo"><Logo size={64} /></span>
            <div className="min-w-0 flex-1">
              <p className="pq-kicker m-0"><i aria-hidden="true" />{board?.name ?? e.authority}</p>
              <h1 className="pq-h1 m-0 mt-2 text-[1.22rem] font-[800] leading-[1.12] md:text-[2.15rem]">{h1}</h1>
            </div>
          </div>
          <p className="m-0 mt-3 line-clamp-3 max-w-[760px] text-[0.88rem] leading-relaxed text-muted md:text-[0.95rem]">{e.description}</p>
          <dl className="pq-stats md:max-w-[700px]">
            {([['pages', live.length, 'papers'], ['memo', qs.length.toLocaleString('en-IN'), 'questions'], ['calendar3', years.length > 1 ? `${String(years.at(-1)).slice(2)}–${String(years[0]).slice(2)}` : years[0], 'years'], ['globe', langs.length, langs.length > 1 ? 'languages' : 'language']] as const).map(([ic, v, l]) => (
              <div key={l} className="pq-stat">
                <I3D name={ic} size={34} />
                <div className="min-w-0"><dt className="sr-only">{l}</dt><dd className="v">{v}</dd><dd className="l">{l}</dd></div>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
            {free && <Link href={`${paperUrl(free)}test/`} prefetch={false} rel="nofollow" className="pq-btn-blue inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold"><Play /> Attempt free paper</Link>}
            {locked.length > 0 && <button type="button" {...unlockAttrs(e.slug, '#papers', 'All papers unlocked')} className="pq-btn-gold inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold"><Lock s={16} /> Unlock all {live.length} papers</button>}
          </div>
          </div>
          <aside aria-label={`Inside every ${e.short} paper`} className="pq-inside hidden lg:block">
            <p className="pq-inside-h">Inside every {e.short} paper</p>
            <ul>
              {([['stopwatch', 'Real exam mode', `${free?.minutes ?? live[0]?.minutes ?? 'Timed'}${free?.minutes || live[0]?.minutes ? ' min timer, exact pattern' : ' like the real exam'}`], ['bulb', 'Answer + solution', 'Every question explained'], ['trophy', 'All-India rank', 'See where you stand'], ['chart-up', 'Topic report', 'Weak topics + marks to gain']] as const).map(([ic, t, d]) => (
                <li key={t}><I3D name={ic} size={36} /><span><b>{t}</b><small>{d}</small></span></li>
              ))}
            </ul>
          </aside>
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            {/* the free paper is not shown big: it sits in its year below as a normal row with its FREE tag (owner, 16 Dec 2026) */}
            {locked.length > 0 && <UnlockBanner />}

            {/* every paper, year by year */}
            <section id="papers" aria-labelledby="papers-h" className="mt-7 scroll-mt-24">
              <h2 id="papers-h" className="m-0 text-[1.25rem] font-bold">All {e.short} question papers</h2>
              {years.length > 1 && (
                <nav aria-label="Jump to year" className="pq-years no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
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
              <section id="weightage" aria-labelledby="wt-h" className="pq-card mt-8 scroll-mt-24 p-5 md:p-6">
                <h2 id="wt-h" className="m-0 text-[1.2rem] font-bold">{e.short} topic weightage</h2>
                <p className="m-0 mt-0.5 text-[0.88rem] text-muted">From {qs.length.toLocaleString('en-IN')} questions — grows with every new shift.</p>
                <ul className="m-0 mt-4 grid list-none gap-2.5 p-0">
                  {weight.slice(0, 10).map((w, k) => (
                    <li key={w.chapter} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
                      <span className="truncate text-[0.92rem] font-semibold">{w.chapter}</span>
                      <span className="text-[0.85rem] tabular-nums text-muted">{w.n} · {Math.round(w.share * 100)}%</span>
                      <span className={`pq-wbar col-span-2 ${k < 3 ? 'top' : ''}`}><i style={{ width: `${Math.max(3, Math.round((w.share / weight[0].share) * 100))}%` }} /></span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2 text-[0.82rem] font-semibold">
                  <span className="pq-diff"><i style={{ background: '#6c7bff' }} />Easy {diff.Easy}</span>
                  <span className="pq-diff"><i style={{ background: '#f2b01e' }} />Moderate {diff.Moderate}</span>
                  <span className="pq-diff"><i style={{ background: '#15226b' }} />Hard {diff.Hard}</span>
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
              <section id="guide" aria-labelledby="gd-h" className="mt-6 scroll-mt-24 rounded-[22px] bg-paper p-5 shadow-[var(--shadow-lift)] md:p-6">
                <h2 id="gd-h" className="m-0 text-[1.08rem] font-bold md:text-[1.2rem]">About {e.short} previous year papers</h2>
                {seo.native && <p className="m-0 mt-1 text-[0.85rem] text-muted">{seo.native}</p>}
                <div className="mt-3">
                  {seo.paras.map((t) => <p key={t.slice(0, 40)} className="m-0 mb-3 text-[0.92rem] leading-relaxed text-text md:text-[0.95rem]">{t}</p>)}
                  <h3 className="m-0 mt-4 text-[1rem] font-bold">How to use {e.short} previous papers</h3>
                  <ol className="m-0 mt-2 grid list-none gap-2 p-0">
                    {seo.steps.map((t, i) => (
                      <li key={t.slice(0, 30)} className="flex gap-3 text-[0.9rem] leading-relaxed"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink-soft text-[0.78rem] font-bold text-ink">{i + 1}</span><span className="pt-0.5">{t}</span></li>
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
            {(mocksForExam(e.slug).length > 0 || hasBundles(e.slug)) && (
              <Link href={`/test-series/${e.slug}/`} className="pq-card pq-series">
                <span className="pq-card-h"><Logo size={40} /><span className="min-w-0"><b className="block text-[1.02rem] text-[#0e1a44]">{SERIES_NAME[e.slug] ?? e.short} Mock Test Series {new Date(examUpdated(e.slug)).getFullYear()}</b><span className="block text-[0.8rem] text-[#5a6684]">{mocksForExam(e.slug).length ? `${mocksForExam(e.slug).length} full mocks · ` : ''}real exam mode · All-India rank</span></span></span>
                <span className="pq-more">Open the test series</span>
              </Link>
            )}
            {topics.length > 0 && (
              <div className="pq-card">
                <div className="pq-card-h">
                  <I3D name="fire" size={36} />
                  <div className="min-w-0"><h2>Most asked topics</h2><p>Ranked from {qs.length.toLocaleString('en-IN')} real {e.short} questions</p></div>
                </div>
                <ol className="pq-topics">
                  {topics.slice(0, 6).map((t, k) => (
                    <li key={t.topicSlug}>
                      <Link href={topicUrl(t.questions[0])} className="pq-topic">
                        <span className={`pq-rank r${k}`}>{k + 1}</span>
                        <span className="pq-tmain">
                          <span className="pq-tname">{t.topic}</span>
                          <span className="pq-tbar"><i style={{ width: `${Math.max(8, Math.round((t.questions.length / topics[0].questions.length) * 100))}%` }} /></span>
                        </span>
                        <span className="pq-tcount"><b>{t.questions.length}</b><small>Qs</small></span>
                        <svg aria-hidden="true" className="pq-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>
                      </Link>
                    </li>
                  ))}
                </ol>
                {weight.length > 0 && <a href="#weightage" className="pq-more">Full topic weightage</a>}
              </div>
            )}
            {related.length > 0 && (
              <div className="pq-card">
                <div className="pq-card-h"><I3D name="books2" size={36} /><div className="min-w-0"><h2>More exam papers</h2><p>Previous papers with full solutions</p></div></div>
                <ul className="m-0 list-none p-2.5">
                  {related.map((r) => { const b = boardOfExam(r.slug) ?? getBoard(boardSlugFor(r) ?? ''); return (
                    <li key={r.slug}><Link href={examUrl(r)} className="pq-ex min-h-12">{b ? <BoardLogo board={b} size={32} /> : <I3D name="books2" size={32} />}<span className="min-w-0 flex-1 truncate font-semibold">{r.short}</span><span aria-hidden="true" className="text-muted">›</span></Link></li>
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
        { '@type': 'CollectionPage', name: h1, url: `${SITE.url}${examUrl(e)}`, dateModified: examUpdated(e.slug), about: { '@type': 'Thing', name: e.name } },
        itemListLd(live.map((p) => ({ name: p.title, path: paperUrl(p) }))),
        ...(faqs.length ? [faqLd(faqs)] : []),
      )} />
    </div>
  );
}
