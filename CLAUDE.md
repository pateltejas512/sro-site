# sro-site — rules for every change

SEO is the site's foremost goal. In Nov–Dec 2026 organic clicks fell from ~200/day to ~5/day after Google's
November core update and December spam update. The cause was ~40,000 thin, auto-generated single-question pages
(locked: question + one line, in three languages) sent to Google through the sitemap. Search Console then showed
22.9k "Discovered – currently not indexed" and 5.5k 404s. These rules exist so that never happens again.

## SEO rules (no exceptions)

1. **No mass page launches.** A new page type, or any change that adds hundreds of URLs to the sitemap, needs a
   quality case first: what unique value each page has that the paper/exam page does not. `scripts/seo-guard.mjs`
   stops a deploy whose sitemap grows by more than 15% and 300 URLs; `[seo-growth-ok]` in the commit message
   overrides it only after Tejas has agreed in chat.
2. **Single-question pages stay noindex** (`QUESTION_PAGES_INDEXED = false` in `lib/data.ts`). Turn them back on
   only for questions with a full public solution, in small batches, while watching Search Console.
3. **Locked or teaser pages never go in the sitemap or the index.** If the useful part is behind a paywall, the
   public page is not worth indexing on its own.
4. **The sitemap lists only indexable pages.** A noindex page in the sitemap fails the deploy (seo-guard).
5. **Public URLs never change.** Changing a slug or path needs a 301 from the old URL in the same change.
   Deleted pages that had traffic get a 301 to the closest page, not a 404.
6. **One URL per piece of content.** No duplicate "update" pages of the same job/paper; update the main page.
7. **Titles say what the page is.** No keyword stuffing, no brand terms appended to every title.
8. **No domain move** (sarkariresultout.com → mockexam.in) until Search Console shows recovery. A site move
   carries a quality problem to the new domain; it does not fix it.
9. **Check Search Console before and after** any change that touches the sitemap, robots, titles, canonicals,
   redirects or page templates. Watch Pages → "Why pages aren't indexed" and Performance for two weeks.
10. **No tricks:** no hidden text, no doorway pages, no auto-spun content, no fake reviews or ratings in schema,
    no Indexing API use for pages that are not eligible for it.

## Workflow

- Every change on its own branch + PR; Tejas merges to main.
- Do not publish from Studio while a deploy runs (it cancels the deploy).
- The SEO guard report is in each deploy's GitHub job summary — read it after SEO-affecting merges.
