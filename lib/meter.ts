import { track } from './track';
// Free answers meter (practice mode on paper, chapter and topic pages):
//   not signed in → 5 answers, then "sign in" (free);
//   signed in     → 10 more answers, then the SRO Jeet offer.
// Never metered: SRO Jeet members, owners of the exam (.is-own cards) and the free sample paper of an exam
// (Practice `unmetered`), whose page promises full solutions. The same question opened again does
// not count twice. Kept on the device (localStorage): a nudge to sign in and buy, not a security boundary — the
// answers and solutions that are sold never reach the browser of a non-buyer (lib/locks.ts).
import { toast } from './local';

const KEY = 'sro:meter';
export const FREE_GUEST = 5;
export const FREE_SIGNED = 15; // 5 as a guest + 10 after signing in

const read = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const write = (ids: string[]) => { try { localStorage.setItem(KEY, JSON.stringify(ids.slice(-500))); } catch {} };

const html = () => document.documentElement.classList;
const isMember = () => html().contains('is-jeet');
const isSigned = () => html().contains('is-signed');

/** Opens the login sheet / the SRO Jeet offer through the site's global handler (components/Account.tsx). */
function open(attr: 'data-login' | 'data-checkout', value: string) {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute(attr, value);
  b.hidden = true;
  document.body.appendChild(b);
  b.click();
  b.remove();
}

/**
 * May the student see the answer of question `id` now? Counts it when yes; when no, shows the next step
 * (sign in, or the SRO Jeet offer) and returns false.
 */
export function allowAnswer(id: string, owned: boolean): boolean {
  if (owned || isMember()) return true;
  const seen = read();
  if (seen.includes(id)) return true;
  const signed = isSigned();
  const limit = signed ? FREE_SIGNED : FREE_GUEST;
  if (seen.length >= limit) {
    track('paywall', signed ? 'signed' : 'guest');
    if (!signed) open('data-login', `You have seen ${FREE_GUEST} free answers. Sign in free to see ${FREE_SIGNED - FREE_GUEST} more.`);
    else open('data-checkout', 'jeet-yr');
    return false;
  }
  seen.push(id);
  write(seen);
  const left = limit - seen.length;
  if (left <= 2) toast(left > 0 ? `${left} free ${left === 1 ? 'answer' : 'answers'} left${signed ? ' — SRO Jeet opens every answer' : ' — sign in free for 10 more'}` : signed ? 'That was your last free answer. SRO Jeet opens every answer.' : 'Last free answer. Sign in free for 10 more.');
  return true;
}
