// Merit Check: a student's marks against the last official category cut-off of the exam.
// Used by /merit-check/<key>/ (25 questions, about 22 minutes) and by the result of every full LRD / Work Assistant paper.
// Cut-offs are copied from the board's own notice, never from another website. New result out → change the numbers, the
// date and the notice here; nothing else.
export type MeritCat = 'GEN' | 'EWS' | 'SEBC' | 'SC' | 'ST';
export type MeritSex = 'M' | 'F';
export const MERIT_CATS: { k: MeritCat; gu: string }[] = [
  { k: 'GEN', gu: 'સામાન્ય' }, { k: 'EWS', gu: 'EWS' }, { k: 'SEBC', gu: 'SEBC' }, { k: 'SC', gu: 'SC' }, { k: 'ST', gu: 'ST' },
];
export interface Merit {
  key: string; exam: string; short: string; full: number; cut: Record<MeritSex, Record<MeritCat, number>>;
  /** heading of the men's column: GSSSB prints "Common", GPRB prints "Male" */
  menLabel: string;
  notice: string; site: { name: string; url: string }; what: string; notes: string[];
  quick: { paper: string; mock?: boolean; partA: number[]; partB: number[]; perQ: number; negative: number; from: string };
  pack: string; title: string; h1: string; desc: string; lead: string; next: string;
}

