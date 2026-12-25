/** A printed row of answer bubbles, `share` (0–1) of them filled. A non-zero share always shows at least part of one. */
export default function Bubbles({ share, color, n = 20 }: { share: number; color: string; n?: number }) {
  const fill = share > 0 ? Math.max(0.35, share * n) : 0;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${n * 20} 20`} className="block w-full max-w-[300px]">
      {Array.from({ length: n }, (_, j) => {
        const f = Math.max(0, Math.min(1, fill - j));
        return <g key={j}><circle cx={j * 20 + 10} cy="10" r="7.4" fill="none" stroke={f ? color : '#c3cadb'} strokeWidth="2" />{f > 0 && <circle cx={j * 20 + 10} cy="10" r="7.4" fill={color} style={f < 1 ? { clipPath: `inset(0 ${Math.round((1 - f) * 100)}% 0 0)` } : undefined} />}</g>;
      })}
    </svg>
  );
}
