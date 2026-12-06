import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

// Served as /manifest.webmanifest (same URL as the old static file).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} – Jobs, PYQ, Mock Tests, Rank`,
    short_name: SITE.short,
    description: 'Gujarat & all-India govt jobs, results, previous year papers, daily quiz and shift-wise rank.',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#14161f',
    theme_color: '#1a2b9b',
    lang: 'en-IN',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
    shortcuts: [
      { name: 'Daily Quiz', url: '/daily-quiz/', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Previous Papers', url: '/pyq/', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
