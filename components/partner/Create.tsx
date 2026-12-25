'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as api from '@/lib/api';
import type { AffMe, GTests, PStudio } from '@/lib/api';
import { ToolGrid } from './ToolGrid';
import { PACKS, packPath, packPrice, daysTo, type L3 } from '@/lib/partnerPacks';
import { bundleById } from '@/lib/bundles';
import { useOffer } from '@/components/PackPrice';
import { SITE } from '@/lib/site';
import { ANGLES, post, reels, textOfQ, type Angle, type Beat, type Price, type Where } from './copy';
import { TONES } from './tones';
import { SIZES, blobOf, drawPoster, type Size } from './poster';
import { useKit } from './kit';
import type { Tool } from './words';
import ReelMaker from './Reel';
import Stories from './Stories';
import GroupTest from './GroupTest';
import MyPage from './MyPage';
import { Card, Chip, CopyBtn, Glyph, Rail, btn, shortUrl, type T } from './ui';

const WHERE: { k: Where; n: string }[] = [{ k: 'whatsapp', n: 'WhatsApp' }, { k: 'telegram', n: 'Telegram' }, { k: 'instagram', n: 'Instagram' }, { k: 'youtube', n: 'YouTube' }];
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };
const load = (k: string) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };

export default function Create({ d, setD, me, lang, t, tool, setTool, angle, setAngle, pack: exam, setPack }: { d: PStudio; setD: (d: PStudio) => void; me: AffMe; lang: L3; t: T; tool: Tool; setTool: (x: Tool) => void; angle: Angle; setAngle: (a: Angle) => void; pack: string; setPack: (e: string) => void }) {
  const code = me.code;
  const pack = PACKS.find((p) => p.exam === exam)!;
  const offer = useOffer(pack.bundle), b = bundleById(pack.bundle)!;
  const price: Price = useMemo(() => (offer && b.offer ? { now: b.offer.price, then: b.price, seats: b.offer.seats } : { now: packPrice(pack) }), [offer, b, pack]);
  const [spot, setSpot] = useState<Where>('whatsapp');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [by, setBy] = useState('');
  const [gt, setGt] = useState<GTests | null>(null);
  useEffect(() => { setBy(load('sro:pby')); }, []);
  const wantGt = tool === 'group' || tool === 'reel' || tool === 'page';
  useEffect(() => { if (wantGt && !gt) api.affTests().then(setGt).catch(() => setGt({ tests: [], base: d.base })); }, [wantGt, gt, d.base]);
  const { q, next, three, ready } = useKit(exam, lang);
  const where: Where = tool === 'reel' || tool === 'story' || tool === 'script' ? 'instagram' : tool === 'quiz' ? 'telegram' : spot;
  const mine = d.links.find((l) => !l.archived && l.platform === where && l.target === packPath(pack));
  const url = mine ? d.base + mine.k : `${SITE.url}${packPath(pack)}?${new URLSearchParams({ ref: code, utm_source: where, utm_medium: 'partner' })}`;
  const needsQ = tool === 'story' || tool === 'quiz' || ((tool === 'poster' || tool === 'caption') && (angle === 'question' || angle === 'answer'));
  const angles = ANGLES.filter((a) => a.key !== 'count' || daysTo(pack));
  useEffect(() => { if (angle === 'count' && !daysTo(pack)) setAngle('question'); }, [angle, pack, setAngle]);
  const cap = tool === 'quiz' ? 'question' : tool === 'reel' || tool === 'story' || tool === 'script' ? (q ? 'question' : 'free') : angle;
  const text = useMemo(() => post(cap, where, lang, pack, price, url, q), [cap, where, lang, pack, price, url, q]);
  const [edit, setEdit] = useState(text);
  useEffect(() => setEdit(text), [text]);
  const make = async () => { setBusy(true); setErr(''); try { setD(await api.affLink({ name: where === 'instagram' ? 'Instagram' : WHERE.find((w) => w.k === where)!.n, platform: where, place: where === 'instagram' ? 'bio' : '', target: packPath(pack) }, d.days)); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const openTest = gt?.tests.find((x) => x.open && x.exam === exam) ?? gt?.tests.find((x) => x.open) ?? null;
  const head = <Card><ToolGrid t={t} on={tool} pick={setTool} /></Card>;
  if (tool === 'group') return <div className="flex flex-col gap-4">{head}<GroupTest {...{ lang, t, setPack }} d={gt} setD={setGt} pack={exam} /></div>;
  if (tool === 'page') return <div className="flex flex-col gap-4">{head}<MyPage {...{ lang, t }} test={gt?.tests.find((x) => x.open) ?? null} name={me.name ?? ''} /></div>;
  const none = needsQ && !q;
  return (
    <div className="flex flex-col gap-4">
      {head}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <Card className="flex flex-col gap-4 lg:self-start">
          <Rail label={t('whichPack')}>{PACKS.map((p) => <Chip key={p.exam} on={p.exam === exam} onClick={() => setPack(p.exam)}>{p.short[lang]}</Chip>)}</Rail>
          {(tool === 'poster' || tool === 'caption') && <div><Rail label={t('what')}>{angles.map((a) => <Chip key={a.key} on={a.key === angle} onClick={() => setAngle(a.key)}>{a.name[lang]}</Chip>)}</Rail><p className="m-0 mt-2 text-[0.84rem] text-muted">{ANGLES.find((a) => a.key === angle)!.why[lang]}</p></div>}
          {(needsQ || tool === 'reel' || tool === 'script') && ready && (q ? <div className="rounded-xl bg-[#fff8f0] p-3"><p className="m-0 text-[0.9rem] font-semibold leading-snug">{textOfQ(q, lang).s}</p><button type="button" className={btn.text} onClick={next}>{t('another')}</button></div> : needsQ && <p className="m-0 text-[0.86rem] font-semibold text-[#8a5200]">{t('noQ')}</p>)}
          {(tool === 'poster' || tool === 'caption') && <Rail label={t('place')}>{WHERE.map((w) => <Chip key={w.k} on={w.k === where} onClick={() => setSpot(w.k)}><Glyph p={w.k} size={24} />{w.n}</Chip>)}</Rail>}
          <div className="rounded-xl bg-[#f7f8fc] p-3">
            <span className="block text-[0.78rem] font-semibold text-muted">{t('linkUsed')}</span>
            <b className="block truncate text-[0.88rem] text-ink">{mine ? `${mine.name}: ${shortUrl(d.base, mine.k)}` : url.replace(/^https?:\/\//, '')}</b>
            {!mine && <button type="button" className={`${btn.line} mt-2 w-full`} onClick={make} disabled={busy}>{busy ? t('making') : t('makeFor')}</button>}
            {err && <p className="m-0 mt-2 text-[0.84rem] font-semibold text-omr" role="alert">{err}</p>}
          </div>
          {tool !== 'caption' && tool !== 'script' && tool !== 'quiz' && <label className="block text-[0.82rem] font-semibold text-muted">{t('pageName')}<input value={by} onChange={(e) => { setBy(e.target.value); save('sro:pby', e.target.value); }} maxLength={40} placeholder="@yourpage" autoComplete="off" className="mt-1 block !min-h-11 w-full !rounded-xl !border !border-solid !border-[#cfd5e4] !bg-paper !px-3 text-[1rem] font-normal text-text" /></label>}
        </Card>
        <div className="flex min-w-0 flex-col gap-3">
          {none ? <Card><p className="m-0 text-[0.9rem] text-muted">{ready ? t('noQ') : t('making')}</p></Card>
            : tool === 'poster' ? <Poster {...{ angle, lang, pack, price, q, url, t }} by={by.trim()} text={edit} />
            : tool === 'reel' ? <ReelMaker {...{ lang, pack, price, q, three, url, t }} by={by.trim()} text={text} test={openTest} testUrl={openTest && gt ? gt.base + openTest.k : ''} onNeedTest={() => setTool('group')} />
            : tool === 'story' ? <Stories {...{ lang, pack, price, url, t }} q={q!} by={by.trim()} />
            : tool === 'script' ? <Scripts {...{ lang, t }} list={reels(lang, pack, q)} /> : null}
          {tool === 'quiz' && q && <Quiz {...{ q, lang, t }} />}
          {(tool === 'caption' || tool === 'reel' || tool === 'quiz') && !none && (
            <Card title={tool === 'caption' ? undefined : t('caption')}>
              <textarea value={edit} onChange={(e) => setEdit(e.target.value)} rows={tool === 'reel' ? 8 : 13} aria-label={t('caption')} className="block w-full resize-y rounded-xl border border-solid border-[#cfd5e4] bg-paper p-3 text-[1rem] leading-relaxed text-text" />
              {where === 'instagram' && <p className="m-0 mt-2 text-[0.84rem] text-muted">{t('igNote')}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <CopyBtn text={edit} t={t} className={btn.main} />
                {where === 'whatsapp' && <a className={btn.line} href={'https://wa.me/?text=' + encodeURIComponent(edit)} target="_blank" rel="noopener">{t('sendWa')}</a>}
                {where === 'telegram' && <a className={btn.line} href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(edit.replace(url, '').replace(/\n{3,}/g, '\n\n'))}`} target="_blank" rel="noopener">{t('sendTg')}</a>}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Poster({ angle, lang, pack, price, q, url, by, t, text }: { angle: Angle; lang: L3; pack: (typeof PACKS)[number]; price: Price; q: ReturnType<typeof useKit>['q']; url: string; by: string; t: T; text: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<Size>('post');
  const [tone, setTone] = useState<number | null>(null);
  const [can, setCan] = useState(false);
  useEffect(() => { setCan('canShare' in navigator); }, []);
  const tn = tone ?? pack.tone;
  useEffect(() => { const id = setTimeout(() => { if (cv.current) drawPoster(cv.current, { angle, lang, pack, price, q, url, by, size, tone: tn }).catch(() => {}); }, 60); return () => clearTimeout(id); }, [angle, lang, pack, price, q, url, by, size, tn]);
  const file = async () => new File([await blobOf(cv.current!)], `${pack.exam}-${angle}-${size}.png`, { type: 'image/png' });
  const down = async () => { const u = URL.createObjectURL(await file()); const a = document.createElement('a'); a.href = u; a.download = `${pack.exam}-${angle}-${size}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
  const share = async () => { const f = await file(); try { if (navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text }); else await down(); } catch {} };
  const [w, h] = SIZES[size];
  return (
    <Card>
      <div className="mx-auto w-full" style={{ maxWidth: size === 'story' ? 270 : 360 }}><canvas ref={cv} width={w} height={h} style={{ aspectRatio: `${w}/${h}` }} className="block w-full rounded-2xl border border-line bg-[#fff6e2]" role="img" aria-label={`${t('poster')}: ${pack.short[lang]}`} /></div>
      <div className="mt-4 grid grid-cols-2 gap-2">{can && <button type="button" className={btn.main} onClick={share}>{t('share')}</button>}<button type="button" className={`${can ? btn.line : btn.main} ${can ? '' : 'col-span-2'}`} onClick={down}>{t('download')}</button></div>
      <div className="mt-4 flex flex-col gap-3">
        <Rail label={t('size')}>{([['post', 'Post 4:5'], ['story', 'Story 9:16'], ['square', 'Square 1:1']] as [Size, string][]).map(([k, n]) => <Chip key={k} on={size === k} onClick={() => setSize(k)}>{n}</Chip>)}</Rail>
        <div role="group" aria-label={t('colour')}><span className="mb-1.5 block text-[0.82rem] font-semibold text-muted">{t('colour')}</span><div className="flex gap-2">{TONES.map((x, i) => <button key={x.name} type="button" aria-label={x.name} aria-pressed={tn === i} onClick={() => setTone(i)} className={`size-11 rounded-full border-[3px] ${tn === i ? 'border-text' : 'border-paper ring-1 ring-[#cfd5e4]'}`} style={{ background: `linear-gradient(135deg, ${x.c[1]} 50%, ${x.c[2]} 50%)` }} />)}</div></div>
      </div>
    </Card>
  );
}

function Quiz({ q, lang, t }: { q: NonNullable<ReturnType<typeof useKit>['q']>; lang: L3; t: T }) {
  const x = textOfQ(q, lang), i = 'ABCD'.indexOf(q.a);
  const line = 'flex w-full items-center gap-3 rounded-xl border border-line bg-paper px-3 py-2 text-left text-[0.88rem]';
  return (
    <Card title={t('pollT')} sub={t('pollS')}>
      <ul className="m-0 list-none space-y-2 p-0">
        {[x.s, ...x.o].map((s, n) => <li key={n} className={`${line} ${n - 1 === i ? '!border-pass bg-pass-soft' : ''}`}><span className="min-w-0 flex-1">{n ? s : <b>{s}</b>}{n - 1 === i && <span className="block text-[0.78rem] font-semibold text-pass">{t('right')}</span>}</span><CopyBtn text={s} t={t} className={btn.text} /></li>)}
        {x.q && x.q.length <= 200 && <li className={line}><span className="min-w-0 flex-1"><span className="block text-[0.78rem] font-semibold text-muted">{t('explain')}</span>{x.q}</span><CopyBtn text={x.q} t={t} className={btn.text} /></li>}
      </ul>
    </Card>
  );
}

function Scripts({ list, t, lang }: { list: { name: string; beats: Beat[] }[]; t: T; lang: L3 }) {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(false);
  const s = list[Math.min(i, list.length - 1)];
  return (
    <Card>
      <Rail label={t('script')}>{list.map((x, n) => <Chip key={x.name} on={x === s} onClick={() => setI(n)}>{x.name}</Chip>)}</Rail>
      <ol className="m-0 mt-3 list-none divide-y divide-line p-0">
        {s.beats.map((b) => <li key={b.t} className="grid grid-cols-[62px_1fr] gap-3 py-3"><span className="pt-0.5 text-[0.8rem] font-semibold tabular-nums text-muted">{b.t}</span><div><p className="m-0 text-[0.95rem] leading-relaxed" lang={lang}>{b.say}</p><p className="m-0 mt-1 text-[0.82rem] text-muted">{t('show')}: {b.show}</p></div></li>)}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2"><button type="button" className={btn.main} onClick={() => setOn(true)}>{t('prompter')}</button><CopyBtn text={s.beats.map((b) => b.say).join('\n\n')} t={t} /></div>
      {on && <Prompter text={s.beats.map((b) => b.say)} t={t} lang={lang} onClose={() => setOn(false)} />}
    </Card>
  );
}

/** Large scrolling words to read while the phone records. Speed is in lines, so it feels the same on every screen. */
function Prompter({ text, t, lang, onClose }: { text: string[]; t: T; lang: L3; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null), box = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const [v, setV] = useState(3);
  useEffect(() => { dlg.current?.showModal(); }, []);
  useEffect(() => {
    if (!run) return;
    let last = performance.now(), id = 0, y = box.current!.scrollTop;
    const step = (now: number) => {
      const el = box.current; if (!el) return;
      y += ((now - last) / 1000) * (10 + v * 11); last = now; el.scrollTop = y;
      if (y >= el.scrollHeight - el.clientHeight) setRun(false); else id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [run, v]);
  return (
    <dialog ref={dlg} onClose={onClose} className="v2 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-[#101010] p-0 text-paper" aria-label={t('prompter')}>
      <div className="flex h-full flex-col">
        <div ref={box} className="min-h-0 flex-1 overflow-y-auto px-6" onClick={() => setRun(!run)}><div className="mx-auto max-w-[760px] pb-[70dvh] pt-[22dvh]">{text.map((s, i) => <p key={i} lang={lang} className="m-0 mb-8 text-[2.1rem] font-semibold leading-[1.35] md:text-[3rem]">{s}</p>)}</div></div>
        <div className="flex items-center gap-3 border-t border-white/15 bg-[#101010] px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
          <button type="button" className={btn.main} onClick={() => { if (!run && box.current && box.current.scrollTop >= box.current.scrollHeight - box.current.clientHeight - 2) box.current.scrollTop = 0; setRun(!run); }}>{run ? t('pause') : t('start')}</button>
          <label className="flex min-w-0 flex-1 items-center gap-2 text-[0.84rem]">{t('speed')}<input type="range" min={1} max={8} value={v} onChange={(e) => setV(Number(e.target.value))} className="w-full accent-[#ff8a4c]" /></label>
          <button type="button" className="min-h-11 px-2 text-[0.9rem] font-semibold" onClick={() => dlg.current?.close()}>{t('close')}</button>
        </div>
      </div>
    </dialog>
  );
}
