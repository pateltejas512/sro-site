'use client';
// Steps of the buying journey, for the admin funnel (sro-api SRO_Events): test_start, test_submit, paywall,
// login_view, checkout_open, pay_open, pay_fail. Only the step, a random visitor id, the source label and the item
// are sent. Each step is counted once per page view.
import { orderSource } from './attrib';

const once = new Set<string>();
export const anon = () => {
  try {
    let a = localStorage.getItem('sro:anon');
    if (!a) { a = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('sro:anon', a); }
    return a;
  } catch { return ''; }
};

export function track(e: 'visit' | 'test_start' | 'test_submit' | 'paywall' | 'login_view' | 'checkout_open' | 'pay_open' | 'pay_fail', item = '', again = '') {
  if (typeof window === 'undefined') return;
  const k = `${e}|${item}|${location.pathname}|${again}`;
  if (once.has(k)) return;
  once.add(k);
  import('./api').then(({ trackEvent }) => trackEvent(e, anon(), orderSource(), item || location.pathname)).catch(() => {});
}

/** Google Analytics 4 e-commerce events. GA4 forwards `purchase` to Google Ads as the sale conversion, so ad
 *  spend can be judged by real sales. Amount is in rupees. No personal data is sent. */
type GaItem = { id: string; name: string; price: number };
function gtagEvent(name: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  try { g?.('event', name, params); } catch { /* analytics must never break checkout */ }
}
export function gaBeginCheckout(it: GaItem) {
  gtagEvent('begin_checkout', { currency: 'INR', value: it.price, items: [{ item_id: it.id, item_name: it.name, price: it.price, quantity: 1 }] });
}
export function gaPurchase(orderId: string, amountPaise: number, it: GaItem) {
  const value = Math.round(amountPaise) / 100;
  gtagEvent('purchase', { transaction_id: orderId, currency: 'INR', value, items: [{ item_id: it.id, item_name: it.name, price: value, quantity: 1 }] });
}
