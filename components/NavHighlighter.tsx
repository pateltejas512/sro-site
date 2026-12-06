'use client';
import { useEffect } from 'react';
/** Marks the current section in header + bottom nav without making them client components; hides the bottom bar while reading. */
export default function NavHighlighter() {
  useEffect(() => {
    const p = location.pathname;
    const key = document.querySelector('.home') ? 'home' : p.includes('/jeet') ? 'jeet' : p.includes('/my') ? 'my' : p.includes('/exams') || p.includes('/request-paper') ? 'exams' : p.includes('/test-series') ? 'mock' : p.includes('/current-affairs') ? 'ca' : p.includes('/mcq') || p.includes('/question') ? 'mcq' : p.includes('/pyq') ? 'pyq' : '';
    document.querySelectorAll<HTMLAnchorElement>('.nav a[data-k], .bnav a[data-k]').forEach((a) => {
      const k = a.dataset.k;
      const on = k === key;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }, []);
  // Bottom bar: slides away while reading down, comes back on the first scroll up (and at the top / bottom of a page).
  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY, h = document.documentElement;
        const end = y + window.innerHeight >= h.scrollHeight - 40;
        if (Math.abs(y - last) < 8 && !end) return;
        h.classList.toggle('bnav-off', y > last && y > 120 && !end);
        last = y;
      });
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
