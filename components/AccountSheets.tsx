'use client';
// One-tap Jeet checkout + sign-in UI. Loaded only when someone taps a [data-checkout] / [data-login]
// element (see components/Account.tsx), so it adds 0 KB to the first page load.
import { SITE } from '@/lib/site';
import { track, gaPurchase, gaBeginCheckout } from '@/lib/track';
import { useCallback, useEffect, useRef, useState } from 'react';
import { JEET_PLANS, planById, saving, type PlanId } from '@/lib/plans';
import { useUser, active, type Sheet, type MockItem } from './Account';
import * as api from '@/lib/api';
import type { User } from '@/lib/api';
import { asset } from './I3D';
import { bundleById, bundlesFor, type Bundle } from '@/lib/bundles';
import { ICheck, ILock, IShield, IZap } from './Icons';

type Step = 'form' | 'paying' | 'otp' | 'done' | 'owned';

/** Library size for the offer header (app/layout.tsx writes it into <meta name="sro-stats">). */
const libStats = (): { p: number; q: number; e: number } | null => { try { return JSON.parse(document.querySelector('meta[name="sro-stats"]')?.getAttribute('content') || 'null'); } catch { return null; } };
const fmt = (d?: string) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/* ---------- server config (Google client id, whether SMS OTP is switched on) ---------- */
function useConfig() {
  const [cfg, setCfg] = useState<api.Config | null>(null);
  useEffect(() => { let on = true; api.getConfig().then((c) => on && setCfg(c)); return () => { on = false; }; }, []);
  return cfg;
}

const GLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
);

/** "Continue with Google": the real Google Identity Services button in production, a labelled stand-in in preview. */
function GoogleButton({ cfg, onSignedIn, onError }: { cfg: api.Config | null; onSignedIn: (u: User) => void; onError: (m: string) => void }) {
  const gRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const clientId = cfg?.google || '';
  useEffect(() => {
    if (api.DEMO || !clientId || !gRef.current) return;
    const draw = () => {
      const g = (window as unknown as { google?: { accounts: { id: { initialize(o: unknown): void; renderButton(el: HTMLElement, o: unknown): void } } } }).google;
      if (!g || !gRef.current) return;
      g.accounts.id.initialize({ client_id: clientId, ux_mode: 'popup', callback: async (r: { credential: string }) => {
        try { const u = await api.googleLogin(r.credential, api.refCode()); api.emitUser(u); onSignedIn(u); } catch (e) { onError((e as Error).message); }
      } });
      g.accounts.id.renderButton(gRef.current, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(400, gRef.current.offsetWidth || 320) });
    };
    if ((window as unknown as { google?: unknown }).google) { draw(); return; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = draw;
    document.head.appendChild(s);
  }, [clientId, onSignedIn, onError]);

  if (api.DEMO) {
    return (
      <button type="button" className="btn btn-ghost btn-block btn-lg g-btn" disabled={busy} onClick={async () => { setBusy(true); const u = await api.demoGoogle(); api.emitUser(u); onSignedIn(u); }}>
        <GLogo /> Continue with Google
      </button>
    );
  }
  if (!cfg) return <div className="g-slot" aria-busy="true" />;
  if (!clientId) return <p className="muted small" role="status" style={{ textAlign: 'center' }}>Sign-in is opening shortly. You can keep practising for free meanwhile.</p>;
  return <div ref={gRef} className="g-slot" />;
}

/* ---------- the sheets (loaded on first tap by AccountHost) ---------- */
export default function AccountSheets({ sheet, onClose: close }: { sheet: NonNullable<Sheet>; onClose: () => void }) {
  const user = useUser();

  // Esc to close, lock page scroll while open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [close]);

  return (
    <div className="sheet-wrap" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h">
        <span className="grab" aria-hidden="true" />
        <button type="button" className="sheet-x" onClick={close} aria-label="Close">×</button>
        {sheet.kind === 'checkout' && sheet.plan === 'bundle' && sheet.bundle && bundleById(sheet.bundle)
          ? <BundleCheckout key={sheet.bundle} initial={bundleById(sheet.bundle)!} direct={sheet.direct} user={user} onClose={close} />
          : sheet.kind === 'checkout' && sheet.plan !== 'bundle'
          ? <Checkout key={sheet.plan} initial={sheet.plan} exam={sheet.exam} item={sheet.item} direct={sheet.direct} user={user} onClose={close} />
          : <Login reason={sheet.kind === 'login' ? sheet.reason : undefined} onDone={close} />}
        {api.DEMO && <p className="demo-note">Preview mode — no real sign-in and no money is charged.</p>}
      </div>
    </div>
  );
}

