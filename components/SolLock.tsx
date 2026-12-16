// Shown where a locked PYQ's full solution would be (lib/locks.ts). Static markup: the buy button uses the global
// data-checkout handler, so it works inside server pages and inside the lazily loaded solution panel alike.
// Tier-batch exams (VS-JE, "exam|tech" for technical questions) sell their batches, pack exams (LRD) their pack,
// civil exams their full exam plan (lib/locks.ts offerOf); every other exam sells SRO Jeet.
import I3D from './I3D';
import { ILock, ICheck } from './Icons';
import { offerOf, checkoutAttrs, lockOf } from '@/lib/locks';
import { bundleById } from '@/lib/bundles';

export default function SolLock({ exam, compact = false }: { exam: string; compact?: boolean }) {
  const l = lockOf(exam);
  const batch = l?.batches || l?.sellPack ? l : null;
  const b = batch ? bundleById(batch.bundle) : null;
  const o = offerOf(exam);
  const name = batch ? batch.pack : o.name;
  return (
    <div className="sol-lock-box no-print" data-own={batch ? `exam:${exam}` : `pyq:${exam}`} data-own-label={name} data-own-variant="compact">
      <div className="slb-top">
        <I3D name="lock" size={compact ? 30 : 40} />
        <div className="grow">
          <b>{l?.sellPack ? 'જવાબ અને સંપૂર્ણ ઉકેલ' : <>Answer &amp; full solution</>}: {name}</b>
          <span className="tiny muted">{l?.sellPack ? 'દરેક પ્રશ્નનો ગુજરાતીમાં વિગતવાર ઉકેલ, સ્ટેપ-બાય-સ્ટેપ રીત અને “આ પણ પૂછાઈ શકે”' : 'Step-by-step method, shortcut, common mistake and memory trick — Gujarati + English'}</span>
        </div>
      </div>
      {!compact && <ul className="slb-perks">{(batch ? batch.perks : o.perks).map((p) => <li key={p}><ICheck size={14} /> {p}</li>)}</ul>}
      <div className="slb-cta">
        <button type="button" className="btn btn-gold btn-sm" {...checkoutAttrs(exam)}><ILock size={14} /> {b ? `Unlock all · ₹${b.price}` : 'Unlock all papers'}</button>
        <span className="tiny muted">{l?.sellPack ? '1 વર્ષ · UPI · તરત અનલૉક' : batch ? 'Till exam date' : '1 year'}{l?.sellPack ? '' : ' · UPI · instant unlock'}</span>
        <a className="tiny" href={l?.sellPack ? `/test-series/${exam.split('|')[0]}/` : batch ? `/test-series/${exam.split('|')[0]}/#batches` : o.url}>{l?.sellPack ? 'પેકમાં શું છે →' : <>What&apos;s inside →</>}</a>
      </div>
    </div>
  );
}
