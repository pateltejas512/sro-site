'use client';
// "Today" on My study: the server's daily plan (SRO_Journey_Algo::plan) as a checklist, streak, level,
// predicted score and the 7-day chart. Opens the goal sheet on first visit after a purchase.
import { useCallback, useEffect, useState } from 'react';
import * as api from '@/lib/api';
import type { Journey, PlanTask } from '@/lib/api';
import I3D from '../I3D';
import GoalSheet, { type GoalExam } from './GoalSheet';

const PHASE: Record<Journey['plan']['phase'], string> = {
  foundation: 'Foundation phase', practice: 'Practice phase', sprint: 'Sprint — mock every 2 days', final: 'Final week — revise, don’t learn new', open: 'Daily plan',
};

function taskView(t: PlanTask, exam: GoalExam | undefined, topicUrl: (s: string) => string | undefined) {
  const ex = exam?.short ?? 'your exam';
  switch (t.kind) {
    case 'review': return { art: 'repeat', title: `Revise ${t.count} mistakes`, sub: 'Due today in your revision box', url: '/revise/', cta: 'Revise' };
    case 'mock': return { art: 'stopwatch', title: `Full mock test · ${ex}`, sub: `${t.minutes} min · real exam mode, rank after`, url: exam ? `/test-series/${exam.slug}/` : '/test-series/', cta: 'Start' };
    case 'mock-weekend': return { art: 'calendar3', title: 'Full mock this weekend', sub: 'Keep 2 hours free on Saturday or Sunday', url: exam ? `/test-series/${exam.slug}/` : '/test-series/', cta: 'See mocks' };
    case 'topic': return t.topic
      ? { art: 'bullseye', title: `Practise ${t.count} Qs · ${t.topic}`, sub: t.gain ? `Weak topic · up to +${t.gain} marks` : 'From your last tests', url: topicUrl(t.topic) ?? '/mcq/', cta: 'Practise' }
      : { art: 'fire', title: `Practise ${t.count} most-asked Qs`, sub: `Top topics of ${ex}`, url: exam ? `/pyq/${exam.slug}/#weightage` : '/mcq/', cta: 'Practise' };
    default: return { art: 'memo', title: 'Daily quiz · 10 PYQs', sub: '8 minutes · keeps your streak alive', url: '/daily-quiz/', cta: 'Play' };
  }
}

export default function TodayPlan({ exams, topics }: { exams: GoalExam[]; topics: Record<string, string> }) {
  const [j, setJ] = useState<Journey | null | undefined>(undefined);
  const [sheet, setSheet] = useState(false);
  const load = useCallback(() => api.myJourney().then(setJ), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!j) return;
    const p = new URLSearchParams(location.search);
    if (p.get('notify') === 'off' && j.goal?.notify !== false) api.saveGoal({ notify: false }).then(setJ).catch(() => {});
    let shown = false;
    try { shown = sessionStorage.getItem('sro:goal-asked') === '1'; } catch {}
    if (p.get('setup') === '1' || (j.stage.next === 'goal' && !shown)) {
      setSheet(true);
      try { sessionStorage.setItem('sro:goal-asked', '1'); } catch {}
    }
  }, [j]);

  if (j === undefined) return <div className="h-40 animate-pulse rounded-[24px] bg-paper" aria-label="Loading your plan" />;
  if (!j) return null;
  const exam = exams.find((e) => e.slug === j.goal?.exam);
  const topicUrl = (s: string) => topics[s.toLowerCase()];
  const pct = j.plan.minutes ? Math.round((100 * j.plan.doneMinutes) / j.plan.minutes) : 0;
  const maxMin = Math.max(30, ...j.week.map((w) => w.minutes));
  const dl = j.goal?.daysLeft;

  return (
    <section aria-labelledby="today-h" className="jy">
      <div className="jy-head">
        <div className="jy-ring" style={{ ['--p' as string]: pct }} aria-label={`${pct}% of today's plan done`}><b>{pct}%</b><span>done</span></div>
        <div className="min-w-0 grow">
          <p className="jy-kick">{PHASE[j.plan.phase]}{dl != null && dl >= 0 ? ` · ${dl === 0 ? 'exam today' : `${dl} days to ${exam?.short ?? 'exam'}`}` : ''}</p>
          <h2 id="today-h" className="jy-title">Today’s plan · {j.plan.minutes} min</h2>
          <button type="button" className="jy-edit" onClick={() => setSheet(true)}>{j.goal ? 'Change exam date / daily time' : 'Set your exam date for a day-by-day plan'}</button>
        </div>
      </div>

      <ol className="jy-tasks">
        {j.plan.tasks.map((t) => {
          const v = taskView(t, exam, topicUrl);
          return (
            <li key={t.id} className={t.done ? 'is-done' : ''}>
              <span className="jy-ic"><I3D name={v.art} size={30} /></span>
              <span className="jy-tx"><b>{v.title}</b><small>{v.sub}{t.minutes ? ` · ${t.minutes} min` : ''}</small></span>
              {t.done ? <span className="jy-ok" aria-label="Done">✓</span> : <a href={v.url} className="jy-go">{v.cta}</a>}
            </li>
          );
        })}
      </ol>

      <div className="jy-stats">
        <div className="jy-stat">
          <I3D name="fire" size={30} />
          <span><b>{j.streak.current} day{j.streak.current === 1 ? '' : 's'}</b><small>{j.streak.today ? 'streak — done today' : j.streak.current ? 'streak — study today to keep it' : `best ${j.streak.best} days`}</small></span>
        </div>
        <div className="jy-stat">
          <I3D name="medal" size={30} />
          <span className="min-w-0 grow"><b>Level {j.level.n} · {j.level.name}</b><small>{j.level.next ? `${j.level.next - j.level.xp} XP to ${j.level.nextName}` : `${j.level.xp} XP · top level`}</small>
            <i className="jy-bar"><i style={{ width: `${j.level.pct}%` }} /></i></span>
        </div>
        <div className="jy-stat">
          <I3D name="chart-up" size={30} />
          {j.predict
            ? <span><b>{Math.round(j.predict.now)}% expected</b><small>next test {Math.round(j.predict.low)}–{Math.round(j.predict.high)}% · {j.predict.trend >= 0 ? '▲' : '▼'} {Math.abs(j.predict.trend)} per test</small></span>
            : <span><b>Score forecast</b><small>after 2 full tests</small></span>}
        </div>
      </div>

      <div className="jy-week" aria-label="Minutes studied, last 7 days">
        {j.week.map((w) => {
          const d = new Date(w.day + 'T00:00:00');
          return (
            <div key={w.day} className={w.day === j.today ? 'is-today' : ''} title={`${w.minutes} min · ${w.qs} questions`}>
              <i style={{ height: `${Math.max(6, Math.round((100 * w.minutes) / maxMin))}%` }} className={w.minutes ? '' : 'is-zero'} />
              <span>{d.toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
            </div>
          );
        })}
      </div>

      {sheet && <GoalSheet exams={exams} goal={j.goal} onClose={() => setSheet(false)} onSaved={(n) => { setJ(n); setSheet(false); }} />}
    </section>
  );
}