/* ---------- checkout ---------- */
/** direct: tapped on a lock — skip the form; payment opens at once (after a one-tap sign-in when needed). */
function Checkout({ initial, exam, item, direct, user, onClose }: { initial: PlanId | 'mock'; exam?: string; item?: MockItem; direct?: boolean; user: User | null; onClose: () => void }) {
  const [planId, setPlanId] = useState<PlanId | 'mock'>(initial === 'mock' && !item ? 'jeet-exam' : initial === 'jeet-exam' && !item ? 'jeet-exam' : initial);
  const stats = useState(libStats)[0];
  const [phone, setPhone] = useState(user?.phone || '');
  const [coupon, setCoupon] = useState(() => api.linkCoupon());
  const [couponOpen, setCouponOpen] = useState(() => !!api.linkCoupon());
  const [off, setOff] = useState(0);
  const [cMsg, setCMsg] = useState('');
  const [step, setStep] = useState<Step>('form');
  const [err, setErr] = useState('');
  const [result, setResult] = useState<User | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const cfg = useConfig();
  const needSignIn = !user && !api.DEMO && cfg !== null && !cfg.otp; // guest checkout needs SMS OTP to attach the plan
  const onSignedIn = useCallback(() => setErr(''), []);
  const onGErr = useCallback((m: string) => setErr(m), []);
  const isMock = planId === 'mock' && !!item;
  // one mock test, shown with the same fields as a plan
  const plan = isMock
    ? { id: 'mock', name: item!.title, short: 'This test', price: item!.price, per: '1 test · 1 year', i3d: 'ticket', tagline: '', yes: ['Full test with every question', 'All-India rank & percentile', 'Solutions and section analysis', 'Unlimited re-attempts for a year'] } as unknown as NonNullable<ReturnType<typeof planById>>
    : planById(planId as PlanId)!;
  const total = Math.max(0, plan.price - off); // ₹0 = a code that covers everything (the server decides)
  const [free, setFree] = useState(false);

  useEffect(() => { if (user && !user.phone && !direct) setTimeout(() => phoneRef.current?.focus(), 250); }, [user, direct]);
  // Lock → payment: as soon as we know who is paying, open Razorpay (once).
  const autoPaid = useRef(false);
  useEffect(() => {
    if (!direct || autoPaid.current || step !== 'form') return;
    if (user || api.DEMO || (cfg && cfg.otp && api.validPhone(phone))) { autoPaid.current = true; pay(); }
  }, [direct, user, cfg]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setOff(0); setCMsg(''); if (coupon || user) applyCoupon(coupon); /* re-price on plan switch, and after sign-in (a personal code needs the account) */ }, [planId, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Signed in inside this sheet: record the checkout step with the account (the tap itself was still anonymous).
  const guestAtOpen = useRef(!user);
  useEffect(() => { if (user && guestAtOpen.current) { guestAtOpen.current = false; track('checkout_open', planId === 'mock' ? item?.key || 'mock' : planId, 'account'); } }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (active(user) && step === 'form' && initial !== 'mock') {
    return (
      <div className="sheet-body center">
        <img src={asset('/i3d/crown.webp')} width={84} height={84} alt="" />
        <h2 id="sheet-h">SRO Jeet is active</h2>
        <p className="muted">Valid till {fmt(user!.planUntil)}. Every SRO Jeet feature is unlocked on this account.</p>
        <button type="button" className="btn btn-primary btn-block btn-lg" onClick={onClose}>Continue practising</button>
      </div>
    );
  }

  async function applyCoupon(code: string) {
    if (!code.trim() && !user) return; // signed in without a code: the server still knows a personal offer
    try {
      const r = await api.checkCoupon(code, isMock ? 'mock' : planId, isMock ? item!.key : undefined);
      if (r.ok && r.code && r.code !== code) setCoupon(r.code); // the student's own emailed offer was better
      setOff(r.ok ? r.off : 0); setCMsg(r.ok || code.trim() ? r.message : '');
    } catch (e) { if (code.trim()) setCMsg((e as Error).message); }
  }

  // The code ran out between Apply and the tap: show the real price first, never open a payment for more than was shown.
  const codeGone = () => { setOff(0); setCMsg(''); setErr(`${coupon} is already used up. Check the new price above.`); setStep('form'); };

  async function pay() {
    setErr('');
    // signed-in buyers may leave it empty: Razorpay asks for the number itself
    if (phone ? !api.validPhone(phone) : !user) { setErr('Enter a valid 10-digit mobile number.'); phoneRef.current?.focus(); return; }
    setStep('paying');
    try {
      const order = await api.createOrder(planId, phone, off || (direct && coupon) ? coupon : undefined, api.refCode(), isMock ? item!.key : planId === 'jeet-exam' ? exam : undefined, plan.price);
      if (api.DEMO) {
        const u = await api.demoActivate(planId === 'mock' ? 'jeet-exam' : planId, phone);
        if (!user) { setStep('otp'); return; }
        api.emitUser(u); setResult(u); setStep('done'); return;
      }
      if (order.free) { setFree(true); window.dispatchEvent(new Event('sro:paid')); if (order.user) { api.emitUser(order.user); setResult(order.user); } setStep('done'); return; }
      if (off && order.amount >= plan.price * 100) { codeGone(); return; }
      if (!(await api.loadRazorpay())) throw new Error('Could not open payment. Check your internet and try again.');
      const RZP = (window as unknown as { Razorpay: new (o: unknown) => { open(): void; on(ev: string, f: (r: { error?: { description?: string } }) => void): void } }).Razorpay;
      const rzp = new RZP({
        key: order.keyId, order_id: order.orderId, amount: order.amount, currency: 'INR',
        name: SITE.name, description: `${plan.name} · ${plan.per}`, image: '/icon-192.png',
        prefill: { ...(phone ? { contact: '+91' + api.cleanPhone(phone) } : {}), email: user?.email, name: user?.name },
        readonly: { contact: !!phone }, remember_customer: true, theme: { color: '#c9480f' },
        config: { display: { blocks: { upi: { name: 'Pay with any UPI app', instruments: [{ method: 'upi' }] } }, sequence: ['block.upi'], preferences: { show_default_blocks: true } } },
        modal: { ondismiss: () => setStep('form'), confirm_close: true },
        handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const v = await api.verifyPayment(r);
            gaPurchase(order.orderId, order.amount, { id: isMock ? item!.key : planId, name: plan.name, price: order.amount / 100 });
            window.dispatchEvent(new Event('sro:paid'));
            if (v.user) { api.emitUser(v.user); setResult(v.user); setStep('done'); }
            else setStep('otp'); // paid as guest → confirm the number to attach Jeet
          } catch (e) { setErr((e as Error).message + ' Your money is safe — SRO Jeet will activate within 2 minutes.'); setStep('form'); }
        },
      });
      rzp.on('payment.failed', (r) => { track('pay_fail', order.orderId); setErr(r.error?.description || 'Payment failed. No money was taken.'); setStep('form'); });
      track('pay_open', order.orderId);
      gaBeginCheckout({ id: isMock ? item!.key : planId, name: plan.name, price: order.amount / 100 });
      rzp.open();
    } catch (e) { setErr((e as Error).message); setStep('form'); }
  }

  if (step === 'otp') return <Otp phone={phone} title="Payment successful 🎉" lead="Confirm your number to unlock SRO Jeet on this phone." onDone={(u) => { setResult(u); setStep('done'); }} />;
  if (step === 'done') {
    return (
      <div className="sheet-body center">
        <div className="burst" aria-hidden="true"><img src={asset('/i3d/party.webp')} width={96} height={96} alt="" /></div>
        <h2 id="sheet-h">{isMock ? 'Test unlocked 🎉' : 'Welcome to SRO Jeet'}</h2>
        <p className="muted">{isMock ? `${plan.name} is yours for a year.` : `${plan.name} is active${result?.planUntil ? ` till ${fmt(result.planUntil)}` : ''}.`} {free ? 'Your code covered the full price, nothing to pay.' : result?.email ? <>A receipt is on its way to <b>{result.email}</b>.</> : 'Razorpay has sent your payment receipt.'} You can see it any time in <a href="/my/#purchases">My purchases</a>.</p>
        <ul className="sheet-list">{plan.yes.slice(0, 4).map((f) => <li key={f}><ICheck size={15} /> {f}</li>)}</ul>
        <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => { onClose(); if (isMock) location.href = `/test-series/${item!.key}/test/`; }}>{isMock ? 'Start the test now' : 'Start my first SRO Jeet test'}</button>
        {!isMock && <a className="btn btn-gold btn-block" style={{ marginTop: 8 }} href="/my/?setup=1">Get my day-by-day plan</a>}
        <a className="btn btn-ghost btn-block" style={{ marginTop: 8 }} href="/refer/">Invite 3 friends → 1 month free</a>
      </div>
    );
  }

  return (
    <div className="sheet-body">
      {item || planId === 'jeet-exam' ? (
      <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
        <img src={asset(`/i3d/${plan.i3d}.webp`)} width={52} height={52} alt="" />
        <div style={{ minWidth: 0 }}>
          <h2 id="sheet-h" style={{ margin: 0 }}>{item ? 'Unlock this mock test' : plan.name}</h2>
          <p className="muted small" style={{ margin: 0 }}>{item ? item.title : plan.per}</p>
        </div>
      </div>
      ) : (
        <div className="jo-head">
          <img src={asset('/i3d/crown2.webp')} width={56} height={56} alt="" />
          <div style={{ minWidth: 0 }}>
            <h2 id="sheet-h">SRO Jeet</h2>
            <p>Every previous year paper of every exam — answers, full solutions, real exam mode, paper analysis.</p>
          </div>
        </div>
      )}
      {!item && planId !== 'jeet-exam' && stats && (
        <div className="jo-stats" aria-label="What SRO Jeet unlocks">
          <span><b>{stats.p}</b>solved papers</span>
          <span><b>{stats.q.toLocaleString('en-IN')}</b>questions</span>
          <span><b>{stats.e}</b>exams</span>
        </div>
      )}

      {item ? (
        <div className="one-price"><span>{item.title}</span><b>₹{item.price}</b><small>1 test · 1 year access · unlimited re-attempts</small></div>
      ) : planId === 'jeet-exam' ? null : (
        <div className="jo-plans" role="radiogroup" aria-label="Choose how long">
          {[...JEET_PLANS].reverse().map((p) => {
            const on = p.id === planId;
            const save = saving(p);
            return (
              <button key={p.id} type="button" role="radio" aria-checked={on} className={`jo-plan${on ? ' on' : ''}${p.best ? ' best' : ''}`} onClick={() => setPlanId(p.id)}>
                {p.best && <span className="jo-tag">Most students choose this</span>}
                <span className="jo-dot" aria-hidden="true" />
                <span className="jo-name"><b>{p.short}</b><small>{p.per}</small></span>
                {save > 0 && <span className="jo-save">Save {save}% vs monthly</span>}
                <span className="jo-amt"><b>₹{p.price}</b>{p.was ? <s>₹{p.was}</s> : null}</span>
              </button>
            );
          })}
        </div>
      )}
      {!item && planId !== 'jeet-exam' && (
        <ul className="jo-yes">{planById(planId)!.yes.slice(0, 4).map((f) => <li key={f}><ICheck size={15} /> {f}</li>)}</ul>
      )}

      {!user && (cfg?.otp || api.DEMO) && <label className="fld">
        <span>Mobile number</span>
        <span className="fld-in"><span className="pre">+91</span>
          <input ref={phoneRef} inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} onKeyDown={(e) => e.key === 'Enter' && pay()} aria-invalid={!!err && !api.validPhone(phone)} />
        </span>
      </label>}

      {couponOpen ? (
        <div className="fld">
          <span>Coupon</span>
          <span className="fld-in"><input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16))} autoCapitalize="characters" aria-label="Coupon code" /><button type="button" className="btn btn-soft btn-sm" onClick={() => applyCoupon(coupon)}>Apply</button></span>
          {cMsg && <small className={off ? 'ok' : 'no'}>{cMsg}{off ? ` · ₹${off} off` : ''}</small>}
        </div>
      ) : (
        <button type="button" className="link-btn" onClick={() => setCouponOpen(true)}>Have a coupon?</button>
      )}

      <div className="sum">
        <div className="row between"><span>{plan.name}</span><span>₹{plan.price}{plan.was ? <s className="muted"> ₹{plan.was}</s> : null}</span></div>
        {off > 0 && <div className="row between ok"><span>Coupon {coupon}</span><span>−₹{off}</span></div>}
        <div className="row between tot"><span>To pay</span><span>{total ? `₹${total}` : '₹0 · Free'}</span></div>
      </div>

      {err && <p className="err" role="alert">{err}</p>}
      {/already own/i.test(err) && <a className="btn btn-gold btn-block btn-lg" href={item?.exam || exam ? `/test-series/${item?.exam || exam}/#mock-h` : '/my/#purchases'} onClick={onClose}>Open my tests</a>}

      {needSignIn ? (
        <div className="pay-signin">
          <p className="small" style={{ margin: '0 0 8px', fontWeight: 600 }}>Step 1 · Sign in so it unlocks on your account</p>
          <GoogleButton cfg={cfg} onSignedIn={onSignedIn} onError={onGErr} />
        </div>
      ) : (
        <button type="button" className="btn btn-primary btn-block btn-lg pay" onClick={pay} disabled={step === 'paying' || (!user && !api.DEMO && cfg === null)}>
          {step === 'paying' ? <span className="spin" aria-hidden="true" /> : <IZap />} {total ? (step === 'paying' ? 'Opening payment…' : `Pay ₹${total} with UPI`) : step === 'paying' ? 'Unlocking…' : 'Unlock free'}
        </button>
      )}
      {total > 0 && <>
        <div className="upi-row" aria-label="Pay with Google Pay, PhonePe, Paytm, BHIM, cards or net banking">
          <span>GPay</span><span>PhonePe</span><span>Paytm</span><span>BHIM</span><span>Card</span><span>NetBanking</span>
        </div>
        <div className="trust"><span><ILock size={13} /> 100% secure · Razorpay</span><span><IShield size={13} /> Unlocks instantly on your account</span></div>
      </>}
    </div>
  );
}

