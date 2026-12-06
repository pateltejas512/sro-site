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

const jakarta = localFont({ src: './fonts/jakarta-latin.woff2', weight: '200 800', display: 'swap', variable: '--font-jakarta', preload: true, fallback: ['system-ui', 'Segoe UI', 'Roboto', 'sans-serif'], adjustFontFallback: 'Arial' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `Previous Year Question Papers with Solutions – ${SITE.name}`, template: `%s | ${SITE.short}` },
  description: 'Solved previous year question papers, mock tests with All-India rank, chapter-wise MCQs and daily current affairs for every government exam, in English, Hindi and Gujarati.',
  applicationName: SITE.name,
  manifest: '/manifest.webmanifest',
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: SITE.short, statusBarStyle: 'black-translucent' },
  verification: { google: '4iduGzGWjSWU_cB8YaAxH1W7fUqe3MbA6Lt8iz052rs' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1015' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" translate="no" className={`${inter.variable} ${jakarta.variable} ${anek.variable} ${anekGu.variable} ${anekHi.variable} notranslate`} suppressHydrationWarning>
      <head>
        {/* Questions are stored in Gujarati / Hindi / English exactly as set in the exam: never let the browser
            (Chrome / Google Translate) machine-translate them — a translated option can change the meaning. */}
        <meta name="google" content="notranslate" />
        {/* Printed / saved-PDF page header and footer (brand + domain from lib/site.ts). */}
        <style dangerouslySetInnerHTML={{ __html: `@media print{@page{@top-left{content:'${SITE.name}';font:700 9pt system-ui,sans-serif;color:#2f3bdb}@top-right{content:'${SITE.host} · Free PDF';font:500 8pt system-ui,sans-serif;color:#64748b}@bottom-left{content:'Practise online with answers & All-India rank: ${SITE.host}';font:500 7.5pt system-ui,sans-serif;color:#64748b}}}` }} />
        {/* Saved theme before first paint (no flash). */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('sro:theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}" }} />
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
        <JsonLd data={graph(orgLd(), { '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: SITE.url, name: SITE.name, potentialAction: { '@type': 'SearchAction', target: `${SITE.url}/pyq/?q={search_term_string}`, 'query-input': 'required name=search_term_string' } })} />
      </body>
    </html>
  );
}
