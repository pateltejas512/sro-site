// A board's official logo in a round white badge — the uploaded one (SRO Studio → Library → Boards),
// else the copy shipped in /public/logos, else SRO's own seal. Safe in server and client components.
import type { Board } from '@/data/boards';
import BoardSeal from './BoardSeal';
import { asset } from './I3D';

/** Logos shipped with the site (public/logos/<slug>.webp). Boards not listed use their seal until a logo is uploaded. */
const SHIPPED = new Set(['rrb', 'ssc', 'banking', 'gsssb', 'gpsc', 'gpssb', 'guvnl', 'gujarat-police']);
/** Logos that fill the whole badge (their own background colour). */
const FULL = new Set(['gsssb', 'rrb']);

export type LogoBoard = Pick<Board, 'slug' | 'seal' | 'short'> & { logo?: string };

export const logoSrc = (b: Pick<LogoBoard, 'slug' | 'logo'>) => b.logo || (SHIPPED.has(b.slug) ? `/logos/${b.slug}.webp` : '');

export default function BoardLogo({ board, size = 56, className = '' }: { board: LogoBoard; size?: number; className?: string }) {
  const src = logoSrc(board);
  if (!src) return <BoardSeal board={board} size={size} className={className} />;
  const full = FULL.has(board.slug) && !board.logo;
  return (
    <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-[#e3e6ef] ${className}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src.startsWith('/') ? asset(src) : src} alt="" width={size} height={size} loading="lazy" decoding="async"
        className={full ? 'size-full object-cover' : 'size-[84%] object-contain'} />
    </span>
  );
}