/* ---------- batch checkout (Tier 1 / Tier 2 / Combo) ---------- */
type RzpResp = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
function BundleCheckout({ initial, direct, user, onClose }: { initial: Bundle; direct?: boolean; user: User | null; onClose: () => void }) {
  // the loyalty price is offered on its own; public batches can be switched (Combo shown as the best value)
  const choices = initial.loyal ? [initial] : bundlesFor(initial.exam);
  const [id, setId] = useState(initial.id);
  const [phone, setPhone] = useState(user?.phone || '');
  const [step, setStep] = useState<Step>('form');
  const [err, setErr] = useState('');
  const cfg = useConfig();
  const b = choices.find((x) => x.id === id) || initial;
  const needSignIn = !user && !api.DEMO && cfg !== null; // a batch always unlocks on a Google account
  const [coupon, setCoupon] = useState(() => initial.offer?.code || api.linkCoupon());
  const [cOpen, setCOpen] = useState(() => !!api.linkCoupon());
  const [off, setOff] = useState(0);
  const [cMsg, setCMsg] = useState('');
  const applyCoupon = async (code: string) => {
    if (!code.trim() && !user) return; // signed in without a code: the server still knows a personal offer
    try {
      const r = await api.checkCoupon(code, 'bundle', b.id);
      const link = api.linkCoupon();
      if (!r.ok && code === b.offer?.code) { setCoupon(link !== code ? link : ''); if (link && link !== code) applyCoupon(link); return; } // launch seats are over
      if (r.ok && r.code && r.code !== code) setCoupon(r.code); // the student's own emailed offer beats the launch price
      setOff(r.ok ? r.off : 0); setCMsg(r.ok || code.trim() ? r.message : '');
    } catch (e) { if (code.trim()) setCMsg((e as Error).message); }
  };
  useEffect(() => { setOff(0); setCMsg(''); if (coupon || user) applyCoupon(coupon); }, [id, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const toPay = Math.max(0, b.price - off); // ₹0 = a code that covers everything (the server decides)
  const [free, setFree] = useState(false);
  const onSignedIn = useCallback(() => setErr(''), []);
  const onGErr = useCallback((m: string) => setErr(m), []);
  const autoPaid = useRef(false);
  // Signed in (now or just now inside this sheet): if this batch / pack is already on the account, never ask to pay again.
  const [ownTill, setOwnTill] = useState<string | null>(null);
  const who = api.DEMO ? 'demo' : String(user?.id ?? '');
  const [checkedFor, setCheckedFor] = useState<string | null>(null); // the account whose purchases were checked for this batch
  useEffect(() => {
    if (api.DEMO) { setCheckedFor('demo'); return; }
    if (!user) return;
    let live = true;
    api.myAccess(true).then((a) => {
      if (!live) return;
      const till = api.ownedUntil(a, 'bundle', b.id);
      setOwnTill(till);
      if (till) setStep('owned');
      setCheckedFor(String(user.id));
    });
    return () => { live = false; };
  }, [user?.id, b.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!direct || autoPaid.current || step !== 'form' || !who || checkedFor !== who) return;
    autoPaid.current = true;
    pay();
  }, [direct, who, checkedFor, step]); // eslint-disable-line react-hooks/exhaustive-deps

  // The code ran out between Apply and the tap: show the real price first, never open a payment for more than was shown.
  const codeGone = () => { setOff(0); setCMsg(''); setErr(`${coupon} is already used up. Check the new price above.`); setStep('form'); };

  async function pay() {
    setErr('');
    if (phone && !api.validPhone(phone)) { setErr('Enter a valid 10-digit mobile number, or leave it empty.'); return; }
    setStep('paying');
    try {
      const order = await api.createOrder('bundle', phone, off || (direct && coupon) ? coupon : undefined, api.refCode(), b.id, b.price);
      if (api.DEMO) { setStep('done'); return; }
      if (order.free) { setFree(true); if (order.user) api.emitUser(order.user); window.dispatchEvent(new Event('sro:paid')); setStep('done'); return; }
      if (off && order.amount >= b.price * 100) { codeGone(); return; }
      if (!(await api.loadRazorpay())) throw new Error('Could not open payment. Check your internet and try again.');
      const RZP = (window as unknown as { Razorpay: new (o: unknown) => { open(): void; on(ev: string, f: (r: { error?: { description?: string } }) => void): void } }).Razorpay;
      const rzp = new RZP({
        key: order.keyId, order_id: order.orderId, amount: order.amount, currency: 'INR',
        name: SITE.name, description: b.short, image: '/icon-192.png',
        prefill: { ...(phone ? { contact: '+91' + api.cleanPhone(phone) } : {}), email: user?.email, name: user?.name },
        readonly: { contact: !!phone }, remember_customer: true, theme: { color: '#c9480f' },
        config: { display: { blocks: { upi: { name: 'Pay with any UPI app', instruments: [{ method: 'upi' }] } }, sequence: ['block.upi'], preferences: { show_default_blocks: true } } },
        modal: { ondismiss: () => setStep('form'), confirm_close: true },
        handler: async (r: RzpResp) => {
          try { await api.verifyPayment(r); gaPurchase(order.orderId, order.amount, { id: b.id, name: b.short, price: order.amount / 100 }); window.dispatchEvent(new Event('sro:paid')); setStep('done'); }
          catch (e) { setErr((e as Error).message + ' Your money is safe — the batch unlocks on your account within 2 minutes.'); setStep('form'); }
        },
      });
      rzp.on('payment.failed', (r) => { track('pay_fail', order.orderId); setErr(r.error?.description || 'Payment failed. No money was taken.'); setStep('form'); });
      track('pay_open', order.orderId);
      gaBeginCheckout({ id: b.id, name: b.short, price: order.amount / 100 });
      rzp.open();
    } catch (e) {
      const m = (e as Error).message;
      if (/already own/i.test(m)) { const d = m.match(/till ([^)]+)\)/); setOwnTill(d ? d[1] : null); setStep('owned'); return; }
      setErr(/choose a plan/i.test(m) ? 'This batch is already on your account, or this offer is not available for your email.' : m);
      setStep('form');
    }
  }

  if (step === 'owned') {
    const till = ownTill && /^\d{4}-\d{2}-\d{2}$/.test(ownTill) ? new Date(ownTill + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ownTill;
    const open = () => {
      onClose();
      const to = `/test-series/${b.exam}/`;
      if (location.pathname === to) { location.hash = 'mock-h'; document.getElementById('mock-h')?.scrollIntoView({ block: 'start' }); }
      else location.href = to + '#mock-h';
    };
    return (
      <div className="sheet-body center">
        <div className="burst" aria-hidden="true"><img src={asset('/i3d/party.webp')} width={96} height={96} alt="" /></div>
        <h2 id="sheet-h">Already yours ✅</h2>
        <p className="muted"><b>{b.short}</b> is on your account{till ? <> till <b>{till}</b></> : null}. No need to pay again.</p>
        <button type="button" className="btn btn-gold btn-block btn-lg" onClick={open}>Open my tests</button>
        <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => { onClose(); location.href = '/my/#purchases'; }}>My purchases</button>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="sheet-body center">
        <div className="burst" aria-hidden="true"><img src={asset('/i3d/party.webp')} width={96} height={96} alt="" /></div>
        <h2 id="sheet-h">{b.examWide ? 'Pack unlocked 🎉' : 'Batch unlocked 🎉'}</h2>
        <p className="muted"><b>{b.short}</b> is yours {b.examWide ? 'for one year' : 'till your exam date'}. {free ? 'Your code covered the full price, nothing to pay.' : user?.email ? <>A receipt is on its way to <b>{user.email}</b>.</> : null} See it any time in <a href="/my/#purchases">My purchases</a>.</p>
        <ul className="sheet-list">{b.perks.slice(0, 4).map((f) => <li key={f}><ICheck size={15} /> {f}</li>)}</ul>
        <button type="button" className="btn btn-gold btn-block btn-lg" onClick={() => { onClose(); try { localStorage.setItem('sro:exam', b.exam); } catch {} location.href = b.id === 'lrd-pack' ? '/test-series/gujarat-police-lrd/#plan' : '/my/?setup=1'; }}>Get my day-by-day plan</button>
        {b.id === 'lrd-pack' && <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => { onClose(); location.href = '/books/lrd/'; }}>પુસ્તક ખોલો</button>}
        <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => { onClose(); location.href = `/test-series/${b.exam}/#mock-h`; }}>Start my first test</button>
      </div>
    );
  }

  return (
    <div className="sheet-body">
      <h2 id="sheet-h" style={{ margin: 0 }}>{initial.loyal ? 'Your Tier 2 offer' : choices.length === 1 ? b.name : 'Choose your batch'}</h2>
      <p className="muted small" style={{ margin: '2px 0 0' }}>{b.sub ?? 'MGVCL / Vidyut Sahayak JE Electrical · 1 year · no auto-renewal'}</p>
      {choices.length > 1 && <div className="plan-pick" role="radiogroup" aria-label="Choose batch">
        {choices.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={x.id === id} className={`pp${x.id === id ? ' on' : ''}`} onClick={() => setId(x.id)}>
            {x.best && <span className="pp-tag">Best value</span>}
            <b>{x.badge}</b>
            <span className="pp-amt">₹{x.price}</span>
            <span className="pp-per">{x.was ? <s>₹{x.was}</s> : '1 year'}</span>
          </button>
        ))}
      </div>}
      <ul className="sheet-list">{b.perks.map((f) => <li key={f}><ICheck size={15} /> {f}</li>)}</ul>
      <label className="fld">
        <span>Mobile number <small className="muted">(optional)</small></span>
        <span className="fld-in"><span className="pre">+91</span>
          <input inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} onKeyDown={(e) => e.key === 'Enter' && pay()} />
        </span>
      </label>
      <div className="sum">
        <div className="row between"><span>{b.short}</span><span>₹{b.price}{b.was ? <s className="muted"> ₹{b.was}</s> : null}</span></div>
        {b.was ? <div className="row between ok"><span>You save</span><span>₹{b.was - b.price}</span></div> : null}
        {off ? <div className="row between ok"><span>Coupon {coupon}</span><span>−₹{off}</span></div> : null}
        <div className="row between tot"><span>To pay</span><span>{toPay ? `₹${toPay}` : '₹0 · Free'}</span></div>
      </div>
      {cOpen ? (
        <div className="fld">
          <span>Coupon</span>
          <span className="fld-in"><input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16))} autoCapitalize="characters" aria-label="Coupon code" /><button type="button" className="btn btn-soft btn-sm" onClick={() => applyCoupon(coupon)}>Apply</button></span>
          {cMsg && <small className={off ? 'ok' : 'no'}>{cMsg}{off ? ` · ₹${off} off` : ''}</small>}
        </div>
      ) : <button type="button" className="link-btn" onClick={() => setCOpen(true)}>Have a coupon?</button>}
      {err && <p className="err" role="alert">{err}</p>}
      {needSignIn ? (
        <div className="pay-signin">
          <p className="small" style={{ margin: '0 0 8px', fontWeight: 600 }}>Step 1 · Sign in so the batch unlocks on your account</p>
          <GoogleButton cfg={cfg} onSignedIn={onSignedIn} onError={onGErr} />
        </div>
      ) : (
        <button type="button" className="btn btn-primary btn-block btn-lg pay" onClick={pay} disabled={step === 'paying' || (!user && !api.DEMO)}>
          {step === 'paying' ? <span className="spin" aria-hidden="true" /> : <IZap />} {toPay ? (step === 'paying' ? 'Opening payment…' : `Pay ₹${toPay} with UPI`) : step === 'paying' ? 'Unlocking…' : 'Unlock free'}
        </button>
      )}
      {toPay > 0 && <>
        <div className="upi-row" aria-label="Pay with Google Pay, PhonePe, Paytm, BHIM, cards or net banking">
          <span>GPay</span><span>PhonePe</span><span>Paytm</span><span>BHIM</span><span>Card</span><span>NetBanking</span>
        </div>
        <div className="trust"><span><ILock size={13} /> 100% secure · Razorpay</span><span><IShield size={13} /> Unlocks after payment is verified</span></div>
      </>}
    </div>
  );
}

