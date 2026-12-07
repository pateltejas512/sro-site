'use client';
// Share a page on WhatsApp / Telegram / anywhere. When the student is signed in, the link carries their partner
// code (?ref=CODE), so a friend who buys a test series through it earns them commission (MockExam Partner).
// The channel goes in utm_source, so the admin "Sources" report shows which app the visit came from.
import { useEffect, useState } from 'react';
import { SITE } from '@/lib/site';

const myRef = () => { try { return JSON.parse(localStorage.getItem('sro:demo-user') || 'null')?.refCode || localStorage.getItem('sro:myref') || ''; } catch { return ''; } };
const link = (path: string, ch: string) => {
  const ref = myRef();
  const q = new URLSearchParams({ ...(ref ? { ref } : {}), utm_source: ch, utm_medium: ref ? 'partner' : 'share' });
  return `${SITE.url}${path}?${q}`;
};

export default function ShareBar({ path, text, compact = false }: { path: string; text: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare('share' in navigator), []);
  const open = (url: string) => window.open(url, '_blank', 'noopener');
  const copy = async () => {
    try { await navigator.clipboard.writeText(link(path, 'copy')); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };
  const native = async () => {
    try { await navigator.share({ title: text, text, url: link(path, 'share') }); } catch {}
  };
  return (
    <div className={`share-bar${compact ? ' compact' : ''}`} role="group" aria-label="Share">
      {!compact && <span className="sbx-l">Share with friends</span>}
      <button type="button" className="sbx wa" onClick={() => open('https://wa.me/?text=' + encodeURIComponent(`${text}\n${link(path, 'whatsapp')}`))}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2 1-2.3.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z" /></svg>
        WhatsApp
      </button>
      <button type="button" className="sbx tg" onClick={() => open('https://t.me/share/url?url=' + encodeURIComponent(link(path, 'telegram')) + '&text=' + encodeURIComponent(text))}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M21.9 4.6 18.8 19c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.4-.1-.6-.6-.2L6.6 12.8 1.9 11.3c-1-.3-1-1 .2-1.5L20.5 2.7c.9-.3 1.6.2 1.4 1.9Z" /></svg>
        Telegram
      </button>
      <button type="button" className="sbx" onClick={copy}>{copied ? '✓ Copied' : 'Copy link'}</button>
      {canShare && <button type="button" className="sbx" onClick={native} aria-label="More apps">More</button>}
    </div>
  );
}
