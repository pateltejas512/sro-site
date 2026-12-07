'use client';
// The exam a student is preparing for. Kept on the device; the homepage and menus follow it.
import { useEffect, useState } from 'react';

const KEY = 'sro:exam';
const EVT = 'sro:exam';

export function getExamPref(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
export function setExamPref(slug: string) {
  try { localStorage.setItem(KEY, slug); } catch {}
  window.dispatchEvent(new CustomEvent(EVT, { detail: slug }));
}
/** [exam slug or null, ready]: ready is false until the browser has read the saved choice. */
export function useExamPref(): [string | null, boolean] {
  const [v, setV] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setV(getExamPref()); setReady(true);
    const on = (e: Event) => setV((e as CustomEvent<string>).detail);
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  return [v, ready];
}
/** Opens the exam chooser; `q` pre-fills its search box. */
export function openExamPicker(q = '') { window.dispatchEvent(new CustomEvent('sro:exam-picker', { detail: { q } })); }
