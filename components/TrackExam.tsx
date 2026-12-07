'use client';
// Remembers the last exams a visitor opened (on this device only), for TopicPicks and other "for you" blocks.
import { useEffect } from 'react';

const KEY = 'sro:recent-exams';
export function recentExams(): string[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 5) : []; } catch { return []; }
}
export default function TrackExam({ exam }: { exam: string }) {
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify([exam, ...recentExams().filter((x) => x !== exam)].slice(0, 5))); } catch {}
  }, [exam]);
  return null;
}
