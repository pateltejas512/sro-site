// What partners can promote, in three languages. Prices come from lib/bundles.ts; every number here repeats the pack's
// own perks there — change both together. "One free mock" is the site-wide rule: Mock Test 1 of every series is free.
import { bundleById } from './bundles';
import { WA_EXAM } from './waCourse';

export type L3 = 'gu' | 'hi' | 'en';
export type T3 = Record<L3, string>;
export interface Pack { exam: string; bundle: string; short: T3; name: string; facts: Record<L3, [string, string, string]>; until: T3; date?: string; tags: string[]; tone: number }

export const PACKS: Pack[] = [
  {
    exam: 'gujarat-police-lrd', bundle: 'lrd-pack', name: 'વર્દીનો વટ 2027', tone: 0,
    short: { gu: 'ગુજરાત પોલીસ LRD', hi: 'गुजरात पुलिस LRD', en: 'Gujarat Police LRD' },
    facts: {
      gu: ['30 ફુલ મોક ટેસ્ટ, નવી GPRB પદ્ધતિ', '9 વિષય પુસ્તક, ગુજરાતીમાં', '9 જૂના પેપર, પૂરા ઉકેલ સાથે'],
      hi: ['30 फुल मॉक टेस्ट, नया GPRB पैटर्न', '9 विषय पुस्तकें, गुजराती में', '9 पुराने पेपर, पूरे हल के साथ'],
      en: ['30 full mock tests, new GPRB pattern', '9 subject books in Gujarati', '9 old papers with full solutions'],
    },
    until: { gu: '1 વર્ષ', hi: '1 साल', en: '1 year' }, tags: ['gujaratpolice', 'lrd', 'constable', 'gprb', 'lokrakshak'],
  },
  {
    exam: 'gsssb-work-assistant-class-3', bundle: 'wa-pack', name: 'Work Assistant 461', tone: 1, date: WA_EXAM.date,
    short: { gu: 'GSSSB વર્ક આસિસ્ટન્ટ', hi: 'GSSSB वर्क असिस्टेंट', en: 'GSSSB Work Assistant' },
    facts: {
      gu: ['16 ફુલ મોક ટેસ્ટ, 210 પ્રશ્નની પદ્ધતિ', '45 સિવિલ વિષય ટેસ્ટ, આકૃતિ સાથે', 'જૂના પેપર પૂરા ઉકેલ સાથે'],
      hi: ['16 फुल मॉक टेस्ट, 210 प्रश्न का पैटर्न', '45 सिविल विषय टेस्ट, चित्र के साथ', 'पुराने पेपर पूरे हल के साथ'],
      en: ['16 full mock tests, 210-question pattern', '45 civil subject tests with figures', 'Old papers with full solutions'],
    },
    until: { gu: '1 વર્ષ', hi: '1 साल', en: '1 year' }, tags: ['gsssb', 'workassistant', 'civilengineering', 'advt461'],
  },
  {
    exam: 'gsssb-cce', bundle: 'cce-pack', name: 'CCE 2.0 Selection Pack', tone: 2,
    short: { gu: 'GSSSB CCE', hi: 'GSSSB CCE', en: 'GSSSB CCE' },
    facts: {
      gu: ['15 ફુલ મોક ટેસ્ટ, 2026 ની પદ્ધતિ', '111 જૂના પેપર, પરીક્ષા જેવી સ્ક્રીન પર', '34 વિષયવાર ટેસ્ટ'],
      hi: ['15 फुल मॉक टेस्ट, 2026 का पैटर्न', '111 पुराने पेपर, असली परीक्षा जैसी स्क्रीन पर', '34 विषयवार टेस्ट'],
      en: ['15 full mock tests, 2026 pattern', '111 old papers on a real exam screen', '34 topic-wise tests'],
    },
    until: { gu: '1 વર્ષ', hi: '1 साल', en: '1 year' }, tags: ['gsssb', 'cce', 'ccegujarat', 'gsssbcce'],
  },
  {
    exam: 'guvnl-vidyut-sahayak-je', bundle: 'vsje-combo', name: 'MGVCL JE Tier 1 + Tier 2', tone: 3,
    short: { gu: 'વિદ્યુત સહાયક JE', hi: 'विद्युत सहायक JE', en: 'Vidyut Sahayak JE' },
    facts: {
      gu: ['20 ફુલ મોક ટેસ્ટ: ટિયર 1 અને ટિયર 2', 'GETCO, MGVCL, UGVCL, DGVCL ના જૂના પેપર', 'દાખલા પગલાંવાર ઉકેલેલા'],
      hi: ['20 फुल मॉक टेस्ट: टियर 1 और टियर 2', 'GETCO, MGVCL, UGVCL, DGVCL के पुराने पेपर', 'सवाल कदम-दर-कदम हल किए हुए'],
      en: ['20 full mock tests: Tier 1 and Tier 2', 'Old GETCO, MGVCL, UGVCL, DGVCL papers', 'Numericals solved step by step'],
    },
    until: { gu: 'પરીક્ષા સુધી', hi: 'परीक्षा तक', en: 'till the exam' }, tags: ['mgvcl', 'vidyutsahayak', 'getco', 'electricalje'],
  },
];
export const PACK_EXAMS = PACKS.map((p) => p.exam);
export const packPrice = (p: Pack) => bundleById(p.bundle)!.price;
export const packPath = (p: Pack) => `/test-series/${p.exam}/`;
/** Whole days from today (IST) to the exam, or null when there is no date or it has passed. */
export function daysTo(p: Pack): number | null {
  if (!p.date) return null;
  const today = new Date(Date.now() + 198e5).toISOString().slice(0, 10);
  const n = Math.round((Date.parse(p.date) - Date.parse(today)) / 864e5);
  return n > 0 ? n : null;
}
