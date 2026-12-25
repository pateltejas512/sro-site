'use client';
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import type { PBio } from '@/lib/api';
import type { L3 } from '@/lib/partnerPacks';
import BioView from './BioView';

export default function BioPage() {
  const [p, setP] = useState<PBio | null>(null);
  const [err, setErr] = useState('');
  const [lang, setLang] = useState<L3>('gu');
  useEffect(() => {
    try { const l = localStorage.getItem('sro:lang'); if (l === 'en' || l === 'hi' || l === 'gu') setLang(l); } catch {}
    const u = new URLSearchParams(location.search).get('u') ?? '';
    api.bio(u).then((x) => { setP(x); document.title = x.name; }).catch((e) => setErr((e as Error).message));
  }, []);
  if (err) return <div className="v2 mx-auto max-w-[460px] px-4 py-16 text-center"><h1 className="m-0 text-[1.3rem] font-bold">{err}</h1><a href="/test-series/" className="mt-4 inline-flex min-h-12 items-center rounded-xl bg-[#c94a12] px-5 font-bold !text-paper">See all test series</a></div>;
  if (!p) return <div className="v2 min-h-[80vh] animate-pulse bg-[linear-gradient(165deg,#fff1cf,#f6cf86)]" aria-label="Loading" />;
  return <BioView p={p} lang={lang} />;
}
