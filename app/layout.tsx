import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Script from 'next/script';
import './styles.css';
import { Header, BottomNav, Footer } from '@/components/Header';
import NavHighlighter from '@/components/NavHighlighter';
import AccountHost from '@/components/Account';
import JsonLd from '@/components/JsonLd';
import { SITE, papers, playable, questionsForPaper } from '@/lib/data';

/** Library size shown in the SRO Jeet offer (components/AccountSheets.tsx reads <meta name="sro-stats">). */
const live = papers.filter(playable);
const STATS = JSON.stringify({ p: live.length, q: live.reduce((n, p) => n + questionsForPaper(p).length, 0), e: new Set(live.map((p) => p.examSlug)).size });
import { graph, orgLd } from '@/lib/seo';

// Two self-hosted Latin variable fonts, both preloaded: Inter for reading text and UI (≈48 KB, built for small screens),
// Plus Jakarta Sans for headings and numbers that carry the brand (≈28 KB). Gujarati/Hindi use self-hosted Noto Sans
// (globals.css), fetched only on pages with that script.
const inter = localFont({ src: './fonts/inter-latin.woff2', weight: '100 900', display: 'swap', variable: '--font-inter', preload: true, fallback: ['system-ui', 'Segoe UI', 'Roboto', 'sans-serif'], adjustFontFallback: 'Arial' });
const anek = localFont({ src: './fonts/anek-latin.woff2', weight: '100 800', display: 'swap', variable: '--font-anek', preload: true, fallback: ['system-ui', 'sans-serif'] });
const anekGu = localFont({ src: './fonts/anek-gujarati.woff2', weight: '100 800', display: 'swap', variable: '--font-anek-gu', preload: false });
const anekHi = localFont({ src: './fonts/anek-devanagari.woff2', weight: '100 800', display: 'swap', variable: '--font-anek-hi', preload: false });

// Google Analytics 4 — property "sarkariresultout.com" (stream https://sarkariresultout.com). Page changes inside the
// app are counted by GA4's enhanced measurement (browser history events), so no extra router code is needed.
const GA_ID = 'G-GFV56B1XH0';

// Google AdSense (Auto ads) — shown ONLY to visitors outside India. India is detected from the browser time zone
// (Asia/Kolkata), so no paid geo-IP API is needed and Indian visitors load no ad code at all (faster pages, no ads
// next to the paid offers). Ad formats and ad load are controlled in AdSense → Ads → Auto ads.
const ADSENSE_ID = 'ca-pub-6081954955404242';
const ADS_OUTSIDE_INDIA = `(function(){try{var z=(Intl.DateTimeFormat().resolvedOptions().timeZone||'');if(z==='Asia/Kolkata'||z==='Asia/Calcutta')return;}catch(e){return}var s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}';document.head.appendChild(s)})();`;

const jakarta = localFont({ src: './fonts/jakarta-latin.woff2', weight: '200 800', display: 'swap', variable: '--font-jakarta', preload: true, fallback: ['system-ui', 'Segoe UI', 'Roboto', 'sans-serif'], adjustFontFallback: 'Arial' });

const RECOVER = "(function(){var K='sro:recover',bad=/ChunkLoadError|Loading (CSS )?chunk|dynamically imported module|Importing a module script failed|reading 'call'/i;function go(m){try{var t=+sessionStorage.getItem(K)||0;if(Date.now()-t<30000)return;sessionStorage.setItem(K,String(Date.now()))}catch(e){return}location.reload()}addEventListener('error',function(e){var m=(e&&(e.message||(e.error&&e.error.message)))||'';if(bad.test(m)||(e&&e.target&&e.target.tagName==='SCRIPT'&&/_next\\/static/.test(e.target.src||'')))go(m)},true);addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(bad.test(String(r&&(r.message||r.name)||r)))go()})})();";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `Previous Year Question Papers with Solutions – ${SITE.name}`, template: `%s | ${SITE.short}` },
  description: 'Solved previous year question papers, mock tests with All-India rank, chapter-wise MCQs and daily current affairs for every government exam, in English, Hindi and Gujarati.',
  applicationName: SITE.name,
  manifest: '/manifest.webmanifest',
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: SITE.short, statusBarStyle: 'black-translucent' },
  verification: { google: '4iduGzGWjSWU_cB8YaAxH1W7fUqe3MbA6Lt8iz052rs' },
  other: { 'google-adsense-account': ADSENSE_ID },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
  colorScheme: 'only light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" translate="no" data-theme="light" className={`${inter.variable} ${jakarta.variable} ${anek.variable} ${anekGu.variable} ${anekHi.variable} notranslate`} suppressHydrationWarning>
      <head>
        {/* Questions are stored in Gujarati / Hindi / English exactly as set in the exam: never let the browser
            (Chrome / Google Translate) machine-translate them — a translated option can change the meaning. */}
        <meta name="google" content="notranslate" />
        {/* Printed / saved-PDF page header and footer (brand + domain from lib/site.ts). */}
        <style dangerouslySetInnerHTML={{ __html: `@media print{@page{@top-left{content:'${SITE.name}';font:700 9pt system-ui,sans-serif;color:#1c2a74}@top-right{content:'${SITE.host} · Study online';font:500 8pt system-ui,sans-serif;color:#64748b}@bottom-left{content:'Practise online with answers & All-India rank: ${SITE.host}';font:500 7.5pt system-ui,sans-serif;color:#64748b}}}` }} />
        {/* One premium light theme everywhere: phones in dark mode (and Chrome's forced dark) get the same, readable
            design. The old saved dark choice is cleared. */}
        <script dangerouslySetInnerHTML={{ __html: "try{localStorage.removeItem('sro:theme')}catch(e){}" }} />
        {/* A tab left open across a deploy can fail to load a code file: reload the page once instead of showing an error */}
        <script dangerouslySetInnerHTML={{ __html: RECOVER }} />
        <meta name="sro-stats" content={STATS} />
      </head>
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <BottomNav />
        <NavHighlighter />
        <AccountHost />
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
        </Script>
        <Script id="adsense-outside-india" strategy="afterInteractive">{ADS_OUTSIDE_INDIA}</Script>
        <JsonLd data={graph(orgLd(), { '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: SITE.url, name: SITE.name, potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/pyq/?q={search_term_string}`, 'query-input': 'required name=search_term_string' } })} />
      </body>
    </html>
  );
}
