// Home "Sarkari Result 2026" board: the newest jobs, results, admit cards and answer keys from WordPress,
// server-rendered so Google sees every headline and link on the home page (the home page ranked for
// "sarkari result 2026" with exactly this list), refreshed live for visitors by UpdatesEnhancer.
import I3D from '../I3D';
import UpdatesEnhancer from '../UpdatesEnhancer';
import { BOARDS, type Board, type Post } from '@/lib/wp';

const SHOW = ['jobs', 'results', 'admit', 'keys'] as const;
const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export default function SarkariBoard({ board, asOf }: { board: Board; asOf: string }) {
  return (
    <section aria-labelledby="sr-h" className="sb2" id="sro-updates">
      <div className="sb2-head">
        <div>
          <h2 id="sr-h">Sarkari Result 2026 – latest jobs, results &amp; admit cards</h2>
          <p>Gujarat and All-India · updated {new Date(asOf + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <a className="sb2-all" href="/updates/">All updates</a>
      </div>
      <div className="sb2-grid">
        {SHOW.map((k) => {
          const b = BOARDS.find((x) => x.key === k)!;
          const list: Post[] = (board[k] ?? []).slice(0, 8);
          return (
            <div key={k} className="sb2-card">
              <div className="sb2-ch"><span className="sb2-ic"><I3D name={b.i3d} size={26} /></span><h3>{b.label}</h3><a href={`/category/${b.slug}/`}>View all</a></div>
              <ul className="upd-list sb2-list" data-board={k} data-cat={b.cat}>
                {list.map((p) => (
                  <li key={p.u}><a href={p.u}><span className="upd-t">{p.t}</span><span className="upd-m"><time dateTime={p.d}>{fmt(p.d)}</time></span></a></li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <UpdatesEnhancer />
    </section>
  );
}
