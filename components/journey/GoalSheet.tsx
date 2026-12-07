'use client';
// Goal setup: exam, exam date, daily minutes, target score, reminders. Native <dialog>, keyboard and back-button safe.
import { useEffect, useRef, useState } from 'react';
import * as api from '@/lib/api';
import type { Goal, Journey } from '@/lib/api';

export interface GoalExam { slug: string; short: string; name: string }
const MINUTES = [30, 45, 60, 90, 120, 180];

export default function GoalSheet({ exams, goal, onClose, onSaved }: { exams: GoalExam[]; goal: Goal | null; onClose: () => void; onSaved: (j: Journey) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const today = new Date(Date.now() + 19800e3).toISOString().slice(0, 10);
  const max = new Date(Date.now() + 19800e3 + 3 * 365 * 864e5).toISOString().slice(0, 10);
  const [exam, setExam] = useState(goal?.exam || (() => { try { return localStorage.getItem('sro:exam') || ''; } catch { return ''; } })() || exams[0]?.slug || '');
  const [date, setDate] = useState(goal?.examDate ?? '');
  const [minutes, setMinutes] = useState(goal?.minutes ?? 60);
  const [target, setTarget] = useState(goal?.target ? String(goal.target) : '');
  const [notify, setNotify] = useState(goal?.notify ?? true);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);

  const save = async () => {
    setErr('');
    if (date && (date < today || date > max)) { setErr('Pick an exam date between today and 3 years from now.'); return; }
    setBusy(true);
    try {
      const j = await api.saveGoal({ exam, examDate: date, minutes, notify, ...(target ? { target: Math.max(0, Math.min(1000, Number(target) || 0)) } : {}) });
      onSaved(j);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <dialog ref={ref} className="gs" aria-labelledby="gs-h" onClose={onClose} onCancel={onClose}>
      <form method="dialog" className="gs-in" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="gs-top"><h2 id="gs-h">Your exam plan</h2><button type="button" aria-label="Close" className="gs-x" onClick={() => ref.current?.close()}>×</button></div>
        <p className="gs-sub">We build every day’s plan from this — revision, practice and mocks, adjusted as your exam comes closer.</p>
        <label className="gs-f"><span>Exam</span>
          <select value={exam} onChange={(e) => setExam(e.target.value)}>{exams.map((e) => <option key={e.slug} value={e.slug}>{e.short} — {e.name}</option>)}</select>
        </label>
        <label className="gs-f"><span>Exam date <small>(leave empty if not announced)</small></span>
          <input type="date" value={date} min={today} max={max} onChange={(e) => setDate(e.target.value)} />
        </label>
        <fieldset className="gs-f"><legend>Daily study time</legend>
          <div className="gs-chips">{MINUTES.map((m) => <button type="button" key={m} aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m < 60 ? `${m} min` : `${m / 60} hr${m > 60 ? 's' : ''}`}</button>)}</div>
        </fieldset>
        <label className="gs-f"><span>Target score <small>(optional)</small></span>
          <input type="number" inputMode="numeric" min={0} max={1000} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="e.g. 120" />
        </label>
        <label className="gs-check"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Remind me by email when my plan is waiting or my pack is ending</label>
        {err && <p className="gs-err" role="alert">{err}</p>}
        <button type="submit" className="gs-save" disabled={busy}>{busy ? 'Saving…' : 'Save and show today’s plan'}</button>
      </form>
    </dialog>
  );
}
