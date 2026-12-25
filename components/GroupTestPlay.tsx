'use client';
// What a group member sees: the test and the board, a first name, the questions against one clock, then rank, review and
// a picture to post. The server scores and keeps the time; the first try on a browser is the one on the board.
import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '@/lib/api';
import type { GInfo, GResult, GRow, GStart } from '@/lib/api';
import { PACKS, packPath, type L3 } from '@/lib/partnerPacks';
import { SITE } from '@/lib/site';
import { anon, track } from '@/lib/track';
import { TONES } from './partner/tones';

const T = {
  by: { en: 'by {x}', hi: '{x} की ओर से', gu: '{x} તરફથી' }, q: { en: 'questions', hi: 'सवाल', gu: 'પ્રશ્ન' }, m: { en: 'minutes', hi: 'मिनट', gu: 'મિનિટ' }, p: { en: 'played', hi: 'ने दिया', gu: 'એ આપી' },
  name: { en: 'Your first name', hi: 'आपका पहला नाम', gu: 'તમારું નામ (અટક વગર)' }, nameS: { en: 'It shows on the board. No phone number, no sign-in.', hi: 'यह बोर्ड पर दिखेगा। न फ़ोन नंबर, न साइन इन।', gu: 'આ બોર્ડ પર દેખાશે. ફોન નંબર કે સાઇન ઇન નહીં.' }, go: { en: 'Start the test', hi: 'टेस्ट शुरू करें', gu: 'ટેસ્ટ શરૂ કરો' }, load: { en: 'Starting…', hi: 'शुरू हो रहा है…', gu: 'શરૂ થાય છે…' },
  board: { en: 'Board', hi: 'बोर्ड', gu: 'બોર્ડ' }, first: { en: 'Be the first on the board.', hi: 'बोर्ड पर पहला नाम आपका हो।', gu: 'બોર્ડ પર પહેલું નામ તમારું હોય.' }, over: { en: 'This test is over.', hi: 'यह टेस्ट खत्म हो गया।', gu: 'આ ટેસ્ટ પૂરી થઈ ગઈ.' },
  prev: { en: 'Back', hi: 'पीछे', gu: 'પાછળ' }, next: { en: 'Next', hi: 'आगे', gu: 'આગળ' }, skip: { en: 'Skip', hi: 'छोड़ें', gu: 'છોડો' }, end: { en: 'Submit', hi: 'जमा करें', gu: 'સબમિટ કરો' }, left: { en: '{n} not answered', hi: '{n} बाकी हैं', gu: '{n} બાકી છે' }, send: { en: 'Checking…', hi: 'जाँच हो रही है…', gu: 'તપાસ થાય છે…' },
  rank: { en: 'Rank {r} of {p}', hi: '{p} में से रैंक {r}', gu: '{p} માંથી રેન્ક {r}' }, again: { en: 'Your first try is on the board. This one is only for practice.', hi: 'बोर्ड पर आपकी पहली कोशिश है। यह सिर्फ अभ्यास है।', gu: 'બોર્ડ પર તમારો પહેલો પ્રયત્ન છે. આ ફક્ત પ્રેક્ટિસ છે.' },
  post: { en: 'Post my score card', hi: 'स्कोर कार्ड पोस्ट करें', gu: 'સ્કોર કાર્ડ પોસ્ટ કરો' }, dare: { en: 'Dare a friend on WhatsApp', hi: 'WhatsApp पर दोस्त को चुनौती दें', gu: 'WhatsApp પર મિત્રને પડકાર આપો' }, dareT: { en: 'I got {s}/{n} and rank {r} in "{t}". Can you beat me?\n{u}', hi: '"{t}" में मेरे {s}/{n} आए, रैंक {r}। मुझे हराकर दिखाओ!\n{u}', gu: '"{t}" માં મારા {s}/{n} આવ્યા, રેન્ક {r}. મને હરાવી બતાવો!\n{u}' },
  full: { en: 'Ready for the full exam?', hi: 'पूरी परीक्षा के लिए तैयार?', gu: 'આખી પરીક્ષા માટે તૈયાર?' }, fullS: { en: 'Take Mock Test 1 of {e} free. Same screen and timer as the exam.', hi: '{e} का मॉक टेस्ट 1 फ्री दें। परीक्षा जैसी स्क्रीन और टाइमर।', gu: '{e} ની મોક ટેસ્ટ 1 ફ્રી આપો. પરીક્ષા જેવી જ સ્ક્રીન અને ટાઇમર.' }, fullB: { en: 'Take the free mock test', hi: 'फ्री मॉक टेस्ट दें', gu: 'ફ્રી મોક ટેસ્ટ આપો' },
  review: { en: 'Your answers', hi: 'आपके जवाब', gu: 'તમારા જવાબ' }, yours: { en: 'You chose', hi: 'आपने चुना', gu: 'તમે પસંદ કર્યો' }, none: { en: 'Not answered', hi: 'जवाब नहीं दिया', gu: 'જવાબ નથી આપ્યો' }, ans: { en: 'Answer', hi: 'जवाब', gu: 'જવાબ' },
  ad: { en: '#ad This test was shared by a partner who earns a commission if you buy a test series. {s} is a private practice website, not a government website.', hi: '#ad यह टेस्ट एक पार्टनर ने शेयर किया है, जिसे आपके टेस्ट सीरीज़ खरीदने पर कमीशन मिलता है। {s} निजी वेबसाइट है, सरकारी नहीं।', gu: '#ad આ ટેસ્ટ એક પાર્ટનરે શેર કરી છે, જેને તમે ટેસ્ટ સિરીઝ ખરીદો તો કમિશન મળે છે. {s} ખાનગી વેબસાઇટ છે, સરકારી નથી.' },
} satisfies Record<string, Record<L3, string>>;
const mmss = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const MAIN = 'inline-flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[#c94a12] px-5 text-[1.02rem] font-bold !text-paper transition-[background,transform] hover:bg-[#ad3e0d] active:scale-[.98] disabled:bg-[#e3e6ef] disabled:!text-muted';
const LINE = 'inline-flex min-h-[52px] w-full items-center justify-center rounded-2xl border border-solid border-[#d8c3a5] bg-paper px-5 text-[0.96rem] font-semibold active:scale-[.98]';

