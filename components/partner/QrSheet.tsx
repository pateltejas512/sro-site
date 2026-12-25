'use client';
import { useEffect, useRef } from 'react';
import { btn, type T } from './ui';

export default function QrSheet({ url, name, t, onClose }: { url: string; name: string; t: T; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    dlg.current?.showModal();
    import('./poster').then(({ drawQr }) => { const c = cv.current?.getContext('2d'); if (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 900, 900); drawQr(c, url, 30, 30, 840, '#111'); } });
  }, [url]);
  const save = () => { const a = document.createElement('a'); a.href = cv.current!.toDataURL('image/png'); a.download = `qr-${url.split('/').pop()}.png`; a.click(); };
  return (
    <dialog ref={dlg} onClose={onClose} onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }} className="v2 m-auto w-[min(360px,92vw)] rounded-[22px] border-0 bg-paper p-5 text-text backdrop:bg-black/45" aria-label={t('qr')}>
      <b className="block truncate text-[1rem]">{name}</b>
      <canvas ref={cv} width={900} height={900} className="mt-3 block w-full rounded-xl border border-line" role="img" aria-label={`${t('qr')}: ${url}`} />
      <p className="m-0 mt-2 text-center text-[0.86rem] font-semibold text-ink">{url.replace(/^https?:\/\//, '')}</p>
      <div className="mt-4 grid grid-cols-2 gap-2"><button type="button" className={btn.line} onClick={() => dlg.current?.close()}>{t('close')}</button><button type="button" className={btn.main} onClick={save}>{t('download')}</button></div>
    </dialog>
  );
}
