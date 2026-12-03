'use client';
// Shows `locked` (server-rendered sales gate) until the student is known to own the exam, then `owned`.
import { useEffect, useState, type ReactNode } from 'react';
import { myAccess, ownedUntil } from '@/lib/api';

export default function OwnSwap({ exam, owned, locked }: { exam: string; owned: ReactNode; locked: ReactNode }) {
  const [own, setOwn] = useState(false);
  useEffect(() => {
    const check = (fresh = false) => myAccess(fresh).then((a) => setOwn(!!ownedUntil(a, 'exam', exam)));
    check();
    const again = () => check(true);
    window.addEventListener('sro:paid', again);
    window.addEventListener('sro:user', again);
    return () => { window.removeEventListener('sro:paid', again); window.removeEventListener('sro:user', again); };
  }, [exam]);
  return <>{own ? owned : locked}</>;
}
