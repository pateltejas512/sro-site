// Partner questions and answers. English on the signed-out page, the partner's own language inside the studio.
import type { L3 } from '@/lib/partnerPacks';
import { tr } from './words';

const QA: Record<L3, [string, string][]> = {
  en: [
    ['Who can become a partner?', 'Any student with a MockExam account. Sign in with Google and your partner link is ready. No form, no fee.'],
    ['What do I earn?', 'A share of every paid test series bought through your link: 20% as Starter, 30% as Elite (100+ sales), 35% as Super Elite (500+) and 45% as Legend (1,000+). Commission is worked out on the price without GST.'],
    ['When does a sale count?', 'When someone opens your link and buys within 30 days, or signs up through your link and buys within 30 days. Buying through your own link does not count. SRO Jeet plans do not earn commission.'],
    ['When can I withdraw?', 'Each sale is on hold for 7 days, then it becomes withdrawable. Withdraw any time once you have ₹500 or more. Money is sent to your UPI ID within 3 working days.'],
    ['Is TDS deducted?', 'As per income tax rules, TDS (2% with PAN, 20% without) is deducted once your commission in a financial year goes above ₹20,000. Add your PAN to keep it at 2%.'],
    ['Can I see who bought?', 'You see each buyer’s first two letters and part of their email, like “ra•••@gmail.com”. People who have not bought stay anonymous: you see how far they got, not who they are. Full emails and phone numbers are never shown.'],
    ['Why is a sale “being checked”?', 'If the buyer used the same phone or computer as you, our team looks at the sale before it unlocks. Buying for yourself does not earn commission.'],
    ['What if I change my UPI ID?', 'Withdrawals wait 24 hours after a change and you get an email, so nobody else can move your money.'],
    ['Do I have to say it is a partner link?', 'Yes. Advertising rules in India (ASCI) ask you to tell people when you earn from a link. Our ready messages, posters and videos already carry “#ad”; please keep it.'],
  ],
  hi: [
    ['पार्टनर कौन बन सकता है?', 'जिसका MockExam अकाउंट है वह हर छात्र। Google से साइन इन करें, पार्टनर लिंक तैयार है। न फ़ॉर्म, न फ़ीस।'],
    ['मुझे कितना मिलता है?', 'आपके लिंक से बिकी हर पेड टेस्ट सीरीज़ का हिस्सा: Starter 20%, Elite 30% (100+ बिक्री), Super Elite 35% (500+), Legend 45% (1,000+)। कमीशन GST हटाकर बची कीमत पर गिना जाता है।'],
    ['बिक्री कब गिनी जाती है?', 'कोई आपका लिंक खोलकर 30 दिन में खरीदे, या आपके लिंक से अकाउंट बनाकर 30 दिन में खरीदे। अपने ही लिंक से खरीदना नहीं गिना जाता। SRO Jeet प्लान पर कमीशन नहीं है।'],
    ['पैसे कब निकाल सकता हूँ?', 'हर बिक्री 7 दिन रुकती है, फिर निकाली जा सकती है। ₹500 या ज़्यादा होने पर कभी भी निकालें। पैसा 3 कामकाजी दिनों में आपके UPI पर आता है।'],
    ['क्या TDS कटता है?', 'आयकर नियम के अनुसार, एक वित्तीय वर्ष में कमीशन ₹20,000 से ऊपर जाने पर TDS कटता है: PAN होने पर 2%, न होने पर 20%। 2% रखने के लिए PAN जोड़ें।'],
    ['क्या दिखेगा कि किसने खरीदा?', 'खरीदार के पहले दो अक्षर और ईमेल का हिस्सा दिखता है, जैसे “ra•••@gmail.com”। जिन्होंने नहीं खरीदा उनका नाम नहीं दिखता, सिर्फ़ यह दिखता है कि वे कहाँ तक पहुँचे। पूरा ईमेल या फ़ोन नंबर कभी नहीं दिखता।'],
    ['बिक्री “जाँच में” क्यों है?', 'खरीदार ने वही फ़ोन या कंप्यूटर इस्तेमाल किया जो आपका है, तो हमारी टीम पहले देखती है। अपने लिए खरीदने पर कमीशन नहीं मिलता।'],
    ['UPI ID बदलूँ तो?', 'बदलने के बाद 24 घंटे पैसे नहीं निकलते और आपको ईमेल आता है, ताकि कोई और आपका पैसा न ले सके।'],
    ['क्या बताना ज़रूरी है कि यह पार्टनर लिंक है?', 'हाँ। भारत के विज्ञापन नियम (ASCI) कहते हैं कि लिंक से कमाई हो तो लोगों को बताएँ। हमारे तैयार मैसेज, पोस्टर और वीडियो में “#ad” पहले से है, उसे रहने दें।'],
  ],
  gu: [
    ['પાર્ટનર કોણ બની શકે?', 'MockExam એકાઉન્ટ ધરાવતો કોઈ પણ વિદ્યાર્થી. Google થી સાઇન ઇન કરો એટલે પાર્ટનર લિંક તૈયાર. ફૉર્મ નહીં, ફી નહીં.'],
    ['મને કેટલું મળે?', 'તમારી લિંકથી વેચાયેલી દરેક પેઇડ ટેસ્ટ સિરીઝનો ભાગ: Starter 20%, Elite 30% (100+ વેચાણ), Super Elite 35% (500+), Legend 45% (1,000+). કમિશન GST બાદ કરેલી કિંમત પર ગણાય છે.'],
    ['વેચાણ ક્યારે ગણાય?', 'કોઈ તમારી લિંક ખોલીને 30 દિવસમાં ખરીદે, અથવા તમારી લિંકથી એકાઉન્ટ બનાવીને 30 દિવસમાં ખરીદે. પોતાની જ લિંકથી કરેલી ખરીદી ગણાતી નથી. SRO Jeet પ્લાન પર કમિશન નથી.'],
    ['પૈસા ક્યારે ઉપાડી શકું?', 'દરેક વેચાણ 7 દિવસ રોકાય છે, પછી ઉપાડી શકાય. ₹500 કે વધુ થાય એટલે ગમે ત્યારે ઉપાડો. પૈસા 3 કામકાજના દિવસમાં તમારા UPI પર આવે છે.'],
    ['TDS કપાય છે?', 'આવકવેરાના નિયમ મુજબ, એક નાણાકીય વર્ષમાં કમિશન ₹20,000 થી વધે ત્યારે TDS કપાય છે: PAN હોય તો 2%, ન હોય તો 20%. 2% રાખવા PAN ઉમેરો.'],
    ['કોણે ખરીદ્યું તે દેખાશે?', 'ખરીદનારના પહેલા બે અક્ષર અને ઈમેલનો ભાગ દેખાય છે, જેમ કે “ra•••@gmail.com”. જેમણે ખરીદ્યું નથી તેમનું નામ દેખાતું નથી, ફક્ત તે ક્યાં સુધી પહોંચ્યા તે દેખાય છે. આખો ઈમેલ કે ફોન નંબર ક્યારેય દેખાતો નથી.'],
    ['વેચાણ “તપાસમાં” કેમ છે?', 'ખરીદનારે તમારો જ ફોન કે કમ્પ્યુટર વાપર્યું હોય તો અમારી ટીમ પહેલાં તપાસે છે. પોતાના માટે ખરીદો તો કમિશન મળતું નથી.'],
    ['UPI ID બદલું તો?', 'બદલ્યા પછી 24 કલાક પૈસા ઉપાડી શકાતા નથી અને તમને ઈમેલ આવે છે, જેથી બીજું કોઈ તમારા પૈસા લઈ ન શકે.'],
    ['આ પાર્ટનર લિંક છે એમ કહેવું જરૂરી છે?', 'હા. ભારતના જાહેરાતના નિયમો (ASCI) કહે છે કે લિંકથી કમાણી થતી હોય તો લોકોને જણાવો. અમારા તૈયાર મેસેજ, પોસ્ટર અને વિડિયોમાં “#ad” પહેલેથી છે, તેને રહેવા દો.'],
  ],
};

export default function HowItWorks({ lang }: { lang: L3 }) {
  return (
    <section aria-labelledby="hw-h" className="mt-8">
      <h2 id="hw-h" className="m-0 text-[1.2rem] font-bold">{tr(lang)('how')}</h2>
      <div className="mt-3 divide-y divide-line rounded-[22px] border border-line bg-paper">
        {QA[lang].map(([q, a]) => (
          <details key={q} className="group px-5 py-4">
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 font-semibold">{q}<span aria-hidden="true" className="text-xl text-muted group-open:rotate-45">+</span></summary>
            <p className="m-0 mt-2 leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
