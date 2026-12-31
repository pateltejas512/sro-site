'use client';
// Concept Fix player: a short, adaptive set of real PYQs on one topic, opened from the test result.
// URL: /practice-set/?k=<topic file key>&n=<count>&x=<ids to skip>&lv=<start level>&b=<back url>&bt=<back label>
import { FigImg } from './FigImg';
import { answerLabel, isRight } from '@/lib/answer';
import { useEffect, useMemo, useRef, useState } from 'react';
import { asset } from './I3D';
import { Inline, Stem } from './Md';
import { plain } from '@/lib/slug';
import { keepsLines } from '@/lib/textfix';
import { recordRevision, markActive, toast } from '@/lib/local';
import { oneAnswer } from '@/lib/api';
import { pickSet, followUp, learn, cleared, readMastery, saveMastery, freshMastery, type PQ, type Mastery } from '@/lib/practicePick';

type File = { key: string; topic: string; chapter: string; subject: string; url: string; qs: PQ[] };
const KEYS = ['A', 'B', 'C', 'D'];
const LBL: Record<string, string> = { en: 'English', hi: 'हिन्दी', gu: 'ગુજરાતી' };
const DIFF = ['', 'Easy', 'Moderate', 'Hard'];
const safeBack = (u: string | null) => (u && u.startsWith('/') && !u.startsWith('//') ? u : '');

