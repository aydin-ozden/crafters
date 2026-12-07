/**
 * Bileşen kategorisine göre şematik piktogram — gerçek fotoğraf yerine
 * DeviceIcon.tsx ile aynı çizgi-sembol dilini kullanır (bkz. CLAUDE.md,
 * tasarım tokenleri kuralı: fotogerçekçi görsellere kaymayın).
 */
const ICONS: Record<string, React.ReactNode> = {
  Anahtar: (
    <>
      <rect x="4" y="11" width="16" height="8" rx="1.5" />
      <line x1="12" y1="11" x2="12" y2="5" />
      <circle cx="12" cy="4" r="2" />
    </>
  ),
  Sensör: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none" />
      <line x1="12" y1="2.5" x2="12" y2="5.3" />
      <line x1="12" y1="18.7" x2="12" y2="21.5" />
    </>
  ),
  Motor: (
    <>
      <circle cx="13.5" cy="12" r="6.5" />
      <line x1="1.5" y1="12" x2="7" y2="12" />
      <line x1="10.5" y1="9" x2="16.5" y2="15" />
      <line x1="16.5" y1="9" x2="10.5" y2="15" />
    </>
  ),
  Görüntü: (
    <>
      <circle cx="12" cy="10" r="5.5" fill="var(--gold)" fillOpacity="0.25" />
      <line x1="9" y1="15.5" x2="9" y2="20" />
      <line x1="15" y1="15.5" x2="15" y2="20" />
      <line x1="4.5" y1="3.5" x2="7.2" y2="6.2" />
      <line x1="19.5" y1="3.5" x2="16.8" y2="6.2" />
      <line x1="12" y1="1.5" x2="12" y2="4" />
    </>
  ),
  Pasif: (
    <>
      <line x1="1" y1="12" x2="5" y2="12" />
      <polyline points="5,12 7.5,7 10.5,17 13.5,7 16.5,17 19,12" />
      <line x1="19" y1="12" x2="23" y2="12" />
    </>
  ),
  İşlemci: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="1" />
      <circle cx="9" cy="9" r="0.7" fill="currentColor" stroke="none" />
      <line x1="6.5" y1="9" x2="2.5" y2="9" />
      <line x1="6.5" y1="15" x2="2.5" y2="15" />
      <line x1="17.5" y1="9" x2="21.5" y2="9" />
      <line x1="17.5" y1="15" x2="21.5" y2="15" />
      <line x1="9" y1="6.5" x2="9" y2="2.5" />
      <line x1="15" y1="6.5" x2="15" y2="2.5" />
      <line x1="9" y1="17.5" x2="9" y2="21.5" />
      <line x1="15" y1="17.5" x2="15" y2="21.5" />
    </>
  ),
  Malzeme: (
    <>
      <path d="M2.5 12c0-3 2-5.5 4.5-5.5S11.5 9 11.5 12s-2 5.5-4.5 5.5S2.5 15 2.5 12" />
      <path d="M11.5 12c0-3 2-5.5 4.5-5.5S20.5 9 20.5 12s-2 5.5-4.5 5.5-4.5-2.5-4.5-5.5" />
    </>
  ),
  Bağlantı: (
    <>
      <rect x="3" y="8.5" width="18" height="9" rx="1.5" />
      <rect x="8" y="11" width="8" height="4" />
      <line x1="12" y1="4" x2="12" y2="8.5" />
    </>
  ),
  Ses: (
    <>
      <rect x="2.5" y="9" width="6" height="6" />
      <path d="M8.5 9 L15 4.5 L15 19.5 L8.5 15 Z" />
      <path d="M17.5 8.3a5.5 5.5 0 0 1 0 7.4" />
      <path d="M20.2 5.8a9.3 9.3 0 0 1 0 12.4" />
    </>
  ),
  Güç: (
    <>
      <rect x="2" y="8" width="17" height="8" rx="1" />
      <line x1="19.5" y1="10.5" x2="22.5" y2="10.5" />
      <line x1="19.5" y1="13.5" x2="22.5" y2="13.5" />
      <line x1="6.5" y1="8" x2="6.5" y2="16" />
    </>
  ),
};

const FALLBACK = (
  <>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="9" y1="4" x2="9" y2="20" />
  </>
);

export function ComponentIcon({ category, className }: { category: string; className?: string }) {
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
      {ICONS[category] ?? FALLBACK}
    </svg>
  );
}
