// Ready-to-post words for partners. Rules: only facts of the pack, no promise of selection or marks, no made-up urgency,
// and every post that earns money says so (ASCI influencer rules: a paid or commission link must be disclosed).
import { daysTo, type L3, type Pack } from '@/lib/partnerPacks';

export type Angle = 'question' | 'answer' | 'free' | 'offer' | 'doubt' | 'remind' | 'count';
export type Where = 'whatsapp' | 'telegram' | 'instagram' | 'youtube' | 'other';
export interface KitQ { id: string; u: string; a: 'A' | 'B' | 'C' | 'D'; from: string; t: Partial<Record<L3, { s: string; o: string[]; q: string }>> }

export const ANGLES: { key: Angle; name: Record<L3, string>; why: Record<L3, string> }[] = [
  { key: 'question', name: { en: 'Question', hi: 'सवाल', gu: 'પ્રશ્ન' }, why: { en: 'A real exam question. People reply and share it.', hi: 'असली परीक्षा का सवाल। लोग जवाब देते और शेयर करते हैं।', gu: 'સાચી પરીક્ષાનો પ્રશ્ન. લોકો જવાબ આપે અને શેર કરે.' } },
  { key: 'answer', name: { en: 'Answer', hi: 'जवाब', gu: 'જવાબ' }, why: { en: 'Post a few hours after the question.', hi: 'सवाल के कुछ घंटे बाद डालें।', gu: 'પ્રશ્ન પછી થોડા કલાકે મૂકો.' } },
  { key: 'free', name: { en: 'Free mock', hi: 'फ्री मॉक', gu: 'ફ્રી મોક' }, why: { en: 'Mock Test 1 is free. The easiest first step.', hi: 'मॉक टेस्ट 1 फ्री है। सबसे आसान पहला कदम।', gu: 'મોક ટેસ્ટ 1 ફ્રી છે. સૌથી સહેલું પહેલું પગલું.' } },
  { key: 'offer', name: { en: 'What is inside', hi: 'पैक में क्या है', gu: 'પેકમાં શું છે' }, why: { en: 'For people who already tried a test.', hi: 'जिन्होंने टेस्ट दे दिया, उनके लिए।', gu: 'જેમણે ટેસ્ટ આપી દીધી, તેમના માટે.' } },
  { key: 'doubt', name: { en: 'Doubts', hi: 'सवाल-जवाब', gu: 'શંકા-સમાધાન' }, why: { en: 'Answers what stops people at the price.', hi: 'कीमत पर जो बातें रोकती हैं, उनके जवाब।', gu: 'કિંમત જોઈને જે વાત રોકે છે, તેનો જવાબ.' } },
  { key: 'remind', name: { en: 'Reminder', hi: 'याद दिलाना', gu: 'યાદ અપાવો' }, why: { en: 'For those who reached payment and left.', hi: 'जो पेमेंट तक आकर रुक गए।', gu: 'જે પેમેન્ટ સુધી આવીને અટક્યા.' } },
  { key: 'count', name: { en: 'Days left', hi: 'दिन बाकी', gu: 'દિવસ બાકી' }, why: { en: 'Only when the exam date is official.', hi: 'सिर्फ जब परीक्षा की तारीख आधिकारिक हो।', gu: 'પરીક્ષાની તારીખ સત્તાવાર હોય ત્યારે જ.' } },
];

const AD: Record<L3, string> = {
  en: '#ad Partner link: I earn a commission if you buy.',
  hi: '#ad पार्टनर लिंक: आप खरीदेंगे तो मुझे कमीशन मिलेगा।',
  gu: '#ad પાર્ટનર લિંક: તમે ખરીદશો તો મને કમિશન મળશે.',
};
const K = ['A', 'B', 'C', 'D'] as const;
export const textOfQ = (q: KitQ, l: L3) => q.t[l] ?? q.t.gu ?? q.t.en ?? q.t.hi!;

/** now = what a buyer pays today; a launch price also names its seats and the price after them, so an old post never lies. */
export interface Price { now: number; then?: number; seats?: number }
const deal = (x: Price, l: L3) => (x.then ? [{ en: `₹${x.now} for the first ${x.seats} students, then ₹${x.then}.`, hi: `पहले ${x.seats} छात्रों के लिए ₹${x.now}, फिर ₹${x.then}।`, gu: `પહેલા ${x.seats} વિદ્યાર્થી માટે ₹${x.now}, પછી ₹${x.then}.` }[l]] : []);

