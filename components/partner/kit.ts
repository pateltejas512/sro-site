'use client';
// Question of the day for one exam: the same question all day (IST), a new one tomorrow; "next" steps through the pool.
import { useCallback, useEffect, useState } from 'react';
import { asset } from '@/components/I3D';
import type { L3 } from '@/lib/partnerPacks';
import type { KitQ } from './copy';

const mem: Record<string, Promise<KitQ[]>> = {};
const get = (e: string) => (mem[e] ??= fetch(asset(`/partner-kit/${e}.json`)).then((r) => (r.ok ? r.json() : [])).catch(() => { delete mem[e]; return []; }));
export const dayNo = () => Math.floor((Date.now() + 198e5) / 864e5);
export function useKit(exam: string, lang: L3) {
  const [pool, setPool] = useState<{ e: string; qs: KitQ[] } | null>(null);
  const [step, setStep] = useState(0);
  useEffect(() => { let on = true; setStep(0); get(exam).then((qs) => { if (on) setPool({ e: exam, qs }); }); return () => { on = false; }; }, [exam]);
  const all = pool?.e === exam ? pool.qs : [];
  const own = all.filter((x) => x.t[lang]); // questions in the chosen language; every question only when there are none
  const qs = own.length ? own : all;
  const from = qs.length ? (dayNo() + step) % qs.length : 0;
  return { q: qs.length ? qs[from] : null, three: qs.length >= 3 ? [0, 1, 2].map((i) => qs[(from + i) % qs.length]) : qs, next: useCallback(() => setStep((s) => s + 1), []), ready: pool?.e === exam };
}
