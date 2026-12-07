// Score Booster card: "+N marks possible" and, per topic, where you are now, the next target, the marks it adds and
// a button to practise exactly that topic. Used after a test (TestEngine) and in My study (server numbers).
import type { Boost } from '@/lib/booster';

export default function ScoreBooster({ items, total, links = {}, title = 'Score Booster', sub, compact = false }:
  { items: Boost[]; total: number; links?: Record<string, string>; title?: string; sub?: string; compact?: boolean }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="sb-h" className="sb">
      <div className="sb-head">
        <div className="sb-total" aria-hidden="true"><b>+{total}</b><span>marks</span></div>
        <div className="sb-title">
          <h2 id="sb-h">{title}</h2>
          <p>{sub ?? `Fix these ${items.length} topics and your next paper can go up by about ${total} marks.`}</p>
        </div>
      </div>
      <ol className="sb-list">
        {items.map((x, i) => {
          const href = links[x.topic.toLowerCase()];
          return (
            <li key={x.topic} className="sb-row">
              <span className="sb-n" aria-hidden="true">{i + 1}</span>
              <div className="sb-main">
                <div className="sb-top">
                  <b className="sb-topic">{x.topic}</b>
                  <span className="sb-gain">+{x.gain} marks</span>
                </div>
                <div className="sb-bar" role="img" aria-label={`Now ${x.now}% right, target ${x.target}%`}>
                  <i className="sb-now" style={{ width: `${Math.max(3, x.now)}%` }} />
                  <i className="sb-goal" style={{ left: `${x.now}%`, width: `${Math.max(2, x.target - x.now)}%` }} />
                </div>
                <div className="sb-meta">
                  <span>{x.right}/{x.seen} right now · target {x.target}%{!compact && x.chapter && x.chapter !== x.topic ? ` · ${x.chapter}` : ''}</span>
                  {href ? <a className="sb-go" href={href}>Practise {x.practice} Qs</a> : <span className="sb-q">Practise {x.practice} Qs</span>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
