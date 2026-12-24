// વર્દીનો વટ 2027 (LRD course) on the home page: the first banner slide and a card further down.
import PackPrice, { OfferText } from '../PackPrice';

const URL = '/test-series/gujarat-police-lrd/';

export function LrdSlide() {
  return (
    <div className="ofr ofr-lrd" lang="gu">
      <div className="ofr-body">
        <span className="ofr-chip"><OfferText id="lrd-pack" on="LRD 2027 · પહેલા 100 વિદ્યાર્થી માટે" off="Gujarat Police LRD 2027" /></span>
        <h2 className="ofr-title">વર્દીનો વટ 2027</h2>
        <p className="ofr-price"><b><PackPrice id="lrd-pack" /></b><span>1 વર્ષ</span></p>
        <ul className="ofr-points"><li>9 પુસ્તક</li><li>30 ફુલ મોક</li><li>150 દિવસનો પ્લાન</li></ul>
        <div className="ofr-foot"><a href={URL} className="ofr-cta ofr-go">કોર્સ જુઓ</a></div>
      </div>
      <picture className="ofr-pic">
        <source media="(max-width: 767px)" srcSet="/share/lrd/banner-m.webp" />
        <img src="/share/lrd/banner.webp" width={992} height={440} alt="વર્દીનો વટ 2027 નાં પુસ્તક અને ફોન પર ગુજરાતમાં 1857 નું પાનું" decoding="async" />
      </picture>
    </div>
  );
}

export function LrdCard() {
  return (
    <section aria-labelledby="lrd-home-h" className="hl mt-8" lang="gu">
      <div className="hl-t">
        <p className="hl-k">Gujarat Police LRD કોન્સ્ટેબલ</p>
        <h2 id="lrd-home-h">રોજ શું વાંચવું, એ હવે નક્કી છે</h2>
        <p className="hl-x">142 પ્રકરણ, 30 ફુલ મોક, 9 જૂના પેપર અને દિવસ પ્રમાણેનો પ્લાન. 120 દિવસમાં આખો અભ્યાસક્રમ, છેલ્લા 30 દિવસ ક્રૅશ કોર્સ.</p>
        <p className="hl-p"><b><PackPrice id="lrd-pack" /></b> <span><OfferText id="lrd-pack" on="પહેલા 100 વિદ્યાર્થી માટે" off="1 વર્ષ" /></span></p>
        <div className="hl-c"><a href={URL} className="ofr-go">કોર્સ જુઓ</a><a href={`${URL}lrd-full-mock-test-1/`} className="hl-f">ફુલ મોક 1 ફ્રી આપો</a></div>
      </div>
      <img src="/share/lrd/hero.webp" width={1314} height={787} loading="lazy" decoding="async" alt="વર્દીનો વટ 2027 નાં નવ વિષય પુસ્તક અને ફોન પર ઉકેલ" />
    </section>
  );
}
