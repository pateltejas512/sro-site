'use client';
// "Purchased" state on every page: once we know what the signed-in student owns (lib/api.myAccess), every buy
// button for something they already have turns into a "✓ Purchased · Start" link, and every buy box marked with
// data-own="mock:exam/paper" | "exam:slug" | "jeet" is replaced by a "You own this" panel. Idempotent, so it simply
// runs again when the page changes (client navigation, late-rendered parts).
import { ownedUntil, type Access } from '@/lib/api';
import { bundleById } from '@/lib/bundles';
import { dropAnswer, loadAnswers } from '@/lib/pyqAnswers';

const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const tick = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/** What a buy button / box sells → [kind, key, start link]. */
function target(kind: string, key: string): [string, string, string] {
  if (kind === 'mock') return ['mock', key, `/test-series/${key}/test/`];
  if (kind === 'exam') return ['exam', key, key ? `/test-series/${key}/#mock-h` : '/test-series/'];
  if (kind === 'pyq') return ['pyq', key, key ? `/pyq/${key}/` : '/pyq/'];
  if (kind === 'bundle') { const b = bundleById(key); return ['bundle', key, b ? `/test-series/${b.exam}/#mock-h` : '/my/']; }
  return ['jeet', '', '/test-series/'];
}

function el(tag: string, cls: string, html?: string) {
  const e = document.createElement(tag);
  e.className = cls;
  if (html) e.innerHTML = html; // only our own constant markup + escaped text below
  return e;
}
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Slim one-line version for the sticky bottom bar: it must never cover the page. */
function bar(kind: string, until: string, href: string) {
  const cta = kind === 'pyq' ? 'Open papers' : kind === 'mock' ? 'Start test' : kind === 'exam' || kind === 'bundle' ? 'My tests' : 'Open';
  const p = el('div', 'owned-panel owned-bar');
  p.innerHTML = `<span class="ob-ic" aria-hidden="true">${tick}</span><span class="ob-txt"><b>Purchased</b><small>Access till ${esc(fmt(until))}</small></span><a class="ob-cta" href="${esc(href)}">${esc(cta)}<span aria-hidden="true"> →</span></a>`;
  return p;
}

function panel(kind: string, until: string, href: string, compact: boolean, label?: string) {
  const what = kind === 'pyq' ? `All ${label || 'previous'} papers are unlocked` : kind === 'mock' ? 'You own this test' : kind === 'exam' ? `All ${label || 'exam'} tests are unlocked` : kind === 'bundle' ? `${label || 'This batch'} is unlocked` : 'SRO Jeet is active';
  const cta = kind === 'pyq' ? 'Open papers' : kind === 'mock' ? 'Start test' : kind === 'exam' || kind === 'bundle' ? 'Open my tests' : 'Open mock tests';
  const p = el('div', 'owned-panel' + (compact ? ' compact' : ''));
  const via = kind === 'pyq' ? 'Full solutions + real exam mode' : kind === 'mock' || kind === 'exam' || kind === 'bundle' ? 'All-India rank + full solutions' : 'Every exam';
  p.innerHTML = `<span class="op-ic" aria-hidden="true">${tick}</span><span class="op-txt"><span class="op-badge">Purchased</span><b>${esc(what)}</b><small>${esc(via)} · access till ${esc(fmt(until))}</small></span><a class="op-cta" href="${esc(href)}">${esc(cta)}<span aria-hidden="true"> →</span></a>`;
  return p;
}

/**
 * A student who lands on a single question page straight from a search engine sees that one question's answer
 * (the page Google showed them), like a free sample. Moving on inside the site does not unlock anything else.
 * Returns the question id (data-q) to open, or ''.
 */
