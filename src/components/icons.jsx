const ROLE_PATHS = {
  Vanguard: <path d="M10 2.2 3.8 4.6v4.6c0 4 2.6 7 6.2 8.6 3.6-1.6 6.2-4.6 6.2-8.6V4.6L10 2.2Z" />,
  Duelist: (
    <>
      <circle cx="10" cy="10" r="5.6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 1.5v4.2M10 14.3v4.2M1.5 10h4.2M14.3 10h4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="10" r="1.6" />
    </>
  ),
  Strategist: <path d="M7.6 2.5h4.8v5.1h5.1v4.8h-5.1v5.1H7.6v-5.1H2.5V7.6h5.1V2.5Z" />,
};

export function RoleIcon({ role, className = 'role-icon' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      {ROLE_PATHS[role] ?? <circle cx="10" cy="10" r="4" />}
    </svg>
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

export function CloseIcon({ size = 14 }) {
  return (
    <svg viewBox="0 0 14 14" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M3 3l8 8M11 3l-8 8" />
    </svg>
  );
}
