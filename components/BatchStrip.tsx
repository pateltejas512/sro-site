// Compact "unlock" offer for locked previous year papers: Combo first (best value), then Tier 1 / Tier 2.
// Server-rendered; buttons use the global [data-checkout="bundle"] handler and switch to "Purchased" by themselves.
import { bundlesFor } from '@/lib/bundles';
import { ILock, ICheck } from './Icons';

export default function BatchStrip({ exam, title, points, variant = 'card' }: { exam: string; title?: string; points?: string[]; variant?: 'card' | 'inline' }) {
  const list = bundlesFor(exam);
  const combo = list.find((b) => b.best);
  if (!combo) return null;
  const rest = list.filter((b) => !b.best);
  return (
    <div className={`batch-strip ${variant}`} data-own={`bundle:${combo.id}`} data-own-label={combo.short} data-own-variant="compact">
      <div className="bs-head">
        <span className="bs-lock"><ILock size={15} /></span>
        <div className="grow">
          <b>{title || 'Unlock full step-by-step solutions'}</b>
          {points?.length ? <ul className="bs-points">{points.map((p) => <li key={p}><ICheck size={13} /> {p}</li>)}</ul> : null}
        </div>
      </div>
      <div className="bs-buy">
        <button type="button" className="btn btn-primary btn-block" data-checkout="bundle" data-bundle={combo.id}>
          Get Tier 1 + Tier 2 Combo @ ₹{combo.price}{combo.was ? <s className="bs-was"> ₹{combo.was}</s> : null}
        </button>
        <div className="bs-alt">
          {rest.map((b) => <button key={b.id} type="button" className="btn btn-soft btn-sm" data-checkout="bundle" data-bundle={b.id}>{b.badge} · ₹{b.price}</button>)}
        </div>
      </div>
    </div>
  );
}