/** Title, body lines and call to action of one post. */
export function parts(angle: Angle, l: L3, p: Pack, price: Price, q: KitQ | null): { h: string; b: string[]; c: string } {
  const e = p.short[l], f = p.facts[l], d = daysTo(p);
  const S: Record<Angle, () => { h: string; b: string[]; c: string }> = {
    question: () => { const t = q ? textOfQ(q, l) : null; return {
      h: { en: `${e}: question of the day`, hi: `${e}: आज का सवाल`, gu: `${e}: આજનો પ્રશ્ન` }[l],
      b: t ? [t.s, ...t.o.map((o, i) => `${K[i]}. ${o}`)] : [],
      c: { en: 'Send your answer below. Try the free mock test here:', hi: 'अपना जवाब नीचे लिखें। फ्री मॉक टेस्ट यहाँ दें:', gu: 'તમારો જવાબ નીચે લખો. ફ્રી મોક ટેસ્ટ અહીં આપો:' }[l] }; },
    answer: () => { const t = q ? textOfQ(q, l) : null; return {
      h: { en: `${e}: today's answer`, hi: `${e}: आज का जवाब`, gu: `${e}: આજનો જવાબ` }[l],
      b: t && q ? [t.s, `${{ en: 'Answer', hi: 'जवाब', gu: 'જવાબ' }[l]}: ${q.a}. ${t.o[K.indexOf(q.a)]}`, ...(t.q ? [t.q] : [])] : [],
      c: { en: 'Got it right? Check yourself on a full mock test, free:', hi: 'सही था? पूरे मॉक टेस्ट पर खुद को जाँचें, फ्री में:', gu: 'સાચો હતો? આખી મોક ટેસ્ટ આપીને ચકાસો, ફ્રીમાં:' }[l] }; },
    free: () => ({
      h: { en: `${e}: full mock test, free`, hi: `${e}: पूरा मॉक टेस्ट, फ्री`, gu: `${e}: આખી મોક ટેસ્ટ, ફ્રી` }[l],
      b: { en: ['Same screen, timer and negative marking as the exam.', 'You see your score and weak topics at the end.', 'No payment. It opens in your phone browser.'], hi: ['परीक्षा जैसी स्क्रीन, टाइमर और नेगेटिव मार्किंग।', 'अंत में स्कोर और कमज़ोर टॉपिक दिखते हैं।', 'कोई पेमेंट नहीं। फ़ोन के ब्राउज़र में ही खुलता है।'], gu: ['પરીક્ષા જેવી જ સ્ક્રીન, ટાઇમર અને નેગેટિવ માર્કિંગ.', 'છેલ્લે સ્કોર અને નબળા ટૉપિક દેખાય છે.', 'કોઈ પેમેન્ટ નહીં. ફોનના બ્રાઉઝરમાં જ ખૂલે છે.'] }[l],
      c: { en: 'Start Mock Test 1:', hi: 'मॉक टेस्ट 1 शुरू करें:', gu: 'મોક ટેસ્ટ 1 શરૂ કરો:' }[l] }),
    offer: () => ({
      h: { en: `${e}: what is in the full pack`, hi: `${e}: पूरे पैक में क्या है`, gu: `${e}: આખા પેકમાં શું છે` }[l],
      b: [...f, ...(price.then ? deal(price, l) : [{ en: `Price ₹${price.now}`, hi: `कीमत ₹${price.now}`, gu: `કિંમત ₹${price.now}` }[l]])],
      c: { en: `Access: ${p.until.en}. One payment, no auto-renewal. See it first:`, hi: `एक्सेस: ${p.until.hi}। एक बार पेमेंट, अपने आप रिन्यू नहीं होता। पहले देखें:`, gu: `ઍક્સેસ: ${p.until.gu}. એક જ વાર પેમેન્ટ, આપમેળે રિન્યૂ નહીં થાય. પહેલાં જુઓ:` }[l] }),
    doubt: () => ({
      h: { en: `${e}: your questions, answered`, hi: `${e}: आपके सवालों के जवाब`, gu: `${e}: તમારા પ્રશ્નોના જવાબ` }[l],
      b: { en: [`How much? ₹${price.now}, one payment.`, ...deal(price, l), `How long does it work? ${p.until.en}.`, 'How do I pay? UPI or card.', 'Can I check it first? Yes, Mock Test 1 is free.'], hi: [`कितने का है? ₹${price.now}, एक बार पेमेंट।`, ...deal(price, l), `कब तक चलेगा? ${p.until.hi}।`, 'पेमेंट कैसे करें? UPI या कार्ड से।', 'पहले देख सकते हैं? हाँ, मॉक टेस्ट 1 फ्री है।'], gu: [`કેટલાનું છે? ₹${price.now}, એક જ વાર પેમેન્ટ.`, ...deal(price, l), `ક્યાં સુધી ચાલશે? ${p.until.gu}.`, 'પેમેન્ટ કેવી રીતે? UPI અથવા કાર્ડથી.', 'પહેલાં જોઈ શકાય? હા, મોક ટેસ્ટ 1 ફ્રી છે.'] }[l],
      c: { en: 'Ask anything else below, or look here:', hi: 'और कुछ पूछना हो तो नीचे लिखें, या यहाँ देखें:', gu: 'બીજું કંઈ પૂછવું હોય તો નીચે લખો, અથવા અહીં જુઓ:' }[l] }),
    remind: () => ({
      h: { en: `${e}: did your payment stop halfway?`, hi: `${e}: पेमेंट बीच में रुक गया था?`, gu: `${e}: પેમેન્ટ અધવચ્ચે અટકી ગયું હતું?` }[l],
      b: { en: ['Open the same link and sign in with the same Google account.', 'If one UPI app fails, try another one or a card.', 'Money cut but the pack is locked? Write to the website support, do not pay twice.'], hi: ['वही लिंक खोलें और उसी Google अकाउंट से साइन इन करें।', 'एक UPI ऐप न चले तो दूसरा ऐप या कार्ड आज़माएँ।', 'पैसे कट गए पर पैक बंद है? वेबसाइट के सपोर्ट को लिखें, दोबारा पेमेंट न करें।'], gu: ['એ જ લિંક ખોલો અને એ જ Google એકાઉન્ટથી સાઇન ઇન કરો.', 'એક UPI ઍપ ન ચાલે તો બીજી ઍપ અથવા કાર્ડ વાપરો.', 'પૈસા કપાયા પણ પેક બંધ છે? વેબસાઇટના સપોર્ટને લખો, ફરી પેમેન્ટ ન કરો.'] }[l],
      c: { en: 'Continue here:', hi: 'यहाँ से आगे बढ़ें:', gu: 'અહીંથી આગળ વધો:' }[l] }),
    count: () => ({
      h: { en: `${e}: ${d} days left`, hi: `${e}: ${d} दिन बाकी`, gu: `${e}: ${d} દિવસ બાકી` }[l],
      b: { en: ['Give one full mock test this week and note your weak topics.', 'Then revise only those topics.', 'Mock Test 1 is free.'], hi: ['इस हफ्ते एक पूरा मॉक टेस्ट दें और कमज़ोर टॉपिक लिख लें।', 'फिर सिर्फ वही टॉपिक दोहराएँ।', 'मॉक टेस्ट 1 फ्री है।'], gu: ['આ અઠવાડિયે એક આખી મોક ટેસ્ટ આપો અને નબળા ટૉપિક લખી લો.', 'પછી ફક્ત એ જ ટૉપિક ફરી વાંચો.', 'મોક ટેસ્ટ 1 ફ્રી છે.'] }[l],
      c: { en: 'Start here:', hi: 'यहाँ से शुरू करें:', gu: 'અહીંથી શરૂ કરો:' }[l] }),
  };
  return S[angle]();
}

