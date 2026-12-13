'use client';
// The complete step-by-step solution inside a paper / chapter list. It is fetched (≈1–2 KB, cached) the first
// time its "View answer & solution" panel opens — by the student or by Practice after an option is tapped —
// so a 200-question paper does not ship 200 long solutions up front.
import { useEffect, useRef, useState } from 'react';
import Md, { Inline } from './Md';
import I3D, { asset } from './I3D';
import { qui } from '@/lib/qui';
import SolLock from './SolLock';
import { pyqSolution, myAccess } from '@/lib/api';

type Sol = { p: string; d: Record<string, string>; q?: Record<string, string>; f?: Record<string, string[]>; t?: Record<string, string>; i?: string[]; L?: string; k?: string };
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === '1';
const cache = new Map<string, Promise<Sol | null>>();
let all: Promise<Record<string, Sol>> | null = null;
const json = (u: string) => fetch(asset(u)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const loadPublic = (id: string): Promise<Sol | null> => {
  if (PREVIEW) { all ??= json('/sol/all.json').then((a) => a ?? {}); return all.then((a) => a[id] ?? null); }
  if (!cache.has(id)) cache.set(id, json(`/sol/${id}.json`));
  return cache.get(id)!;
};
/** Public solution file; for a locked PYQ (sol.L) whose exam the student owns, the full solution comes from the server. */
export const loadSol = async (id: string): Promise<Sol | null> => {
  const s = await loadPublic(id);
  if (!s?.L || !s.k) return s;
  const full = await pyqSolution(s.L, s.k, id);
  if (!full) return s; // not bought → the lock box
  // bought: the full solution, or (a 2024 question still being solved) the answer and one-line reason, never a lock
  return { ...s, p: full.p || s.p, d: full.d || {}, q: full.q && Object.keys(full.q).length ? full.q : s.q, t: full.t, f: full.f, i: full.i, L: undefined };
};

/** onView: load when it scrolls near the screen (a long list of solutions, e.g. the review after a test). */
export default function FullSolution({ id, lang, withQuick = false, eager = false, onView = false }: { id: string; lang: string; withQuick?: boolean; eager?: boolean; onView?: boolean }) {
  const ui = qui(lang);
  const ref = useRef<HTMLDivElement>(null);
  const [sol, setSol] = useState<Sol | null | undefined>(undefined); // undefined = not requested yet
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = ref.current?.closest('details');
    if (!d && !eager && !onView) return;
    let done = false;
    let io: IntersectionObserver | undefined;
    const go = () => {
      if (done || (d && !d.open)) return;
      done = true; setBusy(true);
      loadSol(id).then((s) => { setSol(s); setBusy(false); if (!s) { done = false; cache.delete(id); if (PREVIEW) all = null; } });
    };
    if (onView && !d && !eager && ref.current && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io?.disconnect(); go(); } }, { rootMargin: '600px 0px' });
      io.observe(ref.current);
    } else go();
    d?.addEventListener('toggle', go);
    const again = () => { myAccess(true).then(() => { done = false; go(); }); }; // just bought or signed in → load the full solution
    window.addEventListener('sro:paid', again);
    window.addEventListener('sro:user', again);
    return () => { io?.disconnect(); d?.removeEventListener('toggle', go); window.removeEventListener('sro:paid', again); window.removeEventListener('sro:user', again); };
  }, [id, eager, onView]);

  const own = sol?.d[lang];
  const detailed = own ?? (sol ? sol.d[sol.p] ?? Object.values(sol.d)[0] : undefined);
  const borrowed = !own && !!detailed;
  const quick = withQuick ? sol?.q?.[lang] ?? (sol ? sol.q?.[sol.p] : undefined) : undefined;
  const formula = withQuick ? sol?.f?.[lang] ?? (sol ? sol.f?.[sol.p] : undefined) : undefined;
  const tip = sol?.t?.[lang] ?? (sol ? sol.t?.[sol.p] : undefined);

  return (
    <div ref={ref} className="full-sol" aria-busy={busy}>
      {(busy || sol === undefined) && <div className="pane-loading" aria-hidden="true"><span className="skel" /><span className="skel" /><span className="skel short" /></div>}
      {sol === null && !busy && <p className="muted small" style={{ margin: 0 }}>{ui.retry}</p>}
      {sol && (
        <>
          {quick && <div className="callout concept"><I3D name="brain" size={26} /><div><b>{ui.quick}</b><Md text={quick} className="md-quick" /></div></div>}
          {formula && <div className="formula" aria-label={ui.formula}>{formula.map((f, i) => <div key={i}><Inline text={/\$|\\\(/.test(f) ? f : `$${f}$`} /></div>)}</div>}
          {detailed && (
            <section className="steps" aria-label={ui.steps}>
              <h4 className="steps-h">{ui.steps}</h4>
              {borrowed && <p className="dh-note">{ui.detailIn}</p>}
              <div lang={borrowed ? sol.p : lang}><Md text={detailed} /></div>
            </section>
          )}
          {sol.i?.map((src) => (<figure key={src} className="sol-img"><img src={src} alt={ui.diagramAlt} loading="lazy" decoding="async" width={720} height={405} /></figure>))}
          {sol.L && <SolLock exam={sol.L} compact={!withQuick} />}
          {tip && <div className="callout tip"><I3D name="target" size={26} /><div><b>{ui.tip}</b><Inline text={tip} /></div></div>}
        </>
      )}
    </div>
  );
}
