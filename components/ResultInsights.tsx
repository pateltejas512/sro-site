'use client';
// Result insights: "Your real potential", "Mistake DNA", "Where your time went", "Your journey + badges".
// The numbers come from lib/insights.ts (one rule set, unit-tested); this file only draws them.
import { useEffect, useMemo, useState } from 'react';
import { attempts, streak } from '@/lib/local';
import { potential, timeSplit, badges, type Inputs, type MistakeType } from '@/lib/insights';

const TYPES: Record<MistakeType, { icon: string; name: string; tip: (ideal: number) => string; cls: string }> = {
  silly: { icon: '🙈', name: 'Silly slips', cls: 'is-silly', tip: () => 'You knew these. Read the full question once more before you tap — watch for NOT, EXCEPT, units and "which is correct".' },
  guess: { icon: '🎲', name: 'Blind guesses', cls: 'is-guess', tip: () => 'Answered in a few seconds and wrong. With negative marking, skip unless you can rule out two options.' },
  trap: { icon: '⏳', name: 'Time traps', cls: 'is-trap', tip: (i) => `Long time and still wrong. In the exam, mark it after ${Math.round(i * 1.5)}s and come back at the end.` },
  gap: { icon: '🧩', name: 'Concept gaps', cls: 'is-gap', tip: () => 'The idea itself is missing. Use Concept Fix above — real PYQs per topic fix it fastest.' },
  tough: { icon: '🧗', name: 'Tough for everyone', cls: 'is-tough', tip: () => 'Most students miss these too. Read the solution once, then move on — they do not decide selection.' },
};
const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

