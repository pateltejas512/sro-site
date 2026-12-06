'use client';
// Offer banners: a native swipe carousel (scroll-snap) with dots; advances every 5 s until the student touches it.
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

export default function Banners({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const n = Children.count(children);
  const go = (k: number) => { const el = ref.current; if (!el) return; el.scrollTo({ left: (el.children[k] as HTMLElement).offsetLeft - el.offsetLeft, behavior: 'smooth' }); };
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setI([...el.children].indexOf(e.target)); }), { root: el, threshold: 0.6 });
    [...el.children].forEach((c) => io.observe(c));
    let stop = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const halt = () => { stop = true; };
    el.addEventListener('pointerdown', halt); el.addEventListener('focusin', halt);
    const t = setInterval(() => { if (stop || document.hidden) return; setI((k) => { const nx = (k + 1) % n; go(nx); return nx; }); }, 5000);
    return () => { io.disconnect(); clearInterval(t); el.removeEventListener('pointerdown', halt); el.removeEventListener('focusin', halt); };
  }, [n]);
  return (
    <section aria-roledescription="carousel" aria-label={label}>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0">
        {Children.map(children, (c, k) => <div className="w-[88%] shrink-0 snap-center md:w-auto" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}>{c}</div>)}
      </div>
      <div className="mt-3 flex justify-center gap-1.5 md:hidden">
        {Array.from({ length: n }, (_, k) => (
          <button key={k} type="button" onClick={() => go(k)} aria-label={`Show banner ${k + 1}`} aria-current={i === k}
            className="grid h-6 w-6 place-items-center"><span className={`block h-2 rounded-full transition-all ${i === k ? 'w-5 bg-ink' : 'w-2 bg-[#c9cde0]'}`} /></button>
        ))}
      </div>
    </section>
  );
}