/* ---------- login ---------- */
function Login({ reason, onDone }: { reason?: string; onDone: () => void }) {
  const cfg = useConfig();
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const onSignedIn = useCallback(() => onDone(), [onDone]);
  const onGErr = useCallback((m: string) => setErr(m), []);
  const otp = false; // sign-in is Google only (mobile login removed)

  if (sent) return <Otp phone={phone} title="Enter the code" lead={`We sent a 6-digit code to +91 ${phone}.`} onDone={() => onDone()} onBack={() => setSent(false)} />;

  async function send() {
    setErr('');
    if (!api.validPhone(phone)) { setErr('Enter a valid 10-digit mobile number.'); return; }
    setBusy(true);
    try { await api.sendOtp(phone); setSent(true); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="sheet-body">
      <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
        <img src={asset('/i3d/medal.webp')} width={52} height={52} alt="" />
        <div><h2 id="sheet-h" style={{ margin: 0 }}>Sign in to {SITE.short}</h2><p className="muted small" style={{ margin: 0 }}>{reason || 'See your rank, sync progress on every device.'}</p></div>
      </div>
      <GoogleButton cfg={cfg} onSignedIn={onSignedIn} onError={onGErr} />
      {otp && (
        <>
          <div className="or"><span>or use your mobile</span></div>
          <label className="fld">
            <span>Mobile number</span>
            <span className="fld-in"><span className="pre">+91</span><input inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} onKeyDown={(e) => e.key === 'Enter' && send()} /></span>
          </label>
        </>
      )}
      {err && <p className="err" role="alert">{err}</p>}
      {otp && <button type="button" className="btn btn-primary btn-block btn-lg" onClick={send} disabled={busy}>{busy ? <span className="spin" aria-hidden="true" /> : null} Get OTP</button>}
      <ul className="sheet-list" style={{ marginTop: 14 }}>
        <li><ICheck size={15} /> One tap with the Google account on your phone</li>
        <li><ICheck size={15} /> No password, no long form — free forever</li>
      </ul>
      <p className="tiny muted" style={{ textAlign: 'center', margin: '10px 0 0' }}>By continuing you agree to the <a href="/terms-and-condition/">Terms</a> and <a href="/privacy-policy/">Privacy policy</a>. We never post anything or share your details.</p>
    </div>
  );
}

