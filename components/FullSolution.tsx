'use client';
// The complete step-by-step solution inside a paper / chapter list. It is fetched (≈1–2 KB, cached) the first
// time its "View answer & solution" panel opens — by the student or by Practice after an option is tapped —
// so a 200-question paper does not ship 200 long solutions up front.
import { useEffect, useRef, useState } from 'react';
import Md, { Inline } from './Md';
import I3D, { asset } from './I3D';
import { qui } from '@/lib/qui';
import { STUDIO, DEMO } from '@/lib/api';
import BatchStrip from './BatchStrip';

type Sol = { p: string; d: Record<string, string>; q?: Record<string, string>; f?: Record<string, string[]>; t?: Record<string, string>; i?: string[] };
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === '1';
const cache = new Map<string, Promise<Sol | null>>();
let all: Promise<Record<string, Sol>> | null = null;
const json = (u: string) => fetch(asset(u)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const loadSol = (id: string): Promise<Sol | null> => {
  if (PREVIEW) { all ??= json('/sol/all.json').then((a) => a ?? {}); return all.then((a) => a[id] ?? null); }
  if (!cache.has(id)) cache.set(id, json(`/sol/${id}.json`));
  return cache.get(id)!;
};

// Locked papers (batch exams): the full solution comes from the server, only for students with a batch / SRO Jeet.
type LockedRes = Sol | 'locked' | null;
const lcache = new Map<string, Promise<LockedRes>>();
const loadLocked = (exam: string, paper: string, id: string): Promise<LockedRes> => {
  const k = `${exam}/${paper}/${id}`;
  if (!lcache.has(k)) {
    lcache.set(k, (DEMO || !STUDIO ? Promise.resolve('locked' as const) : fetch(`${STUDIO}/pyq-sol?exam=${encodeURIComponent(exam)}&paper=${encodeURIComponent(paper)}&ids=${encodeURIComponent(id)}`, { credentials: 'include', cache: 'no-store' })
      .then(async (r) => (r.status === 401 || r.status === 403 ? 'locked' as const : r.ok ? ((await r.json()).items?.[id] ?? null) : null))
      .catch(() => null)));
  }
  return lcache.get(k)!;
};
if (typeof window !== 'undefined') { const reset = () => lcache.clear(); window.addEventListener('sro:paid', reset); window.addEventListener('sro:user', reset); }

export default function FullSolution({ id, lang, withQuick = false, locked, exam = '', paper = '' }: { id: string; lang: string; withQuick?: boolean; locked?: boolean; exam?: string; paper?: string }) {
  const ui = qui(lang);
  const ref = useRef<HTMLDivElement>(null);
  const [sol, setSol] = useState<Sol | null | undefined>(undefined); // undefined = not requested yet
  const [busy, setBusy] = useState(false);
  const [gate, setGate] = useState(false); // locked and this student cannot open it
  const [tick, setTick] = useState(0); // re-check after sign-in / payment
  useEffect(() => {
    if (!locked) return;
    const again = () => setTick((n) => n + 1);
    window.addEventListener('sro:paid', again); window.addEventListener('sro:user', again);
    return () => { window.removeEventListener('sro:paid', again); window.removeEventListener('sro:user', again); };
  }, [locked]);

  useEffect(() => {
    const d = ref.current?.closest('details');
    if (!d) return;
    let done = false;
    const go = () => {
      if (done || !d.open) return;
      done = true; setBusy(true);
      if (locked) {
        Promise.all([loadSol(id), loadLocked(exam, paper, id)]).then(([pub, full]) => {
          setGate(full === 'locked');
          setSol(full && full !== 'locked' ? full : pub); setBusy(false);
          if (!pub && !full) { done = false; cache.delete(id); }
        });
        return;
      }
      loadSol(id).then((s) => { setSol(s); setBusy(false); if (!s) { done = false; cache.delete(id); if (PREVIEW) all = null; } });
    };
    go();
    d.addEventListener('toggle', go);
    return () => d.removeEventListener('toggle', go);
  }, [id, locked, exam, paper, tick]);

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
          {tip && <div className="callout tip"><I3D name="target" size={26} /><div><b>{ui.tip}</b><Inline text={tip} /></div></div>}
        </>
      )}
      {locked && gate && !busy && (
        <div className="sol-lock">
          <BatchStrip exam={exam} variant="inline" title="Full step-by-step solution is in the batch" points={['Concept, formula and every calculation step', 'Shortcut trick + common mistake', 'All GETCO · MGVCL · UGVCL · DGVCL papers + full mock tests']} />
        </div>
      )}
    </div>
  );
}