/** The whole post for one place. Instagram captions cannot hold a working link, so they point to the bio. */
export function post(angle: Angle, where: Where, l: L3, p: Pack, price: Price, url: string, q: KitQ | null): string {
  const x = parts(angle, l, p, price, q);
  const head = where === 'whatsapp' ? `*${x.h}*` : where === 'telegram' ? `**${x.h}**` : x.h;
  const mark = angle === 'question' || angle === 'answer' || angle === 'doubt' ? '' : '✅ ';
  const body = x.b.map((s) => mark + s).join('\n');
  if (where === 'instagram') {
    const bio = { en: 'Link in bio', hi: 'लिंक बायो में', gu: 'લિંક બાયોમાં' }[l];
    return `${head}\n\n${body}\n\n${x.c.replace(/[:：]\s*$/, '')}. ${bio}.\n\n${AD[l]}\n\n${p.tags.map((t) => '#' + t).join(' ')}`;
  }
  return `${head}\n\n${body}\n\n${x.c}\n${url}\n\n${AD[l]}`;
}

export interface Beat { t: string; say: string; show: string }
/** Three short reel scripts: what to say, what to show, second by second. */
export function reels(l: L3, p: Pack, q: KitQ | null): { name: string; beats: Beat[] }[] {
  const e = p.short[l], t = q ? textOfQ(q, l) : null;
  const T = (en: string, hi: string, gu: string) => ({ en, hi, gu })[l];
  return [
    ...(t && q ? [{ name: T('One question', 'एक सवाल', 'એક પ્રશ્ન'), beats: [
      { t: '0–3 s', say: T(`${e} students, can you answer this in five seconds?`, `${e} वालो, पाँच सेकंड में जवाब दे पाओगे?`, `${e} વાળા, પાંચ સેકન્ડમાં જવાબ આપી શકશો?`), show: T('Question poster, full screen', 'सवाल का पोस्टर, पूरी स्क्रीन पर', 'પ્રશ્નનું પોસ્ટર, આખી સ્ક્રીન પર') },
      { t: '3–10 s', say: t.s, show: T('Read it, then wait three seconds', 'पढ़ें, फिर तीन सेकंड रुकें', 'વાંચો, પછી ત્રણ સેકન્ડ રોકાઓ') },
      { t: '10–17 s', say: `${T('The answer is', 'जवाब है', 'જવાબ છે')} ${q.a}: ${t.o[K.indexOf(q.a)]}.${t.q && t.q.length < 150 ? ' ' + t.q : ''}`, show: T('Answer poster', 'जवाब का पोस्टर', 'જવાબનું પોસ્ટર') },
      { t: '17–22 s', say: T('For a full mock test like this, free, open the link in my bio.', 'ऐसा पूरा मॉक टेस्ट फ्री में देने के लिए बायो का लिंक खोलो।', 'આવી આખી મોક ટેસ્ટ ફ્રીમાં આપવા બાયોની લિંક ખોલો.'), show: T('Point down, show the website', 'नीचे इशारा करें, वेबसाइट दिखाएँ', 'નીચે ઇશારો કરો, વેબસાઇટ બતાવો') },
    ] }] : []),
    { name: T('Screen recording', 'स्क्रीन रिकॉर्डिंग', 'સ્ક્રીન રેકોર્ડિંગ'), beats: [
      { t: '0–3 s', say: T(`I gave a full ${e} mock test on my phone. Look.`, `मैंने फ़ोन पर ${e} का पूरा मॉक टेस्ट दिया। देखो।`, `મેં ફોન પર ${e} ની આખી મોક ટેસ્ટ આપી. જુઓ.`), show: T('Your phone in your hand', 'हाथ में आपका फ़ोन', 'હાથમાં તમારો ફોન') },
      { t: '3–12 s', say: T('It has the same timer and negative marking as the exam.', 'इसमें परीक्षा जैसा टाइमर और नेगेटिव मार्किंग है।', 'આમાં પરીક્ષા જેવું જ ટાઇમર અને નેગેટિવ માર્કિંગ છે.'), show: T('Record the test screen, answer two questions', 'टेस्ट स्क्रीन रिकॉर्ड करें, दो सवाल हल करें', 'ટેસ્ટની સ્ક્રીન રેકોર્ડ કરો, બે પ્રશ્નના જવાબ આપો') },
      { t: '12–20 s', say: T('At the end it shows which topics are weak. This is my real score.', 'अंत में दिखता है कौन से टॉपिक कमज़ोर हैं। यह मेरा असली स्कोर है।', 'છેલ્લે બતાવે છે કે કયા ટૉપિક નબળા છે. આ મારો સાચો સ્કોર છે.'), show: T('Your own result page. Use your real score only', 'आपका अपना रिज़ल्ट। सिर्फ असली स्कोर दिखाएँ', 'તમારું પોતાનું પરિણામ. ફક્ત સાચો સ્કોર બતાવો') },
      { t: '20–25 s', say: T('Mock Test 1 is free. The link is in my bio.', 'मॉक टेस्ट 1 फ्री है। लिंक बायो में है।', 'મોક ટેસ્ટ 1 ફ્રી છે. લિંક બાયોમાં છે.'), show: T('Your bio link', 'आपका बायो लिंक', 'તમારી બાયો લિંક') },
    ] },
    { name: T('What is inside', 'पैक में क्या है', 'પેકમાં શું છે'), beats: [
      { t: '0–3 s', say: T(`Preparing for ${e}? See what is inside before you spend.`, `${e} की तैयारी? पैसे देने से पहले देखो अंदर क्या है।`, `${e} ની તૈયારી? પૈસા આપતાં પહેલાં જુઓ અંદર શું છે.`), show: T('Pack poster', 'पैक का पोस्टर', 'પેકનું પોસ્ટર') },
      { t: '3–15 s', say: p.facts[l].join('. ') + '.', show: T('Scroll the pack page slowly', 'पैक का पेज धीरे-धीरे स्क्रॉल करें', 'પેકનું પેજ ધીમે ધીમે સ્ક્રોલ કરો') },
      { t: '15–22 s', say: T('Try the free mock first. Buy only if you like it. The link is in my bio, and I earn a commission from it.', 'पहले फ्री मॉक दो। अच्छा लगे तभी लो। लिंक बायो में है, और इससे मुझे कमीशन मिलता है।', 'પહેલાં ફ્રી મોક આપો. ગમે તો જ લો. લિંક બાયોમાં છે, અને તેમાંથી મને કમિશન મળે છે.'), show: T('Your face or the free mock button', 'आपका चेहरा या फ्री मॉक बटन', 'તમારો ચહેરો અથવા ફ્રી મોક બટન') },
    ] },
  ];
}
