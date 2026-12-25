// Turns a question (or a pack, or the days left) into a vertical video, on the phone itself: no upload, no server cost.
// buildReel() lays everything out once and returns draw(ctx, t) for any moment t, so the preview and the exported file
// are the same picture. exportReel() steps through it frame by frame with WebCodecs and writes an H.264 MP4.
import { SITE } from '@/lib/site';
import { asset } from '@/components/I3D';
import { daysTo, type L3, type Pack } from '@/lib/partnerPacks';
import { textOfQ, type KitQ, type Price } from './copy';
import { TONES } from './tones';
import { fonts, fams, loadImg, wrap, type Ctx } from './poster';

export type ReelKind = 'one' | 'three' | 'pack' | 'count' | 'group';
export interface ReelSpec { kind: ReelKind; lang: L3; pack: Pack; price: Price; qs: KitQ[]; url: string; by: string; tone: number; group?: { title: string; n: number } }
export interface Cue { t: number; s: 'tick' | 'last' | 'ding' | 'pop' | 'whoosh' }
export interface Reel { dur: number; draw: (c: Ctx, t: number) => void; cues: Cue[] }
export const RW = 1080, RH = 1920;
const TOP = 230, X = 72, SW = RW - 144; // Instagram lays its own text over the top 220 and bottom 380 pixels
const BOT = 1540;

const cl = (x: number) => Math.max(0, Math.min(1, x));
const at = (t: number, a: number, d: number) => cl((t - a) / d);
const out = (x: number) => 1 - Math.pow(1 - x, 3);
const back = (x: number) => { const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const TXT = {
  hook1: { gu: 'માત્ર 5 સેકન્ડ!', hi: 'सिर्फ 5 सेकंड!', en: 'Only 5 seconds!' }, hook3: { gu: '3 પ્રશ્ન. કેટલા સાચા?', hi: '3 सवाल। कितने सही?', en: '3 questions. How many right?' },
  hookP: { gu: 'પૈસા આપતાં પહેલાં અંદર જુઓ', hi: 'पैसे देने से पहले अंदर देखो', en: 'Look inside before you pay' }, days: { gu: 'દિવસ બાકી', hi: 'दिन बाकी', en: 'days left' },
  free: { gu: 'મોક ટેસ્ટ 1 ફ્રી', hi: 'मॉक टेस्ट 1 फ्री', en: 'Mock Test 1 is free' }, bio: { gu: 'લિંક બાયોમાં છે', hi: 'लिंक बायो में है', en: 'Link in bio' },
  tell: { gu: 'કેટલા સાચા પડ્યા? કમેન્ટ કરો', hi: 'कितने सही हुए? कमेंट करो', en: 'How many did you get? Comment' }, ad: { gu: 'ખાનગી વેબસાઇટ, સરકારી નથી. #ad', hi: 'निजी वेबसाइट, सरकारी नहीं। #ad', en: 'Private website, not government. #ad' },
  tips: { gu: ['આ અઠવાડિયે એક આખી મોક ટેસ્ટ', 'નબળા ટૉપિક લખી લો', 'ફક્ત એ જ ફરી વાંચો'], hi: ['इस हफ्ते एक पूरा मॉक टेस्ट', 'कमज़ोर टॉपिक लिख लो', 'सिर्फ वही दोहराओ'], en: ['One full mock test this week', 'Write down weak topics', 'Revise only those'] },
  group: { gu: 'અમારા ગ્રુપની ટેસ્ટ', hi: 'हमारे ग्रुप का टेस्ट', en: 'Our group test' }, gp: { gu: ['{n} પ્રશ્ન, પ્રશ્ન દીઠ 30 સેકન્ડ', 'લાઇવ રેન્ક, તમારા નામ સાથે', 'ફ્રી, લૉગિન વગર'], hi: ['{n} सवाल, हर सवाल 30 सेकंड', 'लाइव रैंक, आपके नाम के साथ', 'फ्री, बिना लॉगिन'], en: ['{n} questions, 30 seconds each', 'Live rank with your name', 'Free, no sign-in'] }, join: { gu: 'હમણાં જોડાઓ', hi: 'अभी जुड़ो', en: 'Join now' },
} as const;

const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };
function fit(c: Ctx, text: string, w: number, max: number, min: number, lines: number, weight = 700): { s: number; l: string[] } {
  for (let s = max; ; s -= 3) { c.font = `${weight} ${s}px ${fams().head}`; const l = wrap(c, text, w); if ((l.length <= lines && l.every((x) => c.measureText(x).width <= w)) || s <= min) return { s, l }; }
}