export const MERITS: Merit[] = [
  {
    key: 'lrd', exam: 'gujarat-police-lrd', short: 'LRD', full: 200, menLabel: 'પુરુષ',
    // GPRB notice of 14.08.2026 (Advt GPRB/202526/1): cut-off for document verification, written exam of 14 June 2026
    cut: { M: { GEN: 125, EWS: 114.5, SEBC: 119.25, SC: 113.75, ST: 95.75 }, F: { GEN: 104.75, EWS: 80.5, SEBC: 98.5, SC: 94.5, ST: 84.5 } },
    notice: 'GPRB ની 14 ઓગસ્ટ 2026 ની સૂચના, જાહેરાત GPRB/202526/1', site: { name: 'gprb.gujarat.gov.in', url: 'https://gprb.gujarat.gov.in/' },
    what: 'દસ્તાવેજ ચકાસણી માટેનો કટ⁠-⁠ઓફ',
    notes: [
      'આ દસ્તાવેજ ચકાસણી માટે બોલાવવાનો કટ⁠-⁠ઓફ છે, આખરી પસંદગીનો નહીં. સામાન્ય કેટેગરીમાં જગ્યાના લગભગ 2 ગણા ઉમેદવાર બોલાવાયા હતા.',
      'કુલ ગુણમાં રમતવીર, વિધવા, NCC "C" વગેરેના વધારાના ગુણ પણ ગણાયા હતા.',
      'ભાગ A અને ભાગ B, બંનેમાં અલગ અલગ 40% ગુણ ફરજિયાત હતા.',
      '2027 નો કટ⁠-⁠ઓફ પેપર અને ઉમેદવાર પ્રમાણે બદલાશે.',
    ],
    quick: {
      paper: '2026-06-14-written-exam', perQ: 54, negative: 0.25, from: '14 જૂન 2026 ના અસલી LRD પેપરમાંથી',
      partA: [8, 10, 11, 22, 24, 43, 44, 64, 66, 67], partB: [85, 89, 97, 98, 102, 103, 107, 120, 128, 130, 165, 174, 187, 194, 196],
    },
    pack: 'lrd-pack', title: 'LRD Cut Off 2026 Category Wise and Free Merit Check', h1: 'LRD મેરિટ ચેક: તમે કટ⁠-⁠ઓફથી ઉપર છો કે નીચે?',
    desc: 'Gujarat Police LRD cut off 2026 for General, EWS, SEBC, SC and ST, male and female, from the GPRB notice. Answer 25 real questions free and see where you stand.',
    lead: 'છેલ્લા LRD પેપરના 25 પ્રશ્ન આપો અને તમારી કેટેગરીના સત્તાવાર કટ⁠-⁠ઓફ સાથે તમારો સ્કોર સરખાવો.',
    next: 'આખું 200 પ્રશ્નનું પેપર ફ્રી આપો',
  },
  {
    key: 'work-assistant', exam: 'gsssb-work-assistant-class-3', short: 'Work Assistant', full: 210, menLabel: 'કોમન',
    // GSSSB final result of 21/09/2026 (Advt 304/202526), Annexure-A, "CUT OFF MARKS"
    cut: { M: { GEN: 135.46859, EWS: 114.66239, SEBC: 119.74195, SC: 122.5429, ST: 100.44059 }, F: { GEN: 96.39514, EWS: 91.82916, SEBC: 88.77739, SC: 91.55429, ST: 82.68605 } },
    notice: 'GSSSB ની 21 સપ્ટેમ્બર 2026 ની પસંદગી યાદી (Annexure-A), જાહેરાત 304/202526', site: { name: 'gsssb.gujarat.gov.in', url: 'https://gsssb.gujarat.gov.in/' },
    what: 'આખરી પસંદગી યાદીનો કટ⁠-⁠ઓફ',
    notes: [
      'આ જાહેરાત 304 ની 872 ઉમેદવારની પસંદગી યાદીનો કટ⁠-⁠ઓફ છે. જાહેરાત 461 ની પરીક્ષા 21 ફેબ્રુઆરી 2027 એ છે અને તેમાં 1,663 જગ્યા છે.',
      'GSSSB "કોમન" અને "મહિલા" એમ બે કટ⁠-⁠ઓફ આપે છે. પુરુષ ઉમેદવારે કોમન જોવો.',
      'સત્તાવાર ગુણ દશાંશમાં (5 અંક સુધી) છપાય છે; અહીં બે અંક સુધી બતાવ્યા છે.',
      'જાહેરાત 461 નો કટ⁠-⁠ઓફ પેપર અને ઉમેદવાર પ્રમાણે બદલાશે.',
    ],
    quick: {
      paper: 'wa-461-mock-test-1', mock: true, perQ: 51, negative: 0.25, from: 'જાહેરાત 461 ની પેટર્નના ફ્રી મોક ટેસ્ટમાંથી',
      partA: [5, 9, 20, 36, 39, 42, 43, 50, 61, 63, 69], partB: [93, 103, 106, 119, 128, 129, 137, 146, 147, 156, 184, 187, 198, 205],
    },
    pack: 'wa-pack', title: 'GSSSB Work Assistant Cut Off 2026 and Free Merit Check', h1: 'Work Assistant મેરિટ ચેક: તમે કટ⁠-⁠ઓફથી ઉપર છો કે નીચે?',
    desc: 'GSSSB Work Assistant cut off 2026 (Advt 304) for every category, common and female, from the official select list. Answer 25 questions free and see where you stand.',
    lead: 'પાર્ટ A અને સિવિલના 25 પ્રશ્ન આપો અને છેલ્લી ભરતીના સત્તાવાર કટ⁠-⁠ઓફ સાથે તમારો સ્કોર સરખાવો.',
    next: '210 પ્રશ્નનો ફ્રી મોક ટેસ્ટ આપો',
  },
];

export const meritByKey = (k?: string) => MERITS.find((m) => m.key === k);
export const meritUrl = (m: Merit) => `/merit-check/${m.key}/`;
/** A full-length paper of the exam (not a topic test): its marks can be compared with the cut-off as they are. */
export const meritFor = (exam: string | undefined, total: number) => MERITS.find((m) => m.exam === exam && m.full === total);
/** The cut-off as marks out of `total` questions, at the same rate as in the real paper. */
export const meritLine = (m: Merit, sex: MeritSex, cat: MeritCat, total: number) => (m.cut[sex][cat] / m.full) * total;
/** Marks as students write them: 15.63, 125, 114.5 */
export const mk = (n: number) => String(Math.round(n * 100) / 100);

const KEY = 'sro:merit:who';
export type Who = { cat: MeritCat; sex: MeritSex };
/** Kept on this device only: the category is never sent to the server and never put in a shared message. */
export const readWho = (): Who | null => {
  try { const w = JSON.parse(localStorage.getItem(KEY) || 'null') as Who | null; return w && MERIT_CATS.some((c) => c.k === w.cat) && (w.sex === 'M' || w.sex === 'F') ? w : null; } catch { return null; }
};
export const saveWho = (w: Who) => { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* private window */ } };
