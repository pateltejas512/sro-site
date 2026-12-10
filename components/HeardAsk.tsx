'use client';
// Asked once per account, never again: "Where did you first find MockExam?" Fills in where older buyers came from,
// which links and referrers cannot tell. One tap answers it; ✕ closes it for good. The server keeps the first answer
// and stops sending askSource; this browser also remembers, so it never comes back even if the network failed.
import { useEffect, useState } from 'react';
import { emitUser, me, saveHeard } from '@/lib/api';

const KEY = 'sro:heard';
const OPTIONS: [string, string][] = [
  ['telegram', 'Telegram'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['youtube', 'YouTube'],
  ['google', 'Google search'], ['facebook', 'Facebook'], ['chatgpt', 'ChatGPT / AI'], ['x', 'X (Twitter)'],
  ['friend', 'A friend'], ['coaching', 'Coaching / teacher'], ['ads', 'An ad'], ['other', 'Somewhere else'],
];

export default function HeardAsk() {
  const [state, setState] = useState<'wait' | 'ask' | 'thanks' | 'gone'>('wait');
  useEffect(() => { try { setState(localStorage.getItem(KEY) ? 'gone' : 'ask'); } catch { setState('ask'); } }, []);
  useEffect(() => {
    if (state !== 'thanks') return;
    const t = setTimeout(() => setState('gone'), 2200);
    return () => clearTimeout(t);
  }, [state]);
  if (state === 'wait' || state === 'gone') return null;
  if (state === 'thanks') return <p className="mt-5 rounded-2xl bg-[#F0FDF4] px-4 py-3 font-bold text-[#166534]" role="status">Thank you! 🙏</p>;

  const answer = (k: string) => {
    try { localStorage.setItem(KEY, k); } catch {}
    setState(k === 'skip' ? 'gone' : 'thanks');
    saveHeard(k).then(() => me()).then((u) => { if (u) emitUser({ ...u, askSource: false }); }).catch(() => {}); // never block the student over this
  };
  return (
    <section className="relative mt-5 rounded-[20px] border border-line bg-gradient-to-br from-[#F6F5FF] to-[#FFFBF0] p-4 pr-12" aria-labelledby="heard-h">
      <button type="button" onClick={() => answer('skip')} aria-label="Close and don't ask again"
        className="absolute right-2 top-2 grid size-10 cursor-pointer place-items-center rounded-full text-[1.1rem] text-muted hover:bg-white">✕</button>
      <h2 id="heard-h" className="m-0 text-[1.02rem] font-extrabold text-[#15226b]">Where did you first find MockExam?</h2>
      <p className="mb-3 mt-1 text-[0.84rem] text-muted">One tap — asked only once.</p>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => answer(k)}
            className="min-h-10 cursor-pointer rounded-full border border-[#DADFF0] bg-white px-3.5 text-[0.86rem] font-semibold text-[#15226b] hover:border-[#4F46E5]">{l}</button>
        ))}
      </div>
    </section>
  );
}
