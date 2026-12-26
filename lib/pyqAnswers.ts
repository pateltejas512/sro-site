'use client';
// Answers of sold papers on question cards. The page carries no answer (lib/data.ts): when the student owns the exam
// (components/owned.ts), the answers of the cards on the page are fetched from SRO Studio, which checks the purchase,
// and written into the empty answer line of each card.
import { oneAnswer, pyqAnswers } from './api';

const known = new Map<string, string>(); // question id → "D" or "DC"
const why = new Map<string, Record<string, string>>(); // one-line reason, only for a single free answer
const asked = new Map<string, Promise<void>>();

/** Write the answer into every language pane of the card. Safe to run again. */
function show(card: HTMLElement) {
  const id = card.dataset.q || '', a = known.get(id);
  if (!a || !card.classList.contains('is-own')) return;
  card.dataset.ansl = a;
  card.querySelectorAll<HTMLElement>('[data-lang]').forEach((pane) => {
    const line = pane.querySelector<HTMLElement>('[data-al]'), text = pane.querySelector<HTMLElement>('[data-al-t]');
    if (!line || !text) return;
    const parts: Node[] = [];
    a.split('').forEach((k, n) => {
      const opt = pane.querySelector<HTMLElement>(`button.opt[data-k="${k}"]`);
      parts.push(document.createTextNode(`${n ? ' / ' : ''}${k}. `), ...Array.from(opt?.children[1]?.childNodes ?? []).map((c) => c.cloneNode(true)));
      if (card.dataset.open) opt?.classList.add('own-correct');
    });
    text.replaceChildren(...parts);
    line.classList.add('is-in');
    const q = why.get(id), reason = pane.querySelector<HTMLElement>('[data-al-q]');
    if (q && reason) { reason.textContent = q[pane.dataset.lang || ''] ?? Object.values(q)[0] ?? ''; }
  });
}
function hide(card: HTMLElement) {
  delete card.dataset.ansl;
  card.querySelectorAll('[data-al].is-in').forEach((l) => l.classList.remove('is-in'));
  card.querySelectorAll('[data-al-t],[data-al-q]').forEach((l) => l.replaceChildren());
  card.querySelectorAll('.opt.own-correct').forEach((o) => o.classList.remove('own-correct'));
}
const cardOf = (id: string) => document.querySelector<HTMLElement>(`article[data-lock][data-q="${CSS.escape(id)}"]`);
const done = (ids: string[]) => { ids.forEach((id) => { const c = cardOf(id); if (c) show(c); }); window.dispatchEvent(new Event('sro:owned')); };

let wired = false;
function wire() {
  if (wired) return;
  wired = true;
  // a language pane that was loaded just now has an empty answer line
  window.addEventListener('sro:pane', (e) => { const c = cardOf((e as CustomEvent<string>).detail); if (c?.dataset.ansl) show(c); });
}
/** Formulas in the options are typeset a moment later (components/Tex.tsx): copy them again then. */
const again = (ids: string[]) => { (window as unknown as { __sroKatex?: Promise<unknown> }).__sroKatex?.then(() => setTimeout(() => ids.forEach((id) => { const c = cardOf(id); if (c) show(c); }), 60)); };

const SIZE = 100; // questions per request
/** Fetch and show the answers of these cards (all owned). free = the one question a visitor may see without buying. */
export function loadAnswers(cards: HTMLElement[], free = ''): void {
  wire();
  const need: [string, string][] = [];
  for (const c of cards) {
    const id = c.dataset.q || '';
    if (known.has(id)) { if (!c.dataset.ansl) { show(c); again([id]); } continue; }
    if (!id || asked.has(id)) continue;
    if (id === free) {
      asked.set(id, oneAnswer(id).then(({ data }) => { if (data) { known.set(id, data.a); why.set(id, data.q || {}); done([id]); again([id]); } else asked.delete(id); }));
    } else if (c.dataset.p) need.push([c.dataset.p, id]);
  }
  for (let i = 0; i < need.length; i += SIZE) {
    const part = need.slice(i, i + SIZE), ids = part.map(([, id]) => id), want: Record<string, string[]> = {};
    part.forEach(([p, id]) => (want[p] ??= []).push(id));
    const job = pyqAnswers(want).then((items) => {
      if (!items) { ids.forEach((id) => asked.delete(id)); return; } // no connection: asked again on the next tap
      Object.entries(items).forEach(([id, a]) => known.set(id, a));
      done(ids); again(ids);
    });
    ids.forEach((id) => asked.set(id, job));
  }
}
/** The answer of one owned card, waiting for it when it is still on its way. '' = could not be loaded. */
export async function answerOf(card: HTMLElement): Promise<string> {
  const id = card.dataset.q || '';
  if (!known.has(id)) { if (!asked.has(id)) loadAnswers([card]); await asked.get(id); }
  return card.dataset.ansl || '';
}
export const dropAnswer = hide;
