/**
 * IKEA kılavuzu tarzı basit çizgi-sembol parçaları. Fotogerçekçi değil,
 * kasıtlı olarak piktogram/şematik — /rehberler altındaki adım adım
 * kılavuzlarda ortak olarak kullanılır.
 */

export function LedPart({ x, y, lit = false }: { x: number; y: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x},${y})`}>
      {lit && (
        <g stroke="var(--gold)" strokeWidth="1.5">
          <line x1="-15" y1="-13" x2="-9" y2="-7" />
          <line x1="15" y1="-13" x2="9" y2="-7" />
          <line x1="0" y1="-18" x2="0" y2="-11" />
        </g>
      )}
      <circle r="10" fill={lit ? "var(--gold)" : "none"} fillOpacity={lit ? 0.3 : 1} />
      <line x1="-4" y1="9" x2="-4" y2="24" />
      <line x1="4" y1="9" x2="4" y2="24" />
    </g>
  );
}

export function ResistorPart({
  x,
  y,
  rotate = 0,
}: {
  x: number;
  y: number;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rotate})`}>
      <line x1="-24" y1="0" x2="-15" y2="0" />
      <polyline points="-15,0 -10,-8 -3,8 4,-8 11,8 15,0" fill="none" />
      <line x1="15" y1="0" x2="24" y2="0" />
    </g>
  );
}

export function UsbPart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x="-18" y="-11" width="36" height="22" rx="2" fill="none" />
      <rect x="-11" y="-6" width="22" height="12" fill="none" />
    </g>
  );
}

export function PowerSourcePart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x="-15" y="-19" width="30" height="38" rx="3" fill="none" />
      <line x1="-6" y1="-9" x2="-6" y2="-1" />
      <line x1="6" y1="-9" x2="6" y2="-1" />
      <line x1="0" y1="3" x2="0" y2="11" />
    </g>
  );
}

export function StandBody({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <path d="M -32,22 L -32,-4 L 22,-22 L 32,22 Z" fill="none" />
    </g>
  );
}

export function PhoneSilhouette({
  x,
  y,
  rotate = -18,
}: {
  x: number;
  y: number;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rotate})`}>
      <rect x="-15" y="-48" width="30" height="52" rx="4" fill="none" />
    </g>
  );
}

export function SolderDot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r="2.5" fill="var(--copper)" stroke="none" />;
}

export function QtyBadge({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r="10" fill="var(--pcb)" stroke="var(--gold)" strokeWidth="1.5" />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="11"
        fontWeight="700"
        fill="var(--gold)"
        stroke="none"
      >
        ×{n}
      </text>
    </g>
  );
}

export function CheckMark({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`} stroke="var(--rarity-rare)" strokeWidth="2.5">
      <circle r="13" fill="none" />
      <polyline points="-6,0 -1,5 7,-7" fill="none" />
    </g>
  );
}

export function ArrowDown({ x, y, length = 16 }: { x: number; y: number; length?: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1="0" y1="0" x2="0" y2={length} />
      <polyline points={`-4,${length - 5} 0,${length} 4,${length - 5}`} fill="none" />
    </g>
  );
}

/**
 * Genel amaçlı "kutulu bileşen" sembolü — motor, mikrodenetleyici, sensör,
 * regülatör, buzzer, enkoder gibi kendine özgü klasik şeması olmayan/gerekmeyen
 * parçalar için tek tip, etiketli bir kutu olarak çizilir (datasheet blok
 * diyagramı üslubu). İki ucundan bacak çıkar.
 */
export function LabeledBoxPart({
  x,
  y,
  label,
  width = 46,
  height = 26,
  rotate = 0,
}: {
  x: number;
  y: number;
  label: string;
  width?: number;
  height?: number;
  rotate?: number;
}) {
  const halfW = width / 2;
  const halfH = height / 2;
  return (
    <g transform={`translate(${x},${y}) rotate(${rotate})`}>
      <line x1={-halfW - 10} y1="0" x2={-halfW} y2="0" />
      <line x1={halfW} y1="0" x2={halfW + 10} y2="0" />
      <rect x={-halfW} y={-halfH} width={width} height={height} rx="2" fill="none" />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="8.5"
        fontWeight="700"
        fill="currentColor"
        stroke="none"
      >
        {label}
      </text>
    </g>
  );
}

export function BatteryPart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1="-22" y1="0" x2="-9" y2="0" />
      <line x1="-9" y1="-12" x2="-9" y2="12" strokeWidth="3" />
      <line x1="-1" y1="-6" x2="-1" y2="6" />
      <line x1="7" y1="-12" x2="7" y2="12" strokeWidth="3" />
      <line x1="15" y1="-6" x2="15" y2="6" />
      <line x1="15" y1="0" x2="22" y2="0" />
    </g>
  );
}

export function CapacitorPart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1="-20" y1="0" x2="-4" y2="0" />
      <line x1="-4" y1="-11" x2="-4" y2="11" />
      <line x1="4" y1="-11" x2="4" y2="11" />
      <line x1="4" y1="0" x2="20" y2="0" />
    </g>
  );
}

export function MagnetPart({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x="-16" y="-10" width="16" height="20" fill="var(--rarity-uncommon)" fillOpacity="0.35" />
      <rect x="0" y="-10" width="16" height="20" fill="none" />
      <text x="-8" y="4" textAnchor="middle" fontSize="9" fontWeight="700" fill="currentColor" stroke="none">
        N
      </text>
      <text x="8" y="4" textAnchor="middle" fontSize="9" fontWeight="700" fill="currentColor" stroke="none">
        S
      </text>
    </g>
  );
}