let giftMemo: string | null = null;
function searchGift(): string {
  if (giftMemo !== null) return giftMemo;
  giftMemo = '';
  try {
    if (!/\/question\//.test(location.pathname)) return giftMemo;
    const key = `sro:gift:${location.pathname}`;
    const fromSearch = /(^|\.)(google|bing|duckduckgo|yahoo)\.[a-z.]+$/i.test(document.referrer ? new URL(document.referrer).hostname : '');
    if (fromSearch) sessionStorage.setItem(key, '1');
    if (!sessionStorage.getItem(key)) return giftMemo;
    const card = document.querySelector<HTMLElement>('article[data-lock][data-q]');
    giftMemo = card?.dataset.q || '';
  } catch { giftMemo = ''; }
  return giftMemo;
}

export function applyOwned(a: Access | null) {
  if (typeof document === 'undefined') return;
  const signed = !!a?.signedIn;
  document.documentElement.classList.toggle('is-signed', signed);
  // 0. locked PYQ cards (QuestionCard data-lock="exam"): answers and solutions show for owners only
  let changed = false;
  const gift = searchGift();
  const mine: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>('article[data-lock]').forEach((c) => {
    const own = !!ownedUntil(a, 'pyq', c.dataset.lock || '') || (!!gift && c.dataset.q === gift);
    if (c.classList.contains('is-own') !== own) { c.classList.toggle('is-own', own); changed = true; if (!own) dropAnswer(c); }
    if (own && c.matches('article[data-q]') && !c.dataset.cx) mine.push(c);
  });
  if (changed) window.dispatchEvent(new Event('sro:owned'));
  if (mine.length) loadAnswers(mine, mine.some((c) => c.dataset.q === gift && !ownedUntil(a, 'pyq', c.dataset.lock || '')) ? gift : '');
  // 0b. links that lead a non-buyer to the pack page and a buyer to the paper / test itself
  //     (<a href="/test-series/exam/" data-own-link="exam:slug" data-owned-href="…" data-owned-label="…">)
  document.querySelectorAll<HTMLAnchorElement>('a[data-own-link]').forEach((l) => {
    const [kind, key = ''] = (l.dataset.ownLink || '').split(':');
    const own = !!ownedUntil(a, kind, key);
    if (!l.dataset.buyHref) { l.dataset.buyHref = l.getAttribute('href') || ''; l.dataset.buyHtml = l.innerHTML; }
    const want = own ? l.dataset.ownedHref || l.dataset.buyHref : l.dataset.buyHref;
    if (l.getAttribute('href') === want) return;
    l.setAttribute('href', want);
    l.innerHTML = own && l.dataset.ownedLabel ? `${tick} ${esc(l.dataset.ownedLabel)}` : l.dataset.buyHtml!;
    l.classList.toggle('is-owned-link', own);
  });
  // 0c. small swaps: <span data-own-swap="pyq:slug|bundle:id"> shows its .own-off child to buyers-to-be and its
  //     .own-on child to anyone who owns any of the listed things (list chips: "Unlock" → "Open papers")
  document.querySelectorAll<HTMLElement>('[data-own-swap]').forEach((el) => {
    const own = (el.dataset.ownSwap || '').split('|').some((x) => { const [kind, key = ''] = x.split(':'); return !!ownedUntil(a, kind, key); });
    el.classList.toggle('is-own', own);
  });
  // 0d. whole pages: <div data-own-page="exam:slug|bundle:id"> gets .is-owner, so sales-only sections hide for buyers
  document.querySelectorAll<HTMLElement>('[data-own-page]').forEach((el) => {
    const own = (el.dataset.ownPage || '').split('|').some((x) => { const [kind, key = ''] = x.split(':'); return !!ownedUntil(a, kind, key); });
    el.classList.toggle('is-owner', own);
  });
  // 1. whole buy boxes
  document.querySelectorAll<HTMLElement>('[data-own]').forEach((box) => {
    const [kind, key = ''] = (box.dataset.own || '').split(':');
    const until = ownedUntil(a, kind, key);
    const had = box.querySelector(':scope > .owned-panel');
    if (!until) { if (had) { had.remove(); box.classList.remove('is-owned'); } return; }
    if (had && box.dataset.ownUntil === until) return;
    had?.remove();
    const [k, , href] = target(kind, key);
    box.prepend(box.classList.contains('buybar') || box.dataset.ownVariant === 'bar' ? bar(k, until, href) : panel(k, until, href, box.dataset.ownVariant === 'compact', box.dataset.ownLabel));
    box.dataset.ownUntil = until;
    box.classList.add('is-owned');
  });
  // 2. single buy buttons elsewhere (cards, locked solutions, test gate, SRO Jeet page)
  document.querySelectorAll<HTMLElement>('[data-checkout]').forEach((b) => {
    if (b.closest('.is-owned')) return;
    const c = b.dataset.checkout || '';
    // data-own-pyq="exam": an "Unlock" of a sold paper — owners of that exam's papers (Jeet, pack, batch) get the link
    const kind = b.dataset.ownPyq ? 'pyq' : c === 'mock' ? 'mock' : c === 'jeet-exam' ? 'exam' : c === 'bundle' ? 'bundle' : 'jeet';
    const key = b.dataset.ownPyq || (c === 'mock' ? b.dataset.paper || '' : c === 'jeet-exam' ? b.dataset.exam || '' : c === 'bundle' ? b.dataset.bundle || '' : '');
    if ((kind === 'mock' || kind === 'bundle') && !key) return;
    const until = ownedUntil(a, kind, key);
    const next = b.nextElementSibling as HTMLElement | null;
    const mine = next?.classList.contains('owned-btn') ? next : null;
    if (!until) { if (mine) { mine.remove(); b.style.display = ''; } return; }
    if (mine) return;
    // two owned buttons side by side (e.g. "Buy this test" + "Get all tests") → one Start link
    const prev = b.previousElementSibling as HTMLElement | null;
    b.style.display = 'none';
    if (prev?.classList.contains('owned-btn')) return;
    const href = b.dataset.ownedHref || target(kind, key)[2]; // e.g. a locked PYQ's "Real exam" opens that test for owners
    const small = /\bbtn-sm\b/.test(b.className);
    // keep the buy button's own size/shape classes (v2 pages style buttons with utilities, not .btn) and swap only the colour
    const keep = /(^|\s)btn(\s|$)/.test(b.className) ? `btn${small ? ' btn-sm' : /\bbtn-lg\b/.test(b.className) ? ' btn-lg' : ''}` : b.className.replace(/\bpq-btn-gold\b/, '');
    const link = el('a', `${keep} owned-btn${onDark(b) ? ' on-dark' : ''}`);
    (link as HTMLAnchorElement).href = href;
    link.title = `Active till ${fmt(until)}`;
    link.innerHTML = `${tick} ${b.dataset.ownedLabel ? esc(b.dataset.ownedLabel) : kind === 'jeet' ? 'Start practice' : small ? 'Purchased · Start' : 'Purchased · Start test'}`;
    b.after(link);
  });
}

/** True when the button sits on a dark banner (light text around it): the owned link turns gold there instead of blue. */
function onDark(b: HTMLElement) {
  const p = b.parentElement; if (!p) return false;
  const m = getComputedStyle(p).color.match(/\d+(\.\d+)?/g); if (!m) return false;
  const [r, g, bl] = m.map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl > 170;
}

/** Re-applies when the page content changes (client-side navigation renders new buy buttons). */
export function watchOwned(get: () => Access | null) {
  let t = 0;
  const mo = new MutationObserver((list) => {
    if (list.every((m) => [...m.addedNodes].every((n) => n instanceof HTMLElement && (n.classList.contains('owned-panel') || n.classList.contains('owned-btn'))))) return;
    clearTimeout(t);
    t = window.setTimeout(() => applyOwned(get()), 120);
  });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => { mo.disconnect(); clearTimeout(t); };
}
