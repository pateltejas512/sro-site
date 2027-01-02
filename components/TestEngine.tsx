'use client';
import { FigImg } from './FigImg';
import { isRight } from '@/lib/answer';
import { SITE } from '@/lib/site';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { attempts, logAttempt, markActive, touchRecent, revision, recordRevision } from '@/lib/local';
import { asset } from './I3D';
import FullSolution from './FullSolution';
import Md, { Inline, Stem, tidyQuick } from './Md';
import { plain } from '@/lib/slug';
import { keepsLines } from '@/lib/textfix';
import * as api from '@/lib/api';
import { track } from '@/lib/track';

type L = string;
type K = 'A' | 'B' | 'C' | 'D';
export interface TQ { id: string; qNo: number; section: string; chapter: string; topic: string; /** '' until the server has sent it (sold paper, components/LockedTest) */ answer: K | ''; /** second option the board accepted */ answer2?: K; slug: string; figure?: string; /** language it was printed in (PYQ papers) */ l?: L; /** difficulty from the editors: 1 easy, 2 moderate, 3 hard */ d?: 1 | 2 | 3; text: Record<string, { stem: string; options: string[]; quick: string; detailed?: string }> }
export interface TPaper { /** questions have their own /question/ pages (PYQ): mistakes go to the revision box */ qPages?: boolean; /** OMR option E "Not attempted" (GPRB): E = 0 marks, a question with no option marked = −negative */ optionE?: boolean; key: string; title: string; examShort: string; paperUrl: string; seconds: number; negative: number; langs: L[]; /** open each question in the language it was printed in (lang '') until the student picks one */ printed?: boolean; questions: TQ[]; heldOn?: string; /** official board logo for the header */ board?: LogoBoard; examName?: string; cover: { t1: string; t2: string; t3: string; cls: string }; tag?: string; backLabel?: string; noRank?: string /* reason shown instead of the rank */; topicLinks?: Record<string, string> /* topic (lower case) → its practice page */; /** topic (lower case) → Concept Fix practice file + its size */ practice?: Record<string, { k: string; n: number }>; examSlug?: string; /** Merit Check (lib/merit.ts): starts without the instruction page; result opens with the cut-off block */ quick?: { merit: string }; /** own words for the share buttons, {s} = the score */ shareText?: string; /** the full paper after a Merit Check */ nextUrl?: string; /** qualifying check: each part needs 40% of its marks (lib/pass.ts) */ passParts?: { name: string; from: number; to: number }[] }

import BoardLogo, { type LogoBoard } from './BoardLogo';
import ResultInsights from './ResultInsights';
import AttemptHistory from './AttemptHistory';
import { SyllabusWeb, SectionSummary, DifficultySpeed, TopicMap } from './ResultAnalysis';
import { useRankAndBoard, ShareBar, Leaderboard, ChapterBars, SplitBar, PerfChart, ConceptFix, SmartPicks, demoStats, type FixRow } from './ResultParts';
import { boost, rowsOf } from '@/lib/booster';
import { isCancelled } from '@/lib/cancelled';
import { qui } from '@/lib/qui';
import FeedbackBox from './FeedbackBox';
import MeritResult from './MeritResult';
import { meritByKey, meritFor } from '@/lib/merit';

