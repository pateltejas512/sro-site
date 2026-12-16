// વર્દીનો વટ 2027 — Gujarat Police LRD course: what is inside and what is live (components/LrdLanding.tsx).
//
// Tests are counted from SRO Studio at build time (lib/bundles.ts SERIES 'gujarat-police-lrd'), so a new mock or
// topic test published in Studio shows as live on the next build with no code change. Everything else is listed
// here: switch `status` to 'live' and give `href` when a feature opens.

export type CourseStatus = 'live' | 'soon' | 'examday';

export interface CourseItem {
  id: string;
  /** 3D icon name (public/i3d) */
  icon: string;
  title: string;
  text: string;
  status: CourseStatus;
  href?: string;
  /** free for everyone, not only pack owners */
  free?: boolean;
}

export const LRD = {
  exam: 'gujarat-police-lrd',
  name: 'વર્દીનો વટ 2027',
  fullTarget: 30,
  freePaper: '2026-06-14-written-exam',
  freeMock: 'lrd-full-mock-test-1',
};

/** Order = order on the page. Mocks / PYQs / topic tests are filled in by the page from Studio counts. */
export const COURSE: CourseItem[] = [
  { id: 'mocks', icon: 'stopwatch', status: 'live', title: '30 ફુલ મોક ટેસ્ટ (2027 નવી પદ્ધતિ)', text: '200 પ્રશ્ન, 180 મિનિટ, −0.25 અને વિકલ્પ E — GPRB ની સત્તાવાર પદ્ધતિ મુજબ. ભાગ A અને ભાગ B ના વિષય અને ગુણ બરાબર પરીક્ષા જેવા; દરેક મોકમાં 2025-2026 ના પેપર જેવી નવી સ્ટાઇલના પ્રશ્ન.' },
  { id: 'pyq', icon: 'books', status: 'live', title: 'LRD ના બધા જૂના પેપર, સંપૂર્ણ ઉકેલ સાથે', text: '2012 થી 2026 સુધીના 7 પેપર, સત્તાવાર ફાઇનલ આન્સર કી મુજબ. દરેક પ્રશ્નનો ગુજરાતીમાં વિગતવાર ઉકેલ અને રીયલ એક્ઝામ મોડ.' },
  { id: 'solutions', icon: 'bulb', status: 'live', title: 'દરેક પ્રશ્નનો પ્રીમિયમ ઉકેલ', text: 'ગણિત-રીઝનિંગમાં પગલાવાર રીત, GK માં આખો કન્સેપ્ટ, અને દરેક પ્રશ્ન નીચે “આ પણ પૂછાઈ શકે” — એ જ ટોપિકના 4-5 સંભવિત પ્રશ્ન જવાબ સાથે.' },
  { id: 'parts', icon: 'scales', status: 'live', title: 'ભાગ A / ભાગ B 40% ચેક અને કટ-ઓફ', text: 'દરેક મોકના પરિણામમાં બંને ભાગમાં અલગ 40% આવ્યા કે નહીં, છેલ્લા કટ-ઓફ સામે તમારો સ્કોર અને રેન્ક — તરત ખબર પડે કે ક્યાં સુધારવું.' },
  { id: 'report', icon: 'chart-up', status: 'live', title: 'નબળા ટોપિકનો રિપોર્ટ', text: 'દરેક ટેસ્ટ પછી વિષય અને પ્રકરણ મુજબ ક્યાં ગુણ ગયા તે દેખાય.' },
  { id: 'topic', icon: 'target', status: 'soon', title: 'વિષયવાર અને ટોપિકવાર ટેસ્ટ', text: 'રીઝનિંગ, ગણિત, ગુજરાતી, બંધારણ, ઇતિહાસ, ભૂગોળ, વિજ્ઞાન અને વર્તમાન પ્રવાહ — એક-એક ટોપિક પાકો કરવા નાના ટેસ્ટ.' },
  { id: 'weak', icon: 'bullseye', status: 'soon', title: 'નબળા ટોપિકનો ઓટો ટેસ્ટ', text: 'દરેક મોક પછી જે ટોપિકમાં ભૂલ થઈ, તેના જ પ્રશ્નોનો તમારા માટે ખાસ ટેસ્ટ આપોઆપ બને.' },
  { id: 'plan', icon: 'calendar', status: 'soon', title: '150 દિવસનો સ્ટડી પ્લાન', text: 'પરીક્ષાની તારીખ મુજબ રોજનું ટાઇમટેબલ: આજે કયો ટોપિક વાંચવો, કયો ટેસ્ટ આપવો અને ક્યારે રિવિઝન કરવું.' },
  { id: 'notes', icon: 'memo', status: 'soon', title: 'ટોપિકવાર રિવિઝન નોટ્સ', text: 'દરેક ટોપિકની એક પાનાની ગુજરાતી નોટ્સ — છેલ્લા દિવસોમાં ઝડપી રિવિઝન માટે.' },
  { id: 'ca', icon: 'newspaper', status: 'soon', title: 'માસિક કરંટ અફેર્સ મેગેઝિન + ટેસ્ટ', text: 'દર મહિને ગુજરાત અને ભારતના મહત્ત્વના બનાવ, સાથે 50 પ્રશ્નનો ટેસ્ટ. પરીક્ષામાં વર્તમાન પ્રવાહના લગભગ 40% પ્રશ્ન ગુજરાતના હોય છે.' },
  { id: 'mahamock', icon: 'trophy', status: 'soon', free: true, title: 'દર રવિવારે ફ્રી મહામોક', text: 'આખા ગુજરાતના વિદ્યાર્થીઓ સાથે એક જ સમયે પરીક્ષા અને રેન્ક — બધા માટે ફ્રી.' },
  { id: 'physical', icon: 'muscle', status: 'soon', free: true, title: 'ફ્રી શારીરિક કસોટી ગાઇડ', text: 'દોડની તૈયારી, સમય અને નિયમ — લેખિત પહેલાં શારીરિક કસોટી આવે છે, એટલે તેની પૂરી ગાઇડ બધા માટે ફ્રી.' },
  { id: 'refer', icon: 'handshake', status: 'soon', title: 'મિત્રને જોડો, ઇનામ મેળવો', text: 'તમારી લિંકથી મિત્રો જોડાય તો તમને ઇનામ.' },
  { id: 'hit', icon: 'medal', status: 'examday', free: true, title: 'પરીક્ષા પછી આન્સર કી અને હિટ-રિપોર્ટ', text: 'પરીક્ષાના દિવસે જવાબો, અને અમારા કોર્સમાંથી કેટલા પ્રશ્ન કે ટોપિક પરીક્ષામાં આવ્યા તેનો ખુલ્લો રિપોર્ટ.' },
];

