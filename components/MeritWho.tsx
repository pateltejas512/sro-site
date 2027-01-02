'use client';
// Category and gender, as two rows of buttons. Saved on the device only (lib/merit.ts).
import { MERIT_CATS, type Who } from '@/lib/merit';

export default function MeritWho({ who, onPick, id }: { who: Who; onPick: (w: Who) => void; id: string }) {
  return (
    <div className="mtw">
      <div className="mtw-row" role="group" aria-labelledby={`${id}-c`}>
        <span id={`${id}-c`} className="mtw-l">કેટેગરી</span>
        <div className="mtw-b mtw-c">{MERIT_CATS.map((c) => <button key={c.k} type="button" aria-pressed={who.cat === c.k} onClick={() => onPick({ ...who, cat: c.k })}>{c.gu}</button>)}</div>
      </div>
      <div className="mtw-row" role="group" aria-labelledby={`${id}-s`}>
        <span id={`${id}-s`} className="mtw-l">ઉમેદવાર</span>
        <div className="mtw-b">{(['M', 'F'] as const).map((s) => <button key={s} type="button" aria-pressed={who.sex === s} onClick={() => onPick({ ...who, sex: s })}>{s === 'M' ? 'પુરુષ' : 'મહિલા'}</button>)}</div>
      </div>
    </div>
  );
}
