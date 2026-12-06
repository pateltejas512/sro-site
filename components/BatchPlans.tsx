// Tier 1 / Tier 2 / Combo price cards for an exam sold as batches (server-rendered; buy buttons use the global
// [data-checkout="bundle"] handler, and turn into "Purchased" by themselves for students who own them).
import { ICheck } from './Icons';
import { bundlesFor } from '@/lib/bundles';
import LoyalOffer from './LoyalOffer';

export default function BatchPlans({ exam, counts }: { exam: string; counts: Record<string, number> }) {
  const list = bundlesFor(exam);
  if (!list.length) return null;
  return (
    <section className="section" aria-labelledby="batch-h" id="batches">
      <div className="sec-head"><div><h2 id="batch-h">Choose your batch</h2><p>Pay once by UPI · unlocks on your Google account after payment is verified · access till your exam date · no auto-renewal</p></div></div>
      <LoyalOffer exam={exam} />
      <div className="plans plans-3">
        {list.map((b) => {
          const tests = b.series.reduce((s, id) => s + (counts[id] || 0), 0);
          return (
            <div key={b.id} className={`card plan${b.best ? ' best' : ''}`} data-own={`bundle:${b.id}`} data-own-label={b.short} data-own-variant="compact">
              {b.best && <span className="badge-top">Best value · save ₹{(b.was ?? b.price) - b.price}</span>}
              <div><span className="chip gold">{b.badge}</span><h3 style={{ margin: '8px 0 0' }}>{b.name}</h3></div>
              <div><span className="amt">₹{b.price}</span>{b.was ? <s className="muted" style={{ marginLeft: 8 }}>₹{b.was}</s> : null}<div className="muted small">{tests ? `${tests} full mock tests live now · ` : ''}Access till exam date</div></div>
              <ul>{b.perks.map((f) => (<li key={f}><ICheck size={15} /> {f}</li>))}</ul>
              <button type="button" className={`btn ${b.best ? 'btn-primary' : 'btn-soft'} btn-block btn-lg`} data-checkout="bundle" data-bundle={b.id} style={{ marginTop: 'auto' }}>
                {b.best ? `Get Complete Combo @ ₹${b.price}` : `Unlock ${b.badge} · ₹${b.price}`}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
