/** One part of a picture that holds several figures: "…/q.png#xywh=x,y,w,h,W,H" (its place, and the size of the whole picture).
 *  So an option shows only its own figure, without a second file. The phone app reads the same (mobile/app/src/md.jsx). */
export const FIG_PART = /^([^#]+)#xywh=(\d+),(\d+),(\d+),(\d+),(\d+),(\d+)$/;
export const partWidth = (m: string[]) => Math.round(Math.max(72, Math.min(210, (124 * +m[4]) / +m[5], +m[4] * 1.6)));
export function PartImg({ alt, src, box: [x, y, w, h, W, H], width }: { alt: string; src: string; box: number[]; width: number }) {
  return (
    <span style={{ display: 'block', position: 'relative', overflow: 'hidden', width, maxWidth: '100%', aspectRatio: `${w} / ${h}`, margin: '2px 0', borderRadius: 6, background: '#fff' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt || 'Figure'} loading="lazy" decoding="async"
        style={{ position: 'absolute', display: 'block', maxWidth: 'none', maxHeight: 'none', height: 'auto', width: `${(W / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </span>
  );
}

/** The figure of a question: the whole picture, or its part. */
export function FigImg({ src, alt, lazy }: { src: string; alt: string; lazy?: boolean }) {
  const m = src.match(FIG_PART);
  if (m) return <PartImg alt={alt} src={m[1]} box={m.slice(2).map(Number)} width={Math.max(160, Math.min(420, +m[4]))} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />;
}
