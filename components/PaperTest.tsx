'use client';
// Real exam mode for a previous year paper. "?part=part-a" (from the paper page) runs just that part
// with its own timer and saved progress; without it the whole paper runs.
import { useEffect, useState } from 'react';
import TestEngine, { type TPaper } from './TestEngine';
import BatchStrip from './BatchStrip';
import * as api from '@/lib/api';

export default function PaperTest({ paper, perQ, parts, locked, exam = '' }: { paper: TPaper; perQ: number; parts: { slug: string; name: string; from: number; to: number }[]; locked?: boolean; exam?: string }) {
  const [part, setPart] = useState<string | null | undefined>(undefined);
  // locked paper (batch exam): Real exam mode is part of the batch / SRO Jeet
  const [open, setOpen] = useState<boolean | null>(locked ? null : true);
  useEffect(() => { setPart(new URLSearchParams(window.location.search).get('part')); }, []);
  useEffect(() => {
    if (!locked) return;
    const check = (fresh: boolean) => api.myAccess(fresh).then((a) => setOpen(api.pyqOpen(a, exam)));
    check(false);
    const again = () => check(true);
    window.addEventListener('sro:paid', again); window.addEventListener('sro:user', again);
    return () => { window.removeEventListener('sro:paid', again); window.removeEventListener('sro:user', again); };
  }, [locked, exam]);
  if (part === undefined || open === null) return <div className="wrap" style={{ minHeight: '60vh' }} aria-busy="true" />;
  if (!open) {
    return (
      <div className="wrap" style={{ maxWidth: 720, paddingTop: 24 }}>
        <div className="card pad-lg" style={{ display: 'grid', gap: 14 }}>
          <span className="chip gold" style={{ justifySelf: 'start' }}>Real exam mode · in the batch</span>
          <h1 style={{ fontSize: 'clamp(1.2rem,1rem + 0.8vw,1.5rem)', margin: 0 }}>{paper.title}</h1>
          <p className="muted" style={{ margin: 0 }}>Attempt this paper with timer, palette and negative marking, then see your score, accuracy and the full solution of every question.</p>
          <BatchStrip exam={exam} title="Unlock this paper in Real exam mode" points={['Every GETCO · MGVCL · UGVCL · DGVCL paper as a timed test', 'Full step-by-step solutions', 'Full-length Tier 1 / Tier 2 mock tests']} />
          <p className="small muted" style={{ margin: 0 }}>Already bought? <button type="button" className="link-btn" data-login="Sign in with the Google account you paid with.">Sign in</button> · Questions with answers stay free on the <a href={paper.paperUrl}>paper page</a>.</p>
        </div>
      </div>
    );
  }
  const r = part ? parts.find((x) => x.slug === part) : undefined;
  if (!r) return <TestEngine key="all" paper={paper} />;
  const questions = paper.questions.filter((q) => q.qNo >= r.from && q.qNo <= r.to);
  const p: TPaper = { ...paper, key: `${paper.key}/${r.slug}`, title: `${paper.title} · ${r.name}`, seconds: Math.round(perQ * questions.length), questions };
  return <TestEngine key={r.slug} paper={p} />;
}
