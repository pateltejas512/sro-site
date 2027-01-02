'use client';
// Result block: the student's marks against the last official cut-off of their category (lib/merit.ts), what is missing,
// and the pack of the exam (owners see "Purchased" there by themselves: components/owned.ts). Shown after the 25-question Merit Check and after every full LRD / Work Assistant paper.
import { useEffect, useState } from 'react';
import { MERIT_CATS, meritLine, mk, readWho, saveWho, type Merit, type Who } from '@/lib/merit';
import { bundleById } from '@/lib/bundles';
import MeritWho from './MeritWho';
import PackPrice from './PackPrice';

export default function MeritResult({ m, score, total, partsOk, quick, nextUrl }: { m: Merit; score: number; total: number; /** both parts at 40% or more */ partsOk: boolean; quick?: boolean; nextUrl?: string }) {
  const [who, setWho] = useState<Who>({ cat: 'GEN', sex: 'M' });
  useEffect(() => { const w = readWho(); if (w) setWho(w); }, []);
  const pick = (w: Who) => { setWho(w); saveWho(w); };
  const line = meritLine(m, who.sex, who.cat, total), gap = Math.round((score - line) * 100) / 100, up = gap >= 0, pass = up && partsOk;
  const pct = (n: number) => Math.max(0, Math.min(100, (n / total) * 100));
  const b = bundleById(m.pack);
  const cat = MERIT_CATS.find((c) => c.k === who.cat)!.gu;
  return (
    <section className={`rs-card mtr ${pass ? 'is-up' : 'is-down'}`} aria-label="મેરિટ ચેક">
      <div className="mtr-head">
        <h3 className="rs-h">મેરિટ ચેક</h3>
        <p className="mtr-big" aria-live="polite">{up ? <>કટ⁠-⁠ઓફથી <b className="nums">{mk(gap)}</b> ગુણ ઉપર</> : <>કટ⁠-⁠ઓફથી <b className="nums">{mk(-gap)}</b> ગુણ દૂર</>}</p>
        <p className="mtr-say">{pass ? 'આ સ્તર જાળવી રાખો. અસલી પેપરમાં આખા સમય સુધી આ ઝડપ ટકવી જોઈએ.'
          : up ? 'કુલ ગુણ પૂરતા છે, પણ બંને ભાગમાં 40% જરૂરી છે. જે ભાગ ઓછો છે તેના પર ધ્યાન આપો.'
          : `આ ${total} પ્રશ્નમાં હજુ ${Math.ceil(-gap)} સાચા જવાબ વધુ જોઈએ.`}</p>
      </div>
      <MeritWho who={who} onPick={pick} id="mr" />
      <div className="mtr-bar" role="img" aria-label={`તમારો સ્કોર ${mk(score)}, કટ⁠-⁠ઓફ ${mk(line)}, કુલ ${total}`}>
        <i style={{ width: `${pct(score)}%` }} />
        <em style={{ left: `${pct(line)}%` }} />
      </div>
      <div className="mtr-key">
        <span><i className="k-me" />તમારો સ્કોર <b className="nums">{mk(score)}</b></span>
        <span><i className="k-cut" />{cat} કટ⁠-⁠ઓફ <b className="nums">{mk(line)}</b><small>/{total}</small></span>
      </div>
      <p className="mtr-src">{quick ? <>અસલી કટ⁠-⁠ઓફ {mk(m.cut[who.sex][who.cat])}/{m.full} ને {total} પ્રશ્નના હિસાબે ગણ્યો છે. 25 પ્રશ્ન ફક્ત અંદાજ આપે છે, આખું પેપર વધુ સાચું ચિત્ર આપશે. </> : null}{m.what}: {m.notice}.</p>
      <div className="mtr-go">
        {quick && nextUrl && <a className="btn btn-primary" href={nextUrl}>{m.next}</a>}
        {b && <button type="button" className="btn btn-gold" data-checkout="bundle" data-direct="1" data-bundle={b.id}>{m.short} પૂરો કોર્સ · <PackPrice id={b.id} /></button>}
      </div>
    </section>
  );
}
