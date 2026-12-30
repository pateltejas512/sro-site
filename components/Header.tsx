import { SITE } from '@/lib/site';
import Link from '@/components/SmartLink';
import { ISearch, IHome, IBook, ITest, ICrown, IGrid, IBell } from './Icons';
import I3D from './I3D';
import { AccountButton } from './Account';
import BellDot from './journey/BellDot';
import MobileMenu from './MobileMenu';
import { DrawerAccount } from './MyAccount';
import LangSwitch from './LangSwitch';
import { PRIMARY, MENU_EXAMS, MENU_SUBJECTS, HELP, REQUEST, type MenuItem } from '@/lib/menu';
import BoardLogo from '@/components/BoardLogo';
import ActionIcon from '@/components/ActionIcon';
import { getBoard } from '@/data/boards';

const NAV: { href: string; label: string; key: string; app: boolean; isNew?: boolean }[] = [
  { href: '/exams/', label: 'Exams', key: 'exams', app: true },
  { href: '/pyq/', label: 'PYQ Papers', key: 'pyq', app: true },
  { href: '/test-series/', label: 'Mock Tests', key: 'mock', app: true },
  { href: '/mcq/', label: 'Practice', key: 'mcq', app: true },
  { href: '/current-affairs/', label: 'Current Affairs', key: 'ca', app: true },
  { href: '/updates/', label: 'Sarkari Updates', key: 'updates', app: true },
  { href: '/rank-predictor/', label: 'Rank Predictor', key: 'rank', app: false },
  
];

export function Logo({ sub = 'Prepare · Practice · Succeed' }: { sub?: string }) {
  const [a, b] = SITE.short === 'MockExam' ? ['Mock', 'Exam'] : ['Sarkari', 'ResultOut'];
  return (
    <>
      <span className="logo-mark" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand-mark.webp" width={44} height={44} alt="" decoding="async" />
      </span>
      <span className="logo-text"><b><span className="lw-a">{a}</span><span className="lw-b">{b}</span>{SITE.host.endsWith('.in') && <span className="lw-c">.in</span>}</b><span>{sub}</span></span>
    </>
  );
}

function MIcon({ m, size }: { m: MenuItem; size: number }) {
  const b = m.seal ? getBoard(m.seal) : undefined;
  if (b) return <BoardLogo board={b} size={size} />;
  if (m.ai) return <ActionIcon name={m.ai} size={size} />;
  return <I3D name={m.i3d} size={size} />;
}
function DrawerLink({ m }: { m: MenuItem }) {
  const inner = (<><MIcon m={m} size={28} /><span className="grow"><b>{m.label}</b>{m.sub && <small>{m.sub}</small>}</span>{m.badge && <span className="new">{m.badge}</span>}</>);
  return <li>{m.app ? <Link href={m.href}>{inner}</Link> : <a href={m.href} rel={m.href === '/rank-predictor/' ? 'nofollow' : undefined}>{inner}</a>}</li>;
}
function DrawerTiles({ items }: { items: MenuItem[] }) {
  return <ul className="drawer-tiles">{items.map((m) => <li key={m.href}>{m.app ? <Link href={m.href}><MIcon m={m} size={30} /><span>{m.label}</span></Link> : <a href={m.href} rel={m.href === '/rank-predictor/' ? 'nofollow' : undefined}><MIcon m={m} size={30} /><span>{m.label}</span></a>}</li>)}</ul>;
}

export function Header({ active }: { active?: string }) {
  return (
    <header className="hdr">
      <a href="#main" className="skip">Skip to content</a>
      <div className="wrap hdr-in">
        <Link href="/" className="logo"><Logo /></Link>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) =>
            n.app ? (
              <Link key={n.key} data-k={n.key} href={n.href} aria-current={active === n.key ? 'page' : undefined}>{n.label}{n.isNew && <span className="new">NEW</span>}</Link>
            ) : (
              <a key={n.key} data-k={n.key} href={n.href} rel={n.href === '/rank-predictor/' ? 'nofollow' : undefined}>{n.label}</a>
            )
          )}
        </nav>
        <form className="hdr-search" action="/pyq/" role="search">
          <ISearch />
          <label htmlFor="hq" className="sr-only">Search exams, papers, topics</label>
          <input id="hq" name="q" placeholder="Search exam, paper, topic…" autoComplete="off" />
        </form>
        <div className="hdr-actions">
          <LangSwitch />
          <a className="icon-btn hide-sm bell" href="/my/" aria-label="Notifications"><IBell /><BellDot /></a>
          <AccountButton />
          <MobileMenu>
            <DrawerAccount />
            <section className="drawer-sec"><p className="drawer-h">Study</p><ul className="drawer-list">{PRIMARY.map((m) => <DrawerLink key={m.href} m={m} />)}</ul></section>
            <a className="drawer-jeet" href="/jeet/"><I3D name="crown" size={44} /><span className="grow"><b>SRO Jeet · ₹349/year</b><small>Every PYQ, full solutions, All-India rank.</small></span></a>
            <a className="drawer-jeet drawer-partner" href="/partner/"><I3D name="money" size={44} /><span className="grow"><b>Earn up to 45%</b><small>Share test series with friends — MockExam Partner, paid to your UPI.</small></span></a>
            <section className="drawer-sec"><p className="drawer-h">Popular exams</p><DrawerTiles items={MENU_EXAMS} /><ul className="drawer-list" style={{ marginTop: 8 }}><DrawerLink m={REQUEST} /></ul></section>
            <section className="drawer-sec"><p className="drawer-h">Practice by subject</p><DrawerTiles items={MENU_SUBJECTS} /></section>
            <section className="drawer-sec"><p className="drawer-h">Question language</p><LangSwitch full /></section>
            <section className="drawer-sec"><p className="drawer-h">Account &amp; help</p><ul className="drawer-list">{HELP.map((m) => <DrawerLink key={m.href} m={m} />)}</ul></section>
            <a className="drawer-tg" href="https://t.me/nataregistration" rel="noopener"><I3D name="phone" size={26} /> Join the SRO Telegram channel</a>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}

