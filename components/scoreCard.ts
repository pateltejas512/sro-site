// The picture a student posts after a group test: score, rank and a dare. Drawn in the browser, 9:16 for status and stories.
import { SITE } from '@/lib/site';
import { asset } from './I3D';
import { drawQr, fams, fonts, loadImg, wrap } from './partner/poster';
import { TONES } from './partner/tones';
import type { L3 } from '@/lib/partnerPacks';

export interface CardIn { lang: L3; title: string; by: string; name: string; score: number; n: number; rank: number; plays: number; time: string; right: boolean[]; url: string; tone: number }
const W = { rank: { gu: 'રેન્ક', hi: 'रैंक', en: 'Rank' }, of: { gu: '{p} માંથી', hi: '{p} में से', en: 'of {p}' }, dare: { gu: 'મને હરાવી બતાવો', hi: 'मुझे हराकर दिखाओ', en: 'Can you beat me?' }, how: { gu: 'ફ્રી, લૉગિન વગર', hi: 'फ्री, बिना लॉगिन', en: 'Free, no sign-in' } };
export async function drawScore(cv: HTMLCanvasElement, s: CardIn) {
  const w = 1080, h = 1920, [c1, c2, main, deep] = TONES[s.tone % TONES.length].c;
  await fonts(s.title + s.name + s.by + W.dare[s.lang] + W.how[s.lang] + W.rank[s.lang] + W.of[s.lang]);
  const { head, body } = fams(), mark = await loadImg(asset('/brand-mark.webp'));
  cv.width = w; cv.height = h; const c = cv.getContext('2d')!;
  const g = c.createLinearGradient(0, 0, w * 0.5, h); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.lineWidth = 10; c.strokeStyle = main; c.globalAlpha = 0.09; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc((i * 271) % 1180 - 40, (i * 397) % 1960, 40 + ((i * 53) % 90), 0, 7); c.stroke(); } c.globalAlpha = 1;
  if (mark) c.drawImage(mark, 72, 220, 84 * (mark.width / mark.height), 84);
  c.fillStyle = deep; c.font = `700 42px ${head}`; c.fillText(SITE.name, 176, 278);
  const box = (x: number, y: number, a: number, b: number, r: number) => { c.beginPath(); c.roundRect(x, y, a, b, r); };
  c.save(); c.shadowColor = 'rgba(40,20,0,.2)'; c.shadowBlur = 60; c.shadowOffsetY = 22; c.fillStyle = '#fff'; box(72, 350, 936, 900, 56); c.fill(); c.restore();
  c.textAlign = 'center'; c.fillStyle = main; let ts = 58; do { c.font = `700 ${ts}px ${head}`; ts -= 3; } while ((wrap(c, s.title, 820).length > 2) && ts > 34);
  const tl = wrap(c, s.title, 820).slice(0, 2); tl.forEach((v, i) => c.fillText(v, 540, 440 + i * (ts + 14)));
  let y = 440 + tl.length * (ts + 14); c.fillStyle = deep; c.font = `600 50px ${head}`; c.fillText(s.name, 540, y + 14);
  c.fillStyle = main; c.font = `700 300px ${head}`; const a = String(s.score), wa = c.measureText(a).width; c.font = `700 120px ${head}`; const b = `/${s.n}`, wb = c.measureText(b).width;
  c.textAlign = 'left'; c.font = `700 300px ${head}`; c.fillText(a, 540 - (wa + wb) / 2, y + 300); c.fillStyle = deep; c.font = `700 120px ${head}`; c.fillText(b, 540 - (wa + wb) / 2 + wa, y + 300);
  const per = 10, rows = Math.ceil(s.n / per), step = 78; // the answer sheet of this try
  s.right.forEach((r, i) => { const row = Math.floor(i / per), inRow = Math.min(per, s.n - row * per), x = 540 - ((inRow - 1) * step) / 2 + (i % per) * step, yy = y + 390 + row * step; c.beginPath(); c.arc(x, yy, 27, 0, 7); c.lineWidth = 6; c.strokeStyle = r ? main : '#cfc6bb'; c.stroke(); if (r) { c.fillStyle = main; c.fill(); } });
  y = y + 390 + rows * step + 60; c.textAlign = 'center'; c.fillStyle = deep; c.font = `700 72px ${head}`; c.fillText(`${W.rank[s.lang]} ${s.rank}`, 540, y); c.font = `500 40px ${head}`; c.fillText(`${W.of[s.lang].replace('{p}', String(s.plays))}, ${s.time}`, 540, y + 62);
  c.fillStyle = main; box(72, 1290, 936, 270, 56); c.fill(); drawQr(c, s.url, 750, 1312, 226, '#111');
  c.textAlign = 'left'; c.fillStyle = '#fff'; let ds = 68; do { c.font = `700 ${ds}px ${head}`; ds -= 2; } while (c.measureText(W.dare[s.lang]).width > 600 && ds > 36); c.fillText(W.dare[s.lang], 122, 1400);
  c.font = `600 34px ${body}`; c.fillText(s.url.replace(/^https?:\/\//, ''), 122, 1458); c.font = `500 34px ${head}`; c.fillText(W.how[s.lang], 122, 1512);
  if (s.by) { c.fillStyle = deep; c.textAlign = 'center'; c.font = `600 36px ${head}`; c.fillText(s.by, 540, 1630); }
}
