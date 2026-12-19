'use client';
import { useEffect, useState } from 'react';
import { API } from '@/lib/api';

const DEMO = !API;
const LABELS = ['', 'Poor', 'Okay', 'Good', 'Very good', 'Excellent'];

/** Star rating + short comment. Sent to the editors' inbox (WP admin → Tools → SRO Paper Requests). */
export default function FeedbackBox({ about, context = '', compact = false }: { about: string; context?: string; compact?: boolean }) {
  const key = `sro-fb:${about}`;
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    try { if (localStorage.getItem(key)) setDone(true); } catch { /* storage blocked */ }
  }, [key]);

  const send = async () => {
    if (!stars) { setErr('Please tap a star first.'); return; }
    setErr(''); setBusy(true);
    try {
      if (DEMO) await new Promise((r) => setTimeout(r, 500));
      else {
        const fd = new FormData();
        fd.set('exam', `Feedback · ${about}`.slice(0, 160));
        fd.set('note', `Rating: ${stars}/5 (${LABELS[stars]})${context ? ` · ${context}` : ''}${note.trim() ? ` · ${note.trim()}` : ''}`.slice(0, 2000));
        fd.set('website', '');
        const r = await fetch(`${API}/requests`, { method: 'POST', credentials: 'include', headers: { 'X-SRO': '1' }, body: fd });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error((d as { message?: string }).message || 'Could not send. Please try again.');
      }
      try { localStorage.setItem(key, String(stars)); } catch { /* ignore */ }
      setDone(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally { setBusy(false); }
  };

  if (done) {
    return (
      <section className={`fb-box card${compact ? ' fb-compact' : ''}`} aria-live="polite">
        <p className="fb-thanks"><b>Thank you for your feedback!</b> It goes straight to our editors and helps us make every test better.</p>
      </section>
    );
  }
  const shown = hover || stars;
  return (
    <section className={`fb-box card${compact ? ' fb-compact' : ''}`} aria-labelledby="fb-h">
      <h2 id="fb-h" className="fb-h">Give your overall feedback</h2>
      <p className="fb-sub muted small">{about === 'General feedback' ? 'How do you find our tests, solutions and result analysis overall?' : 'How was this test overall — the questions, the solutions and this analysis?'}</p>
      <div className="fb-stars" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} star${n > 1 ? 's' : ''} – ${LABELS[n]}`}
            className={`fb-star${n <= shown ? ' on' : ''}`} onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={() => setStars(n)}>
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L2.9 9.4l6.3-.9z" /></svg>
          </button>
        ))}
        <span className="fb-label">{shown ? LABELS[shown] : ''}</span>
      </div>
      <label className="fb-note">
        <span className="sr-only">Your comment (optional)</span>
        <textarea rows={3} maxLength={1500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tell us what you liked and what we should make better (optional)" />
      </label>
      {err && <p className="fb-err small" role="alert">{err}</p>}
      <button type="button" className="btn btn-primary" onClick={send} disabled={busy}>{busy ? 'Sending…' : 'Send feedback'}</button>
    </section>
  );
}
