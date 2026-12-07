'use client';
// Batches practice answers and revision reviews for the student's daily record (sro-api /me/activity):
// sent after 10 answers, 30 s after the last one, or when the tab is hidden. Signed-out visitors: the server
// answers 401 and nothing is kept — their streak stays on the device (lib/local).
import { postActivity } from './api';

type Batch = { qs: number; correct: number; seconds: number; reviews: number };
let q: Batch = { qs: 0, correct: 0, seconds: 0, reviews: 0 };
let timer: ReturnType<typeof setTimeout> | null = null;
let last = Date.now();
let hooked = false;

function flush() {
  if (timer) { clearTimeout(timer); timer = null; }
  if (!q.qs && !q.reviews) return;
  const b = q;
  q = { qs: 0, correct: 0, seconds: 0, reviews: 0 };
  postActivity(b);
}

/** One answered question; `review` when it came back from the revision box. */
export function trackAnswer(correct: boolean, review = false) {
  if (typeof window === 'undefined') return;
  if (!hooked) { hooked = true; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); }); }
  const now = Date.now();
  q.qs += 1;
  q.correct += correct ? 1 : 0;
  q.reviews += review ? 1 : 0;
  q.seconds += Math.min(180, Math.round((now - last) / 1000)); // time since the last answer, at most 3 min a question
  last = now;
  if (q.qs >= 10) flush();
  else { if (timer) clearTimeout(timer); timer = setTimeout(flush, 30000); }
}
