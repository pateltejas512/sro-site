'use client';
// Last line of defence: an error in the root layout. One automatic fresh reload (a tab that was open across a deploy
// recovers silently); if it happens again, a friendly screen instead of a blank "Application error".
import { useEffect } from 'react';

const KEY = 'sro:recover';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    try {
      const last = Number(sessionStorage.getItem(KEY)) || 0;
      if (Date.now() - last > 30000) { sessionStorage.setItem(KEY, String(Date.now())); location.reload(); }
    } catch { /* private mode: show the screen */ }
    console.error(error);
  }, [error]);
  return (
    <html lang="en" data-theme="light">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f5f7ff', fontFamily: 'system-ui, sans-serif', color: '#0e1a44' }}>
        <div style={{ maxWidth: 360, padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>Updating to the latest version…</h1>
          <p style={{ margin: '0 0 18px', color: '#4b5a73', lineHeight: 1.5 }}>The page did not load completely. Tap below to open it fresh.</p>
          <button type="button" onClick={() => { try { sessionStorage.removeItem(KEY); } catch {} location.reload(); }} style={{ minHeight: 46, padding: '0 22px', border: 0, borderRadius: 14, background: 'linear-gradient(180deg,#3a46e6,#2632c9)', color: '#fff', fontWeight: 800, fontSize: 16 }}>Reload page</button>
          <p style={{ marginTop: 14 }}><a href="/" style={{ color: '#2f3bdb', fontWeight: 700 }} onClick={() => reset()}>Go to home</a></p>
        </div>
      </body>
    </html>
  );
}
