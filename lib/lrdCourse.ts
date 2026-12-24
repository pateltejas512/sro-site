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
  /** PSI papers open with the pack too (server: the pack's access also covers this exam) */
  psiExam: 'gujarat-police-psi',
  name: 'વર્દીનો વટ 2027',
  fullTarget: 30,
  freePaper: '2026-06-14-written-exam',
  freeMock: 'lrd-full-mock-test-1',
};

/** Order = order on the page. Mocks / PYQs / topic tests are filled in by the page from Studio counts. */
export const COURSE: CourseItem[] = [
  { id: 'books', icon: 'books2', status: 'live', href: '#books', title: '9 વિષય પુસ્તક: 142 પ્રકરણ, 5,700 થી વધુ પ્રશ્ન', text: 'ચિત્ર અને કોઠા સાથે સાદી સમજ, દરેક પ્રશ્નનો પૂરો ઉકેલ, શોર્ટકટ, ટેસ્ટ અને યાદ કાર્ડ. ફોન પર સીધું વાંચો.' },
  { id: 'plan', icon: 'calendar', status: 'live', href: '#plan', title: '150 દિવસનો પ્લાન, છેલ્લા 30 દિવસ ક્રૅશ કોર્સ', text: 'આજે કયું પ્રકરણ, કયો ટેસ્ટ, કયું રિવિઝન: દરેક દિવસનું કામ લખેલું છે. તમારી શરૂઆતની તારીખ નાખો અને પૂરા થયેલા દિવસ પર ટીક કરો.' },
  { id: 'mocks', icon: 'stopwatch', status: 'live', title: '30 ફુલ મોક ટેસ્ટ (2027 નવી પદ્ધતિ)', text: '200 પ્રશ્ન, 180 મિનિટ, −0.25 અને વિકલ્પ E — GPRB ની સત્તાવાર પદ્ધતિ મુજબ. ભાગ A અને ભાગ B ના વિષય અને ગુણ બરાબર પરીક્ષા જેવા; દરેક મોકમાં 2025-2026 ના પેપર જેવી નવી સ્ટાઇલના પ્રશ્ન.' },
  { id: 'pyq', icon: 'books', status: 'live', title: 'LRD ના બધા જૂના પેપર, સંપૂર્ણ ઉકેલ સાથે', text: '2012 થી 2026 સુધીના 7 પેપર, સત્તાવાર ફાઇનલ આન્સર કી મુજબ. દરેક પ્રશ્નનો ગુજરાતીમાં વિગતવાર ઉકેલ અને રીયલ એક્ઝામ મોડ.' },
  { id: 'solutions', icon: 'bulb', status: 'live', title: 'દરેક પ્રશ્નનો પ્રીમિયમ ઉકેલ', text: 'ગણિત-રીઝનિંગમાં પગલાવાર રીત, GK માં આખો કન્સેપ્ટ, અને દરેક પ્રશ્ન નીચે “આ પણ પૂછાઈ શકે” — એ જ ટોપિકના 4-5 સંભવિત પ્રશ્ન જવાબ સાથે.' },
  { id: 'parts', icon: 'scales', status: 'live', title: 'ભાગ A / ભાગ B 40% ચેક અને કટ-ઓફ', text: 'દરેક મોકના પરિણામમાં બંને ભાગમાં અલગ 40% આવ્યા કે નહીં, છેલ્લા કટ-ઓફ સામે તમારો સ્કોર અને રેન્ક — તરત ખબર પડે કે ક્યાં સુધારવું.' },
  { id: 'report', icon: 'chart-up', status: 'live', title: 'નબળા ટોપિકનો રિપોર્ટ', text: 'દરેક ટેસ્ટ પછી વિષય અને પ્રકરણ મુજબ ક્યાં ગુણ ગયા તે દેખાય.' },
  { id: 'psi', icon: 'police', status: 'live', title: 'Gujarat Police PSI ના જૂના પેપર, ઉકેલ સાથે', text: 'PSI પેપર 1 અને PSI Mains 2022 (સામાન્ય જ્ઞાન, ગુજરાતી) ના પ્રશ્ન પણ આ જ પેકમાં. રીઝનિંગ, ગણિત, બંધારણ અને સામાન્ય જ્ઞાનની વધારાની પ્રેક્ટિસ, સંપૂર્ણ ઉકેલ અને રીયલ એક્ઝામ મોડ સાથે.' },
  { id: 'topic', icon: 'target', status: 'soon', title: 'વિષયવાર ટેસ્ટ', text: 'રીઝનિંગ-DI, ગણિત, ગુજરાતી ગદ્યાર્થગ્રહણ, બંધારણ, ઇતિહાસ-સાંસ્કૃતિક વારસો, ભૂગોળ, વિજ્ઞાન-ટેકનોલોજી અને વર્તમાન પ્રવાહ — દરેક વિષયના અલગ ટેસ્ટ.' },
  { id: 'chapter', icon: 'bullseye', status: 'soon', title: 'ટોપિકવાર ટેસ્ટ', text: 'દરેક પ્રકરણના નાના ટેસ્ટ (જેમ કે ટકાવારી, સંબંધ, મૂળભૂત ફરજો, ગુજરાતની નદીઓ) — એક-એક ટોપિક પાકો કરવા.' },
  { id: 'pyqtopic', icon: 'books2', status: 'soon', title: 'જૂના પેપરના ટોપિકવાર PYQ ટેસ્ટ', text: '2012 થી 2026 ના LRD પેપરના પ્રશ્ન ટોપિક મુજબ ગોઠવેલા — કયો ટોપિક વારંવાર પૂછાય છે તે પ્રેક્ટિસથી જ સમજાય.' },
  { id: 'sectional', icon: 'clipboard', status: 'soon', title: 'ભાગ A અને ભાગ B સેક્શનલ ટેસ્ટ', text: 'ભાગ A (80 ગુણ) અને ભાગ B (120 ગુણ) ના અલગ ટેસ્ટ — 40% ક્વોલિફાઇંગ ગુણની ખાસ પ્રેક્ટિસ.' },
  { id: 'weak', icon: 'repeat', status: 'soon', title: 'નબળા ટોપિકનો ઓટો ટેસ્ટ', text: 'દરેક મોક પછી જે ટોપિકમાં ભૂલ થઈ, તેના જ પ્રશ્નોનો તમારા માટે ખાસ ટેસ્ટ આપોઆપ બને.' },
  { id: 'notes', icon: 'memo', status: 'soon', title: 'ટોપિકવાર રિવિઝન નોટ્સ (PDF)', text: 'દરેક ટોપિકની ટૂંકી ગુજરાતી નોટ્સ સાઇટ પર અને PDF માં — છેલ્લા દિવસોમાં ઝડપી રિવિઝન માટે.' },
  { id: 'ca', icon: 'newspaper', status: 'soon', title: 'દર અઠવાડિયે કરંટ અફેર્સ PDF + ટેસ્ટ', text: 'દર અઠવાડિયે ગુજરાત અને ભારતના મહત્ત્વના બનાવ, સાથે ટેસ્ટ. પરીક્ષામાં વર્તમાન પ્રવાહના લગભગ 40% પ્રશ્ન ગુજરાતના હોય છે.' },
  { id: 'otherpyq', icon: 'books2', status: 'soon', title: 'CCE અને બીજી પરીક્ષાના PYQ', text: 'GSSSB CCE અને બીજી પરીક્ષાના એવા જૂના પ્રશ્ન જે LRD ના અભ્યાસક્રમમાં આવે છે, ઉકેલ સાથે.' },
  { id: 'mahamock', icon: 'trophy', status: 'soon', free: true, title: 'દર રવિવારે ફ્રી મહામોક', text: 'આખા ગુજરાતના વિદ્યાર્થીઓ સાથે એક જ સમયે પરીક્ષા અને રેન્ક — બધા માટે ફ્રી.' },
  { id: 'physical', icon: 'muscle', status: 'soon', free: true, title: 'ફ્રી શારીરિક કસોટી ગાઇડ (PDF)', text: 'દોડની તૈયારી, સમય અને નિયમ — લેખિત પહેલાં શારીરિક કસોટી આવે છે, એટલે તેની પૂરી ગાઇડ બધા માટે ફ્રી.' },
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
  { q: 'કોર્સની કિંમત કેટલી છે?', a: '1 વર્ષના ₹799, એક જ વારની ચુકવણી. લોન્ચ ઑફરમાં પહેલા 100 વિદ્યાર્થીને ₹349 માં મળે છે; ચુકવણી પહેલાં સ્ક્રીન પર છેલ્લી રકમ દેખાય છે.' },
  { q: 'પરીક્ષાને ઓછો સમય બાકી હોય તો?', a: '150 દિવસના પ્લાનના છેલ્લા 30 દિવસ ક્રૅશ કોર્સ છે: 22 ફુલ મોક અને બધાં પ્રકરણનું “એક નજરમાં” રિવિઝન. સીધા દિવસ 121 થી શરૂ કરી શકાય.' },
  { q: 'વર્દીનો વટ 2027 પેકમાં શું મળે છે?', a: '9 વિષય પુસ્તક (142 પ્રકરણ, 5,700 થી વધુ પ્રશ્ન), 150 દિવસનો રોજનો પ્લાન, 30 ફુલ મોક ટેસ્ટ (2027 ની નવી GPRB પદ્ધતિ: 200 પ્રશ્ન, 180 મિનિટ, −0.25 અને વિકલ્પ E), LRD ના 2012 થી 2026 સુધીના બધા જૂના પેપર અને Gujarat Police PSI ના 2025 અને 2026 ના પેપર સંપૂર્ણ ગુજરાતી ઉકેલ સાથે, દરેક પરિણામમાં ભાગ A / ભાગ B 40% ચેક અને રેન્ક. વિષયવાર ટેસ્ટ, ટોપિકવાર ટેસ્ટ, જૂના પેપરના ટોપિકવાર PYQ ટેસ્ટ, ભાગ A / ભાગ B સેક્શનલ ટેસ્ટ, રિવિઝન નોટ્સ PDF, દર અઠવાડિયે કરંટ અફેર્સ અને CCE જેવી બીજી પરીક્ષાના PYQ જેમ તૈયાર થાય તેમ આ જ પેકમાં વધારાના પૈસા વગર ઉમેરાશે.' },
  { q: 'અત્યારે કેટલા મોક ટેસ્ટ ખુલ્લા છે?', a: 'પેજ પર દરેક મોક સામે “ખુલ્લો” કે “ટૂંક સમયમાં” લખ્યું છે. નવા મોક દર અઠવાડિયે ઉમેરાય છે અને ખરીદનારને આપોઆપ ખુલી જાય છે — ફરી ચુકવણી નથી.' },
  { q: 'LRD 2027 ની પરીક્ષા પદ્ધતિ શું છે?', a: 'લેખિત પરીક્ષા OMR આધારિત, 200 પ્રશ્ન, 200 ગુણ, 3 કલાક. ભાગ A (80 ગુણ): રીઝનિંગ-ડેટા ઇન્ટરપ્રિટેશન 30, ગણિત 30, ગુજરાતી ગદ્યાર્થગ્રહણ 20. ભાગ B (120 ગુણ): બંધારણ 30, વર્તમાન પ્રવાહ-વિજ્ઞાન-સામાન્ય જ્ઞાન 40, ઇતિહાસ-સાંસ્કૃતિક વારસો-ભૂગોળ 50. ખોટો જવાબ, કોરો પ્રશ્ન કે એકથી વધુ વિકલ્પ પર 0.25 ગુણ કપાય; જવાબ ન આવડે તો વિકલ્પ E પસંદ કરવાથી 0. દરેક ભાગમાં ઓછામાં ઓછા 40% ગુણ ફરજિયાત. સત્તાવાર જાહેરાત જરૂર તપાસો.' },
  { q: 'ટેસ્ટ અને ઉકેલ ગુજરાતીમાં છે?', a: 'હા. LRD નું પેપર ગુજરાતીમાં આવે છે, એટલે દરેક પ્રશ્ન અને દરેક ઉકેલ પૂરેપૂરા ગુજરાતીમાં છે.' },
  { q: 'ખરીદતા પહેલાં ક્વોલિટી જોઈ શકાય?', a: 'હા. મોક ટેસ્ટ 1 આખો ફ્રી છે (200 પ્રશ્ન, પરિણામ, રેન્ક અને ઉકેલ), અને LRD 14 જૂન 2026 નું પેપર સંપૂર્ણ ઉકેલ સાથે ફ્રી છે. બીજા જૂના પેપરના પ્રશ્ન પણ ફ્રીમાં વાંચી શકો છો.' },
  { q: 'પેમેન્ટ કેવી રીતે કરવું અને ક્યારે ખુલે?', a: 'Google થી સાઇન ઇન કરો, કોઈ પણ UPI એપ (અથવા કાર્ડ / નેટ બેંકિંગ) થી ચૂકવો — પેક તરત તમારા એકાઉન્ટ પર ખુલી જાય અને ઈમેલ પર રસીદ આવે. એક વખતની ચુકવણી, 1 વર્ષ માટે, ઓટો-રીન્યુઅલ નહીં.' },
  { q: 'રિફંડ મળે?', a: 'ના, ખરીદી પછી રિફંડ નથી. એટલે પહેલાં ફ્રી મોક ટેસ્ટ 1 અને ફ્રી પેપર જરૂર જુઓ.' },
];

