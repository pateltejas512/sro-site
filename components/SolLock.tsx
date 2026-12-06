// Shown where a locked PYQ's full solution would be (lib/locks.ts). Static markup: the buy button uses the global
// data-checkout handler, so it works inside server pages and inside the lazily loaded solution panel alike.
import I3D from './I3D';
import { ILock, ICheck } from './Icons';
import { lockOf } from '@/lib/locks';
import { bundleById } from '@/lib/bundles';

export default function SolLock({ exam, compact = false }: { exam: string; compact?: boolean }) {
  const l = lockOf(exam);
  const b = l ? bundleById(l.bundle) : undefined;
  if (!l || !b) return null;
  return (
    <div className="sol-lock-box no-print" data-own={`exam:${exam}`} /* exam or exam|tech */ data-own-label={l.pack} data-own-variant="compact">
      <div className="slb-top">
        <I3D name="lock" size={compact ? 30 : 40} />
        <div className="grow">
          <b>Answer &amp; full solution: {l.pack}</b>
          <span className="tiny muted">Step-by-step method, shortcut, common mistake and memory trick — Gujarati + English</span>
        </div>
      </div>
      {!compact && <ul className="slb-perks">{l.perks.map((p) => <li key={p}><ICheck size={14} /> {p}</li>)}</ul>}
      <div className="slb-cta">
        <button type="button" className="btn btn-gold btn-sm" data-checkout="bundle" data-direct="1" data-bundle={b.id}><ILock size={14} /> Unlock all · ₹{b.price}</button>
        <span className="tiny muted">{l.batches ? 'Till exam date' : '1 year'} · UPI · instant unlock</span>
        <a className="tiny" href={`/test-series/${exam.split('|')[0]}/${l.batches ? '#batches' : ''}`}>What's inside →</a>
      </div>
    </div>
  );
}
