'use client';
// Earlier Tier 1 buyers see their Tier 2 first-student price here (the server decides who; nobody else sees it).
// Opened from the offer email with ?offer=tier2.
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';

const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function LoyalOffer({ exam }: { exam: string }) {
  const [o, setO] = useState<api.BundleOffer | null>(null);
  useEffect(() => {
    const load = () => api.bundleOffers(exam).then((l) => setO(l.find((x) => x.loyal && !x.owned) || null));
    load();
    window.addEventListener('sro:access', load);
    window.addEventListener('sro:paid', load);
    return () => { window.removeEventListener('sro:access', load); window.removeEventListener('sro:paid', load); };
  }, [exam]);
  useEffect(() => {
    if (o && /[?&]offer=tier2\b/.test(location.search)) document.getElementById('batches')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [o]);
  if (!o) {
    if (typeof window !== 'undefined' && /[?&]offer=tier2\b/.test(location.search)) {
      return <div className="card pad loyal-offer"><b>Your Tier 2 offer</b><p className="small muted" style={{ margin: '4px 0 0' }}>Sign in with the Google email the offer was sent to, and your price shows here.</p><button type="button" className="btn btn-primary btn-sm" data-login="See your Tier 2 offer" style={{ marginTop: 8 }}>Sign in with Google</button></div>;
    }
    return null;
  }
  return (
    <div className="card pad loyal-offer">
      <span className="chip gold">For you · earlier Tier 1 student</span>
      <h3 style={{ margin: '8px 0 4px' }}>Tier 2 Technical Master Batch at ₹{o.price} <s className="muted">₹{o.was}</s></h3>
      <p className="small muted" style={{ margin: 0 }}>Thank you for joining early. 10 full-length Tier 2 (Electrical) mocks with step-by-step solutions.{o.till ? ` Offer valid till ${fmt(o.till)}.` : ''}</p>
      <button type="button" className="btn btn-primary btn-lg" data-checkout="bundle" data-bundle={o.id} style={{ marginTop: 10 }}>Unlock Tier 2 · ₹{o.price}</button>
    </div>
  );
}
