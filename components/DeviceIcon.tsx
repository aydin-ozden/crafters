const ICONS: Record<string, React.ReactNode> = {
  "keyboard-mech": (
    <>
      <rect x="2" y="7" width="20" height="11" rx="1.5" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4, 5].map((col) => (
          <rect key={`${row}-${col}`} x={4.2 + col * 2.7} y={9 + row * 2.7} width="1.8" height="1.8" />
        ))
      )}
    </>
  ),
  "keyboard-membrane": (
    <>
      <rect x="2" y="8" width="20" height="9" rx="1" />
      {[0, 1].map((row) =>
        [0, 1, 2, 3, 4, 5, 6].map((col) => (
          <rect key={`${row}-${col}`} x={3.4 + col * 2.4} y={9.6 + row * 3} width="1.7" height="1.7" />
        ))
      )}
    </>
  ),
  mouse: (
    <>
      <path d="M12 3c4 0 6.5 3.2 6.5 8v5a6.5 6.5 0 0 1-13 0v-5C5.5 6.2 8 3 12 3Z" />
      <line x1="12" y1="3" x2="12" y2="10" />
      <rect x="11.1" y="5.5" width="1.8" height="3" rx="0.9" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="1.5" />
      <rect x="7" y="4.2" width="10" height="4" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2].map((col) => <circle key={`${row}-${col}`} cx={9 + col * 3} cy={11.5 + row * 2.6} r="0.9" />)
      )}
    </>
  ),
  "dvd-drive": (
    <>
      <rect x="2" y="6" width="20" height="12" rx="1" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" />
      <line x1="18" y1="9" x2="20" y2="9" />
    </>
  ),
  printer: (
    <>
      <rect x="4" y="9" width="16" height="8" rx="1" />
      <rect x="7" y="3" width="10" height="6" />
      <rect x="7" y="17" width="10" height="4" />
      <circle cx="17" cy="12" r="0.8" />
    </>
  ),
  router: (
    <>
      <rect x="3" y="13" width="18" height="6" rx="1" />
      <line x1="8" y1="13" x2="6" y2="4" />
      <line x1="16" y1="13" x2="18" y2="4" />
      <circle cx="7" cy="16" r="0.8" />
      <circle cx="10" cy="16" r="0.8" />
      <circle cx="13" cy="16" r="0.8" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <line x1="10" y1="4.5" x2="14" y2="4.5" />
      <circle cx="12" cy="19" r="1.1" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="3" width="18" height="12" rx="1" />
      <line x1="12" y1="15" x2="12" y2="19" />
      <line x1="8" y1="21" x2="16" y2="21" />
    </>
  ),
  psu: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <circle cx="12" cy="10" r="3.2" />
      <line x1="6" y1="16" x2="18" y2="16" />
      <line x1="6" y1="18" x2="18" y2="18" />
    </>
  ),
  "toy-car": (
    <>
      <path d="M3 15h1.5l2-4h11l2 4H21v3H3z" />
      <circle cx="7.5" cy="18" r="2" />
      <circle cx="16.5" cy="18" r="2" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="2.5" y="13" width="4" height="7" rx="1.5" />
      <rect x="17.5" y="13" width="4" height="7" rx="1.5" />
    </>
  ),
  hdd: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="1" />
      <circle cx="10" cy="12" r="5" />
      <circle cx="10" cy="12" r="1.2" />
      <line x1="17" y1="8" x2="19" y2="8" />
      <line x1="17" y1="11" x2="19" y2="11" />
    </>
  ),
  remote: (
    <>
      <rect x="8" y="2" width="8" height="20" rx="2.5" />
      <circle cx="12" cy="5.5" r="1" />
      {[0, 1, 2].map((row) =>
        [0, 1].map((col) => <rect key={`${row}-${col}`} x={9.6 + col * 2.4} y={8.5 + row * 3.2} width="1.6" height="1.6" />)
      )}
    </>
  ),
};

const FALLBACK = (
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M8 8h8v8H8z" />
  </>
);

export function DeviceIcon({ icon, className }: { icon: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[icon] ?? FALLBACK}
    </svg>
  );
}
