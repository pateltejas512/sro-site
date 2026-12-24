'use client';
// 150-day plan of વર્દીનો વટ 2027 (lib/lrdPlan.ts). Start date and ticks stay on the student's own phone.
import { useEffect, useState } from 'react';
import { PLAN_CH, PLAN_DAYS, type PlanDay } from '@/lib/lrdPlan';

const KEY = 'sro:lrd-plan';
const DAY = 864e5;
const iso = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const at = (s: string) => new Date(s + 'T00:00:00').getTime();
const dm = (t: number) => new Date(t).toLocaleDateString('gu-IN-u-nu-latn', { day: 'numeric', month: 'short' });

const Ch = ({ id }: { id: string }) => <a href={`/books/lrd/#${id}`} rel="nofollow">{PLAN_CH[id]}</a>;

function What({ x }: { x: PlanDay }) {
  if (x.k === 't') return <span><b>{x.t!.startsWith('મોક') ? <a href={`/test-series/gujarat-police-lrd/lrd-full-mock-test-${x.t!.split(' ')[1]}/`}>ફુલ {x.t}</a> : <a href="#pyq">{x.t} નું આખું પેપર</a>}</b> ઘડિયાળ સાથે આપો, પછી દરેક ભૂલનો ઉકેલ વાંચો.</span>;
  if (x.k === 'w') return <span><b>અભ્યાસક્રમ પૂરો.</b> રિપોર્ટમાં જે પાંચ પ્રકરણ સૌથી નબળાં દેખાય તે ફરી વાંચો.</span>;
  if (x.k === 'z') return <span><b>નવું કંઈ નહીં.</b> ભૂલોની નોંધ પર એક નજર, કોલ લેટર અને ઓળખપત્ર તૈયાર, પૂરી ઊંઘ.</span>;
  if (x.k === 'c') return <span>{x.m ? <><b><a href={`/test-series/gujarat-police-lrd/lrd-full-mock-test-${x.m}/`}>ફુલ મોક {x.m}</a></b> · </> : <><b>મોક વગરનો દિવસ:</b> છેલ્લી ત્રણ મોકની ભૂલો · </>}“એક નજરમાં”: {x.r!.map((c, i) => <span key={c}>{i ? ', ' : ''}<Ch id={c} /></span>)}</span>;
  return (
    <span>
      <em>ભાગ A</em> {x.a ? <Ch id={x.a} /> : <><Ch id={x.p!} />: ટેસ્ટ અને યાદ કાર્ડ</>}<br />
      <em>ભાગ B</em> {x.b ? <Ch id={x.b} /> : 'બાકી રહેલું પ્રકરણ પૂરું કરો'}
    </span>
  );
}

const WEEKS = Array.from({ length: Math.ceil(PLAN_DAYS.length / 7) }, (_, i) => PLAN_DAYS.slice(i * 7, i * 7 + 7));

export default function LrdPlan() {
  const [start, setStart] = useState('');
  const [done, setDone] = useState<number[]>([]);
  const [now, setNow] = useState(0);
  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null') as { start?: string; done?: number[] } | null; if (s) { setStart(s.start || ''); setDone(s.done || []); } } catch {}
    setNow(at(iso(Date.now())));
  }, []);
  const save = (s: string, d: number[]) => { setStart(s); setDone(d); try { localStorage.setItem(KEY, JSON.stringify({ start: s, done: d })); } catch {} };
  const today = start && now ? Math.round((now - at(start)) / DAY) + 1 : 0;
  const cur = PLAN_DAYS[today - 1];
  return (
    <div className="lp">
      <div className="lp-bar">
        <label>પહેલો દિવસ <input type="date" value={start} onChange={(e) => save(e.target.value, done)} /></label>
        {!start && <button type="button" className="btn btn-soft btn-sm" onClick={() => save(iso(Date.now()), done)}>આજથી શરૂ કરું</button>}
        <span className="lp-n"><b>{done.length}</b>/150 દિવસ પૂરા</span>
      </div>
      {cur && <div className="lp-today"><b>આજે દિવસ {today}</b><What x={cur} /></div>}
      {WEEKS.map((w, i) => (
        <details key={i} open={i === 0} className={w[0].d > 119 ? 'is-crash' : ''}>
          <summary><b>દિવસ {w[0].d} થી {w[w.length - 1].d}</b><span>{w[0].d > 119 ? 'ક્રૅશ કોર્સ' : `અઠવાડિયું ${i + 1}`}{start ? ` · ${dm(at(start) + (w[0].d - 1) * DAY)}` : ''}</span></summary>
          <ol>
            {w.map((x) => (
              <li key={x.d} className={`${x.k === 't' || x.m ? 'is-t' : ''}${done.includes(x.d) ? ' is-done' : ''}`}>
                <label><input type="checkbox" checked={done.includes(x.d)} onChange={(e) => save(start, e.target.checked ? [...done, x.d] : done.filter((n) => n !== x.d))} aria-label={`દિવસ ${x.d} પૂરો`} /><b>{x.d}</b></label>
                <What x={x} />
              </li>
            ))}
          </ol>
        </details>
      ))}
    </div>
  );
}
