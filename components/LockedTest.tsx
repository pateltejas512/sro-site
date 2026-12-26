'use client';
// Real exam mode of a sold paper. The page has the questions but not the answers: for a student who owns the exam they
// come from SRO Studio (/pyq-ans, checks the purchase) before the test opens; everyone else sees the offer.
import { useCallback, useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { myAccess, ownedUntil, paperAnswers } from '@/lib/api';
import PaperTest from './PaperTest';

export default function LockedTest({ exam, locked, ...test }: { exam: string; locked: ReactNode } & ComponentProps<typeof PaperTest>) {
  const [own, setOwn] = useState(false);
  const [key, setKey] = useState<Record<string, string> | null>(null);
  const [failed, setFailed] = useState(false);
  const paper = test.paper;

  useEffect(() => {
    let live = true;
    const check = (fresh = false) => myAccess(fresh).then((a) => { if (live) setOwn(!!ownedUntil(a, 'pyq', exam)); });
    check();
    const again = () => check(true);
    window.addEventListener('sro:paid', again);
    window.addEventListener('sro:user', again);
    return () => { live = false; window.removeEventListener('sro:paid', again); window.removeEventListener('sro:user', again); };
  }, [exam]);

  const load = useCallback(() => {
    setFailed(false);
    paperAnswers(paper.key).then((items) => { if (items && Object.keys(items).length) setKey(items); else setFailed(true); });
  }, [paper.key]);
  useEffect(() => { if (own && !key) load(); }, [own, key, load]);

  if (!own) return <>{locked}</>;
  if (!key) {
    return (
      <div className="wrap" style={{ maxWidth: 560, minHeight: '60vh' }} aria-busy={!failed} aria-live="polite">
        <div className="card pad-lg section" style={{ marginTop: 24, textAlign: 'center' }}>
          <b>{failed ? 'The test could not be opened' : 'Opening your test…'}</b>
          <p className="muted small">{failed ? 'Check your internet connection and try again. Your purchase is safe.' : paper.title}</p>
          {failed && <button type="button" className="btn btn-primary" onClick={load}>Try again</button>}
        </div>
      </div>
    );
  }
  const questions = paper.questions.filter((q) => key[q.id]).map((q) => ({ ...q, answer: key[q.id][0] as 'A', ...(key[q.id][1] ? { answer2: key[q.id][1] as 'A' } : {}) }));
  return <PaperTest {...test} paper={{ ...paper, questions }} />;
}
