// Shown where a locked PYQ's full solution would be (lib/locks.ts). Static markup: the buy button uses the global
// data-checkout handler, so it works inside server pages and inside the lazily loaded solution panel alike.
import I3D from './I3D';
import { ILock, ICheck } from './Icons';
import { offerOf, checkoutAttrs } from '@/lib/locks';

export default function SolLock({ exam, compact = false }: { exam: string; compact?: boolean }) {
  const o = offerOf(exam);
  return (
    <div className="sol-lock-box no-print" data-own={`pyq:${exam}`} data-own-label={o.name} data-own-variant="compact">
      <div className="slb-top">
        <I3D name="lock" size={compact ? 30 : 40} />
        <div className="grow">
          <b>Answer &amp; full solution: {o.name}</b>
          <span className="tiny muted">Step-by-step method, shortcut, common mistake and memory trick — Gujarati + English</span>
        </div>
      </div>
      {!compact && <ul className="slb-perks">{o.perks.map((p) => <li key={p}><ICheck size={14} /> {p}</li>)}</ul>}
      <div className="slb-cta">
        <button type="button" className="btn btn-gold btn-sm" {...checkoutAttrs(exam)}><ILock size={14} /> Unlock all · ₹{o.price}</button>
        <span className="tiny muted">1 year · UPI · instant unlock</span>
        <a className="tiny" href={o.url}>What&apos;s inside →</a>
      </div>
    </div>
  );
}
