// Draws a post image on a canvas in the visitor's own browser: nothing is uploaded. The look is an OMR answer sheet:
// timing marks down the edge, bubbles for options and facts. Text is fitted, never cut.
import qrcode from 'qrcode-generator';
import { SITE } from '@/lib/site';
import { asset } from '@/components/I3D';
import { textOfQ, parts, type Angle, type KitQ, type Price } from './copy';
import { TONES } from './tones';
import type { L3, Pack } from '@/lib/partnerPacks';

export type Size = 'post' | 'story' | 'square';
export const SIZES: Record<Size, [number, number]> = { post: [1080, 1350], story: [1080, 1920], square: [1080, 1080] };
export interface Spec { angle: Angle; lang: L3; pack: Pack; price: Price; q: KitQ | null; url: string; by: string; size: Size; tone: number; /** story: leave a clear space for Instagram's own sticker, and no QR (nobody can scan their own screen) */ gap?: 'quiz' | 'link' }

const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
let fam = '', body = '';
export async function fonts(sample: string) {
  const extra = [css('--font-anek-gu'), css('--font-anek-hi')].filter(Boolean).join(', ');
  fam = [css('--font-anek'), extra, 'system-ui', 'sans-serif'].filter(Boolean).join(', ');
  body = [css('--font-inter'), extra, 'system-ui', 'sans-serif'].filter(Boolean).join(', ');
  const one = (f: string, w: number) => document.fonts.load(`${w} 40px ${f}`, sample + 'Aa0₹અक');
  await Promise.all([css('--font-anek'), css('--font-anek-gu'), css('--font-anek-hi'), css('--font-inter')].filter(Boolean).flatMap((f) => [one(f, 700), one(f, 500)])).catch(() => {});
}
export const fams = () => ({ head: fam, body });
export const loadImg = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

export type Ctx = CanvasRenderingContext2D;
export function wrap(c: Ctx, text: string, w: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const t = line ? `${line} ${word}` : word;
    if (c.measureText(t).width <= w || !line) line = t;
    else { out.push(line); line = word; }
  }
  if (line) out.push(line);
  return out;
}
const round = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

export function drawQr(c: Ctx, text: string, x: number, y: number, s: number, dark: string) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), m = s / (n + 4); // two quiet modules inside the white tile
  c.fillStyle = '#fff'; round(c, x, y, s, s, 18); c.fill();
  c.fillStyle = dark;
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(x + (k + 2) * m, y + (r + 2) * m, m + 0.6, m + 0.6);
}