/* ---------- OTP (shared by login and guest checkout) ---------- */
function Otp({ phone, title, lead, onDone, onBack }: { phone: string; title: string; lead: string; onDone: (u: User) => void; onBack?: () => void }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [wait, setWait] = useState(30);
  const sentOnce = useRef(false);

  useEffect(() => { if (!sentOnce.current && !onBack) { sentOnce.current = true; api.sendOtp(phone).catch(() => {}); } }, [phone, onBack]);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  // Android Chrome: read the SMS code automatically (WebOTP)
  useEffect(() => {
    if (!('OTPCredential' in window)) return;
    const ac = new AbortController();
    (navigator.credentials as unknown as { get(o: unknown): Promise<{ code?: string } | null> })
      .get({ otp: { transport: ['sms'] }, signal: ac.signal })
      .then((c) => c?.code && setCode(c.code)).catch(() => {});
    return () => ac.abort();
  }, []);

  const verify = useCallback(async (c: string) => {
    setErr(''); setBusy(true);
    try { const u = await api.verifyOtp(phone, c, api.refCode()); api.emitUser(u); onDone(u); }
    catch (e) { setErr((e as Error).message); setBusy(false); }
  }, [phone, onDone]);
  useEffect(() => { if (code.length === 6) verify(code); }, [code, verify]);

  return (
    <div className="sheet-body">
      <h2 id="sheet-h" style={{ marginTop: 0 }}>{title}</h2>
      <p className="muted small">{lead}{onBack && <> <button type="button" className="link-btn" onClick={onBack}>Change</button></>}</p>
      <label className="fld">
        <span>6-digit code</span>
        <input className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} autoFocus aria-describedby="otp-help" />
      </label>
      {err && <p className="err" role="alert">{err}</p>}
      <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => verify(code)} disabled={busy || code.length !== 6}>{busy ? <span className="spin" aria-hidden="true" /> : null} Verify</button>
      <p id="otp-help" className="tiny muted" style={{ textAlign: 'center', margin: '10px 0 0' }}>
        {wait > 0 ? `Resend code in ${wait}s` : <button type="button" className="link-btn" onClick={() => { api.sendOtp(phone); setWait(30); }}>Resend code</button>}
      </p>
    </div>
  );
}
