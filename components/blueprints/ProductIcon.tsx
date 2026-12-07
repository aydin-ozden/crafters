/**
 * Şemanın bittiğinde nasıl görüneceğini gösteren küçük çizgi-piktogram —
 * IKEA kılavuzu tarzı basit sembol dili (bkz. tutorials/parts.tsx), gerçek
 * fotoğraf değil. tutorialUrl'den çıkarılan slug'a göre eşlenir.
 */
export function slugFromTutorialUrl(tutorialUrl: string): string {
  return tutorialUrl.replace(/^\/rehberler\//, "");
}

const ICONS: Record<string, React.ReactNode> = {
  "ozel-makro-klavye": (
    <>
      <rect x="20" y="16" width="56" height="32" rx="3" />
      {[0, 1].map((row) =>
        [0, 1, 2, 3].map((col) => (
          <rect key={`${row}-${col}`} x={27 + col * 12.5} y={22 + row * 15} width="9" height="9" rx="1.5" />
        ))
      )}
    </>
  ),
  "usb-volume-knob": (
    <>
      <rect x="32" y="30" width="26" height="14" rx="2" />
      <circle cx="45" cy="24" r="11" />
      <line x1="45" y1="24" x2="45" y2="16" />
      <rect x="8" y="33" width="16" height="8" rx="1" />
      <rect x="14" y="35" width="8" height="4" />
    </>
  ),
  "led-matris-saat": (
    <>
      <rect x="14" y="12" width="68" height="40" rx="3" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4, 5, 6].map((col) =>
          row === 1 && (col === 2 || col === 4) ? null : (
            <circle
              key={`${row}-${col}`}
              cx={22 + col * 8.5}
              cy={22 + row * 10}
              r="1.8"
              fill={row === 1 ? "var(--gold)" : "currentColor"}
              stroke="none"
            />
          )
        )
      )}
    </>
  ),
  "mini-cnc-kalem-cizici": (
    <>
      <line x1="10" y1="50" x2="82" y2="50" />
      <line x1="24" y1="50" x2="24" y2="18" />
      <line x1="24" y1="18" x2="68" y2="18" />
      <line x1="68" y1="18" x2="68" y2="36" />
      <polygon points="63,36 73,36 68,48" />
    </>
  ),
  "akilli-masa-lambasi": (
    <>
      <line x1="30" y1="52" x2="62" y2="52" />
      <line x1="46" y1="52" x2="46" y2="38" />
      <line x1="46" y1="38" x2="26" y2="26" />
      <path d="M14 20 L38 20 L32 34 L20 34 Z" fill="var(--gold)" fillOpacity="0.25" />
      <line x1="12" y1="24" x2="6" y2="20" />
      <line x1="14" y1="30" x2="7" y2="30" />
      <line x1="18" y1="35" x2="13" y2="40" />
    </>
  ),
  "kablosuz-zil": (
    <>
      <path d="M48 14a14 14 0 0 1 14 14v10l5 8H29l5-8V28a14 14 0 0 1 14-14Z" />
      <line x1="44" y1="46" x2="52" y2="46" />
      <path d="M62 20a20 20 0 0 1 0 24" />
      <path d="M69 12a30 30 0 0 1 0 40" />
    </>
  ),
  "basit-oyun-kolu": (
    <>
      <path d="M20 44 L30 30 L66 30 L76 44 Z" />
      <line x1="48" y1="30" x2="48" y2="14" />
      <circle cx="48" cy="11" r="4.5" />
      <circle cx="60" cy="38" r="3" />
      <circle cx="68" cy="38" r="3" />
    </>
  ),
  "sensorlu-cop-kovasi": (
    <>
      <path d="M30 22 L66 22 L61 52 L35 52 Z" />
      <line x1="26" y1="22" x2="70" y2="22" />
      <line x1="38" y1="16" x2="58" y2="16" />
      <circle cx="66" cy="12" r="3.5" />
      <path d="M60 16a10 10 0 0 1 -7 8" strokeDasharray="2 3" />
    </>
  ),
  "mini-hoparlor": (
    <>
      <rect x="16" y="12" width="34" height="40" rx="4" />
      <circle cx="33" cy="32" r="11" />
      <circle cx="33" cy="32" r="4" />
      <path d="M58 22a14 14 0 0 1 0 20" />
      <path d="M66 15a24 24 0 0 1 0 34" />
    </>
  ),
  "usb-isikli-stant": (
    <>
      <path d="M18 52 L34 20 L44 20 L44 52 Z" />
      <rect x="38" y="14" width="26" height="42" rx="3" />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={38} cy={20 + i * 11} r="1.6" fill="var(--gold)" stroke="none" />
      ))}
    </>
  ),
  "hareket-sensorlu-gece-lambasi": (
    <>
      <path d="M32 52 L64 52 L58 32 L38 32 Z" />
      <path d="M38 32a10 10 0 0 1 20 0Z" fill="var(--gold)" fillOpacity="0.25" />
      <path d="M74 16a8 8 0 1 0 -8 8 6.4 6.4 0 0 0 8 -8Z" />
      <circle cx="22" cy="18" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="16" cy="26" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  "otomatik-kablo-sarici": (
    <>
      <circle cx="45" cy="32" r="18" />
      <circle cx="45" cy="32" r="5" />
      <line x1="45" y1="14" x2="45" y2="20" />
      <line x1="45" y1="44" x2="45" y2="50" />
      <line x1="27" y1="32" x2="33" y2="32" />
      <line x1="57" y1="32" x2="63" y2="32" />
      <path d="M63 32c6 2 10 6 12 12" />
    </>
  ),
  "elektronik-nisan-tahtasi": (
    <>
      <circle cx="46" cy="26" r="18" />
      <circle cx="46" cy="26" r="11" />
      <circle cx="46" cy="26" r="4" fill="var(--copper)" stroke="none" />
      <rect x="30" y="48" width="32" height="12" rx="2" />
      <line x1="38" y1="54" x2="42" y2="54" />
      <line x1="50" y1="54" x2="54" y2="54" />
    </>
  ),
  "mini-ruzgar-gulu-jenerator": (
    <>
      <line x1="46" y1="56" x2="46" y2="22" />
      <circle cx="46" cy="20" r="3" />
      <line x1="46" y1="20" x2="66" y2="12" />
      <line x1="46" y1="20" x2="30" y2="6" />
      <line x1="46" y1="20" x2="34" y2="34" />
    </>
  ),
  "akilli-kapi-zili": (
    <>
      <rect x="30" y="10" width="24" height="40" rx="3" />
      <circle cx="42" cy="24" r="6" />
      <line x1="42" y1="36" x2="42" y2="42" />
      <path d="M60 16a16 16 0 0 1 0 22" />
      <path d="M67 9a26 26 0 0 1 0 36" />
    </>
  ),
  "retro-7-segment-sayac": (
    <>
      <rect x="14" y="16" width="68" height="34" rx="3" />
      <g stroke="var(--gold)">
        <line x1="26" y1="24" x2="34" y2="24" />
        <line x1="26" y1="24" x2="26" y2="32" />
        <line x1="26" y1="32" x2="34" y2="32" />
        <line x1="34" y1="32" x2="34" y2="42" />
        <line x1="26" y1="42" x2="34" y2="42" />
      </g>
      <g stroke="var(--gold)">
        <line x1="50" y1="24" x2="58" y2="24" />
        <line x1="58" y1="24" x2="58" y2="32" />
        <line x1="50" y1="32" x2="58" y2="32" />
        <line x1="50" y1="32" x2="50" y2="42" />
        <line x1="50" y1="42" x2="58" y2="42" />
      </g>
    </>
  ),
};

const FALLBACK = (
  <>
    <rect x="18" y="16" width="60" height="34" rx="3" />
    <line x1="18" y1="30" x2="78" y2="30" />
    <circle cx="46" cy="41" r="4" />
  </>
);

export function ProductIcon({ slug, className }: { slug: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 96 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[slug] ?? FALLBACK}
    </svg>
  );
}
