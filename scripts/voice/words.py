"""Written text to spoken text: numbers, years, units, letters. None when a question cannot be read aloud well (a formula, a table)."""
import re
from num_to_words import num_to_word
from num2words import num2words
GU0='૦૧૨૩૪૫૬૭૮૯';HI0='०१२३४५६७८९'
LET={'gu':dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ','એ,બી,સી,ડી,ઈ,એફ,જી,એચ,આઈ,જે,કે,એલ,એમ,એન,ઓ,પી,ક્યુ,આર,એસ,ટી,યુ,વી,ડબલ્યુ,એક્સ,વાય,ઝેડ'.split(','))),
'hi':dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ','ए,बी,सी,डी,ई,एफ,जी,एच,आई,जे,के,एल,एम,एन,ओ,पी,क्यू,आर,एस,टी,यू,वी,डब्ल्यू,एक्स,वाई,ज़ेड'.split(',')))}
UN={'%':('ટકા','प्रतिशत','percent'),'kV':('કિલોવોલ્ટ','किलोवोल्ट','kilovolt'),'kW':('કિલોવોટ','किलोवाट','kilowatt'),'MW':('મેગાવોટ','मेगावाट','megawatt'),'kVA':('કે વી એ','के वी ए','k v a'),'Hz':('હર્ટ્ઝ','हर्ट्ज़','hertz'),'km':('કિલોમીટર','किलोमीटर','kilometres'),'cm':('સેન્ટિમીટર','सेंटीमीटर','centimetres'),'mm':('મિલીમીટર','मिलीमीटर','millimetres'),'kg':('કિલોગ્રામ','किलोग्राम','kilograms'),'V':('વોલ્ટ','वोल्ट','volts'),'A':('એમ્પિયર','एम्पियर','ampere'),'W':('વોટ','वाट','watts'),'mA':('મિલી એમ્પિયર','मिली एम्पियर','milli ampere'),'Ω':('ઓહ્મ','ओम','ohm'),'m':('મીટર','मीटर','metres'),'rpm':('આર પી એમ','आर पी एम','r p m')}
def _vocab(l):
    c=set(" ,.?!'-:;")
    return c|({chr(i) for i in range(97,123)} if l=='en' else {chr(i) for i in (range(0x0a80,0x0b00) if l=='gu' else range(0x0900,0x0980))}|{chr(i) for i in (*range(65,91),*range(97,123))})
VOC={l:_vocab(l) for l in('gu','hi','en','mr')}
ix={'gu':0,'hi':1,'en':2,'mr':1};LET['mr']=LET['hi'];OWN={'mr':{'%':'टक्के','kg':'किलोग्रॅम','V':'व्होल्ट'}}  # Marathi: letters as in Hindi, its own words where they differ
WORD=set('NOT ALL AND OR ONLY NONE BOTH TRUE ANY ARE IS THE OF TO IN ON AT BY AS MOST LEAST SAME FOR WITH ONE TWO BEST ODD LAST NEXT RAM ROM RAW'.split())  # written big, but words
PT={'gu':'પોઇન્ટ','hi':'दशमलव','en':'point','mr':'दशांश'};HUN={'gu':'સો','hi':'सौ','mr':'शे'}
def n2(n,l):
    if l=='en':
        if 1100<=n<=1999 or 2010<=n<=2099:return num2words(n,to='year').replace('-',' ')
        return num2words(n,lang='en_IN').replace('-',' ').replace(',','')
    if 1100<=n<=1999:
        a,b=divmod(n,100);return num_to_word(a,lang=l)+HUN[l]+((' '+num_to_word(b,lang=l)) if b else '')
    return num_to_word(n,lang=l).replace(',','')
def norm(t,l):
    for i in range(10):t=t.replace(GU0[i],str(i)).replace(HI0[i],str(i))
    t=t.replace('−','-').replace('‑','-');t=re.sub(r'\s*__+\s*',{'gu':', ડેશ, ','hi':', डैश, ','mr':', डॅश, ','en':', dash, '}[l],t);t=re.sub(r'\s*\n\s*',' ',t);t=t.replace('।','.').replace('’',"'").replace('‘',"'").replace('“','').replace('”','').replace('"','').replace('→',',').replace('–','-').replace('—',', ').replace('&',{'gu':' અને ','hi':' और ','mr':' आणि ','en':' and '}[l]).replace('…','.').replace('₹',{'gu':' રૂપિયા ','hi':' रुपये ','mr':' रुपये ','en':' rupees '}[l]).replace('\u200d','')
    if l!='en':t=re.sub(r'\([^()\u0900-\u0aff]*[A-Za-z][^()\u0900-\u0aff]*\)',' ',t)
    t=t.replace('°C',{'gu':' ડિગ્રી સેલ્સિયસ','hi':' डिग्री सेल्सियस','mr':' अंश सेल्सिअस','en':' degree celsius'}[l]).replace('°',{'gu':' ડિગ્રી','hi':' डिग्री','mr':' अंश','en':' degree'}[l])
    t=re.sub(r'[()\[\]]',', ',t);t=re.sub(r'(?<=\d),(?=\d\d)','',t)
    for u,w in UN.items():t=re.sub(r'(?<=\d)\s?'+re.escape(u)+r'(?![A-Za-z/])',' '+OWN.get(l,{}).get(u,w[ix[l]]),t)
    t=re.sub(r'(\d+)\.(\d+)',lambda m:n2(int(m[1]),l)+' '+PT[l]+' '+' '.join(n2(int(c),l) for c in m[2]),t)
    if l=='en':t=re.sub(r'\b(\d+)(st|nd|rd|th)\b',lambda m:num2words(int(m[1]),to='ordinal').replace('-',' '),t)
    t=re.sub(r'(?<=\d)-(?=\d)',{'gu':' થી ','hi':' से ','mr':' ते ','en':' to '}[l],t)
    t=re.sub(r'\d+',lambda m:n2(int(m[0]),l) if len(m[0])<10 else '#',t)
    if l!='en':
        t=re.sub(r'\b[A-Z](?:\.?[A-Z])*\.?(?=[^A-Za-z]|$)',lambda m:' '.join(LET[l][c] for c in m[0] if c.isalpha()),t)
        t=t.replace('/',' ')
        ok=not re.search(r'[#=+×÷√²³<>^*Ωμπ]',t)
        t=t.replace('?', '?')
    else:
        ok=not re.search(r'[#=+×÷√²³<>^*/Ωμπ\u0900-\u0aff]',t)
        t=re.sub(r'\b(?:[A-Z]{2,4}|[B-DF-HJ-NP-TV-Z]{5,6})\b',lambda m:m[0] if m[0] in WORD else ' '.join(m[0]),t).lower()
    t=re.sub(r'\s*,(\s*,)+',',',t);t=re.sub(r'\s+',' ',t).strip(' ,-');t=re.sub(r'\s+([,.?])',r'\1',t)
    if set(t)-VOC[l]:ok=False
    return t if ok and t else None