const KEYS: K[] = ['A', 'B', 'C', 'D'];
const LBL: Record<string, string> = { en: 'English', gu: 'ગુજરાતી', hi: 'हिन्दी', mr: 'मराठी', bn: 'বাংলা', ta: 'தமிழ்', te: 'తెలుగు', kn: 'ಕನ್ನಡ', ml: 'മലയാളം', pa: 'ਪੰਜਾਬੀ', or: 'ଓଡ଼ିଆ', ur: 'اردو' };
const COLORS = ['#c9480f', '#2f7fc1', '#f5b82e', '#12a150', '#e0457b', '#7a4fd6', '#12968a', '#a16207', '#ef5656', '#64748b'];
const Ico = ({ d, s = 18 }: { d: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const I = (n: string, s = 28) => <img src={asset(`/i3d/${n}.webp`)} width={s} height={s} alt="" className="i3d" />;

interface State { stage: 'intro' | 'test' | 'result'; cur: number; ans: Record<string, K>; /** option E "Not attempted" marked */ e?: Record<string, boolean>; mark: Record<string, boolean>; seen: Record<string, boolean>; spent: Record<string, number>; left: number; lang: L }
const fmt = (s: number) => { const m = Math.floor(s / 60), r = Math.floor(s % 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:${String(r).padStart(2, '0')}`; };
const mmss = (s: number) => `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`;
const hm = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} h ${m} min` : m ? `${m} min` : `${Math.round(s)} s`; };
const neg = (n: number) => (Math.abs(n - 1 / 3) < 1e-6 ? '1/3' : String(n));

function Cover({ c, size = 64, tag = 'PYQ', board }: { c: TPaper['cover']; size?: number; tag?: string; board?: LogoBoard }) {
  if (board) return (<span className="ti-logo" style={{ width: size + 16, height: size + 16 }} aria-hidden="true"><BoardLogo board={board} size={size} /><em>{tag}</em></span>);
  return (<div className={`cover ${c.cls}`} style={{ width: size, fontSize: size / 6.2 }} aria-hidden="true"><span className="t1">{c.t1}</span><span className="t2">{c.t2}</span><span className="t3">{c.t3}</span><span className="tag">{tag}</span></div>);
}

export default function TestEngine({ paper }: { paper: TPaper }) {
  const storeKey = `sro:test:${paper.key}`;
  const fresh = useCallback((): State => ({ stage: paper.quick ? 'test' : 'intro', cur: 0, ans: {}, mark: {}, seen: {}, spent: {}, left: paper.seconds, lang: paper.printed ? '' : paper.langs[0] }), [paper]);
  const [s, setS] = useState<State>(fresh);
  /** the language a question is shown in: the student's choice, else the one it was printed in */
  const lg = (x: TQ): L => (s.lang && x.text[s.lang] ? s.lang : x.l && x.text[x.l] ? x.l : x.text[paper.langs[0]] ? paper.langs[0] : Object.keys(x.text)[0]);
  const t = (x: TQ) => x.text[lg(x)];
  const [confirm, setConfirm] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tab, setTab] = useState<'overview' | 'chapters' | 'time' | 'solutions'>('overview');
  const [filter, setFilter] = useState<'all' | 'right' | 'wrong' | 'skip'>('all');
  const [ready, setReady] = useState(false);
  const [fs, setFs] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const loaded = useRef(false);
  const logged = useRef(false);
  // "View analysis" of an earlier try: ?review=s<attempt id> (server, any device) or ?review=l<time> (this device)
  const [review, setReview] = useState<{ token: string; label: string } | null>(null);
  const reviewing = useRef(false);

  useEffect(() => { try { const raw = localStorage.getItem(storeKey); if (raw) setS({ ...fresh(), ...JSON.parse(raw) }); } catch {} loaded.current = true; }, [storeKey, fresh]);
  useEffect(() => { if (loaded.current && !reviewing.current) { try { localStorage.setItem(storeKey, JSON.stringify(s)); } catch {} } }, [s, storeKey]);
  useEffect(() => {
    const tok = new URLSearchParams(location.search).get('review') || '';
    if (!/^[sl]\d+$/.test(tok)) return;
    const open = (ans: Record<string, string>, spent: Record<string, number>, seconds: number, label: string) => {
      reviewing.current = true; logged.current = true;
      setReview({ token: tok, label });
      const e = Object.fromEntries(Object.entries(ans).filter(([, a]) => a === 'E').map(([k]) => [k, true]));
      setS({ ...fresh(), stage: 'result', ans: Object.fromEntries(Object.entries(ans).filter(([, a]) => a !== 'E')) as Record<string, K>, e, spent, left: Math.max(0, paper.seconds - seconds) });
    };
    const day = (t: number | string) => new Date(typeof t === 'number' ? t : t + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    if (tok[0] === 'l') {
      const a = attempts().find((x) => x.key === paper.key && String(x.at) === tok.slice(1));
      if (a?.ans) open(a.ans, a.spent ?? {}, a.seconds, `your try of ${day(a.at)}`);
      return;
    }
    api.myAttempt(Number(tok.slice(1))).then((a) => { if (a.key === paper.key) open(a.answers, {}, a.seconds, `your ${a.first ? 'first ' : ''}try of ${day(a.date)}`); }).catch(() => {});
  }, [paper.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const qs = paper.questions;
  const q = qs[s.cur];

  useEffect(() => {
    if (s.stage !== 'test') return;
    const t = setInterval(() => setS((p) => {
      if (p.stage !== 'test') return p;
      const id = qs[p.cur].id, left = p.left - 1;
      const next = { ...p, left, spent: { ...p.spent, [id]: (p.spent[id] ?? 0) + 1 } };
      return left <= 0 ? { ...next, left: 0, stage: 'result' } : next;
    }), 1000);
    return () => clearInterval(t);
  }, [s.stage, qs]);
  useEffect(() => {
    if (s.stage === 'test') setS((p) => (p.seen[qs[p.cur].id] ? p : { ...p, seen: { ...p.seen, [qs[p.cur].id]: true } }));
    if (s.stage === 'result') requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  }, [s.cur, s.stage, qs]);
  useEffect(() => {
    if (s.stage !== 'test') return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [s.stage]);

  // Each section once, in the order it first appears, with every question that belongs to it — even when the paper
  // mixes them (Reasoning 1–17, Maths 18–30, Reasoning 31–40 …). Never "Civil Engineering" ten times over.
  const sections = useMemo(() => { const out: { name: string; idx: number[] }[] = []; qs.forEach((x, i) => { const n = x.section || 'Questions'; const hit = out.find((y) => y.name === n); if (hit) hit.idx.push(i); else out.push({ name: n, idx: [i] }); }); return out; }, [qs]);
  const isE = (id: string) => !!paper.optionE && !!s.e?.[id];
  /** a bubble is filled: A–D, or E "Not attempted" */
  const filled = (id: string) => !!s.ans[id] || isE(id);
  const answeredIn = (x: { idx: number[] }) => x.idx.filter((i) => filled(qs[i].id)).length;
  useEffect(() => { mainRef.current?.scrollTo({ top: 0 }); }, [s.cur]);
  const go = (i: number) => { setS((p) => ({ ...p, cur: Math.max(0, Math.min(qs.length - 1, i)) })); setPaletteOpen(false); };
  const pick = (k: K) => setS((p) => { const e = { ...(p.e ?? {}) }; delete e[q.id]; return { ...p, ans: { ...p.ans, [q.id]: k }, e }; });
  const pickE = () => setS((p) => { const a = { ...p.ans }; delete a[q.id]; return { ...p, ans: a, e: { ...(p.e ?? {}), [q.id]: true } }; });
  const clear = () => setS((p) => { const a = { ...p.ans }, e = { ...(p.e ?? {}) }; delete a[q.id]; delete e[q.id]; return { ...p, ans: a, e }; });
  const markNext = () => { setS((p) => ({ ...p, mark: { ...p.mark, [q.id]: !p.mark[q.id] } })); go(s.cur + 1); };
  const submit = () => { setConfirm(false); track('test_submit'); setS((p) => ({ ...p, stage: 'result' })); };
  const restart = () => { if (reviewing.current) { reviewing.current = false; setReview(null); history.replaceState(null, '', location.pathname); } try { localStorage.removeItem(storeKey); } catch {} logged.current = false; setS(fresh()); setReady(false); setFilter('all'); setTab('overview'); };

  useEffect(() => {
    if (s.stage !== 'test') return;
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (confirm) { if (e.key === 'Escape') setConfirm(false); return; }
      if (paletteOpen && e.key === 'Escape') { setPaletteOpen(false); return; }
      const tg = e.target as HTMLElement | null; if (tg && /INPUT|TEXTAREA|SELECT/.test(tg.tagName)) return;
      const k = e.key.toUpperCase(), cur = qs[s.cur];
      const idx = ['A', 'B', 'C', 'D'].indexOf(k) >= 0 ? ['A', 'B', 'C', 'D'].indexOf(k) : ['1', '2', '3', '4'].indexOf(k);
      if (idx >= 0 && idx < t(cur).options.length) { e.preventDefault(); setS((p) => { const ee = { ...(p.e ?? {}) }; delete ee[cur.id]; return { ...p, ans: { ...p.ans, [cur.id]: KEYS[idx] }, e: ee }; }); }
      else if (paper.optionE && (k === 'E' || k === '5')) { e.preventDefault(); setS((p) => { const a = { ...p.ans }; delete a[cur.id]; return { ...p, ans: a, e: { ...(p.e ?? {}), [cur.id]: true } }; }); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (s.cur < qs.length - 1) setS((p) => ({ ...p, cur: p.cur + 1 })); else setConfirm(true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setS((p) => ({ ...p, cur: Math.max(0, p.cur - 1) })); }
      else if (k === 'M') { e.preventDefault(); setS((p) => ({ ...p, mark: { ...p.mark, [cur.id]: !p.mark[cur.id] }, cur: Math.min(qs.length - 1, p.cur + 1) })); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [s.stage, s.cur, s.lang, qs, confirm, paletteOpen, paper.optionE]);

  const counts = useMemo(() => {
    let answered = 0, marked = 0, markedAns = 0, notAnswered = 0, notVisited = 0;
    qs.forEach((x) => { const a = !!s.ans[x.id] || (!!paper.optionE && !!s.e?.[x.id]), m = !!s.mark[x.id], v = !!s.seen[x.id]; if (m && a) markedAns++; else if (m) marked++; else if (a) answered++; else if (v) notAnswered++; else notVisited++; });
    return { answered, marked, markedAns, notAnswered, notVisited };
  }, [qs, s.ans, s.e, s.mark, s.seen, paper.optionE]);

  const R = useMemo(() => {
    let right = 0, wrong = 0;
    const ch = new Map<string, { n: number; r: number; w: number; t: number }>();
    qs.forEach((x) => {
      const c = ch.get(x.chapter) ?? { n: 0, r: 0, w: 0, t: 0 };
      c.n++; c.t += s.spent[x.id] ?? 0;
      const a = s.ans[x.id];
      if (a) { if (isRight(x, a)) { right++; c.r++; } else { wrong++; c.w++; } }
      ch.set(x.chapter, c);
    });
    const skipped = qs.length - right - wrong;
    // GPRB OMR rule: E "Not attempted" = 0; a question with no bubble filled at all loses the same as a wrong answer
    const eCount = paper.optionE ? qs.filter((x) => !s.ans[x.id] && s.e?.[x.id]).length : 0;
    const blank = paper.optionE ? skipped - eCount : 0;
    const lost = (wrong + blank) * paper.negative, score = right - lost, used = paper.seconds - s.left;
    const blocks = Math.min(qs.length >= 60 ? 6 : 5, Math.max(2, Math.ceil(qs.length / 5)));
    const per = Math.ceil(qs.length / blocks);
    const trend = Array.from({ length: blocks }, (_, b) => {
      const part = qs.slice(b * per, (b + 1) * per);
      const att = part.filter((x) => s.ans[x.id]); const ok = att.filter((x) => isRight(x, s.ans[x.id])).length;
      const secs = att.reduce((t2, x) => t2 + (s.spent[x.id] ?? 0), 0);
      return { x: `Q${b * per + 1}-${Math.min(qs.length, (b + 1) * per)}`, y: att.length ? (ok / att.length) * 100 : null, att: att.length, ok, secs, n: part.length };
    });
    const chapters = [...ch.entries()].map(([name, v]) => ({ name, ...v, acc: v.r + v.w ? (v.r / (v.r + v.w)) * 100 : null })).sort((a, b) => b.n - a.n);
    // GPRB LRD pattern: Part A = Q1-80, Part B = Q81-200, each must reach 40% separately to enter the merit list
    const ranges: (readonly [string, number, number])[] | null = paper.passParts?.length
      ? paper.passParts.map((r) => [r.name, r.from - 1, r.to] as const)
      : paper.optionE && qs.length === 200 ? [['Part A', 0, 80], ['Part B', 80, 200]] : null;
    const parts = ranges ? ranges.map(([name, a, b]) => {
      const part = qs.filter((x) => x.qNo > a && x.qNo <= b);
      let pr = 0, pw = 0, pb = 0;
      part.forEach((x) => { const v = s.ans[x.id]; if (v) { if (isRight(x, v)) pr++; else pw++; } else if (!s.e?.[x.id]) pb++; });
      const sc = pr - (pw + (paper.optionE ? pb : 0)) * paper.negative, need = part.length * 0.4;
      return { name, sc, max: part.length, need, ok: sc >= need };
    }).filter((p) => p.max > 0) : null;
    return { right, wrong, skipped, eCount, blank, lost, score, used, acc: right + wrong ? (right / (right + wrong)) * 100 : 0, chapters, trend, parts };
  }, [qs, s.ans, s.e, s.left, s.spent, paper]);

  // Concept Fix files for topics the page did not map (mock tests load their questions in the browser)
  const [pIndex, setPIndex] = useState<Record<string, [string, number, string[]][]> | null>(null);
  useEffect(() => {
    if (s.stage !== 'result' || pIndex) return;
    const missing = qs.some((x) => x.topic && !paper.practice?.[x.topic.toLowerCase()]);
    if (!missing) return;
    fetch(asset('/practice-data/index.json')).then((r) => (r.ok ? r.json() : {})).then(setPIndex).catch(() => setPIndex({}));
  }, [s.stage, qs, paper.practice, pIndex]);
  const practiceOf = (topic: string) => {
    const t = topic.toLowerCase();
    if (paper.practice?.[t]) return paper.practice[t];
    const list = pIndex?.[t];
    if (!list?.length) return undefined;
    const best = [...list].sort((a, b) => Number(b[2].includes(paper.examSlug ?? '')) - Number(a[2].includes(paper.examSlug ?? '')) || b[1] - a[1])[0];
    return { k: best[0], n: best[1] };
  };

  const prevTries = useMemo(() => (s.stage === 'result' ? attempts().filter((x) => x.key === paper.key).length : 0), [s.stage, paper.key]);
  const sent = useMemo(() => (paper.optionE ? { ...Object.fromEntries(Object.keys(s.e ?? {}).filter((k) => !s.ans[k]).map((k) => [k, 'E'])), ...s.ans } : s.ans), [paper.optionE, s.ans, s.e]);
  const RB = useRankAndBoard(paper.key, sent as Record<string, K>, R.used, s.stage === 'result' && !paper.noRank && R.right + R.wrong > 0 && !review);
  const resTop = useRef<HTMLDivElement>(null);
  const openTab = (k: 'overview' | 'chapters' | 'time' | 'solutions') => { setTab(k); requestAnimationFrame(() => resTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); };

  useEffect(() => {
    if (s.stage !== 'result' || logged.current || R.right + R.wrong === 0) return;
    logged.current = true;
    logAttempt({ key: paper.key, title: paper.title, url: paper.paperUrl, score: R.score, total: qs.length, right: R.right, wrong: R.wrong, seconds: R.used, ans: s.ans, spent: s.spent });
    touchRecent({ url: paper.paperUrl, title: paper.title, exam: paper.examShort, done: R.right + R.wrong, total: qs.length });
    if (paper.qPages) { // wrong answers come back in My Revision; right answers move revised ones up a box
      const box = revision();
      for (const q of qs) {
        const a = s.ans[q.id];
        if (!a || !q.slug) continue;
        const ok = isRight(q, a);
        if (ok && !box[q.id]) continue;
        const st = (q.text[q.l ?? paper.langs[0]] ?? Object.values(q.text)[0])?.stem ?? '';
        recordRevision({ id: q.id, url: `/question/${q.slug}/`, text: plain(st).slice(0, 140), topic: q.topic || q.chapter }, ok);
      }
    }
    markActive();
  }, [s.stage, R, paper, qs.length]);


  /* ---------------- Intro ---------------- */
  if (s.stage === 'intro') {
    const resumable = Object.keys(s.ans).length > 0 && s.left < paper.seconds;
    // exam pattern from the paper itself: sections in order with their question counts
    const secs: { name: string; n: number }[] = [];
    for (const q of qs) { const k = q.section || q.chapter || 'General'; const last = secs.find((x) => x.name === k); if (last) last.n++; else secs.push({ name: k, n: 1 }); }
    const mins = Math.round(paper.seconds / 60);
    const isMock = paper.tag === 'MOCK';
    return (
      <div className="wrap ti-wrap">
        <section className="ti-hero">
          <div className="ti-top">
            <Cover c={paper.cover} size={64} tag={paper.tag ?? 'PYQ'} board={paper.board} />
            <div className="ti-title">
              <span className="ti-kick">{paper.examShort} · {isMock ? 'Mock test' : 'PYQ'} · Real exam mode</span>
              <h1>{paper.title}</h1>
              {paper.heldOn && <p>Held on {paper.heldOn}</p>}
            </div>
          </div>
          <div className="ti-stats">
            {([['memo', `${qs.length}`, 'questions'], ['stopwatch', `${mins} min`, 'time limit'], ['check', '+1', 'per correct'], ['target', paper.negative ? `−${neg(paper.negative)}` : '0', 'per wrong']] as const).map(([i, b, l]) => (
              <div key={l}><span className="ti-si" aria-hidden="true">{I(i, 26)}</span><b className="nums">{b}</b><small>{l}</small></div>
            ))}
          </div>
        </section>

        <section className="ti-card">
          <h2 className="ti-h">Exam pattern</h2>
          <div className="ti-tbl" role="table" aria-label="Sections, questions and marks">
            <div className="ti-tr ti-th" role="row"><span role="columnheader">Section</span><span role="columnheader">Questions</span><span role="columnheader">Marks</span></div>
            {secs.map((x) => <div key={x.name} className="ti-tr" role="row"><span role="cell">{x.name}</span><b role="cell" className="nums">{x.n}</b><b role="cell" className="nums">{x.n}</b></div>)}
            <div className="ti-tr ti-tt" role="row"><span role="cell">Total · {mins} minutes</span><b role="cell" className="nums">{qs.length}</b><b role="cell" className="nums">{qs.length}</b></div>
          </div>
        </section>

        <section className="ti-card ti-ins">
          <h2 className="ti-h">Instructions — read before you start</h2>

          <h3 className="ti-h3">General</h3>
          <ol className="ti-steps">
            <li><span>The test has <b>{qs.length} questions</b>{secs.length > 1 ? <> in <b>{secs.length} sections</b></> : null} and lasts <b>{mins} minutes</b>. Every question has four options and only one is correct.</span></li>
            <li><span>The timer at the top counts down. At <b>00:00</b> the test is submitted on its own — answers you have picked till then are evaluated.</span></li>
            {paper.optionE
              ? <li><span>Marking (as in the official notification): <b>+1</b> for a correct answer, <b>−{neg(paper.negative)}</b> for a wrong answer, <b>0</b> when you mark <b>E – Not attempted</b>, and <b>−{neg(paper.negative)}</b> for a question with <b>no option filled at all</b>. Every question has a fifth option E: mark it on every question you skip.</span></li>
              : <li><span>Marking: <b>+1</b> for a correct answer, {paper.negative ? <><b>−{neg(paper.negative)}</b> for a wrong answer</> : <>no marks cut for a wrong answer</>}, and <b>0</b> for a question left unanswered.{paper.negative ? ' If you cannot rule out at least two options, leaving it is safer.' : ''}</span></li>}
          </ol>

          <h3 className="ti-h3">Question palette</h3>
          <p className="ti-p">The palette (on a phone, the <b>grid button</b> at the top) shows every question number in the colour of its status:</p>
          <ul className="ti-legend2">
            <li><i className="pal" /><span><b>Not visited</b> — you have not opened it yet</span></li>
            <li><i className="pal visited" /><span><b>Not answered</b> — opened, no option picked</span></li>
            <li><i className="pal answered" /><span><b>Answered</b> — will be evaluated</span></li>
            <li><i className="pal marked" /><span><b>Marked for review</b> — no answer, flagged to come back</span></li>
            <li><i className="pal marked ans" /><span><b>Answered &amp; marked</b> — will be evaluated, flagged to re-check</span></li>
          </ul>

          <h3 className="ti-h3">Answering a question</h3>
          <ol className="ti-steps">
            <li><span>Tap an option to select it; tap another option to change it. Your choice is <b>saved the moment you pick it</b>.</span></li>
            <li><span><b>Clear response</b> removes the selected answer. <b>Mark for review &amp; next</b> flags the question and moves on.</span></li>
            <li><span><b>Save &amp; next</b> and <b>Previous</b> move one question at a time; a number in the palette opens that question directly.{secs.length > 1 ? ' The section tabs at the top jump to the first question of a section.' : ''}</span></li>
            {paper.langs.length > 1 && <li><span>Switch the question language ({paper.langs.map((l) => LBL[l]).join(' / ')}) from the top bar at any time — the answer stays the same.</span></li>}
            <li><span>The <b>A A</b> button changes the text size. On a computer: <kbd>A</kbd>–<kbd>D</kbd> select, <kbd>→</kbd> next, <kbd>←</kbd> previous, <kbd>M</kbd> mark.</span></li>
          </ol>

          <h3 className="ti-h3">Submitting</h3>
          <ol className="ti-steps">
            <li><span><b>Submit test</b> shows how many questions are answered, not answered and not visited before you confirm. Answers cannot be changed after submitting.</span></li>
            <li><span>Your progress is saved on this device. If the page closes, open the test again on the same device to resume; the timer pauses while the test is closed.</span></li>
          </ol>
          {paper.langs.length > 1 && (
            <div className="ti-lang">
              <b>Default language</b>
              <div className="seg" role="group" aria-label="Default language">{paper.printed && <button type="button" aria-pressed={s.lang === ''} onClick={() => setS((p) => ({ ...p, lang: '' }))}>As in the paper</button>}{paper.langs.map((l) => <button key={l} type="button" aria-pressed={s.lang === l} onClick={() => setS((p) => ({ ...p, lang: l }))}>{LBL[l]}</button>)}</div>
            </div>
          )}
          {!resumable && <label className="ti-ready"><input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} /><span>I have read the instructions and I am ready.</span></label>}
          <div className="ti-actions">
            <button type="button" className="ti-start" disabled={!ready && !resumable} onClick={() => { track('test_start', 'test'); setS((p) => ({ ...p, stage: 'test' })); }}>{resumable ? `Resume test · ${fmt(s.left)} left` : ready ? 'Start test →' : 'Tick the box above to start'}</button>
            {resumable && <button type="button" className="ti-sec" onClick={restart}>Start over</button>}
            <a className="ti-sec" href={paper.paperUrl}>{paper.backLabel ?? 'Back to practice'}</a>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- Result ---------------- */
  if (s.stage === 'result') {
    const pctScore = Math.max(0, (R.score / qs.length) * 100);
    const verdict = pctScore >= 70 ? ['Excellent!', 'good'] : pctScore >= 45 ? ['Good attempt', 'brand'] : ['Keep going', 'warn'];
    const merit = paper.quick ? meritByKey(paper.quick.merit) : meritFor(paper.examSlug, qs.length);
    const shareText = paper.shareText ? paper.shareText.replace('{s}', `${Math.round(R.score * 100) / 100}/${qs.length}`) : `I scored ${R.score.toFixed(2)}/${qs.length} (${Math.round(R.acc)}% accuracy) in ${paper.title} on ${SITE.name}. Can you beat me? Try it free:`;
    const strong = R.chapters.filter((c) => c.acc !== null && c.acc >= 70 && c.r + c.w >= 1).slice(0, 3);
    const weak = R.chapters.filter((c) => c.acc !== null && c.acc < 50).slice(0, 3);
    const ideal = paper.seconds / qs.length;
    const avg = R.used / Math.max(1, R.right + R.wrong);
    const insights = [
      strong[0] && `Your strongest area is ${strong[0].name} (${Math.round(strong[0].acc!)}% accuracy) — keep it warm with weekly revision.`,
      weak[0] && `Focus next on ${weak[0].name}: ${weak[0].w} wrong out of ${weak[0].r + weak[0].w} attempted.`,
      R.wrong > 0 && paper.negative > 0 && `Wrong answers cost you ${(R.wrong * paper.negative).toFixed(2)} marks. Skip a question when you can't eliminate two options.`,
      R.blank > 0 && `${R.blank} question${R.blank > 1 ? 's were' : ' was'} left with no option filled — that cost −${(R.blank * paper.negative).toFixed(2)}. Mark E (Not attempted) on every question you skip.`,
      R.skipped > 0 && !R.blank && `${R.skipped} question${R.skipped > 1 ? 's were' : ' was'} left unattempted — review them in Solutions.`,
      `You spent ${Math.round(avg)} s per attempted question against an ideal of ${Math.round(ideal)} s.`,
    ].filter(Boolean) as string[];
    const list = qs.filter((x) => { const a = s.ans[x.id]; return filter === 'right' ? isRight(x, a) : filter === 'wrong' ? a && !isRight(x, a) : filter === 'skip' ? !a : true; });
    const slow = [...qs].sort((a, b) => (s.spent[b.id] ?? 0) - (s.spent[a.id] ?? 0)).slice(0, 6);
    const maxT = Math.max(1, ...slow.map((x) => s.spent[x.id] ?? 0));
    const rows = rowsOf(qs, s.ans);
    const boosts = boost(rows, 1, paper.negative, 8, 2);
    const fixRows: FixRow[] = rows
      .filter((t) => t.right < t.seen)
      .map((t) => {
        const b = boosts.find((x) => x.topic === t.topic);
        const skippedN = t.seen - t.right - t.wrong;
        const fallback = Math.round(((t.wrong * (1 + paper.negative) + skippedN * 0.5) / Math.max(1, t.seen)) * Math.min(t.seen, 3) * 10) / 10;
        const pr = practiceOf(t.topic);
        return { topic: t.topic, k: pr?.k, url: paper.topicLinks?.[t.topic.toLowerCase()], pool: pr?.n ?? 0, seen: t.seen, right: t.right, wrong: t.wrong, gain: b ? b.gain : fallback, ids: qs.filter((x) => (x.topic || x.chapter) === t.topic).map((x) => x.id) };
      })
      .filter((t) => t.k || t.url)
      .sort((a, b) => Number(!!b.k) - Number(!!a.k) || b.gain - a.gain || b.wrong - a.wrong)
      .slice(0, 5);

    const maxMarks = qs.length;
    const scorePct = Math.max(0, Math.min(100, (R.score / Math.max(1, maxMarks)) * 100));
    const ringC = pctScore >= 60 ? '#16a34a' : pctScore >= 35 ? '#f2a91e' : '#1c2a74';
    const fullUrl = `${SITE.url}${paper.paperUrl}`;
    const qStat = RB.board?.q && Object.keys(RB.board.q).length ? RB.board.q : api.DEMO ? demoStats(qs.map((x) => x.id)) : {};
    const blank = paper.optionE ? Object.fromEntries(qs.filter((x) => !s.ans[x.id] && !s.e?.[x.id]).map((x) => [x.id, true])) : undefined;
    const ri = { inp: { qs, ans: s.ans, spent: s.spent, stat: qStat, negative: paper.negative, ideal, blank }, score: R.score, right: R.right, wrong: R.wrong, used: R.used, paperKey: paper.key, onOpen: (f: 'wrong' | 'skip' | 'right') => { setFilter(f); openTab('solutions'); } };
    const rk = RB.board?.me ? { rank: RB.board.me.rank, total: Math.max(RB.board.total, RB.board.me.rank), percentile: RB.board.me.percentile } : RB.rank;

    // after a Merit Check the cut-off comes first; after a full paper it follows the score
    const meritBlock = merit && !review ? <MeritResult m={merit} score={R.score} total={qs.length} partsOk={!R.parts || R.parts.every((p) => p.ok)} quick={!!paper.quick} nextUrl={paper.nextUrl} /> : null;

    const shareBar = <ShareBar text={shareText} url={fullUrl} card={{ title: paper.title, score: R.score, total: qs.length, right: R.right, wrong: R.wrong, acc: R.acc, rank: rk }} onRetry={restart} />;

    return (
      <div className="wrap rs-wrap">
        {review && (
          <div className="rv-bar" role="status" data-no-att="">
            <span>Viewing the analysis of <b>{review.label}</b></span>
            <a href={location.pathname} className="rv-back">Back to latest result</a>
          </div>
        )}
        {paper.quick && <>{meritBlock}{shareBar}</>}
        <section className="rs-hero">
          <div className="rs-top">
            <Cover c={paper.cover} size={56} tag={paper.tag ?? 'PYQ'} board={paper.board} />
            <div className="rs-title"><span className="rs-kick">Test result</span><h1>{paper.title}</h1><p>{qs.length} questions · time used {fmt(R.used)}</p></div>
          </div>
          <div className="rs-score">
            <div className="rs-ring" style={{ ['--p' as string]: scorePct, ['--c' as string]: ringC } as React.CSSProperties} role="img" aria-label={`Score ${R.score.toFixed(2)} out of ${maxMarks}`}>
              <div><b className="nums">{R.score.toFixed(R.score % 1 ? 2 : 0)}</b><small>/ {maxMarks}</small></div>
            </div>
            <div className="rs-sum">
              <span className={`rs-verdict v-${verdict[1]}`}>{verdict[0]}</span>
              <div className="rs-kpis">
                <div><span>Accuracy</span><b className="nums">{Math.round(R.acc)}%</b></div>
                <div><span>All-India rank</span>{paper.noRank || review ? <b className="rs-na">—</b> : rk ? <b className="nums">#{rk.rank}<small>/{rk.total}</small>{prevTries > 0 ? <small className="rs-first">1st try</small> : null}</b> : RB.user === null ? <button type="button" className="rs-link" data-login="Sign in to see your All-India rank for this paper.">Sign in</button> : <b className="rs-na">…</b>}</div>
                <div><span>Percentile</span><b className="nums">{rk && rk.percentile !== null ? rk.percentile : '—'}</b></div>
              </div>
            </div>
          </div>
          <div className="rs-tiles">
            <div className="t-ok"><b className="nums">{R.right}</b><span>Correct</span></div>
            <div className="t-bad"><b className="nums">{R.wrong}</b><span>Wrong{R.wrong && paper.negative ? ` · −${(R.wrong * paper.negative).toFixed(2)}` : ''}</span></div>
            {paper.optionE ? <>
              <div><b className="nums">{R.eCount}</b><span>E · not attempted</span></div>
              {R.blank > 0 && <div className="t-bad"><b className="nums">{R.blank}</b><span>Left blank · −{(R.blank * paper.negative).toFixed(2)}</span></div>}
            </> : <div><b className="nums">{R.skipped}</b><span>Skipped</span></div>}
            <div><b className="nums">{Math.round(avg)}s</b><span>per question</span></div>
          </div>
          {R.parts && (
            <div className="rs-parts">
              {R.parts.map((p) => (
                <div key={p.name} className={p.ok ? 'is-ok' : 'is-bad'}><span>{p.name}</span><b className="nums">{p.sc.toFixed(2)}<small>/{p.max}</small></b><small>{p.ok ? `Qualified · needs ${p.need}` : `Below 40% · needs ${p.need}`}</small></div>
              ))}
              {paper.passParts?.length ? (
                <p className="rs-cut tiny">{R.parts.length > 1 ? <>Qualifying rule: <b>40% marks in each part separately</b>. {R.parts.every((p) => p.ok) ? 'You clear both parts.' : 'Clear every part to qualify.'}</> : <>Qualifying rule: <b>40% marks</b>. {R.parts[0]?.ok ? 'You have cleared it.' : 'Aim for 40% or more.'}</>}</p>
              ) : null}
            </div>
          )}
        </section>

        {!paper.quick && meritBlock}

        {!paper.quick && shareBar}

        <button type="button" className="rs-solcta" onClick={() => openTab('solutions')}>
          <span className="rs-solic" aria-hidden="true">{I('bookopen', 30)}</span>
          <span className="rs-soltx"><b>Solutions are ready</b><small>All {qs.length} questions with the right answer and explanation{R.wrong ? ` · start with your ${R.wrong} wrong` : ''}</small></span>
          <span className="rs-solgo" aria-hidden="true">View →</span>
        </button>

        <div ref={resTop} className="rs-anchor" />
        <nav className="rs-tabs" aria-label="Result sections">
          {(['overview', 'chapters', 'time', 'solutions'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={tab === k} onClick={() => openTab(k)}>{k === 'overview' ? 'Overview' : k === 'chapters' ? 'Chapters' : k === 'time' ? 'Time' : <>Solutions<small>{qs.length}</small></>}</button>
          ))}
        </nav>

        {tab === 'overview' && (
          <div className="rs-stack">
            <ResultInsights part="top" {...ri} />
            <ConceptFix rows={fixRows} exam={paper.examSlug ?? ''} back={typeof window !== 'undefined' ? location.pathname : paper.paperUrl} backLabel={`Back to ${paper.examShort} result`} />
            <SyllabusWeb inp={ri.inp} />
            <SectionSummary inp={ri.inp} />
            <section className="rs-card"><h3 className="rs-h">Your paper, question by question</h3><p className="rs-sub">Slide your finger along the chart — compare every part of the paper with All-India.</p><PerfChart qs={qs} ans={s.ans} spent={s.spent} stat={qStat} negative={paper.negative} ideal={ideal} blank={ri.inp.blank} /></section>
            <ResultInsights part="mid" {...ri} />
            <DifficultySpeed inp={ri.inp} />
            <SmartPicks qs={qs} ans={s.ans} stat={qStat} onOpen={(f) => { setFilter(f); openTab('solutions'); }} />
            <ResultInsights part="end" {...ri} />
            <Leaderboard board={RB.board} rank={RB.rank} user={RB.user} myScore={R.score} max={maxMarks} noRank={paper.noRank} err={RB.err} />
            <section className="rs-card rs-ins"><h3 className="rs-h">{I('bulb', 26)} Personalised insights</h3>{insights.map((x) => (<div key={x} className="rs-in"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m5 12 5 5L20 7" /></svg><span>{x}</span></div>))}</section>
            <AttemptHistory paperKey={paper.key} max={maxMarks} signedIn={!!RB.user} ranked={!!RB.rank} viewing={review?.token} />
            {!review && <FeedbackBox about={paper.title} context={`score ${R.score.toFixed(2)}/${qs.length}`} compact />}
          </div>
        )}

        {tab === 'chapters' && (
          <div className="rs-stack">
            <TopicMap inp={ri.inp} links={paper.topicLinks} />
            <section className="rs-card"><h3 className="rs-h">Chapter-wise performance</h3><ChapterBars rows={R.chapters} /></section>
            <section className="rs-card rs-tbl">
              <div className="tbl-wrap"><table className="tbl">
                <thead><tr><th>Chapter</th><th className="num">Qs</th><th className="num">✓</th><th className="num">✗</th><th className="num">Acc.</th><th className="num">Time</th></tr></thead>
                <tbody>{R.chapters.map((c) => (<tr key={c.name}><td>{c.name}</td><td className="num">{c.n}</td><td className="num" style={{ color: 'var(--good)' }}>{c.r}</td><td className="num" style={{ color: 'var(--bad)' }}>{c.w}</td><td className="num">{c.acc === null ? '—' : `${Math.round(c.acc)}%`}</td><td className="num">{mmss(c.t)}</td></tr>))}</tbody>
              </table></div>
            </section>
          </div>
        )}

        {tab === 'time' && (
          <div className="rs-stack">
            <section className="rs-card">
              <h3 className="rs-h">Slowest questions</h3>
              <ol className="rs-slow">{slow.map((x) => { const a = s.ans[x.id]; return (
                <li key={x.id}>
                  <div className="rs-sl-t"><span className="rs-sl-q">Q{x.qNo}</span><span className="rs-sl-n">{x.topic || x.chapter}</span><b className="nums">{s.spent[x.id] ?? 0}s</b></div>
                  <i><em className={isRight(x, a) ? 'k-ok' : a ? 'k-bad' : 'k-skip'} style={{ width: `${((s.spent[x.id] ?? 0) / maxT) * 100}%` }} /></i>
                </li>); })}</ol>
              <div className="rs-legend"><span><i className="k-ok" /> Correct</span><span><i className="k-bad" /> Wrong</span><span><i /> Skipped</span></div>
            </section>
            <section className="rs-card rs-ins"><h3 className="rs-h">{I('stopwatch', 24)} How to use this</h3><div className="rs-in"><span>Questions above {Math.round(ideal * 1.5)}s are time sinks. In the real exam, mark them for review and come back.</span></div><div className="rs-in"><span>A slow <b>wrong</b> answer costs twice: time and negative marks.</span></div></section>
          </div>
        )}

        {tab === 'solutions' && (
          <div>
            <div className="rs-filters" role="group" aria-label="Filter solutions">{paper.langs.length > 1 && <span className="seg seg-sm rs-lang" role="group" aria-label="Solution language">{paper.langs.map((l) => <button key={l} type="button" lang={l} aria-label={LBL[l]} aria-pressed={s.lang === l} onClick={() => setS((p) => ({ ...p, lang: l }))}>{l === 'en' ? 'EN' : l === 'gu' ? 'ગુ' : l === 'hi' ? 'हि' : LBL[l]}</button>)}</span>}{([['all', `All`, qs.length], ['wrong', `Wrong`, R.wrong], ['right', `Correct`, R.right], ['skip', `Skipped`, R.skipped]] as const).map(([k, l, n]) => (<button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}<small>{n}</small></button>))}</div>
            <div className="stack">
              {list.map((x) => { const tx = t(x), a = s.ans[x.id], off = isCancelled(x); const qs2 = qStat[x.id]; return (
                <div key={x.id} className="card q" lang={lg(x)}>
                  <div className="q-head"><span className="q-no">Q{x.qNo}</span>{off ? <span className="chip gold">{qui(lg(x)).offTag}</span> : !a ? <span className={`chip${paper.optionE && !isE(x.id) ? ' bad' : ''}`}>{paper.optionE ? (isE(x.id) ? 'E · Not attempted' : `Blank · −${neg(paper.negative)}`) : 'Skipped'}</span> : isRight(x, a) ? <span className="chip good">Correct</span> : <span className="chip bad">Wrong</span>}{qs2 && <span className={`chip rs-qp ${qs2[0] < 30 ? 'hard' : qs2[0] < 60 ? 'mid' : 'easy'}`} title={`${qs2[1]}% of students attempted it`}>{qs2[0]}% got it right</span>}<span className="muted tiny" style={{ marginLeft: 'auto' }}>{s.spent[x.id] ?? 0}s</span></div>
                  <div className={`q-stem ${lg(x)}`}><Stem text={tx.stem} keep={keepsLines(x.section)} /></div>
                  {x.figure && <figure className="q-fig"><FigImg src={x.figure} alt={`Figure for question ${x.qNo}`} lazy /></figure>}
                  <ul className="opts">{tx.options.map((o, i) => { const k = KEYS[i]; const cls = off ? '' : isRight(x, k) ? ' is-correct' : k === a ? ' is-wrong' : ''; return (<li key={k}><div className={`opt${cls}`}><span className="k">{k}</span><span><Inline text={o} /></span>{k === a && <span className="mark" style={{ color: off ? 'var(--ink-2)' : isRight(x, k) ? 'var(--good)' : 'var(--bad)' }}>Your answer</span>}</div></li>); })}</ul>
                  {tx.quick && <div className="callout concept" style={{ marginTop: 12 }}>{I('brain', 24)}<div><b>Solution</b><div><Inline text={tidyQuick(tx.quick)} /></div></div></div>}
                  {/* the whole step-by-step solution right here — never a "Full solution" link to open */}
                  {tx.detailed ? <div className="steps" style={{ marginTop: 10 }}><Md text={tx.detailed} /></div> : x.slug ? <div style={{ marginTop: 10 }}><FullSolution id={x.id} lang={lg(x)} onView withQuick={!tx.quick} /></div> : null}
                </div>); })}
              {list.length === 0 && <div className="empty card">Nothing in this filter.</div>}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ---------------- Test (CBT) ---------------- */
  const tx = t(q);
  const done = counts.answered + counts.markedAns;
  const unanswered = qs.length - done;
  const pal = (x: TQ, i: number) => { const a = filled(x.id), m = !!s.mark[x.id], v = !!s.seen[x.id]; const cls = m ? `marked${a ? ' ans' : ''}` : a ? 'answered' : v ? 'visited' : ''; return (<button key={x.id} type="button" className={`pal ${cls}${i === s.cur ? ' current' : ''}`} onClick={() => go(i)} aria-label={`Question ${i + 1}${a ? ', answered' : ''}${m ? ', marked for review' : ''}`} aria-current={i === s.cur ? 'true' : undefined}>{i + 1}</button>); };
  const secNow = sections.length > 1 ? sections.find((x) => x.idx.includes(s.cur)) : undefined;
  return (
    <div className="cbt">
      <header className="cbt-head">
        <div className="cbt-top">
          <span className="cbt-logo" aria-hidden="true">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand-mark.webp" alt="" decoding="async" /></span>
          <div className="cbt-name"><span className="title">{paper.title}</span><span className="cbt-meta">{paper.examShort} · {qs.length} questions · +1 / −{neg(paper.negative)}{paper.optionE ? ' · E = 0' : ''}</span></div>
          <span className={`timer${s.left <= 300 ? ' low' : ''}`} role="timer" aria-live="off" aria-label={`Time left ${fmt(s.left)}`}><Ico d="M12 7v5l3 2M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 2h6" /><span><small>Time left</small>{fmt(s.left)}</span></span>
          <button type="button" className="cbt-submit" onClick={() => setConfirm(true)}><Ico d="M5 12l5 5L20 7" /> <span className="lg-only">Submit test</span><span className="sm-only">Submit</span></button>
        </div>
        <div className="cbt-progress" aria-hidden="true"><i style={{ width: `${(done / qs.length) * 100}%` }} /></div>
        <div className="cbt-sub">
          <b className="cbt-qn">Q {s.cur + 1}<span>/{qs.length}</span></b>
          <span className="cbt-qt muted tiny"><Ico d="M12 7v5l3 2M12 22a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" s={13} /> {mmss(s.spent[q.id] ?? 0)}</span>
          <span className="grow" />
          {paper.langs.length > 1 && (<div className="seg seg-sm" role="group" aria-label="Question language">{paper.langs.map((l) => <button key={l} type="button" aria-pressed={(s.lang || lg(q)) === l} onClick={() => setS((p) => ({ ...p, lang: l }))}>{LBL[l]}</button>)}</div>)}
          <button type="button" className="cbt-icon" onClick={() => setFs((f) => (f + 1) % 3)} aria-label="Change text size" title="Text size"><b>A</b><small>A</small></button>
          <button type="button" className="cbt-pal-btn" onClick={() => setPaletteOpen(true)} aria-label="Open question palette"><Ico d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" s={15} /> <span>{done}/{qs.length}</span></button>
        </div>
        {sections.length > 1 && (
          <nav className="cbt-secs" aria-label="Sections">{sections.map((x) => (<button key={x.name} type="button" aria-current={secNow?.name === x.name ? 'true' : undefined} onClick={() => go(x.idx.find((i) => !filled(qs[i].id)) ?? x.idx[0])}>{x.name}<span>{answeredIn(x)}/{x.idx.length}</span></button>))}</nav>
        )}
      </header>

      <div className="cbt-body">
        <main className={`cbt-main fs${fs}`} lang={lg(q)} ref={mainRef}>
          <article className="cbt-q">
            <div className="cbt-q-head">
              <span className="q-no">Question {s.cur + 1}</span>
              {s.mark[q.id] && <span className="chip cbt-marked"><Ico d="M5 21V4h11l-2 4 2 4H5" s={12} /> Marked for review</span>}
              {s.ans[q.id] && <span className="chip good">Answered</span>}
              {isE(q.id) && <span className="chip">E · Not attempted</span>}
            </div>
            <div className={`q-stem ${lg(q)}`}><Stem text={tx.stem} keep={keepsLines(q.section)} /></div>
            {q.figure && <figure className="q-fig"><FigImg src={q.figure} alt={`Figure for question ${s.cur + 1}`} /></figure>}
            <ul className="opts" role="radiogroup" aria-label={`Options for question ${s.cur + 1}`}>
              {tx.options.map((o, i) => { const k = KEYS[i], on = s.ans[q.id] === k; return (<li key={k}><button type="button" role="radio" aria-checked={on} className={`opt${on ? ' is-picked' : ''}`} onClick={() => pick(k)}><span className="k">{k}</span><span><Inline text={o} /></span></button></li>); })}
              {paper.optionE && (<li><button type="button" role="radio" aria-checked={isE(q.id)} className={`opt opt-e${isE(q.id) ? ' is-picked' : ''}`} onClick={pickE}><span className="k">E</span><span>{lg(q) === 'gu' ? 'પ્રશ્નનો પ્રયત્ન કરેલ નથી (Not attempted)' : 'Not attempted'}<small className="opt-e-note">{lg(q) === 'gu' ? `0 ગુણ · કોઈ વિકલ્પ ન ભરો તો −${neg(paper.negative)}` : `0 marks · leaving it blank costs −${neg(paper.negative)}`}</small></span></button></li>)}
            </ul>
            <p className="cbt-keys tiny muted">Shortcuts: <kbd>A</kbd>–<kbd>{paper.optionE ? 'E' : 'D'}</kbd> select · <kbd>→</kbd> save &amp; next · <kbd>←</kbd> previous · <kbd>M</kbd> mark</p>
          </article>
        </main>

        {paletteOpen && <div className="cbt-scrim" onClick={() => setPaletteOpen(false)} aria-hidden="true" />}
        <aside className={`cbt-side${paletteOpen ? ' open' : ''}`} aria-label="Question palette">
          <div className="cs-head"><span className="cs-grip" aria-hidden="true" /><b>Question palette</b><button type="button" className="cbt-icon cs-close" onClick={() => setPaletteOpen(false)} aria-label="Close palette"><Ico d="M6 6l12 12M18 6L6 18" /></button></div>
          <div className="cs-stats">
            <div><i className="pal answered" /><b>{counts.answered}</b><span>Answered</span></div>
            <div><i className="pal visited" /><b>{counts.notAnswered}</b><span>Not answered</span></div>
            <div><i className="pal" /><b>{counts.notVisited}</b><span>Not visited</span></div>
            <div><i className="pal marked" /><b>{counts.marked}</b><span>Marked</span></div>
            <div className="wide"><i className="pal marked ans" /><b>{counts.markedAns}</b><span>Marked &amp; answered (will be evaluated)</span></div>
          </div>
          <div className="cs-scroll">
            {sections.length > 1 ? sections.map((x) => (<div key={x.name} className="cs-group"><div className="cs-gh"><b>{x.name}</b><span>{answeredIn(x)}/{x.idx.length}</span></div><div className="palette">{x.idx.map((i) => pal(qs[i], i))}</div></div>)) : <div className="palette">{qs.map(pal)}</div>}
          </div>
          <div className="cs-foot">
            <div className="cs-done"><span>{done} of {qs.length} answered</span><span className="nums">{fmt(s.left)} left</span></div>
            <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => { setPaletteOpen(false); setConfirm(true); }}>Submit test</button>
          </div>
        </aside>
      </div>

      <footer className="cbt-bottom">
        <button type="button" className="btn btn-ghost cb-mark" onClick={markNext} aria-pressed={!!s.mark[q.id]}><Ico d="M5 21V4h11l-2 4 2 4H5" s={16} /><span className="lg-only">{s.mark[q.id] ? 'Unmark & next' : 'Mark for review & next'}</span><span className="sm-only">{s.mark[q.id] ? 'Unmark' : 'Review'}</span></button>
        <button type="button" className="btn btn-ghost cb-clear" onClick={clear} disabled={!filled(q.id)}><Ico d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" s={16} /><span className="lg-only">Clear response</span><span className="sm-only">Clear</span></button>
        <span className="grow" />
        <button type="button" className="btn btn-ghost cb-prev" onClick={() => go(s.cur - 1)} disabled={s.cur === 0} aria-label="Previous question"><Ico d="M15 6l-6 6 6 6" s={16} /><span className="lg-only">Previous</span></button>
        {s.cur < qs.length - 1 ? <button type="button" className="btn btn-primary cb-next" onClick={() => go(s.cur + 1)}>Save &amp; next <Ico d="M9 6l6 6-6 6" s={16} /></button> : <button type="button" className="btn btn-primary cb-next" onClick={() => setConfirm(true)}>Save &amp; submit <Ico d="M5 12l5 5L20 7" s={16} /></button>}
      </footer>

      {confirm && (
        <div className="modal-back cbt-confirm" role="dialog" aria-modal="true" aria-labelledby="sub-h" onClick={(e) => { if (e.target === e.currentTarget) setConfirm(false); }}>
          <div className="modal">
            <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>{I('flag', 36)}<div><h2 id="sub-h" style={{ margin: 0 }}>Submit the test?</h2><span className="small muted">You cannot change answers after submitting.</span></div></div>
            <div className="sub-sum">
              <div className="ok"><b className="nums">{done}</b><span>Answered</span></div>
              <div className="no"><b className="nums">{counts.notAnswered + counts.marked}</b><span>Not answered</span></div>
              <div><b className="nums">{counts.notVisited}</b><span>Not visited</span></div>
              <div><b className="nums">{fmt(s.left)}</b><span>Time left</span></div>
            </div>
            {sections.length > 1 && (
              <div className="tbl-wrap" style={{ marginBottom: 12 }}><table className="tbl"><thead><tr><th>Section</th><th className="num">Answered</th><th className="num">Left</th></tr></thead><tbody>{sections.map((x) => { const a = answeredIn(x); return (<tr key={x.name}><td>{x.name}</td><td className="num">{a}</td><td className="num">{x.idx.length - a}</td></tr>); })}</tbody></table></div>
            )}
            {paper.optionE && unanswered > 0 && <p className="sub-warn small"><b>{unanswered} question{unanswered > 1 ? 's have' : ' has'} no option filled.</b> In this exam a blank question costs −{neg(paper.negative)} like a wrong answer — mark <b>E (Not attempted)</b> on the ones you skip to lose nothing.</p>}
            {!paper.optionE && unanswered > 0 && s.left > 60 && <p className="sub-warn small">{unanswered} question{unanswered > 1 ? 's are' : ' is'} still unanswered and you have {hm(s.left)} left. A careful second look often adds marks.</p>}
            <div className="sub-act"><button type="button" className="btn btn-ghost" onClick={() => setConfirm(false)} autoFocus>Keep working</button><button type="button" className="btn btn-primary" onClick={submit}>Yes, submit test</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