export default function PracticeSet() {
  const [prm, setPrm] = useState<URLSearchParams | null>(null);
  const [file, setFile] = useState<File | null | undefined>(undefined);
  const [set, setSet] = useState<PQ[]>([]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<Record<string, string>>({});
  const [lang, setLang] = useState('en');
  const [m, setM] = useState<Mastery>(freshMastery());
  const [extra, setExtra] = useState(0);
  const [wait, setWait] = useState(''); // the option just tapped, while its answer is on its way
  const [round, setRound] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => { setPrm(new URLSearchParams(location.search)); }, []);
  const k = prm?.get('k') ?? '';
  const want = Math.max(5, Math.min(20, Number(prm?.get('n')) || 10));
  const back = safeBack(prm?.get('b') ?? null);
  const backLabel = (prm?.get('bt') ?? 'Back to your result').slice(0, 60);

  useEffect(() => {
    if (!prm) return;
    if (!/^[a-z0-9-]+$/.test(k)) { setFile(null); return; }
    fetch(asset(`/practice-data/${k}.json`)).then((r) => (r.ok ? r.json() : null)).then((f: File | null) => setFile(f && f.qs?.length ? f : null)).catch(() => setFile(null));
  }, [prm, k]);

  // start (and every "next set"): read mastery, pick the set
  useEffect(() => {
    if (!file) return;
    const saved = readMastery()[file.key];
    const lv = Number(prm?.get('lv'));
    const base = saved ?? freshMastery(Number.isFinite(lv) && lv > 0 && lv <= 1 ? lv : 0.4);
    const skip = round === 0 ? (prm?.get('x') ?? '').split(',').filter(Boolean) : [];
    const day = new Date().toISOString().slice(0, 10);
    const qs = pickSet(file.qs, { n: want, exclude: skip, mastery: base, seed: `${day}:${round}:${base.sets}`, exam: prm?.get('e') ?? undefined });
    setM(base); setSet(qs); setI(0); setPick({}); setExtra(0);
    const all = ['gu', 'en', 'hi'].filter((l) => qs.length > 0 && qs.every((q) => !!q.t[l]?.s?.trim()));
    const pref = (() => { try { return localStorage.getItem('sro:lang') || ''; } catch { return ''; } })();
    setLang(all.includes(pref) ? pref : all.includes('en') ? 'en' : all[0] ?? Object.keys(qs[0]?.t ?? {})[0] ?? 'en');
  }, [file, round, want, prm]);

  const q = set[i];
  const done = set.filter((x) => pick[x.id]).length;
  const answers = set.filter((x) => pick[x.id]).map((x) => isRight(x, pick[x.id]));
  // only languages that every question of this set really has (a switch never falls back silently)
  const has = (x: PQ, l: string) => !!x.t[l]?.s?.trim();
  const langs = useMemo(() => ['gu', 'en', 'hi'].filter((l) => set.length > 0 && set.every((x) => has(x, l))), [set]);

  const choose = async (key: string) => {
    if (!q || pick[q.id] || !file || wait) return;
    if (!q.a) { // a sold paper's question: the server gives this one answer
      setWait(key);
      const r = await oneAnswer(q.id);
      setWait('');
      if (!r.data) {
        if (r.status !== 429) { toast('The answer could not be loaded. Check your connection and tap again.'); return; }
        toast(document.documentElement.classList.contains('is-signed') ? 'You have used today’s free practice answers. They start again tomorrow.' : 'Today’s free practice answers are used up. Sign in to continue.');
        return;
      }
      q.a = r.data.a[0];
      if (r.data.a[1]) q.a2 = r.data.a[1];
      for (const [l, t] of Object.entries(q.t)) t.q = r.data.q[l] ?? '';
    }
    const ok = isRight(q, key);
    setPick((p) => ({ ...p, [q.id]: key }));
    const nm = learn(m, q, ok);
    setM(nm); saveMastery(file.key, nm); markActive();
    recordRevision({ id: q.id, url: q.u, text: plain((q.t[lang] ?? Object.values(q.t)[0]).s).slice(0, 140), topic: file.topic }, ok);
    if (!ok && extra < 3) {
      const more = followUp(file.qs, q, new Set(set.map((x) => x.id)), new Set(nm.ok));
      if (more) { setSet((s) => [...s.slice(0, i + 1), more, ...s.slice(i + 1)]); setExtra((e) => e + 1); }
    }
  };
  const next = () => { setI((v) => v + 1); requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })); };

  // finishing a set counts once
  const counted = useRef(-1);
  const isEnd = set.length > 0 && i >= set.length;
  useEffect(() => {
    if (!isEnd || !file || counted.current === round) return;
    counted.current = round;
    const nm = { ...m, sets: m.sets + 1, clear: m.clear || cleared(answers) };
    setM(nm); saveMastery(file.key, nm);
  }, [isEnd]); // eslint-disable-line react-hooks/exhaustive-deps

  if (file === undefined || !prm) return <div className="cf-wrap"><div className="cf-card cf-load" aria-busy="true"><span className="cf-spin" /> Picking your questions…</div></div>;
  if (file === null) return (
    <div className="cf-wrap"><div className="cf-card cf-empty">
      <h1>This practice set is not available</h1>
      <p>The topic link may be old. Open the topic list to pick another one.</p>
      <div className="cf-actions"><a className="cf-btn" href="/mcq/">All topics</a>{back && <a className="cf-btn cf-sec" href={back}>{backLabel}</a>}</div>
    </div></div>
  );

  const levelPct = Math.round(m.level * 100);
  const head = (
    <header className="cf-head" ref={top}>
      <div className="cf-kick"><span className="cf-badge">Concept Fix</span><span>{file.subject} · {file.chapter}</span></div>
      <h1 className="cf-title">{file.topic}</h1>
      <div className="cf-meta">
        <div className="cf-prog" role="progressbar" aria-valuemin={0} aria-valuemax={set.length} aria-valuenow={done} aria-label="Questions done"><i style={{ width: `${(done / Math.max(1, set.length)) * 100}%` }} /></div>
        <span className="cf-count nums">{Math.min(i + 1, set.length)}/{set.length}</span>
      </div>
      <div className="cf-level" title="Your level on this topic, from every answer you give here">
        <span>Topic level</span><b className="nums">{levelPct}%</b>
        <i><em style={{ width: `${levelPct}%`, background: levelPct >= 70 ? '#16a34a' : levelPct >= 40 ? '#f2a91e' : '#ef4444' }} /></i>
        {m.clear && <span className="cf-clear">✓ Concept clear</span>}
      </div>
      {langs.length > 1 && <div className="seg cf-lang" role="group" aria-label="Language">{langs.map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => { setLang(l); try { localStorage.setItem('sro:lang', l); } catch {} }}>{LBL[l]}</button>)}</div>}
    </header>
  );

  if (isEnd) {
    const right = answers.filter(Boolean).length, total = answers.length, acc = Math.round((right / Math.max(1, total)) * 100);
    const clear = cleared(answers);
    const wrongQs = set.filter((x) => pick[x.id] && !isRight(x, pick[x.id]));
    return (
      <div className="cf-wrap">
        {head}
        <section className={`cf-card cf-end ${clear ? 'is-clear' : ''}`}>
          <div className="cf-ring" style={{ ['--p' as string]: acc }}><b className="nums">{right}/{total}</b><small>{acc}%</small></div>
          <h2>{clear ? 'Concept clear! 🎯' : acc >= 60 ? 'Almost there' : 'Good start — one more set'}</h2>
          <p>{clear ? `You can now answer ${file.topic} questions with confidence. Wrong ones are in your Revision for spaced practice.` : `Do one more set: it brings back the ${wrongQs.length || 'few'} you missed in new questions on the same ideas.`}</p>
          <div className="cf-actions">
            {!clear || m.sets < 2 ? <button type="button" className="cf-btn" onClick={() => setRound((r) => r + 1)}>Next {want} MCQs</button> : <a className="cf-btn" href={file.url}>Open topic page</a>}
            {back ? <a className="cf-btn cf-sec" href={back}>{backLabel}</a> : <a className="cf-btn cf-sec" href={file.url}>All {file.topic} questions</a>}
            <a className="cf-btn cf-sec" href="/revise/">My Revision</a>
          </div>
          {wrongQs.length > 0 && (
            <div className="cf-miss"><b>Read these again</b>{wrongQs.map((x) => <a key={x.id} href={x.u}>{(x.t[lang] ?? Object.values(x.t)[0]).s.replace(/\s+/g, ' ').slice(0, 90)}…</a>)}</div>
          )}
        </section>
      </div>
    );
  }

  if (!q) return <div className="cf-wrap">{head}<div className="cf-card cf-empty"><p>No new questions left on this topic right now — great work.</p><div className="cf-actions"><a className="cf-btn" href={file.url}>Open topic page</a>{back && <a className="cf-btn cf-sec" href={back}>{backLabel}</a>}</div></div></div>;

  const tx = q.t[lang] ?? Object.values(q.t)[0];
  const my = pick[q.id];
  const isFollow = i > 0 && extra > 0 && set.slice(0, i).some((x) => pick[x.id] && !isRight(x, pick[x.id]) && (x.c || x.st || 'g') === (q.c || q.st || 'g'));
  return (
    <div className="cf-wrap">
      {head}
      <article className="cf-card cf-q" lang={lang}>
        <div className="cf-qh">
          <span className="cf-qno">Q{i + 1}</span>
          <span className={`cf-diff d${q.d}`}>{DIFF[q.d]}</span>
          {q.ex && <span className="cf-src">{q.ex}{q.y ? ` · ${q.y}` : ''}</span>}
          {isFollow && <span className="cf-again">One more on this idea</span>}
        </div>
        <div className="cf-stem"><Stem text={tx.s} keep={keepsLines(file.subject)} /></div>
        {q.f && <figure className="q-fig"><FigImg src={q.f} alt="Figure for this question" lazy /></figure>}
        <ul className="cf-opts">
          {tx.o.map((o, j) => {
            const key = KEYS[j];
            const cls = my ? (isRight(q, key) ? ' is-correct' : key === my ? ' is-wrong' : ' is-dim') : '';
            return <li key={key}><button type="button" className={`cf-opt${cls}${wait === key ? ' is-wait' : ''}`} disabled={!!my || !!wait} aria-busy={wait === key || undefined} onClick={() => choose(key)} aria-label={`Option ${key}`}><span className="k">{key}</span><span className="tx"><Inline text={o} /></span></button></li>;
          })}
        </ul>
        {my && (
          <div className={`cf-sol ${isRight(q, my) ? 'ok' : 'bad'}`} aria-live="polite">
            <b>{isRight(q, my) ? 'Correct!' : `Answer: ${answerLabel(q)}`}</b>
            {tx.q && <div><Inline text={tx.q} /></div>}
            <a href={q.u} target="_blank" rel="noopener">{q.lk ? 'Full solution (SRO Jeet)' : 'Full step-by-step solution'} ↗</a>
          </div>
        )}
        <div className="cf-foot">
          {my ? <button type="button" className="cf-btn" onClick={next}>{i === set.length - 1 ? 'See my result' : 'Next question'}</button> : <span className="cf-hint">Tap an option — the answer opens right away.</span>}
        </div>
      </article>
    </div>
  );
}
