'use client';
// Error inside a page: recover with one fresh reload (deploy version mismatch), otherwise offer Retry / Home.
import { useEffect } from 'react';

const KEY = 'sro:recover';

export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    try {
      const last = Number(sessionStorage.getItem(KEY)) || 0;
      if (Date.now() - last > 30000) { sessionStorage.setItem(KEY, String(Date.now())); location.reload(); return; }
    } catch { /* show the screen */ }
    console.error(error);
  }, [error]);
  return (
    <div className="wrap empty" style={{ padding: '48px 16px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '1.4rem' }}>This page did not load completely</h1>
      <p className="muted">Your progress is saved on this device. Try again, or go back home.</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16 }}>
        <button type="button" className="btn btn-primary" onClick={() => { try { sessionStorage.removeItem(KEY); } catch {} location.reload(); }}>Reload page</button>
        <a className="btn btn-ghost" href="/" onClick={() => reset()}>Home</a>
      </div>
    </div>
  );
}
