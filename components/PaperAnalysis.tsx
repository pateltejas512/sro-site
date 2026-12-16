// Topic-wise and marks-wise breakdown of one paper. Open on the free sample paper; on every other paper it is
// shown blurred with an Unlock until the student owns the exam (article[data-lock] gets .is-own from components/owned.ts).
import type { Paper, Question } from '@/lib/types';
import { unlockAttrs, offerOf } from '@/lib/locks';

type Row = { name: string; n: number; marks: number; topics: { name: string; n: number }[] };

export function analyse(p: Paper, qs: Question[]) {
  const per = p.marks && p.totalQuestions ? p.marks / p.totalQuestions : 1;
  const map = new Map<string, Row>();
  for (const q of qs) {
    const k = q.subject || q.section || 'General';
    const r = map.get(k) ?? { name: k, n: 0, marks: 0, topics: [] };
    r.n += 1; r.marks += per;
    const t = r.topics.find((x) => x.name === (q.topic || q.chapter));
    if (t) t.n += 1; else r.topics.push({ name: q.topic || q.chapter, n: 1 });
    map.set(k, r);
  }
  const rows = [...map.values()].sort((a, b) => b.n - a.n);
  rows.forEach((r) => r.topics.sort((a, b) => b.n - a.n));
  return { rows, per, topics: rows.reduce((s, r) => s + r.topics.length, 0), total: qs.length * per };
}

const fmt = (m: number) => (Number.isInteger(m) ? String(m) : m.toFixed(1));

export default function PaperAnalysis({ p, qs, exam, locked, testUrl }: { p: Paper; qs: Question[]; exam: string; locked: boolean; testUrl: string }) {
  if (qs.length < 3) return null;
  const { rows, per, topics, total } = analyse(p, qs);
  const max = Math.max(...rows.map((r) => r.n));
  return (
    <article id="analysis" className={`v2 pa section scroll-mt-24 ${locked ? 'is-locked' : ''}`} {...(locked ? { 'data-lock': exam } : {})} aria-labelledby="pa-h">
      <div className="rounded-[20px] border border-line bg-paper p-4 md:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="pa-h" className="m-0 text-[1.15rem] font-bold">Paper analysis</h2>
          <span className="text-[0.85rem] text-muted"><b className="text-text">{rows.length}</b> {rows.length > 1 ? 'subjects' : 'subject'} · <b className="text-text">{topics}</b> topics · <b className="text-text">{fmt(total)}</b> marks{per !== 1 ? ` · ${fmt(per)} per question` : ''}</span>
        </div>
        <div className={`pa-body relative mt-3 ${locked ? 'min-h-[230px]' : ''}`}>
          <ul className="m-0 grid list-none gap-3 p-0">
            {rows.map((r) => (
              <li key={r.name}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[0.93rem]">
                  <b>{r.name}</b>
                  <span className="shrink-0 tabular-nums text-muted"><b className="text-text">{r.n}</b> Qs · <b className="text-text">{fmt(r.marks)}</b> marks · {Math.round((r.n / qs.length) * 100)}%</span>
                </div>
                <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#eceef3]"><span className="block h-full rounded-full bg-ink" style={{ width: `${Math.max(4, Math.round((r.n / max) * 100))}%` }} /></span>
                <p className="m-0 mt-1.5 text-[0.82rem] leading-relaxed text-muted">{r.topics.slice(0, 8).map((t, k) => <span key={t.name}>{k ? ' · ' : ''}{t.name} <b className="text-text">{t.n}</b></span>)}{r.topics.length > 8 ? ` · +${r.topics.length - 8} more` : ''}</p>
              </li>
            ))}
          </ul>
          {locked && (
            <div className="pa-lock absolute inset-0 grid place-items-center rounded-2xl bg-paper/40 p-4 text-center">
              <div className="max-w-[300px] rounded-2xl bg-night px-5 py-4 text-paper shadow-[0_18px_40px_-18px_rgba(14,21,64,.6)]">
                <b className="block text-[1rem]">See where the marks came from</b>
                <span className="mt-1 block text-[0.85rem] text-white/75">Topic-wise and marks-wise analysis of every paper comes with {offerOf(exam).name}.</span>
                <button type="button" {...unlockAttrs(exam, testUrl)} className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gold px-4 font-bold text-[#231300]">Unlock analysis</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
