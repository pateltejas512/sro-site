'use client';
// Unread count on the header bell, for signed-in students (cached 5 minutes in this tab).
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';

const KEY = 'sro:unread';
export default function BellDot() {
  const [n, setN] = useState(0);
  useEffect(() => {
    let off = false;
    const load = (fresh = false) => {
      try {
        const c = JSON.parse(sessionStorage.getItem(KEY) || 'null') as { n: number; t: number } | null;
        if (!fresh && c && Date.now() - c.t < 300e3) { setN(c.n); return; }
      } catch {}
      api.me().then((u) => (u ? api.myNotices() : null)).then((d) => {
        if (off) return;
        const v = d?.unread ?? 0;
        setN(v);
        try { sessionStorage.setItem(KEY, JSON.stringify({ n: v, t: Date.now() })); } catch {}
      }).catch(() => {});
    };
    load();
    const again = () => load(true);
    window.addEventListener('sro:notices', again);
    window.addEventListener('sro:user', again);
    return () => { off = true; window.removeEventListener('sro:notices', again); window.removeEventListener('sro:user', again); };
  }, []);
  return n > 0 ? <span className="bell-n" aria-label={`${n} new`}>{n > 9 ? '9+' : n}</span> : null;
}