export default function ResultInsights({ part, inp, score, right, wrong, used, paperKey, onOpen }: { part: 'top' | 'mid' | 'end'; inp: Inputs; score: number; right: number; wrong: number; used: number; paperKey: string; onOpen: (f: 'wrong' | 'skip' | 'right') => void }) {
  const P = useMemo(() => potential(inp, score), [inp, score]);
  const split = useMemo(() => timeSplit(inp), [inp]);
  const [hist, setHist] = useState<number[]>([]);
  const [days, setDays] = useState(0);
  useEffect(() => {
    const list = attempts();
    const mine = list[0]?.key === paperKey ? list.slice(1) : list; // this attempt is logged first
    setHist(mine.slice(0, 7).map((a) => (a.total ? Math.max(0, a.score) / a.total : 0)));
    setDays(streak());
  }, [paperKey]);
  const total = inp.qs.length;
  const B = useMemo(() => badges(inp, { right, wrong, score, used }, hist, days), [inp, right, wrong, score, used, hist, days]);
  const up = Math.round((P.reach - score) * 100) / 100;
  const byType = (t: MistakeType) => P.wrong.filter((w) => w.type === t);
  const types = (Object.keys(TYPES) as MistakeType[]).filter((t) => byType(t).length);
  const pctNow = total ? Math.max(0, score) / total : 0;
  const avgPast = hist.length ? hist.reduce((a, b) => a + b, 0) / hist.length : null;
  const series = [...hist].reverse().concat(pctNow);

  return (
    <>
      {/* 1 · real potential */}
      {part === 'top' && up > 0 && (
        <section className="ri ri-pot" aria-labelledby="ri-pot-h">
          <p className="ri-kick">Same knowledge · same time</p>
          <h3 id="ri-pot-h" className="ri-h">Your real score could be <b className="nums">{fmt(P.reach)}</b><span>/{total}</span></h3>
          <div className="ri-potbar" role="img" aria-label={`Now ${fmt(score)}, reachable ${fmt(P.reach)} out of ${total}`}>
            <i className="now" style={{ width: `${(Math.max(0, score) / total) * 100}%` }} />
            <i className="up" style={{ width: `${(up / total) * 100}%` }} />
          </div>
          <div className="ri-potleg"><span><i className="now" /> Now {fmt(score)}</span><span><i className="up" /> +{fmt(up)} within reach</span></div>
          <ul className="ri-gains">
            {P.gains.silly > 0 && <li><span className="ri-gi">🙈</span><span className="ri-gt"><b>Fix silly slips</b><small>{byType('silly').length} easy question{byType('silly').length > 1 ? 's' : ''} you knew</small></span><b className="ri-gv">+{fmt(P.gains.silly)}</b></li>}
            {P.gains.guess > 0 && <li><span className="ri-gi">🎲</span><span className="ri-gt"><b>Stop blind guessing</b><small>{byType('guess').length} quick wrong answer{byType('guess').length > 1 ? 's' : ''} cost negative marks</small></span><b className="ri-gv">+{fmt(P.gains.guess)}</b></li>}
            {P.gains.missed > 0 && <li><span className="ri-gi">🎁</span><span className="ri-gt"><b>Attempt the easy ones you skipped</b><small>{P.missed.length} question{P.missed.length > 1 ? 's' : ''} most students got right</small></span><b className="ri-gv">+{fmt(P.gains.missed)}</b></li>}
          </ul>
          <div className="ri-acts">
            {P.wrong.length > 0 && <button type="button" className="ri-btn" onClick={() => onOpen('wrong')}>Review my mistakes</button>}
            {P.missed.length > 0 && <button type="button" className="ri-btn ri-sec" onClick={() => onOpen('skip')}>See skipped questions</button>}
          </div>
        </section>
      )}

      {/* 2 · mistake DNA */}
      {part === 'mid' && types.length > 0 && (
        <section className="ri" aria-labelledby="ri-dna-h">
          <h3 id="ri-dna-h" className="ri-h2">Mistake DNA <small>why each of your {P.wrong.length} wrong answers went wrong</small></h3>
          <div className="ri-dnabar" role="img" aria-label="Share of each mistake type">
            {types.map((t) => <i key={t} className={TYPES[t].cls} style={{ flex: byType(t).length }} />)}
          </div>
          <ul className="ri-dna">
            {types.map((t) => (
              <li key={t} className={TYPES[t].cls}>
                <div className="ri-dt"><span className="ri-di" aria-hidden="true">{TYPES[t].icon}</span><b>{TYPES[t].name}</b><em className="nums">{byType(t).length}</em></div>
                <p>{TYPES[t].tip(inp.ideal)}</p>
                <div className="ri-qs">{byType(t).slice(0, 12).map((w) => <button key={w.q.id} type="button" onClick={() => onOpen('wrong')} title={`${w.q.topic || 'Question'} · ${w.secs}s`}>Q{w.q.qNo}</button>)}</div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 3 · where the time went (only with more than one section) */}
      {part === 'mid' && split.length > 1 && (
        <section className="ri" aria-labelledby="ri-time-h">
          <h3 id="ri-time-h" className="ri-h2">Where your time went <small>time spent vs marks earned, by section</small></h3>
          <ul className="ri-split">
            {split.map((x) => {
              const eater = x.time - x.marks > 0.15;
              return (
                <li key={x.name} className={eater ? 'is-eater' : ''}>
                  <div className="ri-st"><b>{x.name}</b>{eater && <span className="ri-tag">time eater</span>}</div>
                  <div className="ri-sb"><span>Time</span><i><em className="t" style={{ width: `${x.time * 100}%` }} /></i><b className="nums">{Math.round(x.time * 100)}%</b></div>
                  <div className="ri-sb"><span>Marks</span><i><em className="m" style={{ width: `${x.marks * 100}%` }} /></i><b className="nums">{Math.round(x.marks * 100)}%</b></div>
                </li>
              );
            })}
          </ul>
          <p className="ri-note">A section that eats more time than the marks it gives is where to change your order: do it last in the next test.</p>
        </section>
      )}

      {/* 4 · journey + badges + next target */}
      {part === 'end' && <section className="ri ri-journey" aria-labelledby="ri-j-h">
        <h3 id="ri-j-h" className="ri-h2">Your journey</h3>
        {series.length > 1 ? (
          <div className="ri-spark">
            <svg viewBox={`0 0 ${Math.max(2, series.length - 1) * 40 + 20} 70`} role="img" aria-label="Your score in your last tests">
              <polyline fill="none" stroke="url(#riG)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={series.map((v, k) => `${10 + k * 40},${62 - v * 54}`).join(' ')} />
              <defs><linearGradient id="riG" x1="0" x2="1"><stop offset="0" stopColor="#4f46e5" /><stop offset="1" stopColor="#f2a91e" /></linearGradient></defs>
              {series.map((v, k) => <circle key={k} cx={10 + k * 40} cy={62 - v * 54} r={k === series.length - 1 ? 5 : 3} className={k === series.length - 1 ? 'me' : ''} />)}
            </svg>
            <div className="ri-jnums">
              <div><b className="nums">{Math.round(pctNow * 100)}%</b><span>this test</span></div>
              {avgPast !== null && <div><b className={`nums ${pctNow >= avgPast ? 'up' : 'down'}`}>{pctNow >= avgPast ? '▲' : '▼'} {Math.abs(Math.round((pctNow - avgPast) * 100))}%</b><span>vs your average</span></div>}
              <div><b className="nums">{series.length}</b><span>tests taken</span></div>
            </div>
          </div>
        ) : <p className="ri-note" style={{ marginTop: 0 }}>Your first test here — every next test draws your progress line.</p>}
        {avgPast !== null && pctNow < avgPast && <p className="ri-note">A dip is normal — every topper’s graph zig-zags. What matters is the next test: fix the mistakes above and the line goes up.</p>}
        {avgPast !== null && pctNow >= avgPast && <p className="ri-note">Above your average — this is how selections are built: one better test at a time.</p>}
        {B.length > 0 && (
          <ul className="ri-badges">{B.map((b) => <li key={b.id}><span aria-hidden="true">{b.icon}</span><b>{b.name}</b><small>{b.why}</small></li>)}</ul>
        )}
        <div className="ri-target">
          <span aria-hidden="true">🏁</span>
          <p><b>Next target: {fmt(Math.min(total, Math.max(score, 0) + Math.max(1, Math.ceil(up / 2))))}/{total}</b> — half of what is within reach. Do the Concept Fix sets above, then re-attempt a fresh paper{days >= 1 ? ` and keep the ${days}-day streak alive` : ''}.</p>
        </div>
      </section>}
    </>
  );
}
