// The books of વર્દીનો વટ 2027 on the course page: covers, what each chapter holds, real pages, question types.
import { LRD_BOOKS } from '@/lib/lrdBooks';
import PackPrice from './PackPrice';

const READ = '/books/lrd/';
/** Pack owners get "open", everyone else the buy button (components/owned.ts sets .is-own). */
const Open = ({ to, own, off, big = false }: { to: string; own: string; off: string; big?: boolean }) => (
  <div className={`lb-open${big ? ' is-big' : ''}`} data-own-swap="exam:gujarat-police-lrd">
    <a className="own-on btn btn-gold" href={READ + to} rel="nofollow">{own}</a>
    <span className="own-off">
      <button type="button" className="btn btn-gold" data-checkout="bundle" data-direct="1" data-bundle="lrd-pack" data-owned-href={READ + to}>{off} · <PackPrice id="lrd-pack" /></button>
      <button type="button" className="lb-in-btn" data-login="જે Google એકાઉન્ટથી પેક લીધું હતું તેનાથી સાઇન ઇન કરો.">પેક લીધું છે? સાઇન ઇન કરો</button>
    </span>
  </div>
);

const nf = (n: number) => n.toLocaleString('en-IN');
const down = (n: number) => nf(Math.floor(n / 100) * 100);
export const BOOK_CH = LRD_BOOKS.reduce((s, b) => s + b.ch.length, 0);
export const BOOK_Q = down(LRD_BOOKS.reduce((s, b) => s + b.ch.reduce((n, c) => n + c[2], 0), 0));
export const BOOK_T = down(LRD_BOOKS.reduce((s, b) => s + b.ch.reduce((n, c) => n + c[3], 0), 0));

const INSIDE: [string, string, string][] = [
  ['in-1', 'દરેક પ્રકરણનું ઘર', 'વાંચન, ટેસ્ટ, એક લીટીનું રિવિઝન અને યાદ કાર્ડ એક જગ્યાએ'],
  ['in-3', 'નકશા પર ઇતિહાસ', 'ટપકું દબાવો, ત્યાં શું થયું તે વાંચો'],
  ['in-2', 'સૂત્ર ક્યાંથી આવ્યું તે જુઓ', 'સ્લાઇડર ફેરવો, વર્તુળ લંબચોરસ બને'],
  ['in-5', 'આકૃતિવાળો સાચો પ્રશ્ન', 'કયા પેપરમાં પૂછાયો તે સાથે, નીચે પૂરો ઉકેલ'],
  ['in-4', 'બંધારણ વાર્તાની જેમ', 'ચુકાદા અને સુધારા સમયના ક્રમમાં'],
];

const TYPES: [string, string][] = [
  ['સીધો પ્રશ્ન', 'મહી નદી કયા રાજ્યમાંથી નીકળે છે?'],
  ['સાચાં-ખોટાં વિધાન', 'વિધાન 1, 2 અને 3 માંથી કયાં સાચાં છે?'],
  ['વિધાન અને કારણ', '(A) સાચું છે, (R) તેનું સાચું કારણ છે?'],
  ['જોડકાં', 'નદીને તેના કાંઠાના શહેર સાથે જોડો.'],
  ['સમયનો ક્રમ', 'આ ચાર બનાવ પહેલાંથી છેલ્લા સુધી ગોઠવો.'],
  ['કયું સાચું નથી', 'નીચેનામાંથી કઈ જોડી ખોટી છે?'],
  ['ખાલી જગ્યાવાળો ફકરો', 'ફકરો વાંચીને યોગ્ય શબ્દ મૂકો.'],
  ['આકૃતિ, નકશો, કોઠો', 'આકૃતિમાં કુલ કેટલા ત્રિકોણ છે?'],
];

export default function LrdBooks() {
  return (
    <>
      <section className="section lb" id="books" aria-labelledby="books-h">
        <div className="pk-sh"><h2 id="books-h">9 પુસ્તક, આખો અભ્યાસક્રમ</h2><p>{BOOK_CH} પ્રકરણ, {BOOK_T} થી વધુ ટોપિક અને {BOOK_Q} થી વધુ પ્રશ્ન. ફોન પર જ વાંચો, કંઈ ડાઉનલોડ કરવું ન પડે. પુસ્તક પર ટેપ કરીને અંદરનાં બધાં પ્રકરણ જુઓ.</p></div>
        <Open big to="" own="મારાં પુસ્તક ખોલો" off="પુસ્તકો સાથે જોડાઓ" />
        <div className="lb-grid">
          {LRD_BOOKS.map((b) => (
            <details key={b.id} className="lb-b">
              <summary>
                <img src={`/share/lrd/bk-${b.id}.webp`} width={300} height={429} loading="lazy" decoding="async" alt={`${b.t} પુસ્તક`} />
                <span><b>{b.t}</b><em>{b.part}</em><small>{b.ch.length} પ્રકરણ · {nf(b.ch.reduce((n, c) => n + c[2], 0))} પ્રશ્ન</small></span>
              </summary>
              <Open to={`#${b.id}`} own={`${b.t} પુસ્તક ખોલો`} off="આ પુસ્તક ખોલવા જોડાઓ" />
              <ol>{b.ch.map((c) => <li key={c[0]}><span data-own-swap="exam:gujarat-police-lrd"><a className="own-on" href={`${READ}#${c[0]}`} rel="nofollow">{c[1]}</a><span className="own-off">{c[1]}</span></span><small>{c[3]} ટોપિક · {c[2]} પ્રશ્ન</small></li>)}</ol>
            </details>
          ))}
        </div>
        <h3 className="lb-h3">પુસ્તકની અંદરનાં સાચાં પાનાં</h3>
        <ul className="lb-in" tabIndex={0} aria-label="પુસ્તકનાં પાનાં, બાજુ પર સરકાવો">
          {INSIDE.map(([f, t, x]) => <li key={f}><img src={`/share/lrd/${f}.webp`} width={520} height={960} loading="lazy" decoding="async" alt={`${t}: ${x}`} /><b>{t}</b><span>{x}</span></li>)}
        </ul>
      </section>

      <section className="section card pad-lg" aria-labelledby="ty-h">
        <h2 id="ty-h" style={{ marginTop: 0 }}>પેપર જેમ પણ પૂછે, 8 પ્રકારના પ્રશ્નની ટેવ</h2>
        <ul className="lb-ty">{TYPES.map(([t, x]) => <li key={t}><b>{t}</b><span>{x}</span></li>)}</ul>
        <p className="small muted" style={{ marginBottom: 0 }}>2,000 થી વધુ પ્રશ્ન LRD, PSI, CCE અને બીજી ભરતીના સાચા પેપરના છે. દરેકની સામે પેપરનું નામ અને વર્ષ લખેલાં છે.</p>
      </section>
    </>
  );
}