export default function GroupTestPlay() {
  const [c, setC] = useState('');
  const [i, setI] = useState<GInfo | null>(null);
  const [err, setErr] = useState('');
  const [name, setName] = useState('');
  const [run, setRun] = useState<(GStart & { from: number }) | null>(null);
  const [res, setRes] = useState<GResult | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const k = new URLSearchParams(location.search).get('c') ?? ''; setC(k);
    try { setName(localStorage.getItem('sro:gname') ?? ''); const s = JSON.parse(sessionStorage.getItem('sro:gt:' + k) || 'null'); if (s && Date.now() - s.from < s.secs * 1000) setRun(s); } catch {}
    api.testInfo(k).then((x) => { setI(x); document.title = x.title; }).catch((e) => setErr((e as Error).message));
  }, []);
  const L: L3 = i?.lang ?? 'gu';
  const t = useCallback((k: keyof typeof T, v: Record<string, string | number> = {}) => T[k][L].replace(/\{(\w)\}/g, (_, x) => String(v[x] ?? '')), [L]);
  const start = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const s = { ...(await api.testStart(c, name, anon())), from: Date.now() }; try { localStorage.setItem('sro:gname', name); sessionStorage.setItem('sro:gt:' + c, JSON.stringify(s)); } catch {} track('test_start', `challenge/${c}`); setRun(s); window.scrollTo(0, 0); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  const done = (r: GResult) => { try { sessionStorage.removeItem('sro:gt:' + c); sessionStorage.removeItem('sro:gp:' + c); } catch {} track('test_submit', `challenge/${c}`); setRun(null); setRes(r); window.scrollTo(0, 0); };
  if (!i) return err ? <div className="v2 mx-auto max-w-[460px] px-4 py-16 text-center"><h1 className="m-0 text-[1.3rem] font-bold">{err}</h1><a href="/test-series/" className={`${MAIN} mt-5`}>See all test series</a></div> : <div className="v2 min-h-[80vh] animate-pulse bg-[linear-gradient(165deg,#fff1cf,#f6cf86)]" aria-label="Loading" />;
  const pack = PACKS.find((p) => p.exam === i.exam), tone = pack?.tone ?? 0, [c1, c2, main, deep] = TONES[tone].c;
  return (
    <div className="v2 min-h-[86vh] px-4 pb-10 pt-6" style={{ background: `linear-gradient(165deg, ${c1}, ${c2})`, color: deep }} lang={L}>
      <div className="mx-auto max-w-[520px]">
        {run ? <Play key={run.ticket} c={c} run={run} t={t} main={main} onDone={done} onFail={(m) => { try { sessionStorage.removeItem('sro:gt:' + c); } catch {} setRun(null); setErr(m); }} /> : res ? <Result r={res} i={i} t={t} L={L} main={main} tone={tone} /> : (
          <>
            <h1 className="m-0 mt-2 text-[1.75rem] font-bold leading-tight" style={{ color: deep }}>{i.title}</h1>
            {i.by && <p className="m-0 mt-1 text-[0.98rem]">{t('by', { x: i.by })}</p>}
            <p className="m-0 mt-3 text-[1rem]"><b>{i.n}</b> {t('q')}, <b>{Math.round(i.secs / 60 * 10) / 10}</b> {t('m')}{i.plays > 0 && <>, <b>{i.plays.toLocaleString('en-IN')}</b> {t('p')}</>}</p>
            {i.open ? (
              <form onSubmit={start} className="mt-5 rounded-[24px] bg-paper p-4">
                <label className="block text-[0.92rem] font-semibold">{t('name')}<input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={20} autoComplete="given-name" className="mt-1.5 block !min-h-[52px] w-full !rounded-2xl !border !border-solid !border-[#d8c3a5] !bg-paper !px-4 text-[1.1rem] font-semibold" /></label>
                <p className="m-0 mt-1.5 text-[0.82rem] opacity-80">{t('nameS')}</p>
                <button className={`${MAIN} mt-4`} disabled={busy}>{busy ? t('load') : t('go')}</button>
                {err && <p className="m-0 mt-2 text-[0.9rem] font-semibold text-omr" role="alert">{err}</p>}
              </form>
            ) : <div className="mt-5 rounded-[24px] bg-paper p-4"><p className="m-0 text-[1.05rem] font-bold">{t('over')}</p>{pack && <a href={packPath(pack)} className={`${MAIN} mt-3`}>{t('fullB')}</a>}</div>}
            <Board rows={i.board} n={i.n} t={t} />
          </>
        )}
        {!run && <p className="m-0 mt-6 text-[0.78rem] leading-relaxed opacity-80">{t('ad', { s: SITE.name })}</p>}
      </div>
    </div>
  );
}

