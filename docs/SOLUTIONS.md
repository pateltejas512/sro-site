# How every solution is written

Approved by Tejas on 25 December 2026. It holds for every question on the site: PYQ papers, mock tests, books, every
exam, new solutions and old ones that are redone. It replaces the coloured-card, emoji and arrow styles.
Nobody reviews the solutions after you, so every key, fact, figure and translation is checked before upload.

## Order of the parts

The detailed solution is plain Studio markdown: `### ` headings, tables, `$$ … $$`, pictures on their own line.
The site styles the marked headings by itself (`PARTS` in `components/Md.tsx`), so spell them exactly.

| Part | Gujarati heading | English heading | What it holds |
|---|---|---|---|
| Short reason | (field `quick`) | (field `quick`) | 2-3 sentences that stand alone: the fact or sum that decides the answer |
| Formula or rule | કયું સૂત્ર વપરાય? / કયો નિયમ લાગુ પડે? | Which formula? / Which rule applies? | The formula as an equation, then a table: symbol, meaning, value in this question. No formula: the article, section, grammar rule, definition or key year |
| Why | a heading that fits the question | same | Why the formula or rule holds here, with a figure |
| Working | ગણતરી | Working | Numbered steps, each with its reason; cancelling shown (`\cancel{18}`), answer boxed (`\boxed{}`), then a check |
| Shortcuts | શૉર્ટકટ | Shortcuts | 2-3 real ones: a faster method, a direct formula, cutting options, an estimate. Never an invented trick |
| Remember | યાદ રાખો | Remember | The mistake students make here; a comparison table when cases are confused |
| Related | આ પણ પૂછાઈ શકે | Could also be asked | 4 questions, each: question, **જવાબ: …** / **Answer: …**, then on the next line the reason or the sum |

Theory questions (GK, law, polity, history, science, language) have no "Working". They take two or three headings of
their own, explain every item or statement of the question with the fact that decides it, and compare in a table.
Step numbers are for maths, reasoning and technical sums only. A note (`### નોંધ` / `### Note`) only for a doubtful key,
a cancelled question or a law that changed since the exam.

## Level

- The whole concept is clear from this one page: what it is, why it is so, how to find it again in the exam.
- About 1,500 to 2,200 characters. An easy one-fact question may be shorter, never thin.
- Simple words, short sentences, a teacher's voice. Digits 0-9. **Bold** only the few words that give the answer.
- Formulas always as math, never as plain text. In Gujarati, units inside `\text{}` are Gujarati (કિમી/કલાક, મીટર).
- An equation must fit a 360 px phone: break long ones with `\begin{aligned}`.
- Papers in two languages: both versions have the same parts, figures, sums and tables. English-subject and
  Gujarati-subject questions keep the question text in its own language.

## Figures

Like a good textbook: thin lines, white ground, clear labels, real data, one accent colour. Drawn 420 px wide at 2.5x,
named `<paper>-q012-1.png`, shown at most 440 px wide. A figure must teach something the text cannot: a scene, a map,
a scale, a graph, a decision tree. A list of words in boxes is not a figure; use a table.
Text and labels in the language of the solution.

## Never

Emojis or 3D icons, pastel cards, slogans, long dashes, arrow notes, "why the other options are wrong" for LRD and PSI,
invented facts or word origins, "this was asked in …", a shortcut that does not always work without saying so.

## Before upload

1. The key matches the official final key. A key that looks wrong is kept and explained in a note.
2. A fresh helper who did not write the solutions reads them: sums worked again, facts looked up, both languages.
3. No duplicate options, no broken Gujarati letters, no raw `|` or `$` on the page.
4. Seen at 390 px width: nothing cut, figures readable.

## Example 1: a sum (Bin Sachivalay Clerk 2022, question 154, key B)

````
### કયું સૂત્ર વપરાય?

$$\text{અંતર} = \text{ઝડપ} \times \text{સમય}$$

બે ટ્રેન **સામસામે** આવે ત્યારે અંતરની જગ્યાએ બંનેની લંબાઈ અને ઝડપની જગ્યાએ બંનેની ઝડપનો સરવાળો મૂકો:

$$l_1 + l_2 = (v_1 + v_2) \times \frac{5}{18} \times t$$

