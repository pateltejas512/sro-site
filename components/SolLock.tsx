// Shown where a locked PYQ's full solution would be (lib/locks.ts). Static markup: the buy button uses the global
// data-checkout handler, so it works inside server pages and inside the lazily loaded solution panel alike.
import I3D from './I3D';
import { ILock, ICheck } from './Icons';
import { lockOf } from '@/lib/locks';
import { planById } from '@/lib/plans';

export default function SolLock({ exam, compact = false }: { exam: string; compact?: boolean }) {
  const l = lockOf(exam);
  if (!l) return null;
  const plan = planById('jeet-exam')!;
  return (
    <div className="sol-lock-box no-print" data-own={`exam:${exam}`} data-own-label={l.pack} data-own-variant="compact">
      <div className="slb-top">
        <I3D name="lock" size={compact ? 30 : 40} />
        <div className="grow">
          <b>Full solution is in the {l.pack}</b>
          <span className="tiny muted">Step-by-step method, shortcut, common mistake and memory trick — Gujarati + English</span>
        </div>
      </div>
      {!compact && <ul className="slb-perks">{l.perks.map((p) => <li key={p}><ICheck size={14} /> {p}</li>)}</ul>}
      <div className="slb-cta">
        <button type="button" className="btn btn-gold btn-sm" data-checkout="jeet-exam" data-direct="1" data-exam={exam}><ILock size={14} /> Unlock · ₹{plan.price}</button>
        <span className="tiny muted"><s>₹{plan.was}</s> · 1 year · UPI · instant</span>
        <a className="tiny" href={`/test-series/${exam}/`}>What's inside →</a>
      </div>
    </div>
  );
}
