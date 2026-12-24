'use client';
// Launch price of a pack ("₹349 ~~₹799~~"), shown until the server says the coupon is used up or switched off.
// The server alone decides what is charged (SRO API coupon rules); this only keeps the page honest after the last seat.
import { useEffect, useState, type ReactNode } from 'react';
import * as api from '@/lib/api';
import { bundleById, type Bundle } from '@/lib/bundles';

const seen: Record<string, Promise<boolean>> = {};

function live(b: Bundle): Promise<boolean> {
  const o = b.offer!;
  const key = `sro:offer:${o.code}`;
  return (seen[key] ??= (async () => {
    if (api.DEMO) return true;
    try { const c = JSON.parse(sessionStorage.getItem(key) || 'null') as { ok: boolean; t: number } | null; if (c && Date.now() - c.t < 6e5) return c.ok; } catch {}
    try {
      const r = await api.checkCoupon(o.code, 'bundle', b.id);
      try { sessionStorage.setItem(key, JSON.stringify({ ok: r.ok, t: Date.now() })); } catch {}
      return r.ok;
    } catch { return true; } // busy or offline: checkout still shows the real price before paying
  })());
}

/** null = this pack has no offer; true until the server says it is over. */
export function useOffer(id: string): boolean | null {
  const b = bundleById(id);
  const [on, setOn] = useState<boolean | null>(b?.offer ? true : null);
  useEffect(() => { if (b?.offer) live(b).then(setOn); }, [b]);
  return on;
}

export default function PackPrice({ id, was = true }: { id: string; was?: boolean }) {
  const b = bundleById(id);
  const on = useOffer(id);
  if (!b) return null;
  return on && b.offer ? <>₹{b.offer.price}{was ? <> <s className="of-was">₹{b.price}</s></> : null}</> : <>₹{b.price}</>;
}

/** One text while the offer runs, another after it. */
export function OfferText({ id, on, off = null }: { id: string; on: ReactNode; off?: ReactNode }) {
  return <>{useOffer(id) ? on : off}</>;
}