type Tr = (k: keyof typeof T, v?: Record<string, string | number>) => string;
function Board({ rows, n, t, me }: { rows: GRow[]; n: number; t: Tr; me?: { name: string; score: number; ms: number } }) {
  const mine = me ? rows.findIndex((r) => r.name === me.name && r.score === me.score && r.ms === me.ms) : -1;
  return (
    <section className="mt-5 rounded-[24px] bg-paper p-4" aria-label={t('board')}>
      <h2 className="m-0 text-[1.05rem] font-bold">{t('board')}</h2>
      {rows.length ? <ol className="m-0 mt-2 list-none divide-y divide-line p-0">{rows.map((r, i) => <li key={i} className={`flex items-center gap-3 py-2.5 ${i === mine ? '-mx-2 rounded-xl bg-[#fff3d6] px-2' : ''}`}><span className={`grid size-8 shrink-0 place-items-center rounded-full text-[0.84rem] font-bold tabular-nums ${['bg-[#ffd35c] text-[#4a3200]', 'bg-[#d9dfea] text-[#2b3550]', 'bg-[#f0b98c] text-[#4d2408]'][i] ?? 'bg-[#f2f3f8] text-muted'}`}>{i + 1}</span><b className="min-w-0 flex-1 truncate">{r.name}</b><span className="tabular-nums"><b>{r.score}</b>/{n}</span><span className="w-12 text-right text-[0.84rem] tabular-nums text-muted">{mmss(r.ms)}</span></li>)}</ol> : <p className="m-0 mt-1 text-[0.94rem] text-muted">{t('first')}</p>}
    </section>
  );
}