export function BottomNav({ active }: { active?: string }) {
  const items = [
    { href: '/', label: 'Home', key: 'home', I: IHome, app: true },
    { href: '/pyq/', label: 'PYQ', key: 'pyq', I: IBook, app: true },
    { href: '/mcq/', label: 'Practice', key: 'mcq', I: IGrid, app: true },
    { href: '/test-series/', label: 'Mock Test', key: 'mock', I: ITest, app: true },
    { href: '/jeet/', label: 'SRO Jeet', key: 'jeet', I: ICrown, app: true },
  ];
  return (
    <nav className="bnav" aria-label="App">
      {items.map(({ href, label, key, I, app }) =>
        app ? (
          <Link key={key} data-k={key} href={href} aria-current={active === key ? 'page' : undefined}><span className="bi"><I /></span>{label}</Link>
        ) : (
          <a key={key} data-k={key} href={href} rel={href === '/rank-predictor/' ? 'nofollow' : undefined}><span className="bi"><I /></span>{label}</a>
        )
      )}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <Link href="/pyq/" className="logo"><Logo sub="Jobs · PYQ · Mock · Rank" /></Link>
            <p style={{ marginTop: 14, maxWidth: 380 }}>Real previous year papers with verified answers in English, हिन्दी and ગુજરાતી. One paper of every exam free; attempt like the real CBT, see your All-India rank.</p>
            <div className="row" style={{ marginTop: 12 }}>
              <a className="btn btn-sm btn-glass" href="https://t.me/nataregistration" rel="noopener"><I3D name="phone" size={20} /> Telegram channel</a>
            </div>
          </div>
          <div>
            <h2 className="ftr-h">Practice</h2>
            <ul><li><Link href="/pyq/">Previous year papers</Link></li><li><Link href="/test-series/">Mock test series</Link></li><li><Link href="/mcq/">Practice MCQs</Link></li><li><Link href="/current-affairs/">Current affairs</Link></li><li><a href="/rank-predictor/" rel="nofollow">Rank predictor</a></li><li><Link href="/jeet/">SRO Jeet</Link></li><li><a href="/request-paper/">Request a paper</a></li><li><a href="/feedback/">Feedback</a></li><li><a href="/partner/">Earn as a Partner (up to 45%)</a></li></ul>
          </div>
          <div>
            <h2 className="ftr-h">Exams</h2>
            <ul><li><Link href="/exams/rrb/">RRB exams</Link></li><li><Link href="/exams/ssc/">SSC exams</Link></li><li><Link href="/exams/banking/">Banking exams</Link></li><li><Link href="/exams/gsssb/">GSSSB exams</Link></li><li><Link href="/exams/gpsc/">GPSC exams</Link></li><li><Link href="/exams/gpssb/">GPSSB exams</Link></li><li><Link href="/exams/">All exams</Link></li></ul>
          </div>
          <div>
            <h2 className="ftr-h">Mock tests</h2>
            <ul><li><Link href="/test-series/rrb-je/">RRB JE Mock Test</Link></li><li><Link href="/test-series/gsssb-cce/">GSSSB CCE Mock Test</Link></li><li><Link href="/test-series/gpsc-ae-electrical-class-2/">GPSC AE Mock Test</Link></li><li><Link href="/test-series/guvnl-vidyut-sahayak-je/">Vidyut Sahayak JE Mock Test</Link></li><li><Link href="/mcq/electrical-engineering/">Electrical Engineering MCQ</Link></li></ul>
          </div>
          <div>
            <h2 className="ftr-h">{SITE.name}</h2>
            <ul><li><a href="/about-us/">About &amp; editorial policy</a></li><li><a href="/contact-us/">Contact</a></li><li><a href="/privacy-policy/">Privacy</a></li><li><a href="/terms-and-condition/">Terms</a></li><li><a href="/refund-policy/">Refund policy</a></li><li><a href="/disclaimer/">Disclaimer</a></li></ul>
          </div>
        </div>
        <div className="ftr-bottom">© 2026 {SITE.name}. Questions are reproduced from public examination papers for practice; every answer is checked by the {SITE.short} editorial team.</div>
      </div>
    </footer>
  );
}
