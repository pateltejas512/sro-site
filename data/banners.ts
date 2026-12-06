// Home page offer banners uploaded in SRO Studio (Library → Home banners). They slide after the SRO Jeet banner.
// Expired (past "show until") and switched-off banners are left out at build time.
import studio from './studio/export.json';

export interface ImageBanner { image: string; mobile?: string; alt: string; link?: string; until?: string; on?: boolean }

const today = new Date().toISOString().slice(0, 10);

export const IMAGE_BANNERS: ImageBanner[] = (((studio as unknown as { library?: { banners?: ImageBanner[] } }).library?.banners) ?? [])
  .filter((b) => b.image && b.on !== false && (!b.until || b.until >= today));