function Play({ c, run, t, main, onDone, onFail }: { c: string; run: GStart & { from: number }; t: Tr; main: string; onDone: (r: GResult) => void; onFail: (m: string) => void }) {
  const n = run.qs.length;
  const [at, setAt] = useState(0);
  const [p, setP] = useState<string[]>(() => { try { const s = sessionStorage.getItem('sro:gp:' + c); if (s && s.length === n) return s.split(''); } catch {} return Array(n).fill('-'); });
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const sent = useRef(false), wait = useRef(0);
  const left = run.secs * 1000 - (now - run.from), q = run.qs[at];
  const submit = useCallback(async (picks: string[]) => {
    if (sent.current) return; sent.current = true; setBusy(true); setErr('');
    try { onDone(await api.testSubmit(run.ticket, picks.join(''))); }
    catch (e) { sent.current = false; setBusy(false); const m = (e as Error).message; if (Date.now() - run.from > (run.secs + 60) * 1000) onFail(m); else setErr(m); }
  }, [onDone, onFail, run]);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(id); }, []);
  const tries = useRef(0);
  useEffect(() => { if (left <= 0 && !sent.current && tries.current < 3) { tries.current++; submit(p); } }, [left, p, submit]);
  useEffect(() => () => clearTimeout(wait.current), []);
  const pick = (x: string) => { const a = [...p]; a[at] = a[at] === x ? '-' : x; setP(a); try { sessionStorage.setItem('sro:gp:' + c, a.join('')); } catch {} clearTimeout(wait.current); if (a[at] !== '-' && at < n - 1) wait.current = window.setTimeout(() => setAt((v) => Math.min(n - 1, v + 1)), 320); };
  const go = (i: number) => { clearTimeout(wait.current); setAt(i); };
  const open = p.filter((x) => x === '-').length;
  return (
    <div>
      <div className="flex items-center justify-between gap-3"><b className="tabular-nums">{at + 1}/{n}</b><b role="timer" className={`rounded-xl bg-paper px-3 py-1.5 font-[family-name:var(--font-display)] text-[1.25rem] tabular-nums ${left < 15000 ? 'text-omr' : ''}`}>{mmss(left)}</b></div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-paper"><span className="block h-full rounded-full transition-[width] duration-300 ease-out" style={{ width: `${(100 * (at + 1)) / n}%`, background: main }} /></div>
      <section className="mt-4 rounded-[24px] bg-paper p-4 md:p-5">
        <h1 className="m-0 min-h-[3.2em] text-[1.18rem] font-semibold leading-snug">{q.s}</h1>
        <div className="mt-4 flex flex-col gap-2.5" role="radiogroup" aria-label={q.s}>{q.o.map((o, i) => { const k = 'ABCD'[i], on = p[at] === k; return <button key={k} type="button" role="radio" aria-checked={on} disabled={busy} onClick={() => pick(k)} className="flex min-h-[56px] items-center gap-3 rounded-2xl border-2 border-solid px-3 py-2 text-left text-[1.02rem]" style={on ? { borderColor: main, background: `color-mix(in srgb, ${main} 9%, white)`, fontWeight: 600 } : { borderColor: '#ece4d6' }}><span className={`grid size-9 shrink-0 place-items-center rounded-full border-2 border-solid text-[0.92rem] font-bold ${on ? 'bubble-fill' : ''}`} style={on ? { background: main, borderColor: main, color: '#fff' } : { borderColor: main, color: main }}>{k}</span>{o}</button>; })}</div>
      </section>
      <div className="mt-4 flex flex-wrap justify-center gap-1.5" role="group" aria-label={t('q')}>{p.map((x, i) => <button key={i} type="button" onClick={() => go(i)} aria-label={`${i + 1}`} aria-current={i === at ? 'step' : undefined} className="grid size-11 place-items-center"><span className="grid size-[30px] place-items-center rounded-full border-2 border-solid text-[0.76rem] font-bold tabular-nums" style={{ borderColor: main, background: x !== '-' ? main : '#fff', color: x !== '-' ? '#fff' : main, boxShadow: i === at ? `0 0 0 3px #fff, 0 0 0 5px ${main}` : undefined }}>{i + 1}</span></button>)}</div>
      <div className="mt-4 grid grid-cols-2 gap-3"><button type="button" className={LINE} onClick={() => go(Math.max(0, at - 1))} disabled={!at || busy}>{t('prev')}</button>{at < n - 1 ? <button type="button" className={MAIN} onClick={() => go(at + 1)} disabled={busy}>{p[at] === '-' ? t('skip') : t('next')}</button> : <button type="button" className={MAIN} onClick={() => submit(p)} disabled={busy}>{busy ? t('send') : t('end')}</button>}</div>
      {at === n - 1 && open > 0 && !busy && <p className="m-0 mt-2 text-center text-[0.88rem] font-semibold">{t('left', { n: open })}</p>}
      {err && <p className="m-0 mt-3 rounded-xl bg-paper p-3 text-[0.9rem] font-semibold text-omr" role="alert">{err}</p>}
    </div>
  );
}