export async function buildReel(s: ReelSpec): Promise<Reel> {
  const L = s.lang, [c1, c2, main, deep, soft] = TONES[s.tone % TONES.length].c, exam = s.pack.short[L];
  const qs = s.kind === 'one' ? s.qs.slice(0, 1) : s.kind === 'three' ? s.qs.slice(0, 3) : [];
  await fonts(JSON.stringify(TXT) + exam + s.pack.facts[L].join('') + qs.map((q) => JSON.stringify(textOfQ(q, L))).join('') + (s.group?.title ?? ''));
  const mark = await loadImg(asset('/brand-mark.webp'));
  const m = document.createElement('canvas').getContext('2d')!; // measuring only
  const { head, body } = fams();
  const cues: Cue[] = [];
  const scenes: { a: number; b: number; dark: boolean; d: (c: Ctx, t: number, len: number) => void }[] = [];
  let T = 0;
  const add = (len: number, d: (c: Ctx, t: number, len: number) => void, dark = false) => { scenes.push({ a: T, b: T + len, dark, d }); T += len; };

  const lines = (c: Ctx, l: string[], x: number, y: number, size: number, lh = 1.25) => l.forEach((v, i) => c.fillText(v, x, y + i * size * lh));
  const pop = (c: Ctx, t: number, a: number, cx: number, cy: number, f: () => void, d = 0.42) => { const k = at(t, a, d); if (k <= 0) return; c.save(); c.globalAlpha *= cl(k * 2.4); c.translate(cx, cy); const z = 0.6 + 0.4 * back(k); c.scale(z, z); c.translate(-cx, -cy); f(); c.restore(); };
  const slide = (c: Ctx, t: number, a: number, f: () => void, dx = 90, dy = 0) => { const k = out(at(t, a, 0.38)); if (k <= 0) return; c.save(); c.globalAlpha *= k; c.translate((1 - k) * dx, (1 - k) * dy); f(); c.restore(); };
  const sheet = (c: Ctx, y: number, h: number) => { c.save(); c.shadowColor = 'rgba(40,20,0,.2)'; c.shadowBlur = 60; c.shadowOffsetY = 22; c.fillStyle = '#fff'; rr(c, X, y, SW, h, 52); c.fill(); c.restore(); c.fillStyle = deep; for (let v = y + 56; v < y + h - 50; v += 40) c.fillRect(X + 28, v, 24, 11); };

  /* opening line */
  const hook = (text: string, sub: string, len: number, abcd = false) => {
    const h = fit(m, text, SW, 210, 90, 3), e = fit(m, sub, SW - 90, 66, 36, 1);
    cues.push({ t: T + 0.05, s: 'whoosh' }, { t: T + 0.35, s: 'pop' });
    add(len, (c, t) => {
      const hh = h.l.length * h.s * 1.14, y = (abcd ? 800 : 940) - hh / 2;
      pop(c, t, 0.05, RW / 2, y - 100, () => { c.font = `700 ${e.s}px ${head}`; const w = c.measureText(sub).width + 88; c.fillStyle = '#fff'; rr(c, RW / 2 - w / 2, y - 164, w, 116, 58); c.fill(); c.fillStyle = main; c.textAlign = 'center'; c.fillText(sub, RW / 2, y - 106 + e.s * 0.34); });
      c.textAlign = 'center'; c.fillStyle = '#fff'; h.l.forEach((v, i) => pop(c, t, 0.2 + i * 0.14, RW / 2, y + (i + 0.5) * h.s * 1.14, () => { c.font = `700 ${h.s}px ${head}`; c.fillText(v, RW / 2, y + (i + 0.82) * h.s * 1.14); }));
      if (abcd) 'ABCD'.split('').forEach((v, i) => pop(c, t, 0.5 + i * 0.09, 210 + i * 220, y + hh + 210, () => { const lit = t > 0.95 && Math.floor((t - 0.95) * 7) % 4 === i; c.beginPath(); c.arc(210 + i * 220, y + hh + 210, 88, 0, 7); c.lineWidth = 11; c.strokeStyle = '#fff'; c.stroke(); if (lit) { c.fillStyle = '#fff'; c.fill(); } c.fillStyle = lit ? main : '#fff'; c.font = `700 96px ${head}`; c.fillText(v, 210 + i * 220, y + hh + 244); }));
      c.textAlign = 'left';
    }, true);
  };

  /* one question: read, count down, reveal */
  const ask = (q: KitQ, i: number, of: number) => {
    const x = textOfQ(q, L), right = 'ABCD'.indexOf(q.a), why = x.q && x.q.length <= 170 ? x.q : '';
    // the biggest type at which the question, all four options and the clock fit between Instagram's own overlays
    const sy = TOP + 130, tail = 230, gap = 24;
    const plan = (f: number) => {
      const st = fit(m, x.s, SW - 180, Math.round(104 * f), Math.round(46 * Math.min(1, f + 0.15)), f < 0.8 ? 6 : 4, 600);
      const os = Math.min(...x.o.map((o) => fit(m, o, SW - 300, Math.round(68 * f), Math.round(36 * Math.min(1, f + 0.2)), 2, 500).s));
      m.font = `500 ${os}px ${head}`; const ol = x.o.map((o) => wrap(m, o, SW - 300)), qh = st.l.length * st.s * 1.26, need = ol.map((l) => Math.max(f < 0.8 ? 92 : 116, l.length * os * 1.25 + 44 * f));
      return { st, os, ol, qh, need, spare: BOT + 40 - sy - 70 - qh - 44 - tail - need.reduce((p, v) => p + v + gap, 0) };
    };
    let fz = 1, pl = plan(1); while (pl.spare < 0 && fz > 0.5) { fz -= 0.06; pl = plan(fz); }
    const { st, os, ol, qh, need, spare } = pl;
    const wy = why ? (() => { for (let z = Math.min(52, Math.round(st.s * 0.86)); ; z -= 2) { m.font = `500 ${z}px ${head}`; const l = wrap(m, why, SW - 200); if (l.length <= 3 || z <= 28) return { s: z, l }; } })() : null;
    const more = Math.max(0, Math.min(56, spare / 4)), oh = need.map((v) => v + more);
    const oy: number[] = []; let y = sy + 70 + qh + 44; for (const h of oh) { oy.push(y); y += h + gap; }
    const shH = Math.min(BOT - sy + 40, y - sy + tail), wait = 5, a = 2.1, z = a + wait, hold = why ? 3.4 : 2.2;
    cues.push({ t: T + 0.02, s: 'whoosh' }); ol.forEach((_, k) => cues.push({ t: T + 1.1 + k * 0.2, s: 'pop' }));
    for (let k = 0; k < wait; k++) cues.push({ t: T + a + k, s: k >= wait - 2 ? 'last' : 'tick' });
    cues.push({ t: T + z, s: 'ding' });
    add(z + hold, (c, t) => {
      const k = back(at(t, 0, 0.45)); c.save(); c.translate(0, (1 - k) * 900);
      sheet(c, sy, shH);
      if (of > 1) { c.fillStyle = main; c.font = `700 40px ${head}`; c.textAlign = 'right'; c.fillText(`${i + 1}/${of}`, X + SW - 48, sy + 62); c.textAlign = 'left'; }
      c.fillStyle = deep; c.font = `600 ${st.s}px ${head}`;
      st.l.forEach((v, n) => slide(c, t, 0.35 + n * 0.14, () => c.fillText(v, X + 100, sy + 70 + (n + 0.8) * st.s * 1.26), 0, 30));
      const done = t >= z, fill = out(at(t, z, 0.5));
      ol.forEach((l, n) => slide(c, t, 1.1 + n * 0.2, () => {
        const yy = oy[n], h = oh[n], ox = X + 92, ow = SW - 140, good = n === right;
        c.save(); if (done && !good) c.globalAlpha *= 1 - 0.6 * fill;
        c.fillStyle = soft; rr(c, ox, yy, ow, h, 30); c.fill();
        if (done && good) { c.save(); rr(c, ox, yy, ow, h, 30); c.clip(); c.fillStyle = main; c.beginPath(); c.arc(ox + 66, yy + h / 2, fill * ow * 1.1, 0, 7); c.fill(); c.restore(); }
        const w = done && good && fill > 0.3; c.beginPath(); c.arc(ox + 66, yy + h / 2, 36, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = w ? '#fff' : main; c.stroke();
        c.fillStyle = main; c.font = `700 42px ${head}`; c.textAlign = 'center'; c.fillText('ABCD'[n], ox + 66, yy + h / 2 + 15); c.textAlign = 'left';
        c.fillStyle = w ? '#fff' : deep; c.font = `${w ? 700 : 500} ${os}px ${head}`; lines(c, l, ox + 126, yy + h / 2 - ((l.length - 1) * os * 1.25) / 2 + os * 0.33, os);
        c.restore();
      }));
      const cy = sy + shH - tail / 2 - 8, cx = X + SW / 2 + 22;
      if (t >= a - 0.3 && !done) { // the clock: a ring that empties, the number jumps each second
        const left = wait - (t - a), num = Math.max(1, Math.ceil(Math.min(wait, left))), beat = 1 - cl((t - a) % 1), hot = num <= 2, col = hot ? '#d42a45' : main;
        pop(c, t, a - 0.3, cx, cy, () => {
          c.lineWidth = 16; c.strokeStyle = '#ece7e1'; c.beginPath(); c.arc(cx, cy, 80, 0, 7); c.stroke();
          c.strokeStyle = col; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cl(left / wait)); c.stroke();
          c.fillStyle = col; c.textAlign = 'center'; c.font = `700 ${88 + (t > a ? 24 * beat * beat : 0)}px ${head}`; c.fillText(String(num), cx, cy + 30); c.textAlign = 'left';
        }, 0.3);
      }
      if (done && wy) { c.fillStyle = deep; c.font = `500 ${wy.s}px ${head}`; slide(c, t, z + 0.35, () => lines(c, wy.l, X + 100, cy - ((wy.l.length - 1) * wy.s * 1.32) / 2 + wy.s * 0.33, wy.s, 1.32), 0, 40); }
      c.restore();
      if (done) { // a burst of answer bubbles from the right option
        const p = at(t, z, 1.1), by = oy[right] + oh[right] / 2;
        if (p < 1) for (let n = 0; n < 26; n++) { const g = n * 2.399, r = (180 + ((n * 97) % 420)) * out(p); c.globalAlpha = 1 - p; c.beginPath(); c.arc(X + 158 + Math.cos(g) * r + 200 * p, by + Math.sin(g) * r + 260 * p * p, 9 + (n % 4) * 5, 0, 7); if (n % 3) { c.fillStyle = n % 2 ? main : '#ffc21a'; c.fill(); } else { c.lineWidth = 5; c.strokeStyle = main; c.stroke(); } } c.globalAlpha = 1;
      }
    });
  };

  /* list of facts; a number at the start counts up */
  const facts = (title: string, list: string[], per = 1.35) => {
    const h = fit(m, title, SW - 190, 84, 48, 2), rows = list.map((f) => { const n = f.match(/^(\d+)\s+(.*)$/); const w = n ? SW - 420 : SW - 312; return { n: n ? Number(n[1]) : null, ...fit(m, n ? n[2] : f, w, 68, 38, 2, 600) }; });
    const rh = Math.min(262, Math.floor((BOT - TOP - 150 - 74 - h.l.length * h.s * 1.2 - 64) / rows.length)), sy = TOP + 150, top = sy + 74 + h.l.length * h.s * 1.2 + 30, shH = top - sy + rows.length * rh + 34;
    cues.push({ t: T + 0.02, s: 'whoosh' }); rows.forEach((_, i) => cues.push({ t: T + 0.6 + i * per, s: 'pop' }));
    add(0.6 + rows.length * per + 1.1, (c, t) => {
      const k = back(at(t, 0, 0.45)); c.save(); c.translate(0, (1 - k) * 900); sheet(c, sy, shH);
      c.fillStyle = deep; c.font = `700 ${h.s}px ${head}`; lines(c, h.l, X + 100, sy + 74 + h.s * 0.76, h.s, 1.2);
      rows.forEach((r, i) => slide(c, t, 0.6 + i * per, () => {
        const y = top + i * rh, cy = y + rh / 2 - 14; c.fillStyle = soft; rr(c, X + 92, y, SW - 140, rh - 28, 34); c.fill();
        let tx = X + 220;
        if (r.n !== null) { const v = Math.round(r.n * out(at(t, 0.65 + i * per, 0.7))); c.fillStyle = main; c.font = `700 104px ${head}`; c.textAlign = 'center'; c.fillText(String(v), X + 208, cy + 36); c.textAlign = 'left'; tx = X + 322; }
        else { const q = out(at(t, 0.7 + i * per, 0.4)); c.beginPath(); c.arc(X + 156, cy, 40, 0, 7); c.fillStyle = main; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([70 * q, 200]); c.beginPath(); c.moveTo(X + 138, cy + 2); c.lineTo(X + 151, cy + 16); c.lineTo(X + 176, cy - 15); c.stroke(); c.setLineDash([]); }
        c.fillStyle = deep; c.font = `600 ${r.s}px ${head}`; lines(c, r.l, tx, cy - ((r.l.length - 1) * r.s * 1.22) / 2 + r.s * 0.34, r.s, 1.22);
      }));
      c.restore();
    });
  };

  /* last card */
  const end = (big: string, small: string) => {
    const h = fit(m, big, SW - 120, 150, 72, 2), e = fit(m, small, SW - 260, 70, 40, 1), addr = s.url.replace(/^https?:\/\//, '').replace(/[/?].*$/, '') === SITE.host && s.url.length < 48 ? s.url.replace(/^https?:\/\//, '') : SITE.host;
    cues.push({ t: T + 0.05, s: 'whoosh' }, { t: T + 0.55, s: 'pop' }, { t: T + 1.1, s: 'ding' });
    add(3.4, (c, t) => {
      const y = 850;
      pop(c, t, 0.02, RW / 2, 540, () => { c.fillStyle = '#fff'; c.beginPath(); c.arc(RW / 2, 540, 170, 0, 7); c.fill(); if (mark) { const w = 236; c.drawImage(mark, RW / 2 - w / 2, 540 - (w * mark.height) / mark.width / 2, w, (w * mark.height) / mark.width); } });
      c.textAlign = 'center'; c.fillStyle = '#fff'; h.l.forEach((v, i) => pop(c, t, 0.2 + i * 0.12, RW / 2, y + i * h.s, () => { c.font = `700 ${h.s}px ${head}`; c.fillText(v, RW / 2, y + 30 + i * h.s * 1.14); }));
      const by = y + h.l.length * h.s * 1.14 - 20, beat = t > 1 ? 1 + 0.03 * Math.sin((t - 1) * 7) : 1;
      pop(c, t, 0.55, RW / 2, by + 66, () => { c.save(); c.translate(RW / 2, by + 66); c.scale(beat, beat); c.font = `700 ${e.s}px ${head}`; const w = c.measureText(small).width + 130; c.fillStyle = '#ffc21a'; rr(c, -w / 2, -76, w, 152, 76); c.fill(); c.fillStyle = '#2b1c00'; c.fillText(small, 0, e.s * 0.34); c.restore(); });
      slide(c, t, 0.9, () => { c.fillStyle = '#fff'; c.font = `600 52px ${body}`; c.fillText(addr, RW / 2, by + 250); c.font = `500 38px ${head}`; c.fillText(TXT.ad[L], RW / 2, by + 322); }, 0, 40);
      c.textAlign = 'left';
    }, true);
  };

  if (s.kind === 'one' || s.kind === 'three') { hook(TXT[s.kind === 'one' ? 'hook1' : 'hook3'][L], exam, 1.8, true); qs.forEach((q, i) => ask(q, i, qs.length)); if (qs.length > 1) hook(TXT.tell[L], exam, 2); end(TXT.free[L], TXT.bio[L]); }
  else if (s.kind === 'pack') { hook(TXT.hookP[L], exam, 2); const p = s.price; facts(s.pack.name.length < 26 ? s.pack.name : exam, [...s.pack.facts[L], p.then ? { gu: `પહેલા ${p.seats} માટે ₹${p.now}, પછી ₹${p.then}`, hi: `पहले ${p.seats} के लिए ₹${p.now}, फिर ₹${p.then}`, en: `₹${p.now} for the first ${p.seats}, then ₹${p.then}` }[L] : `₹${p.now}, ${s.pack.until[L]}`]); end(TXT.free[L], TXT.bio[L]); }
  else if (s.kind === 'count') {
    const d = daysTo(s.pack) ?? 0;
    cues.push({ t: 0.05, s: 'whoosh' }); for (let i = 0; i < 8; i++) cues.push({ t: 0.3 + i * 0.14, s: 'tick' }); cues.push({ t: 1.5, s: 'ding' });
    const e = fit(m, exam, SW - 60, 84, 48, 2);
    add(3, (c, t) => { const v = Math.round(d + (1 - out(at(t, 0.25, 1.2))) * 60); c.textAlign = 'center'; c.fillStyle = '#fff'; pop(c, t, 0, RW / 2, 560, () => { c.font = `700 ${e.s}px ${head}`; e.l.forEach((x, i) => c.fillText(x, RW / 2, 540 + i * e.s * 1.2)); }); pop(c, t, 0.15, RW / 2, 900, () => { c.fillStyle = '#ffc21a'; c.font = `700 ${460 + 26 * (1 - at(t, 1.45, 0.4)) * (t > 1.45 ? 1 : 0)}px ${head}`; c.fillText(String(v), RW / 2, 1050); }); pop(c, t, 0.4, RW / 2, 1200, () => { c.fillStyle = '#fff'; c.font = `700 120px ${head}`; c.fillText(TXT.days[L], RW / 2, 1220); }); c.textAlign = 'left'; }, true);
    facts(exam, [...TXT.tips[L]]); end(TXT.free[L], TXT.bio[L]);
  } else { const g = s.group!; hook(TXT.group[L], exam, 1.8); facts(g.title, TXT.gp[L].map((x) => x.replace('{n}', String(g.n)))); end(TXT.join[L], TXT.bio[L]); }

  const ground = (c: Ctx, dark: boolean, t: number) => {
    if (dark) { c.fillStyle = main; c.fillRect(0, 0, RW, RH); const g = c.createRadialGradient(RW * 0.75, RH * 0.2, 60, RW * 0.6, RH * 0.4, RH * 0.8); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); c.fillStyle = g; }
    else { const g = c.createLinearGradient(0, 0, RW * 0.5, RH); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; }
    c.fillRect(0, 0, RW, RH);
    c.save(); c.lineWidth = 10; c.strokeStyle = dark ? '#fff' : main; c.globalAlpha = 0.1; // answer bubbles drifting behind everything
    for (let i = 0; i < 14; i++) { const r = 40 + ((i * 53) % 90), x = ((i * 271) % (RW + 200)) - 100 + Math.sin(t * 0.5 + i) * 26, y = RH + 200 - ((t * (26 + (i % 5) * 9) + i * 173) % (RH + 400)); c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
    c.restore();
    if (mark) { if (dark) { c.fillStyle = '#fff'; rr(c, X - 8, TOP - 20, 104, 104, 26); c.fill(); } c.drawImage(mark, X, TOP - 10, 84 * (mark.width / mark.height), 84); }
    c.fillStyle = dark ? '#fff' : deep; c.font = `700 42px ${head}`; c.fillText(SITE.name, X + (dark ? 116 : 104), TOP + 48);
    if (s.by) { c.font = `600 34px ${body}`; c.textAlign = 'right'; let by = s.by; while (by.length > 4 && c.measureText(by).width > 380) by = by.slice(0, -2) + '…'; c.fillText(by, X + SW, TOP + 46); c.textAlign = 'left'; }
  };
  const draw = (c: Ctx, t: number) => {
    c.save(); c.globalAlpha = 1; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const sc = scenes.find((x) => t < x.b) ?? scenes[scenes.length - 1], lt = t - sc.a, len = sc.b - sc.a, ix = scenes.indexOf(sc), last = ix === scenes.length - 1, before = ix ? scenes[ix - 1].dark : sc.dark, w = out(at(lt, 0, 0.4));
    if (before !== sc.dark && w < 1) { ground(c, before, t); c.save(); c.beginPath(); c.arc(RW / 2, RH / 2, w * 1150, 0, 7); c.clip(); ground(c, sc.dark, t); c.restore(); } else ground(c, sc.dark, t);
    if (!last) c.globalAlpha = 1 - at(lt, len - 0.16, 0.16);
    sc.d(c, lt, len);
    c.restore();
  };
  return { dur: T, draw, cues };
}

/** The clicks and the bell, made from plain waves: nothing to license. */
export async function reelSound(r: Reel, rate = 48000): Promise<AudioBuffer> {
  const a = new OfflineAudioContext(2, Math.ceil(r.dur * rate), rate);
  const tone = (t: number, f: number, d: number, v: number, type: OscillatorType = 'sine', f2 = f) => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02); };
  const noise = a.createBuffer(1, rate * 0.4, rate); { const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; } }
  for (const c of r.cues) {
    if (c.s === 'tick') tone(c.t, 1150, 0.06, 0.32, 'triangle', 820);
    else if (c.s === 'last') { tone(c.t, 1500, 0.09, 0.42, 'triangle', 1100); tone(c.t, 750, 0.09, 0.2); }
    else if (c.s === 'pop') tone(c.t, 320, 0.09, 0.22, 'sine', 620);
    else if (c.s === 'ding') { tone(c.t, 1046.5, 0.7, 0.3); tone(c.t + 0.09, 1568, 0.9, 0.26); tone(c.t + 0.09, 3136, 0.4, 0.06); }
    else { const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); n.buffer = noise; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(500, c.t); f.frequency.exponentialRampToValueAtTime(3200, c.t + 0.28); g.gain.setValueAtTime(0.0001, c.t); g.gain.exponentialRampToValueAtTime(0.16, c.t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, c.t + 0.34); n.connect(f).connect(g).connect(a.destination); n.start(c.t); }
  }
  return a.startRendering();
}

