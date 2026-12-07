'use client';
// In-app updates for the student (welcome, weekly report, countdown, expiry, device sign-outs).
import { useEffect, useState } from 'react';
import * as api from '@/lib/api';
import type { Notice } from '@/lib/api';
import I3D from '../I3D';

const ART: Record<string, string> = { welcome: 'party', weekly: 'chart-up', countdown: 'alarm', expiry: 'hourglass', comeback: 'bell2', device: 'shield' };
const when = (s: string) => new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function Notices() {
  const [d, setD] = useState<{ items: Notice[]; unread: number } | null>(null);
  useEffect(() => { api.myNotices().then(setD); }, []);
  if (!d || !d.items.length) return null;
  const readAll = () => { api.readNotices('all').then(() => { setD({ unread: 0, items: d.items.map((n) => ({ ...n, read: true })) }); window.dispatchEvent(new Event('sro:notices')); }).catch(() => {}); };
  return (
    <section aria-labelledby="nt-h" className="nt">
      <div className="nt-h"><h2 id="nt-h">Updates for you{d.unread ? <span className="nt-n">{d.unread}</span> : null}</h2>{d.unread > 0 && <button type="button" onClick={readAll}>Mark all read</button>}</div>
      <ul>
        {d.items.slice(0, 5).map((n) => (
          <li key={n.id} className={n.read ? '' : 'is-new'}>
            <I3D name={ART[n.kind] ?? 'bell2'} size={30} />
            <span className="min-w-0 grow"><b>{n.title}</b><small>{n.body}</small></span>
            <span className="nt-r"><small>{when(n.at)}</small>{n.url && <a href={n.url}>Open</a>}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