function Result({ r, i, t, L, main, tone }: { r: GResult; i: GInfo; t: Tr; L: L3; main: string; tone: number }) {
  const cv = useRef<HTMLCanvasElement>(null), url = `${typeof location === 'undefined' ? SITE.url : location.origin}/go/${i.k}`, pack = PACKS.find((p) => p.exam === i.exam);
  const right = r.review.map((x) => x.p === x.a);
  const text = t('dareT', { s: r.score, n: i.n, r: r.rank, t: i.title, u: url });
  useEffect(() => { import('./scoreCard').then(({ drawScore }) => cv.current && drawScore(cv.current, { lang: L, title: i.title, by: i.by, name: r.name, score: r.score, n: i.n, rank: r.rank, plays: r.plays, time: mmss(r.ms), right: r.review.map((x) => x.p === x.a), url, tone })).catch(() => {}); }, [L, i, r, tone, url]);
  const post = async () => {
    const b = await new Promise<Blob | null>((ok) => cv.current!.toBlob(ok, 'image/png')); if (!b) return;
    const f = new File([b], 'my-score.png', { type: 'image/png' });
    try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text }); return; } } catch (e) { if ((e as Error).name === 'AbortError') return; }
    const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  };
  return (
    <>
      <section className="rounded-[24px] bg-paper p-5 text-center">
        <p className="m-0 text-[1rem] font-semibold">{r.name}</p>
        <p className="m-0 font-[family-name:var(--font-display)] font-bold leading-none" style={{ color: main }}><span className="text-[5.4rem] tabular-nums">{r.score}</span><span className="text-[2rem] text-text">/{i.n}</span></p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5" aria-hidden="true">{right.map((x, k) => <span key={k} className="size-[18px] rounded-full border-2 border-solid" style={{ borderColor: x ? main : '#d5ccc0', background: x ? main : 'transparent' }} />)}</div>
        <p className="m-0 mt-3 text-[1.15rem] font-bold">{t('rank', { r: r.rank, p: r.plays })}</p><p className="m-0 text-[0.9rem] text-muted tabular-nums">{mmss(r.ms)}</p>
        {!r.first && <p className="m-0 mt-2 text-[0.86rem] text-muted">{t('again')}</p>}
        <div className="mt-4 flex flex-col gap-2.5"><button type="button" className={MAIN} onClick={post}>{t('post')}</button><a className={LINE} href={'https://wa.me/?text=' + encodeURIComponent(text)} target="_blank" rel="noopener">{t('dare')}</a></div>
      </section>
      <canvas ref={cv} width={1080} height={1920} className="hidden" />
      {pack && <section className="mt-4 rounded-[24px] p-5 text-paper" style={{ background: main }}><h2 className="m-0 text-[1.25rem] font-bold text-paper">{t('full')}</h2><p className="m-0 mt-1 text-[0.95rem] leading-snug">{t('fullS', { e: pack.short[L] })}</p><a href={packPath(pack)} className="mt-3 inline-flex min-h-[50px] items-center rounded-2xl bg-paper px-5 font-bold" style={{ color: main }}>{t('fullB')}</a></section>}
      <Board rows={r.board} n={i.n} t={t} me={r} />
      <section className="mt-5 rounded-[24px] bg-paper p-4"><h2 className="m-0 text-[1.05rem] font-bold">{t('review')}</h2><ol className="m-0 mt-1 list-none divide-y divide-line p-0">{r.review.map((x, k) => { const ok = x.p === x.a, A = 'ABCD'; return <li key={k} className="py-3.5"><p className="m-0 font-semibold leading-snug">{k + 1}. {x.s}</p>{!ok && <p className="m-0 mt-1 text-[0.9rem] text-omr">{x.p === '-' ? t('none') : `${t('yours')}: ${x.p}. ${x.o[A.indexOf(x.p)]}`}</p>}<p className="m-0 mt-0.5 text-[0.92rem] font-semibold text-pass">{t('ans')}: {x.a}. {x.o[A.indexOf(x.a)]}</p>{x.q && <p className="m-0 mt-1 text-[0.88rem] leading-relaxed text-muted">{x.q}</p>}</li>; })}</ol></section>
    </>
  );
}
