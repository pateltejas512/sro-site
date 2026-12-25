'use client';
import I3D from '@/components/I3D';
import type { T } from './ui';
import type { Tool } from './words';

const TOOLS: { k: Tool; icon: string }[] = [{ k: 'reel', icon: 'mobile' }, { k: 'story', icon: 'sparkles2' }, { k: 'group', icon: 'trophy2' }, { k: 'poster', icon: 'megaphone' }, { k: 'quiz', icon: 'puzzle' }, { k: 'caption', icon: 'chat' }, { k: 'script', icon: 'speak' }, { k: 'page', icon: 'globe' }];
export function ToolGrid({ t, on, pick }: { t: T; on?: Tool; pick: (k: Tool) => void }) {
  return (
    <div className="grid grid-cols-4 gap-x-1 gap-y-2 md:grid-cols-8" role="group" aria-label={t('tools')}>
      {TOOLS.map(({ k, icon }) => <button key={k} type="button" aria-pressed={on === undefined ? undefined : on === k} onClick={() => pick(k)} className="group flex min-w-0 flex-col items-center gap-1.5 !rounded-2xl px-0.5 py-1.5 text-center"><span className={`grid size-[58px] place-items-center rounded-[19px] transition-transform group-active:scale-95 ${on === k ? 'bg-[#ffe1c4] ring-2 ring-[#c94a12]' : 'bg-[#fff3e2]'}`}><I3D name={icon} size={38} eager /></span><span className={`text-[0.76rem] font-semibold leading-tight ${on === k ? 'text-[#8f3208]' : ''}`}>{t(k)}</span></button>)}
    </div>
  );
}
