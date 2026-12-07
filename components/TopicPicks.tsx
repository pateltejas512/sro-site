'use client';
// "Practise by topic", picked for this student. Score of a topic = Σ over the student's exams of
// (exam weight × topic's share of that exam's PYQs × 100) + a boost for topics the student is weak in.
// Exam weights: bought (batch / pack / exam) 5, chosen exam 3, recently opened exams 2 → 1.
// Signed-out visitors with no history see the most asked topics across all exams (also the server render).
import { useEffect, useState } from 'react';
import Link from './SmartLink';
import BoardLogo from './BoardLogo';
import { myAccess, myProgress } from '@/lib/api';
import { getExamPref } from './home/exam-pref';
import { recentExams } from './TrackExam';
import type { PickData, PickTopic } from '@/lib/topicPicks';

interface Card extends PickTopic { why: string; exam?: string; weak?: boolean }

const norm = (s: string) => s.trim().toLowerCase();

export default function TopicPicks({ data, limit = 8 }: { data: PickData; limit?: number }) {
  const [cards, setCards] = useState<Card[]>(() => data.global.slice(0, limit).map((t) => ({ ...t, why: 'Most asked across exams' })));
  const [forWho, setForWho] = useState<{ exam: string; why: string } | null>(null);

  useEffect(() => {
    let off = false;
    (async () => {
      const w = new Map<string, number>();
      const src = new Set<string>();
      const add = (slug: string | null | undefined, v: number) => { if (slug && data.exams.some((e) => e.slug === slug)) w.set(slug, Math.max(w.get(slug) ?? 0, v)); };
      const rec = recentExams(); rec.forEach((s, i) => add(s, Math.max(1, 2 - i * 0.25))); if (rec.length) src.add('the exams you opened');
      const pref = getExamPref(); add(pref, 3); if (pref) src.add('your chosen exam');
      const a = await myAccess().catch(() => null);
      if (a?.signedIn) {
        Object.keys(a.exams ?? {}).forEach((k) => add(k.split('|')[0], 5));
        Object.keys(a.bundles ?? {}).forEach((id) => add(data.bundles[id], 5));
        Object.keys(a.pyq ?? {}).forEach((k) => add(k, 4));
        if (Object.keys(a.exams ?? {}).length || Object.keys(a.bundles ?? {}).length) src.add('the test series you bought');
      }
      const weak = a?.signedIn ? ((await myProgress().catch(() => null))?.weak ?? []) : [];
      if (off || (!w.size && !weak.length)) return;

      const score = new Map<string, { s: number; best: number; c: Card }>();
      for (const [slug, wt] of w) {
        const ex = data.exams.find((e) => e.slug === slug)!;
        for (const t of ex.topics) {
          const k = norm(t.t);
          const s = wt * (t.n / ex.total) * 100;
          const c: Card = { ...t, exam: ex.short, why: `${t.n.toLocaleString('en-IN')} Qs asked in ${ex.short}` };
          const cur = score.get(k);
          if (!cur) score.set(k, { s, best: s, c });
          else { cur.s += s; if (s > cur.best) { cur.best = s; cur.c = c; } }
        }
      }
      for (const x of weak) {
        if (!x.gain || x.gain <= 0) continue;
        const k = norm(x.topic);
        const hit = score.get(k) ?? (() => {
          for (const ex of data.exams) { const t = ex.topics.find((y) => norm(y.t) === k); if (t) return { s: 0, best: 0, c: { ...t, exam: ex.short, why: '' } as Card }; }
          return null;
        })();
        if (!hit) continue;
        hit.s += 40 + x.gain * 12;
        hit.c = { ...hit.c, weak: true, why: `Weak topic · +${x.gain} marks possible` };
        src.add('the questions you got wrong');
        score.set(k, hit);
      }
      const list = [...score.values()].sort((p, q) => q.s - p.s).map((x) => x.c).slice(0, limit);
      if (list.length < 4) return;
      const top = [...w.entries()].sort((p, q) => q[1] - p[1])[0]?.[0];
      const ex = data.exams.find((e) => e.slug === top)?.short;
      setForWho(ex ? { exam: ex, why: [...src].join(', ') } : null);
      setCards(list);
    })();
    return () => { off = true; };
  }, [data, limit]);

  const max = Math.max(...cards.map((c) => c.n), 1);
  const logoOf = (short?: string) => data.exams.find((e) => e.short === short)?.logo;
  return (
    <div className="tpk">
      {forWho && <p className="tpk-for">Picked for <b>{forWho.exam}</b>{forWho.why ? ` — based on ${forWho.why}` : ''}</p>}
      <ol className="tp-grid">
        {cards.map((c, i) => {
          const lg = logoOf(c.exam);
          return (
            <li key={c.u + i}>
              <Link href={c.u} className={`tp-card${c.weak ? ' is-weak' : ''}`}>
                <span className="tp-top">
                  <span className={`pq-rank r${i}`}>{i + 1}</span>
                  {lg ? <BoardLogo board={lg} size={26} /> : null}
                  {c.weak && <span className="tp-tag">Weak</span>}
                </span>
                <b className="tp-name">{c.t}</b>
                <span className="tp-bar"><i style={{ width: `${Math.max(10, Math.round((c.n / max) * 100))}%` }} /></span>
                <span className="tp-why">{c.why}</span>
                <span className="tp-go">Practise {c.n} PYQs</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