| સંજ્ઞા | અર્થ | આ પ્રશ્નમાં |
|---|---|---|
| l₁, l₂ | બંને ટ્રેનની લંબાઈ (મીટર) | સરખી, એટલે x અને x |
| v₁, v₂ | બંનેની ઝડપ (કિમી/કલાક) | 45 અને 55 |
| t | પસાર કરવાનો સમય (સેકન્ડ) | 18 |
| 5/18 | કિમી/કલાકને મીટર/સેકન્ડમાં ફેરવે | 1000 ÷ 3600 |

### લંબાઈનો સરવાળો કેમ?

“પસાર કરે” એટલે બંનેનાં મોઢાં સામસામે આવે ત્યારથી માંડીને બંનેના છેલ્લા ડબ્બા છૂટા પડે ત્યાં સુધીનો સમય.

![બે ટ્રેન: શરૂઆતમાં મોઢાં સામસામે, 18 સેકન્ડ પછી છેડા છૂટા. કપાયેલું અંતર x + x = 2x](https://…/trains.png)

નીચેના ચિત્રમાં બંને ટ્રેન એકબીજાની આખી લંબાઈ વટાવી ચૂકી છે. તેથી 18 સેકન્ડમાં કપાયેલું અંતર એક ટ્રેનનું નહીં, પણ **બંનેની લંબાઈનો સરવાળો** 2x છે.

### ગણતરી

**પગલું 1. સાપેક્ષ ઝડપ.** બંને એકબીજા તરફ દોડે છે, એટલે વચ્ચેનું અંતર બંનેની ઝડપથી એકસાથે ઘટે.

$$v_1 + v_2 = 45 + 55 = 100\ \text{કિમી/કલાક}$$

**પગલું 2. સૂત્રમાં કિંમત મૂકો.** ઝડપનું રૂપાંતર અલગ ન કરો, સૂત્રમાં જ 18 સાથે 18 કપાઈ જાય છે.

$$2x = 100 \times \frac{5}{\cancel{18}} \times \cancel{18} = 500\ \text{મીટર}$$

**પગલું 3. એક ટ્રેનની લંબાઈ.** બંને ટ્રેન સરખી છે, એટલે 2 વડે ભાગો.

$$x = \frac{500}{2} = \boxed{250\ \text{મીટર}}$$

**ચકાસણી:** બે ટ્રેનની લંબાઈ 250 + 250 = 500 મીટર. 100 કિમી/કલાકની ઝડપે 18 સેકન્ડમાં 100 × 5 = 500 મીટર કપાય. બંને સરખા, એટલે જવાબ સાચો.

### શૉર્ટકટ

1. **સમય 18 સેકન્ડ હોય તો:** 5/18 નો 18 કપાઈ જાય, એટલે કુલ અંતર = ઝડપ × 5. અહીં 100 × 5 = 500, અને અડધું 250. સમય 36 સેકન્ડ હોય તો ઝડપ × 10, અને 9 સેકન્ડ હોય તો ઝડપ × 2.5.
2. **બે સરખી ટ્રેનનું સીધું સૂત્ર:** 5/18 ને 2 વડે ભાગો એટલે 5/36 થાય. હવે છેલ્લે ભાગવાનું ભૂલાય જ નહીં.
$$\begin{aligned} x &= (v_1+v_2) \times t \times \tfrac{5}{36} \\ &= 100 \times 18 \times \tfrac{5}{36} = 250 \end{aligned}$$
3. **અંદાજથી વિકલ્પ પકડો:** 100 કિમી/કલાક એટલે આશરે 28 મીટર/સેકન્ડ. 18 સેકન્ડમાં આશરે 500 મીટર, અડધું 250. વિકલ્પો દૂર દૂર હોય ત્યારે આટલું પૂરતું છે.

### યાદ રાખો

500 મીટર પહેલા જ વિકલ્પમાં મૂક્યું છે, કારણ કે ઘણા 2x શોધીને ત્યાં અટકી જાય છે. બીજી ભૂલ ઝડપની બાદબાકી કરવાની છે. કયું ક્યારે કરવું તે આ કોઠામાં છે:

| શું પસાર કરે | કપાતું અંતર | વપરાતી ઝડપ |
|---|---|---|
| થાંભલો કે ઊભેલો માણસ | ટ્રેનની લંબાઈ | ટ્રેનની ઝડપ |
| પુલ કે પ્લૅટફૉર્મ | ટ્રેન + પુલ | ટ્રેનની ઝડપ |
| **સામેથી આવતી ટ્રેન** | **બંનેની લંબાઈ** | **ઝડપનો સરવાળો** |
| એ જ દિશામાં જતી ટ્રેન | બંનેની લંબાઈ | ઝડપની બાદબાકી |

### આ પણ પૂછાઈ શકે

1. 180 મીટર લાંબી ટ્રેન 72 કિમી/કલાકે દોડે છે. થાંભલો કેટલી વારમાં પસાર કરે? **જવાબ: 9 સેકન્ડ**
72 × 5/18 = 20 મીટર પ્રતિ સેકન્ડ, અને 180 ÷ 20 = 9.
2. એ જ ટ્રેન 220 મીટરનો પુલ કેટલી વારમાં પસાર કરે? **જવાબ: 20 સેકન્ડ**
(180 + 220) ÷ 20 = 20.
3. 200 મીટરની બે ટ્રેન એક જ દિશામાં 60 અને 42 કિમી/કલાકે જાય છે. ઝડપી ટ્રેન બીજીને કેટલી વારમાં વટાવે? **જવાબ: 80 સેકન્ડ**
18 × 5/18 = 5 મીટર પ્રતિ સેકન્ડ, અને 400 ÷ 5 = 80.
4. 90 કિમી/કલાક એટલે કેટલા મીટર પ્રતિ સેકન્ડ? **જવાબ: 25**
90 × 5/18 = 25.
````

## Example 2: theory (PSI Mains GK 2022, question 52, key A)

````
### કયો નિયમ લાગુ પડે?

બંધારણના ત્રણ સળંગ અનુચ્છેદ આ આખો વિષય નક્કી કરે છે.

| અનુચ્છેદ | શું કહે છે |
|---|---|
| **108** | મડાગાંઠ થાય તો બંને ગૃહની સંયુક્ત બેઠક |
| 109 | નાણાં ખરડો પસાર કરવાની રીત, જેમાં લોકસભાનું જ ચાલે |
| 110 | નાણાં ખરડો કોને કહેવાય તેની વ્યાખ્યા |

### મડાગાંઠ ક્યારે ગણાય?

સામાન્ય ખરડો કાયદો બને તે પહેલાં લોકસભા અને રાજ્યસભા બંનેની મંજૂરી જોઈએ. એક ગૃહ ખરડો પસાર કરે અને બીજા ગૃહમાં તે અટકી પડે, તેને મડાગાંઠ કહે છે. બંધારણ તેના ત્રણ પ્રસંગ ગણે છે:

1. બીજું ગૃહ ખરડો નામંજૂર કરે.
2. ખરડામાં કરવાના સુધારા પર બંને ગૃહ છેવટ સુધી અસંમત રહે.
3. બીજા ગૃહને ખરડો મળ્યાને છ મહિનાથી વધુ સમય થાય અને તે પસાર ન કરે.

આવે વખતે રાષ્ટ્રપતિ **અનુચ્છેદ 108** હેઠળ બંને ગૃહના સભ્યોને એકસાથે બેસાડે છે. હાજર રહીને મત આપનાર સભ્યોની સાદી બહુમતીથી નિર્ણય લેવાય, અને ખરડો બંને ગૃહે પસાર કર્યો ગણાય.

### સાથે બેસે ત્યારે પલ્લું કોનું ભારે?

![સંયુક્ત બેઠક: લોકસભાની 543 અને રાજ્યસભાની 245 બેઠક, કુલ 788. બધા હાજર હોય તો બહુમતી 395 મતે.](https://…/house.png)

લોકસભાની 543 અને રાજ્યસભાની 245 બેઠક મળીને 788 થાય. બધા હાજર હોય તો 395 મત જોઈએ. ચિત્રમાં દેખાય છે કે બહુમતીની રેખા લોકસભાની બેઠકોની અંદર જ પૂરી થઈ જાય છે. એટલે સંયુક્ત બેઠકમાં સામાન્ય રીતે લોકસભાનું ધાર્યું થાય. બંધારણ ઘડનારાએ આ રસ્તો દરેક ખરડા માટે ખુલ્લો ન રાખ્યો, તેનું કારણ આ જ છે.

### બાકીના બે ખરડામાં આ બેઠક કેમ નથી?

**નાણાં ખરડો (અનુચ્છેદ 109)** ફક્ત લોકસભામાં રજૂ થાય છે. રાજ્યસભાએ તેને 14 દિવસમાં ભલામણ સાથે અથવા ભલામણ વિના પાછો આપવો પડે, અને ભલામણ માનવી કે નહીં તે લોકસભા નક્કી કરે. રાજ્યસભા ખરડો રોકી જ શકતી નથી, એટલે મડાગાંઠ ઊભી થતી નથી.

**બંધારણીય સુધારા ખરડો (અનુચ્છેદ 368)** દરેક ગૃહમાં અલગ પસાર થવો જોઈએ: કુલ સભ્યોની બહુમતીથી, અને હાજર રહીને મત આપનારના બે તૃતીયાંશ મતથી. સંયુક્ત બેઠકની છૂટ હોત તો લોકસભા પોતાની સંખ્યાથી રાજ્યસભાનો વાંધો ઢાંકી દેત. તેથી એક ગૃહ ના પાડે એટલે ખરડો ત્યાં જ પૂરો થાય.

### આજ સુધીની ત્રણ સંયુક્ત બેઠક

| વર્ષ | ખરડો | વડાપ્રધાન |
|---|---|---|
| 1961 | દહેજ પ્રતિબંધ ખરડો | જવાહરલાલ નેહરુ |
| 1978 | બૅન્કિંગ સેવા પંચ (રદ) ખરડો | મોરારજી દેસાઈ |
| 2002 | ત્રાસવાદ નિવારણ ખરડો (પોટા) | અટલ બિહારી વાજપેયી |

### શૉર્ટકટ

1. **નાણાં ખરડો પહેલાં કાપો.** ત્યાં રાજ્યસભા રોકી જ શકતી નથી, એટલે મડાગાંઠ શક્ય નથી. વિધાન 2 ખોટું, તેથી B અને D નીકળી ગયા.
2. **પછી બંધારણીય સુધારો કાપો.** તેમાં દરેક ગૃહની અલગ ખાસ બહુમતી જોઈએ. વિધાન 3 ખોટું, તેથી C પણ ગયો. ફક્ત A બચે છે.
3. **ત્રણ બેઠકનાં વર્ષ:** 1961, 1978, 2002. તે યાદ રાખવા “દહેજ, બૅન્ક, પોટા” ક્રમમાં બોલો.

### યાદ રાખો

બેઠક **રાષ્ટ્રપતિ** બોલાવે છે, પણ પ્રમુખસ્થાને **લોકસભાના અધ્યક્ષ** બેસે છે. ઉપરાષ્ટ્રપતિ રાજ્યસભાના સભાપતિ હોવા છતાં આ બેઠકનું પ્રમુખસ્થાન લેતા નથી, કારણ કે તે કોઈ ગૃહના સભ્ય નથી.

### આ પણ પૂછાઈ શકે

1. સંયુક્ત બેઠક કોણ બોલાવે? **જવાબ: રાષ્ટ્રપતિ**
અનુચ્છેદ 108 આ સત્તા રાષ્ટ્રપતિને આપે છે.
2. અધ્યક્ષ ગેરહાજર હોય તો પ્રમુખસ્થાન કોણ લે? **જવાબ: લોકસભાના ઉપાધ્યક્ષ**
તે પણ ન હોય તો રાજ્યસભાના ઉપસભાપતિ.
3. ખરડો નાણાં ખરડો છે કે નહીં તે કોણ નક્કી કરે? **જવાબ: લોકસભાના અધ્યક્ષ**
તેમનો નિર્ણય આખરી ગણાય છે (અનુચ્છેદ 110).
4. રાજ્યની વિધાનસભા અને વિધાન પરિષદની સંયુક્ત બેઠક થાય? **જવાબ: ના**
બંધારણમાં તેની જોગવાઈ નથી. ત્યાં છેવટે વિધાનસભાનું ધાર્યું થાય છે.
````
