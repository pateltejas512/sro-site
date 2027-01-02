'use client';
// Start box of /merit-check/<key>/: who you are → your cut-off line → the 25 questions, without an instruction page.
// A try that was left half-way, or a finished result, is on this device and opens again from here.
import { useEffect, useState } from 'react';
import { meritByKey, meritLine, mk, readWho, saveWho, type Who } from '@/lib/merit';
import { track } from '@/lib/track';
import TestEngine, { type TPaper } from './TestEngine';
import MeritWho from './MeritWho';

export default function MeritStart({ k, paper }: { k: string; paper: TPaper }) {
  const m = meritByKey(k)!;
  const n = paper.questions.length;
  const [who, setWho] = useState<Who>({ cat: 'GEN', sex: 'M' });
  const [on, setOn] = useState(false);
  const [old, setOld] = useState<'' | 'test' | 'result'>('');
  useEffect(() => {
    const w = readWho(); if (w) setWho(w);
    try { const s = JSON.parse(localStorage.getItem(`sro:test:${paper.key}`) || 'null'); if (s && Object.keys(s.ans ?? {}).length) setOld(s.stage === 'result' ? 'result' : 'test'); } catch { /* private window */ }
  }, [paper.key]);
  const start = (fresh: boolean) => {
    saveWho(who);
    if (fresh) { try { localStorage.removeItem(`sro:test:${paper.key}`); } catch { /* private window */ } }
    if (fresh || old !== 'result') track('test_start', 'merit');
    setOn(true);
  };
  if (on) return <div className="mts-run"><TestEngine paper={paper} /></div>;
  return (
    <section className="mts" aria-label="મેરિટ ચેક શરૂ કરો">
      <MeritWho who={who} onPick={(w) => { setWho(w); saveWho(w); }} id="ms" />
      <div className="mts-line"><span>તમારો છેલ્લો કટ⁠-⁠ઓફ</span><b className="nums">{mk(m.cut[who.sex][who.cat])}<small>/{m.full}</small></b><span className="mts-eq">{n} પ્રશ્નમાં એ જ સ્તર: <b className="nums">{mk(meritLine(m, who.sex, who.cat, n))}</b></span></div>
      <button type="button" className="btn btn-gold btn-lg btn-block" onClick={() => start(old !== 'test')}>{old === 'test' ? 'બાકી પ્રશ્ન પૂરા કરો' : old === 'result' ? 'ફરીથી આપો' : 'ફ્રી મેરિટ ચેક શરૂ કરો'}</button>
      {old === 'result' && <button type="button" className="mts-old" onClick={() => start(false)}>છેલ્લું પરિણામ જુઓ</button>}
      <p className="mts-meta">{n} પ્રશ્ન · {Math.round(paper.seconds / 60)} મિનિટ · ખોટા જવાબના −{paper.negative} · લૉગિન વગર</p>
    </section>
  );
}
