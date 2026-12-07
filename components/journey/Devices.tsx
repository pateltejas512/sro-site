'use client';
// Devices signed in to this account. A paid account stays signed in on up to 2 devices (sro-api SRO_Devices).
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import type { Device } from '@/lib/api';

const ago = (s: string) => {
  const m = Math.round((Date.now() - Date.parse(s.replace(' ', 'T') + 'Z')) / 60000);
  return m < 2 ? 'active now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};

export default function Devices() {
  const [d, setD] = useState<{ max: number; items: Device[] } | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.myDevices().then(setD).catch(() => {}); }, []);
  if (!d) return null;
  const out = (id: string) => {
    setErr('');
    api.signOutDevice(id).then((n) => { if (id === 'all' || d.items.find((x) => x.id === id)?.current) location.href = '/'; else setD(n); }).catch((e) => setErr((e as Error).message));
  };
  return (
    <section id="devices" aria-labelledby="dv-h" className="dv">
      <h2 id="dv-h">Your devices</h2>
      <p className="dv-sub">Your account stays signed in on up to {d.max} devices. A new sign-in signs out the least used one.</p>
      <ul>
        {d.items.map((x) => (
          <li key={x.id}>
            <span className="dv-ic" aria-hidden="true">{/Android|iPhone/.test(x.device) ? '📱' : '💻'}</span>
            <span className="min-w-0 grow"><b>{x.device}{x.current && <em>This device</em>}</b><small>{ago(x.seen)}</small></span>
            <button type="button" onClick={() => out(x.id)}>Sign out</button>
          </li>
        ))}
      </ul>
      {err && <p className="dv-err" role="alert">{err}</p>}
      <button type="button" className="dv-all" onClick={() => out('all')}>Sign out on every device</button>
    </section>
  );
}