export const canExport = () => typeof window !== 'undefined' && 'VideoEncoder' in window && 'VideoFrame' in window;
const FPS = 30;
/** Writes the MP4. on(0…1) reports progress; `stop.now` cancels. sound = false means the browser could not make AAC audio. */
export async function exportReel(r: Reel, on: (p: number) => void, stop: { now: boolean }): Promise<{ blob: Blob; sound: boolean }> {
  const { Muxer, ArrayBufferTarget } = await import('mp4-muxer');
  let cfg: VideoEncoderConfig | null = null;
  for (const [w, h, codec, bitrate] of [[1080, 1920, 'avc1.640028', 8e6], [1080, 1920, 'avc1.4d0028', 8e6], [1080, 1920, 'avc1.42e028', 8e6], [720, 1280, 'avc1.4d001f', 4.5e6], [720, 1280, 'avc1.42001f', 4.5e6]] as const) {
    const c: VideoEncoderConfig = { codec, width: w, height: h, bitrate, framerate: FPS, avc: { format: 'avc' } };
    if ((await VideoEncoder.isConfigSupported(c).catch(() => null))?.supported) { cfg = c; break; }
  }
  if (!cfg) throw new Error('NO_VIDEO');
  const ac: AudioEncoderConfig = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 };
  const snd: [EncodedAudioChunk, EncodedAudioChunkMetadata | undefined][] = [];
  try { // sound is made first, on its own: if this phone cannot do it, the video is still made, silent
    if ('AudioEncoder' in window && (await AudioEncoder.isConfigSupported(ac)).supported) {
      let fail: Error | null = null;
      const b = await reelSound(r), ae = new AudioEncoder({ output: (c, meta) => snd.push([c, meta]), error: (e) => { fail = e; } }); ae.configure(ac);
      const l = b.getChannelData(0), rt = b.getChannelData(1), N = 4800;
      for (let i = 0; i < b.length; i += N) { const n = Math.min(N, b.length - i), d = new Float32Array(n * 2); d.set(l.subarray(i, i + n)); d.set(rt.subarray(i, i + n), n); const a = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((i / 48000) * 1e6), data: d }); ae.encode(a); a.close(); }
      await ae.flush(); ae.close(); if (fail) throw fail;
    }
  } catch { snd.length = 0; }
  const sound = snd.length > 0;
  const target = new ArrayBufferTarget();
  const mux = new Muxer({ target, video: { codec: 'avc', width: cfg.width, height: cfg.height, frameRate: FPS }, ...(sound ? { audio: { codec: 'aac' as const, sampleRate: 48000, numberOfChannels: 2 } } : {}), fastStart: 'in-memory' });
  let bad: Error | null = null;
  const ve = new VideoEncoder({ output: (c, meta) => mux.addVideoChunk(c, meta), error: (e) => { bad = e; } }); ve.configure(cfg);
  for (const [c, meta] of snd) mux.addAudioChunk(c, meta);
  const cv = document.createElement('canvas'); cv.width = cfg.width; cv.height = cfg.height;
  const c = cv.getContext('2d', { alpha: false })!; c.scale(cfg.width / RW, cfg.height / RH);
  const total = Math.round(r.dur * FPS);
  for (let i = 0; i < total; i++) {
    if (stop.now) { ve.close(); throw new Error('STOP'); }
    if (bad) throw bad;
    r.draw(c, i / FPS);
    const f = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(f, { keyFrame: i % (FPS * 2) === 0 }); f.close();
    if (i % 5 === 0) { on(i / total); await new Promise((ok) => setTimeout(ok, 0)); }
    while (ve.encodeQueueSize > 6 && !bad) await new Promise((ok) => setTimeout(ok, 8));
  }
  await ve.flush(); ve.close(); if (bad) throw bad;
  mux.finalize(); on(1);
  return { blob: new Blob([target.buffer], { type: 'video/mp4' }), sound };
}