/** English copy for Google searches in English ("gujarat police lrd mock test 2027"): visible on the page and in FAQ schema. */
export const LRD_EN = {
  h: 'Gujarat Police LRD Mock Test 2027 – complete course in Gujarati',
  p: [
    'Vardino Vat 2027 is a Gujarat Police LRD (Lokrakshak) constable mock test series for the GPRB 2026-27 recruitment. Every full mock follows the official written exam pattern: 200 objective questions, 200 marks and 3 hours, with Part A (Reasoning & Data Interpretation 30, Quantitative Aptitude 30, Comprehension in Gujarati 20) and Part B (Constitution 30, Current Affairs, Science & Technology and General Knowledge 40, History, Cultural Heritage and Geography of Gujarat and India 50).',
    'Marking works like the real paper: −0.25 for a wrong answer, a blank or more than one option, and 0 when you choose option E (Not attempted). You need at least 40% in Part A and in Part B separately, and the result of every mock shows both parts, your rank and the last cut-off.',
    'The pack has 30 full-length LRD mock tests and all Gujarat Police LRD previous year papers from 2012 to 2026, plus the Gujarat Police PSI Paper 1 of 2025 and 2026, with detailed Gujarati solutions, 9 subject books with 142 chapters to read on the phone, and a day-by-day 150-day study plan whose last 30 days are a crash course. Subject-wise, topic-wise, PYQ topic-wise and Part A / Part B sectional tests, revision notes PDF, weekly current affairs with a test, and PYQs of other exams such as GSSSB CCE are added free as they are ready. Mock Test 1 and the LRD 14 June 2026 paper are free.',
  ],
  faqs: [
    { q: 'Is there a free Gujarat Police LRD mock test?', a: 'Yes. LRD Full Mock Test 1 (2027 pattern, 200 questions, 180 minutes) is free with result, rank and Gujarati solutions, and the LRD 14 June 2026 paper is free with full solutions.' },
    { q: 'What is the Gujarat Police LRD exam pattern 2027?', a: 'A 200-mark OMR written test of 3 hours: Part A 80 marks (Reasoning & DI 30, Quantitative Aptitude 30, Gujarati comprehension 20) and Part B 120 marks (Constitution 30, Current Affairs, Science & Technology and GK 40, History, Cultural Heritage and Geography 50). −0.25 for a wrong or blank answer, 0 for option E, and at least 40% in each part. Always confirm in the official GPRB advertisement.' },
    { q: 'Are Gujarat Police LRD previous year papers available with solutions?', a: 'Yes. The 2012, 2015, 2016, 2019, 2022, 2025 and 2026 LRD written papers are on the site with answers matched to the official final keys and detailed Gujarati solutions. The 2026 paper is free; the others open with the pack.' },
    { q: 'How much is the Gujarat Police LRD test series?', a: '₹799 for 1 year, a one-time UPI payment with no auto-renewal. Launch offer: the first 100 students pay ₹349. It opens every LRD mock test and every previous year paper solution, and new tests are added free.' },
    { q: 'Is the Gujarat Police LRD mock test in Gujarati or English?', a: 'In Gujarati. The GPRB LRD written papers of 2025 and 2026 were in Gujarati, so every question and solution of this series is in Gujarati.' },
  ],
};