/** GPRB 2026-27 advertisement (GPRB/202627/1): written test, OMR, 200 marks, 3 hours. */
export const LRD_PATTERN: { part: 'A' | 'B'; subject: string; marks: number }[] = [
  { part: 'A', subject: 'તાર્કિક કસોટી અને ડેટા ઇન્ટરપ્રિટેશન (Reasoning & DI)', marks: 30 },
  { part: 'A', subject: 'ગાણિતિક કસોટી (Quantitative Aptitude)', marks: 30 },
  { part: 'A', subject: 'ગુજરાતી ભાષામાં ગદ્યાર્થગ્રહણ (Comprehension)', marks: 20 },
  { part: 'B', subject: 'ભારતનું બંધારણ (Constitution)', marks: 30 },
  { part: 'B', subject: 'વર્તમાન પ્રવાહ, વિજ્ઞાન-ટેકનોલોજી અને સામાન્ય જ્ઞાન', marks: 40 },
  { part: 'B', subject: 'ગુજરાત અને ભારતનો ઇતિહાસ, સાંસ્કૃતિક વારસો અને ભૂગોળ', marks: 50 },
];

export const LRD_FAQ: { q: string; a: string }[] = [
  { q: 'વર્દીનો વટ 2027 પેકમાં શું મળે છે?', a: '30 ફુલ મોક ટેસ્ટ (2027 ની નવી GPRB પદ્ધતિ: 200 પ્રશ્ન, 180 મિનિટ, −0.25 અને વિકલ્પ E), LRD ના 2012 થી 2026 સુધીના બધા જૂના પેપર સંપૂર્ણ ગુજરાતી ઉકેલ સાથે, દરેક પરિણામમાં ભાગ A / ભાગ B 40% ચેક અને રેન્ક. વિષયવાર ટેસ્ટ, 150 દિવસનો પ્લાન, રિવિઝન નોટ્સ અને માસિક કરંટ અફેર્સ ટેસ્ટ જેમ તૈયાર થાય તેમ આ જ પેકમાં વધારાના પૈસા વગર ઉમેરાશે.' },
  { q: 'અત્યારે કેટલા મોક ટેસ્ટ ખુલ્લા છે?', a: 'પેજ પર દરેક મોક સામે “ખુલ્લો” કે “ટૂંક સમયમાં” લખ્યું છે. નવા મોક દર અઠવાડિયે ઉમેરાય છે અને ખરીદનારને આપોઆપ ખુલી જાય છે — ફરી ચુકવણી નથી.' },
  { q: 'LRD 2027 ની પરીક્ષા પદ્ધતિ શું છે?', a: 'લેખિત પરીક્ષા OMR આધારિત, 200 પ્રશ્ન, 200 ગુણ, 3 કલાક. ભાગ A (80 ગુણ): રીઝનિંગ-ડેટા ઇન્ટરપ્રિટેશન 30, ગણિત 30, ગુજરાતી ગદ્યાર્થગ્રહણ 20. ભાગ B (120 ગુણ): બંધારણ 30, વર્તમાન પ્રવાહ-વિજ્ઞાન-સામાન્ય જ્ઞાન 40, ઇતિહાસ-સાંસ્કૃતિક વારસો-ભૂગોળ 50. ખોટો જવાબ, કોરો પ્રશ્ન કે એકથી વધુ વિકલ્પ પર 0.25 ગુણ કપાય; જવાબ ન આવડે તો વિકલ્પ E પસંદ કરવાથી 0. દરેક ભાગમાં ઓછામાં ઓછા 40% ગુણ ફરજિયાત. સત્તાવાર જાહેરાત જરૂર તપાસો.' },
  { q: 'ટેસ્ટ અને ઉકેલ ગુજરાતીમાં છે?', a: 'હા. LRD નું પેપર ગુજરાતીમાં આવે છે, એટલે દરેક પ્રશ્ન અને દરેક ઉકેલ પૂરેપૂરા ગુજરાતીમાં છે.' },
  { q: 'ખરીદતા પહેલાં ક્વોલિટી જોઈ શકાય?', a: 'હા. મોક ટેસ્ટ 1 આખો ફ્રી છે (200 પ્રશ્ન, પરિણામ, રેન્ક અને ઉકેલ), અને LRD 14 જૂન 2026 નું પેપર સંપૂર્ણ ઉકેલ સાથે ફ્રી છે. બીજા જૂના પેપરના પ્રશ્ન પણ ફ્રીમાં વાંચી શકો છો.' },
  { q: 'પેમેન્ટ કેવી રીતે કરવું અને ક્યારે ખુલે?', a: 'Google થી સાઇન ઇન કરો, ₹799 કોઈ પણ UPI એપ (અથવા કાર્ડ / નેટ બેંકિંગ) થી ચૂકવો — પેક તરત તમારા એકાઉન્ટ પર ખુલી જાય અને ઈમેલ પર રસીદ આવે. એક વખતની ચુકવણી, 1 વર્ષ માટે, ઓટો-રીન્યુઅલ નહીં.' },
  { q: 'રિફંડ મળે?', a: 'ના, ખરીદી પછી રિફંડ નથી. એટલે પહેલાં ફ્રી મોક ટેસ્ટ 1 અને ફ્રી પેપર જરૂર જુઓ.' },
  { q: 'Is the Gujarat Police LRD mock test in Gujarati?', a: 'Yes. Every LRD 2027 mock test and solution is in Gujarati, in the new GPRB pattern (200 questions, 180 minutes, −0.25 with option E, Part A and Part B). Mock Test 1 is free.' },
];
