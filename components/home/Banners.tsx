'use client';
// Offer banners: one slide at a time on every screen, sliding on by itself every 5 s (pauses while the student
// touches, hovers or focuses it, and when reduced motion is on). Swipe, arrows or dots to move by hand.
import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export default function Banners({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const n = Children.count(children);
  const hold = useRef(false);
  const go = useCallback((k: number) => {
    const el = ref.current; if (!el) return;
    const nx = (k + n) % n;
    el.scrollTo({ left: nx * el.clientWidth, behavior: 'smooth' });
  }, [n]);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const onScroll = () => setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener('scroll', onScroll, { passive: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setInterval(() => {
      if (reduce || hold.current || document.hidden) return;
      go(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)) + 1);
    }, 5000);
    return () => { clearInterval(t); el.removeEventListener('scroll', onScroll); };
  }, [go]);
  const pause = { onPointerEnter: () => { hold.current = true; }, onPointerLeave: () => { hold.current = false; }, onFocus: () => { hold.current = true; }, onBlur: () => { hold.current = false; }, onTouchStart: () => { hold.current = true; } };

  return (
    <section aria-roledescription="carousel" aria-label={label} className="group relative" {...pause}>
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[24px]">
        {Children.map(children, (c, k) => (
          <div className="w-full shrink-0 snap-center" role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}>{c}</div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous offer"
            className="absolute left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl text-text shadow-md transition-opacity hover:bg-white md:grid md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">‹</button>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next offer"
            className="absolute right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl text-text shadow-md transition-opacity hover:bg-white md:grid md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">›</button>
          <div className="mt-2 flex justify-center gap-0.5">
            {Array.from({ length: n }, (_, k) => (
              <button key={k} type="button" onClick={() => go(k)} aria-label={`Show offer ${k + 1}`} aria-current={i === k}
                className="grid h-6 w-6 place-items-center"><span className={`block h-2 rounded-full transition-all ${i === k ? 'w-5 bg-[#15226b]' : 'w-2 bg-[#c9cde0]'}`} /></button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
