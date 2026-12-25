'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { GTest } from '@/lib/api';
import { daysTo, type L3, type Pack } from '@/lib/partnerPacks';
import type { KitQ, Price } from './copy';
import { TONES } from './tones';
import { RH, RW, buildReel, canExport, exportReel, reelSound, type Reel, type ReelKind } from './reel';
import { Card, Chip, Rail, btn, type T } from './ui';

const NAMES: [ReelKind, 'rOne' | 'rThree' | 'rPack' | 'rCount' | 'rGroup'][] = [['one', 'rOne'], ['three', 'rThree'], ['pack', 'rPack'], ['count', 'rCount'], ['group', 'rGroup']];
export default function ReelMaker({ lang, pack, price, q, three, url, test, testUrl, by, text, t, onNeedTest }: { lang: L3; pack: Pack; price: Price; q: KitQ | null; three: KitQ[]; url: string; test: GTest | null; testUrl: string; by: string; text: string; t: T; onNeedTest: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), reel = useRef<Reel | null>(null), clock = useRef({ from: 0, on: false }), au = useRef<{ x: AudioContext; n: AudioBufferSourceNode } | null>(null), stop = useRef({ now: false });
  const [kind, setKind] = useState<ReelKind>('one');
  const [tone, setTone] = useState<number | null>(null);
  const [dur, setDur] = useState(0);
  const [on, setOn] = useState(false);
  const [pct, setPct] = useState<number | null>(null);
  const [file, setFile] = useState<{ f: File; u: string; sound: boolean } | null>(null);
  const [err, setErr] = useState('');
  const [can, setCan] = useState(true);
  useEffect(() => setCan(canExport()), []);
  const k: ReelKind = (kind === 'count' && !daysTo(pack)) || ((kind === 'one' || kind === 'three') && !q) ? 'pack' : kind;
  const need = k === 'group' && !test;
  const spec = useMemo(() => ({ kind: k, lang, pack, price, qs: k === 'three' ? three : q ? [q] : [], url: k === 'group' ? testUrl : url, by, tone: tone ?? pack.tone, group: test ? { title: test.title, n: test.n } : undefined }), [k, lang, pack, price, q, three, url, testUrl, by, tone, test]);
  const quiet = () => { try { au.current?.n.stop(); au.current?.x.close(); } catch {} au.current = null; };
  useEffect(() => {
    let live = true; setFile(null); setErr(''); clock.current.on = false; setOn(false); quiet();
    if (need) return;
    const id = setTimeout(() => buildReel(spec).then((r) => { if (!live) return; reel.current = r; setDur(r.dur); const c = cv.current?.getContext('2d'); if (c) { c.setTransform(cv.current!.width / RW, 0, 0, cv.current!.height / RH, 0, 0); r.draw(c, Math.min(1.2, r.dur)); } }).catch(() => {}), 80);
    return () => { live = false; clearTimeout(id); };
  }, [spec, need]);
  useEffect(() => () => { quiet(); stop.current.now = true; }, []);
  useEffect(() => () => { if (file) URL.revokeObjectURL(file.u); }, [file]);
  const play = async () => {
    const r = reel.current, c = cv.current?.getContext('2d'); if (!r || !c) return;
    if (on) { clock.current.on = false; setOn(false); quiet(); return; }
    const x = new AudioContext(); x.resume(); const n = x.createBufferSource(); au.current = { x, n };
    n.buffer = await reelSound(r, x.sampleRate); if (!au.current || au.current.x !== x) return; n.connect(x.destination); n.start();
    clock.current = { from: performance.now(), on: true }; setOn(true);
    const step = () => { if (!clock.current.on || reel.current !== r) return; const s = (performance.now() - clock.current.from) / 1000; r.draw(c, Math.min(s, r.dur - 0.01)); if (s >= r.dur) { clock.current.on = false; setOn(false); quiet(); } else requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const make = async () => {
    const r = reel.current; if (!r) return; clock.current.on = false; setOn(false); quiet(); setErr(''); setFile(null); setPct(0); stop.current = { now: false }; const me = stop.current;
    let lock: { release: () => Promise<void> } | null = null;
    try { lock = await (navigator as unknown as { wakeLock?: { request: (s: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen') ?? null; } catch {}
    try { const { blob, sound } = await exportReel(r, (p) => { if (!me.now) setPct(Math.round(p * 100)); }, me); const f = new File([blob], `${pack.exam}-reel-${k}.mp4`, { type: 'video/mp4' }); if (!me.now) setFile({ f, u: URL.createObjectURL(blob), sound }); }
    catch (e) { const m = (e as Error).message; if (m !== 'STOP') { setErr(t('vNo')); } }
    finally { setPct(null); lock?.release().catch(() => {}); }
  };
  const save = () => { const a = document.createElement('a'); a.href = file!.u; a.download = file!.f.name; a.click(); };
  const share = async () => { try { if (navigator.canShare?.({ files: [file!.f] })) await navigator.share({ files: [file!.f], text }); else save(); } catch {} };
  return (
    <Card>
      <Rail label={t('vKind')}>{NAMES.filter(([x]) => x !== 'count' || daysTo(pack)).filter(([x]) => q || (x !== 'one' && x !== 'three')).map(([x, n]) => <Chip key={x} on={k === x} onClick={() => setKind(x)}>{t(n)}</Chip>)}</Rail>
      {need ? <div className="mt-4 rounded-xl bg-[#fff6ec] p-4"><p className="m-0 text-[0.9rem]">{t('gtS')}</p><button type="button" className={`${btn.main} mt-3`} onClick={onNeedTest}>{t('needTest')}</button></div> : (
        <>
          <div className="relative mx-auto mt-4 w-full max-w-[290px] overflow-hidden rounded-[26px] border-[5px] border-solid border-[#1d1a16] bg-[#fff6e2]">
            {file ? <video src={file.u} controls playsInline className="block w-full" style={{ aspectRatio: '9/16' }} /> : <canvas ref={cv} width={720} height={1280} className="block w-full" style={{ aspectRatio: '9/16' }} role="img" aria-label={t('reel')} />}
            {!file && pct === null && !on && <button type="button" onClick={play} aria-label={t('play')} className="absolute inset-0 grid place-items-end justify-center pb-[14%]"><span className="grid size-16 place-items-center rounded-full bg-[#1d1a16]/80 text-paper"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span></button>}
            {!file && on && <button type="button" onClick={play} aria-label={t('stop')} className="absolute inset-0" />}
          </div>
          <p className="m-0 mt-2 text-center text-[0.8rem] text-muted">{Math.round(dur)} {t('sec')}, 9:16</p>
          <div aria-live="polite">
            {pct !== null ? (
              <div className="mt-3"><div className="h-3 overflow-hidden rounded-full bg-[#eef0f6]"><span className="block h-full rounded-full bg-[#c94a12] transition-[width]" style={{ width: `${Math.max(3, pct)}%` }} /></div><div className="mt-2 flex items-center justify-between gap-3"><span className="text-[0.86rem] font-semibold">{t('mkBusy', { n: pct })}</span><button type="button" className={btn.text} onClick={() => { stop.current.now = true; }}>{t('stop')}</button></div><p className="m-0 text-[0.8rem] text-muted">{t('vKeep')}</p></div>
            ) : file ? (
              <div className="mt-3"><b className="block text-[0.95rem] text-pass">{t('vReady')} ({(file.f.size / 1048576).toFixed(1)} MB)</b>{!file.sound && <p className="m-0 mt-1 text-[0.84rem] text-muted">{t('vSilent')}</p>}<div className="mt-2 grid gap-2 sm:grid-cols-2"><button type="button" className={btn.main} onClick={share}>{t('vShare')}</button><button type="button" className={btn.line} onClick={save}>{t('download')}</button></div><button type="button" className={btn.text} onClick={() => setFile(null)}>{t('back')}</button></div>
            ) : can ? <button type="button" className={`${btn.main} mt-3 w-full`} onClick={make} disabled={!dur}>{t('mkVideo')}</button> : <p className="m-0 mt-3 rounded-xl bg-[#fff6ec] p-3 text-[0.88rem]">{t('vNo')}</p>}
            {err && <p className="m-0 mt-2 text-[0.86rem] font-semibold text-omr" role="alert">{err}</p>}
          </div>
          {!file && pct === null && <div className="mt-4" role="group" aria-label={t('colour')}><div className="flex justify-center gap-2">{TONES.map((x, i) => <button key={x.name} type="button" aria-label={x.name} aria-pressed={(tone ?? pack.tone) === i} onClick={() => setTone(i)} className={`size-11 rounded-full border-[3px] border-solid ${(tone ?? pack.tone) === i ? 'border-text' : 'border-paper ring-1 ring-[#cfd5e4]'}`} style={{ background: `linear-gradient(135deg, ${x.c[1]} 50%, ${x.c[2]} 50%)` }} />)}</div></div>}
        </>
      )}
    </Card>
  );
}