export async function drawPoster(cv: HTMLCanvasElement, s: Spec): Promise<{ y: number; h: number } | null> {
  const [W, H] = SIZES[s.size];
  const [c1, c2, main, deep, soft] = TONES[s.tone % TONES.length].c;
  const story = s.size === 'story';
  const text = parts(s.angle, s.lang, s.pack, s.price, s.q);
  await fonts(text.h + text.b.join(''));
  const mark = await loadImg(asset('/brand-mark.webp'));
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; // drawn aside, so a slow older drawing never shows half
  const c = tmp.getContext('2d')!;
  c.textBaseline = 'alphabetic';
  const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  const padT = story ? 250 : 64, padB = story ? 300 : 64; // Instagram covers the top and bottom of a story with its own buttons
  const X = 64, SW = W - 128, top = padT, bottom = H - padB;
  // brand row
  const bh = 76;
  if (mark) c.drawImage(mark, X, top, bh * (mark.width / mark.height), bh);
  c.fillStyle = deep; c.font = `700 38px ${fam}`; c.textAlign = 'left';
  c.fillText(SITE.name, X + 92, top + 51);
  if (s.by) { c.font = `600 30px ${body}`; c.textAlign = 'right'; let by = s.by; while (by.length > 4 && c.measureText(by).width > 420) by = by.slice(0, -2) + '…'; c.fillText(by, X + SW, top + 49); c.textAlign = 'left'; }

  // sheet
  const y0 = top + bh + 28, footH = s.size === 'square' ? 204 : 236, y1 = bottom - footH - 24; // foot below
  c.save(); c.shadowColor = 'rgba(40,20,0,.16)'; c.shadowBlur = 50; c.shadowOffsetY = 18; c.fillStyle = '#fff'; round(c, X, y0, SW, y1 - y0, 40); c.fill(); c.restore();
  c.fillStyle = deep; for (let y = y0 + 48; y < y1 - 44; y += 34) c.fillRect(X + 26, y, 22, 9); // OMR timing marks
  const ix = X + 84, iw = SW - 84 - 48;

  const hole = s.gap === 'quiz' ? 520 : s.gap === 'link' ? 190 : 0;
  const opts = s.angle === 'question' && s.q ? textOfQ(s.q, s.lang).o : null;
  const ans = s.angle === 'answer' && s.q ? { ...textOfQ(s.q, s.lang), a: 'ABCD'.indexOf(s.q.a) } : null;
  const rows = s.gap === 'quiz' ? [] : ans ? ans.o : opts ?? text.b;
  const stem = opts || ans ? (ans ?? textOfQ(s.q!, s.lang)).s : '';
  const note = ans?.q && ans.q.length <= 190 ? ans.q : '';
  const plan = (k: number) => { // sizes at scale k → total height
    const hs = (stem ? 40 : 78) * k, ss = 60 * k, rs = (stem ? 44 : 46) * k, ns = 34 * k;
    c.font = `700 ${hs}px ${fam}`; const h = wrap(c, text.h, iw);
    c.font = `600 ${ss}px ${fam}`; const st = stem ? wrap(c, stem, iw) : [];
    const bub = rs * 1.5;
    c.font = `500 ${rs}px ${fam}`; const rw = rows.map((r) => wrap(c, r, iw - bub - 26 - (stem ? 40 : 0)));
    c.font = `500 ${ns}px ${fam}`; const nt = note ? wrap(c, note, iw - 56) : [];
    const gap = 26 * k, rowH = rw.map((r) => Math.max(bub, r.length * rs * 1.28) + (stem ? 30 * k : 10 * k));
    const total = h.length * hs * 1.18 + (st.length ? 26 * k + st.length * ss * 1.28 : 0) + 40 * k + rowH.reduce((a, b) => a + b + gap, 0) + (nt.length ? nt.length * ns * 1.35 + 56 * k : 0);
    return { hs, ss, rs, ns, h, st, bub, rw, nt, gap, rowH, total };
  };
  const room = y1 - y0 - 112 - hole;
  let k = story ? 1.24 : 1.08, p = plan(k);
  while (p.total > room && k > 0.42) { k -= 0.03; p = plan(k); }
  const spare = Math.max(0, room - p.total);
  let y = y0 + 56 + spare * (stem ? 0.3 : 0.34);
  c.fillStyle = stem ? main : deep; c.font = `700 ${p.hs}px ${fam}`;
  for (const l of p.h) { y += p.hs * 1.18; c.fillText(l, ix, y - p.hs * 0.24); }
  if (p.st.length) { y += 26 * k; c.fillStyle = deep; c.font = `600 ${p.ss}px ${fam}`; for (const l of p.st) { y += p.ss * 1.28; c.fillText(l, ix, y - p.ss * 0.3); } }
  y += 40 * k + spare * 0.12;
  const gap = p.gap + (spare * 0.24) / Math.max(1, rows.length);
  p.rw.forEach((ls, i) => {
    const rh = p.rowH[i], right = ans?.a === i, r = p.bub / 2;
    if (stem) { round(c, ix, y, iw, rh, 24); c.fillStyle = right ? main : soft; c.fill(); }
    const bx = ix + (stem ? 20 : 0) + r, cy = y + rh / 2;
    c.beginPath(); c.arc(bx, cy, r - 3, 0, 7); c.lineWidth = 5;
    if (!stem) { c.fillStyle = main; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = p.rs * 0.13; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(bx - r * 0.36, cy + r * 0.02); c.lineTo(bx - r * 0.08, cy + r * 0.3); c.lineTo(bx + r * 0.4, cy - r * 0.28); c.stroke(); }
    else { c.fillStyle = '#fff'; c.fill(); c.strokeStyle = right ? '#fff' : main; c.stroke(); c.fillStyle = main; c.font = `700 ${p.rs * 0.86}px ${fam}`; c.textAlign = 'center'; c.fillText('ABCD'[i], bx, cy + p.rs * 0.3); c.textAlign = 'left'; }
    c.fillStyle = right ? '#fff' : deep; c.font = `${right ? 700 : 500} ${p.rs}px ${fam}`;
    const lh = p.rs * 1.28; let ty = cy - ((ls.length - 1) * lh) / 2 + p.rs * 0.32;
    for (const l of ls) { c.fillText(l, bx + r + 26, ty); ty += lh; }
    y += rh + gap;
  });
  if (p.nt.length) { c.fillStyle = deep; c.font = `500 ${p.ns}px ${fam}`; y += 6 * k; for (const l of p.nt) { y += p.ns * 1.35; c.fillText(l, ix + 8, y); } }

  // foot: what to do, address, QR
  const fy = bottom - footH; round(c, X, fy, SW, footH, 40); c.fillStyle = main; c.fill();
  const qs = s.gap ? 0 : footH - 44; if (qs) drawQr(c, s.url, X + SW - qs - 22, fy + 22, qs, '#111');
  const fw = SW - qs - 100;
  const cta = { gu: 'મોક ટેસ્ટ 1 ફ્રી આપો', hi: 'मॉक टेस्ट 1 फ्री दें', en: 'Take Mock Test 1 free' }[s.lang];
  let fs = 54; c.font = `700 ${fs}px ${fam}`; while (c.measureText(cta).width > fw && fs > 30) { fs -= 2; c.font = `700 ${fs}px ${fam}`; }
  c.fillStyle = '#fff'; c.fillText(cta, X + 44, fy + footH * (s.gap ? 0.36 : 0.29));
  const addr = s.url.replace(/^https?:\/\//, '').replace(/\?.*$/, '').replace(/\/$/, '');
  let as = 36; c.font = `600 ${as}px ${body}`; while (c.measureText(addr).width > fw && as > 20) { as--; c.font = `600 ${as}px ${body}`; }
  c.fillText(addr, X + 44, fy + footH * (s.gap ? 0.59 : 0.48));
  c.font = `500 ${s.gap ? 38 : 34}px ${fam}`;
  const ad = { gu: 'ખાનગી પ્રેક્ટિસ વેબસાઇટ, સરકારી નથી. #ad', hi: 'निजी प्रैक्टिस वेबसाइट, सरकारी नहीं। #ad', en: 'Private practice website, not government. #ad' }[s.lang];
  wrap(c, ad, fw).forEach((l, i) => c.fillText(l, X + 44, fy + footH * (s.gap ? 0.83 : 0.69) + i * 42));
  cv.width = W; cv.height = H; cv.getContext('2d')!.drawImage(tmp, 0, 0);
  return hole ? { y: (y1 - hole - 36) / H, h: hole / H } : null;
}
export const blobOf = (cv: HTMLCanvasElement) => new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('The image could not be made.'))), 'image/png'));
