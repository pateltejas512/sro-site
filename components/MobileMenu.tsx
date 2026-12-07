'use client';
// Mobile drawer: a native <dialog> (focus trap, Esc to close, back-button friendly) holding server-rendered links.
// Only the site's own menu: account, study sections, exams, updates (no WordPress post links).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IMenu, IClose, ISun, IMoon } from './Icons';


export default function MobileMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClose = () => { setOpen(false); document.documentElement.classList.remove('menu-open'); };
    const onClick = (e: MouseEvent) => {
      if (e.target === d) d.close(); // tap on the backdrop
      if ((e.target as HTMLElement).closest('a[href]')) d.close();
    };
    d.addEventListener('close', onClose);
    d.addEventListener('click', onClick);
    return () => { d.removeEventListener('close', onClose); d.removeEventListener('click', onClick); };
  }, []);

  const show = () => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    setOpen(true);
    document.documentElement.classList.add('menu-open');
  };

  return (
    <>
      <button type="button" className="icon-btn menu-btn" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={open} onClick={show}><IMenu /></button>
      <dialog ref={ref} className="drawer" aria-label="Menu">
        <div className="drawer-in">
          <div className="drawer-top">
            <b>Menu</b>
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => ref.current?.close()}><IClose /></button>
          </div>
          <form className="drawer-search" action="/pyq/" role="search">
            <label htmlFor="mq" className="sr-only">Search exams, papers, topics</label>
            <input id="mq" name="q" placeholder="Search exam, paper, topic…" autoComplete="off" enterKeyHint="search" />
          </form>
          {children}
        </div>
      </dialog>
    </>
  );
}
