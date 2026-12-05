'use client';
// Auto-advancing promo carousel (CSS scroll-snap; JS only moves it and paints the dots).
import { useEffect, useRef, useState } from 'react';

export default function Banner({ children, count, firstMs = 5000 }: { children: React.ReactNode; count: number; firstMs?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    const el = ref.current!;
    const onScroll = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener('scroll', onScroll, { passive: true });
    const stop = () => { paused.current = true; };
    el.addEventListener('pointerdown', stop); el.addEventListener('focusin', stop);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // the first slide (the main offer) stays longer than the others
    let t = 0;
    const next = () => {
      const cur = Math.round(el.scrollLeft / el.clientWidth);
      t = window.setTimeout(() => {
        if (!paused.current && !document.hidden) el.scrollTo({ left: ((cur + 1) % count) * el.clientWidth, behavior: 'smooth' });
        next();
      }, cur === 0 ? firstMs : 5000);
    };
    if (!reduce) next();
    return () => { el.removeEventListener('scroll', onScroll); clearTimeout(t); };
  }, [count, firstMs]);

  return (
    <div className="banner">
      <div className="banner-track" ref={ref} aria-roledescription="carousel">{children}</div>
      <div className="banner-dots" aria-hidden="true">
        {Array.from({ length: count }, (_, n) => (
          <button key={n} type="button" tabIndex={-1} className={n === i ? 'on' : ''} onClick={() => { paused.current = true; ref.current?.scrollTo({ left: n * ref.current.clientWidth, behavior: 'smooth' }); }} />
        ))}
      </div>
    </div>
  );
}
