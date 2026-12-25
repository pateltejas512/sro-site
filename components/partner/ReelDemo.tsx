'use client';
// The hero's phone: the same reel engine partners use, playing a sample question in a loop. Loaded after the page is
// usable, only while it is on screen, and held on one frame for people who prefer less motion.
import { useEffect, useRef, useState } from 'react';
import { PACKS } from '@/lib/partnerPacks';

const Q = { id: 'demo', u: '', a: 'B' as const, from: '', t: { gu: { s: 'ગુજરાતની સ્થાપના કયા દિવસે થઈ હતી?', o: ['1 મે, 1956', '1 મે, 1960', '15 ઑગસ્ટ, 1947', '26 જાન્યુઆરી, 1950'], q: '1 મે, 1960 ના રોજ ગુજરાત અને મહારાષ્ટ્ર અલગ રાજ્ય બન્યાં.' } } };
export default function ReelDemo() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let live = true, id = 0, seen = false, from = 0, r: import('./reel').Reel | null = null;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, c = cv.current!.getContext('2d')!;
    const step = (now: number) => { if (!live || !seen || !r) return; if (!from) from = now; r.draw(c, still ? 5 : ((now - from) / 1000) % r.dur); if (!still) id = requestAnimationFrame(step); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(id); if (seen) id = requestAnimationFrame(step); }, { threshold: 0.1 });
    const load = () => import('./reel').then(async ({ buildReel, RW, RH }) => { r = await buildReel({ kind: 'one', lang: 'gu', pack: PACKS[0], price: { now: 0 }, qs: [Q], url: 'https://sarkariresultout.com', by: '@yourpage', tone: 0 }); if (!live) return; c.setTransform(cv.current!.width / RW, 0, 0, cv.current!.height / RH, 0, 0); io.observe(cv.current!); setOk(true); }).catch(() => {});
    const w = window as unknown as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => number }; if (w.requestIdleCallback) w.requestIdleCallback(load, { timeout: 2500 }); else setTimeout(load, 800);
    return () => { live = false; io.disconnect(); cancelAnimationFrame(id); };
  }, []);
  return <div className="overflow-hidden rounded-t-[34px] border-[7px] border-b-0 border-solid border-[#1d1a16] bg-[#a8480f]"><canvas ref={cv} width={540} height={960} aria-hidden="true" className={`-mb-[34%] block w-full transition-opacity duration-300 ${ok ? 'opacity-100' : 'opacity-0'}`} style={{ aspectRatio: '9/16' }} /></div>;
}
