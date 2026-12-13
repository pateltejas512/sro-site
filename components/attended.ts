// "✓ Attended" on every test link this student already took (mock tests and PYQ papers), on any page.
// Sources: the account's test history (server, every device) + this device's own log (works signed out too).
import type { Progress } from '@/lib/api';
import { attempts } from '@/lib/local';

type Seen = Map<string, number>; // attempt key → how many times taken

/** Attempt key of a test link: /test-series/<exam>/<mock>/ → mock/<exam>/<mock>; /pyq/<exam>/<paper>/ → <exam>/<paper>. */
export function testKey(href: string): string | null {
  const p = href.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0].replace(/index\.html$/, '');
  let m = p.match(/^\/(?:[a-z]{2}\/)?test-series\/([a-z0-9-]+)\/([a-z0-9-]+)\/(?:test\/)?$/);
  if (m) return `mock/${m[1]}/${m[2]}`;
  m = p.match(/^\/(?:[a-z]{2}\/)?pyq\/([a-z0-9-]+)\/([a-z0-9-]+)\/(?:test\/)?$/);
  if (m && !/^(page|topic|year)-?/.test(m[2])) return `${m[1]}/${m[2]}`;
  return null;
}

function seenTests(prog: Progress | null): Seen {
  const s: Seen = new Map();
  for (const p of prog?.papers ?? []) s.set(p.key, p.attempts || 1);
  const local = new Map<string, number>();
  for (const a of attempts()) local.set(a.key, (local.get(a.key) ?? 0) + 1);
  for (const [k, n] of local) s.set(k, Math.max(s.get(k) ?? 0, n));
  return s;
}

export function markAttended(prog: Progress | null) {
  if (typeof document === 'undefined') return;
  const seen = seenTests(prog);
  if (!seen.size) return;
  document.querySelectorAll<HTMLAnchorElement>('main a[href]').forEach((a) => {
    const k = testKey(a.href || '');
    if (!k || !seen.has(k) || a.closest('nav, .crumbs, [data-no-att]')) return;
    if (a.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '')) return; // links to this same page
    // buttons ("Attempt free paper", "Start") keep their own text; the card / list row gets the mark
    if (/\b(btn|pq-btn|pq-ghost|ofr-cta)/.test(a.className) && !a.closest('li, article')) return;
    const n = seen.get(k)!;
    const label = n > 1 ? `Attended ×${n}` : 'Attended';
    // tiny number pills: tint the pill itself
    if (a.classList.contains('tw-t') || a.classList.contains('tw-pill')) { a.classList.add('is-att'); a.title = label; return; }
    const box = a.classList.contains('mk-row') || a.classList.contains('sg-media') ? a : a.closest<HTMLElement>('li, article') ?? a;
    if (box.dataset.att === k) return;
    box.dataset.att = k;
    box.classList.add('is-att');
    const tag = document.createElement('span');
    tag.className = 'att-badge';
    tag.textContent = '✓ ' + label;
    // grid cards (cover · text · button): the mark goes under the title text, not into a new grid cell
    const textCol = a.classList.contains('continue') ? a.querySelector<HTMLElement>(':scope > span:not(.btn)') : null;
    if (textCol) { tag.classList.add('att-under'); textCol.appendChild(tag); }
    else if (box === a) a.appendChild(tag);
    else { const title = [...box.querySelectorAll<HTMLAnchorElement>('a[href]')].find((x) => !/\b(btn|pq-btn|pq-ghost)/.test(x.className)); (title ?? a).after(tag); }
  });
}
