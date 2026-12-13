import type { Metadata } from 'next';
import type { Exam, Paper, Question } from './types';
import { SITE, seoText, truncate, questionUrlIn, defaultLang, paperUrl, examUrl, examOf, paperOf, plain, chapterInfo } from './data';
import type { Lang } from './langs';

export const abs = (path: string) => `${SITE.url}${path}`;

export function meta(opts: { title: string; description: string; path: string; noindex?: boolean; type?: 'website' | 'article'; languages?: Record<string, string>; locale?: string; image?: string }): Metadata {
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: abs(opts.path), ...(opts.languages ? { languages: Object.fromEntries(Object.entries(opts.languages).map(([k, v]) => [k, abs(v)])) } : {}) },
    robots: opts.noindex ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: { title: opts.title, description: opts.description, url: abs(opts.path), siteName: SITE.name, type: opts.type ?? 'website', locale: opts.locale ?? 'en_IN', ...(opts.image ? { images: [{ url: abs(opts.image), width: 1200, height: 675, alt: opts.title }] } : {}) },
    twitter: { card: 'summary_large_image', title: opts.title, description: opts.description, ...(opts.image ? { images: [abs(opts.image)] } : {}) },
  };
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});

const KEYS = ['A', 'B', 'C', 'D'] as const;

/** Google Education Q&A markup for one question. */
export function questionLd(q: Question, lang?: Lang) {
  const l = lang && q.text[lang] ? lang : defaultLang(q);
  const t = q.text[l] ?? seoText(q);
  const correct = KEYS.indexOf(q.answer);
  const p = paperOf(q);
  return {
    '@type': 'Question',
    eduQuestionType: 'Multiple choice',
    learningResourceType: 'Practice problem',
    name: truncate(plain(t.stem), 110),
    text: plain(t.stem),
    encodingFormat: 'text/html',
    url: abs(questionUrlIn(q, l === defaultLang(q) ? undefined : l)),
    inLanguage: l,
    about: [chapterInfo(q).name, q.topic, ...(q.subtopic ? [q.subtopic] : [])].map((name) => ({ '@type': 'Thing', name })),
    isPartOf: { '@type': 'CreativeWork', name: p.title, url: abs(paperUrl(p)) },
    suggestedAnswer: t.options
      .map((o, i) => ({ '@type': 'Answer', position: i, text: plain(o), encodingFormat: 'text/html' }))
      .filter((_, i) => i !== correct),
    acceptedAnswer: {
      '@type': 'Answer',
      position: correct,
      text: plain(t.options[correct]),
      encodingFormat: 'text/html',
      answerExplanation: { '@type': 'Comment', text: plain(t.quick), encodingFormat: 'text/html' },
    },
  };
}

export function quizLd(qs: Question[], about: string, subject: string, path: string, lang?: Lang) {
  return {
    '@type': 'Quiz',
    name: about,
    url: abs(path),
    about: { '@type': 'Thing', name: about },
    inLanguage: lang ?? 'en',
    educationalAlignment: [{ '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: subject }],
    publisher: { '@id': `${SITE.url}/#org` },
    // Google reads the first questions; keeping the list short keeps big chapter/paper pages light.
    hasPart: qs.slice(0, 20).map((q) => questionLd(q, lang)),
  };
}

/**
 * Locked papers keep the answer and a one-line reason in the HTML for search engines, hidden until the student owns
 * the exam (.own-only). Google's paywalled-content markup says exactly that, so it is not read as cloaking.
 * https://developers.google.com/search/docs/appearance/structured-data/paywalled-content
 */
export const paywallLd = (path: string, name: string) => ({
  '@type': 'WebPage',
  url: abs(path),
  name,
  isAccessibleForFree: false,
  hasPart: { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.own-only' },
});

export const orgLd = () => ({
  '@type': 'Organization',
  '@id': `${SITE.url}/#org`,
  name: SITE.name,
  url: SITE.url,
  logo: abs('/icon-512.png'),
  sameAs: [SITE.telegram],
});

export function itemListLd(items: { name: string; path: string }[]) {
  return {
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: abs(it.path) })),
  };
}

export const faqLd = (faqs: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

// Title formulas from the blueprint (≤ 60 chars where possible).
export const titles = {
  // students search "<exam> question paper <year>" and "<exam> answer key": both in the title, newest year first
  exam: (e: Exam, from: number, to: number) => e.seoTitle || `${e.short} Previous Year Question Paper ${to} with Answer Key & Solutions`,
  paper: (p: Paper) => p.seoTitle || `${p.title} with Answers`,
  question: (q: Question) => `[Solved] ${truncate(plain(seoText(q).stem), 62)}`,
  topic: (topic: string, n: number) => `${topic} MCQ – ${n} Objective Questions with Answers`,
};

export { paperUrl, examUrl };

/** Fallback picture for every Product/Course — Google merchant listings make `image` mandatory. */
export const DEFAULT_PRODUCT_IMAGE = abs('/brand-logo.webp');

/** sku + mpn from the page path (Google asks for a product identifier). */
export function productIds(path: string) {
  const id = path.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'mockexam';
  return { sku: id, mpn: id };
}

/** One schema.org Offer with every field Google's merchant listing / Course info report asks for
 *  (validFrom, priceValidUntil, seller, return policy). Use this for EVERY Offer on the site. */
export function offerLd(x: { name?: string; price: number | string; url: string; validTill?: string | null }) {
  const year = new Date().getFullYear();
  return {
    '@type': 'Offer', ...(x.name ? { name: x.name } : {}), price: String(x.price), priceCurrency: 'INR', category: 'Paid',
    availability: 'https://schema.org/InStock', url: x.url,
    validFrom: `${year}-01-01T00:00:00+05:30`, priceValidUntil: x.validTill || `${year + 1}-03-31`,
    seller: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    // Digital product: instant online access, no shipping cost
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'INR' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
      },
    },
    hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'IN', returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' },
  };
}

/** A test series as schema.org Course (Course info rich result) + Product with offers (price snippet / merchant listing).
 *  Only real facts: price, tests, languages, provider. No ratings until real reviews exist. */
export function seriesLd(o: {
  name: string; description: string; path: string; image?: string; exam: string; languages: string[];
  tests: number; offers: { name?: string; price: number; was?: number | null; url?: string; validTill?: string | null }[]; updated: string;
}) {
  const url = abs(o.path);
  const img = o.image ? (o.image.startsWith('http') ? o.image : abs(o.image)) : DEFAULT_PRODUCT_IMAGE;
  const offers = o.offers.map((x) => offerLd({ name: x.name, price: x.price, url: x.url ? abs(x.url) : url, validTill: x.validTill }));
  return [
    {
      '@type': 'Course', '@id': `${url}#course`, name: o.name, description: o.description, url,
      provider: { '@type': 'Organization', name: SITE.name, sameAs: SITE.url },
      inLanguage: o.languages, educationalLevel: 'Competitive exam', teaches: `${o.exam} exam preparation with full-length mock tests and previous year papers`,
      about: { '@type': 'Thing', name: `${o.exam} exam` }, isAccessibleForFree: false, image: img,
      offers, hasCourseInstance: [{ '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `P${Math.max(1, Math.round(o.tests * 2))}H`, inLanguage: o.languages }],
      dateModified: o.updated,
    },
    {
      '@type': 'Product', '@id': `${url}#product`, name: o.name, description: o.description, url, ...productIds(o.path),
      brand: { '@type': 'Brand', name: SITE.name }, category: 'Online test series', image: img, offers,
    },
  ];
}
