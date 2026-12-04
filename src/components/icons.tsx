import type { CSSProperties, ReactNode } from 'react';
import { heroIconPath, roleIconPath } from '@/lib/icons';
import { useGame } from './GameContext';

const ROLE_PATHS: Record<string, ReactNode> = {
  Vanguard: <path d="M10 2.2 3.8 4.6v4.6c0 4 2.6 7 6.2 8.6 3.6-1.6 6.2-4.6 6.2-8.6V4.6L10 2.2Z" />,
  Duelist: (
    <>
      <circle cx="10" cy="10" r="5.6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 1.5v4.2M10 14.3v4.2M1.5 10h4.2M14.3 10h4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="10" r="1.6" />
    </>
  ),
  Strategist: <path d="M7.6 2.5h4.8v5.1h5.1v4.8h-5.1v5.1H7.6v-5.1H2.5V7.6h5.1V2.5Z" />,
  Initiator: (
    <>
      <path
        fillRule="evenodd"
        d="M10 4.2c-4.3 0-7.4 3.2-8.5 5.8 1.1 2.6 4.2 5.8 8.5 5.8s7.4-3.2 8.5-5.8c-1.1-2.6-4.2-5.8-8.5-5.8Zm0 9.3a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
      />
      <circle cx="10" cy="10" r="1.7" />
    </>
  ),
  Controller: <path d="M5.8 16h8.6a3.8 3.8 0 0 0 .6-7.5 5 5 0 0 0-9.6-1.2A4.4 4.4 0 0 0 5.8 16Z" />,
  Sentinel: (
    <>
      <path d="M6.4 8.5V6.6a3.6 3.6 0 0 1 7.2 0v1.9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path fillRule="evenodd" d="M5.5 8.5h9a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 16v-6a1.5 1.5 0 0 1 1.5-1.5Zm4.5 3a1.3 1.3 0 0 0-.7 2.4v1.4h1.4v-1.4a1.3 1.3 0 0 0-.7-2.4Z" />
    </>
  ),
};

export function RoleIcon({ role, className = 'role-icon' }: { role: string; className?: string }) {
  const game = useGame();
  if (game?.icons) {
    const style = { '--icon': `url(${roleIconPath(game.id, role)})` } as CSSProperties;
    return <span className={`${className} role-icon-img`} style={style} aria-hidden="true" />;
  }
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      {ROLE_PATHS[role] ?? <circle cx="10" cy="10" r="4" />}
    </svg>
  );
}

export function HeroAvatar({ hero, className = 'avatar', size = 96 }: { hero: string; className?: string; size?: number }) {
  const game = useGame();
  if (!game?.icons) return null;
  return (
    <img
      className={className}
      src={heroIconPath(game.id, hero)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
}

export function DiceIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <rect x="2.5" y="2.5" width="15" height="15" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="7" cy="7" r="1.4" fill="currentColor" />
      <circle cx="13" cy="13" r="1.4" fill="currentColor" />
      <circle cx="10" cy="10" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function ShuffleIcon() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 5.5h3.2c2.2 0 3.3 1 4.3 3l.6 1.2c1 2 2.1 3 4.3 3h2.6" />
      <path d="M2.5 14.5h3.2c1.6 0 2.6-.5 3.4-1.5M12.4 7c.8-1 1.8-1.5 3.4-1.5h1.7" />
      <path d="m15.3 3.3 2.2 2.2-2.2 2.2M15.3 10.5l2.2 2.2-2.2 2.2" />
    </svg>
  );
}

export function BanIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="5" y1="15" x2="15" y2="5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function CloseIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 14 14" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M3 3l8 8M11 3l-8 8" />
    </svg>
  );
}
