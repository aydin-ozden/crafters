export interface DonutSegment {
  label: string;
  value: number;
  colorVar: string;
}

export function DonutChart({
  segments,
  size = 168,
  strokeWidth = 24,
  centerLabel,
  centerValue,
}: {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offsetAccum = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--flux)" strokeWidth={strokeWidth} />
        {total > 0 &&
          segments.map((segment) => {
            const fraction = segment.value / total;
            const dash = Math.max(fraction * circumference - 1, 0);
            const gap = circumference - dash;
            const dashOffset = -offsetAccum;
            offsetAccum += fraction * circumference;
            return (
              <circle
                key={segment.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.colorVar}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${gap}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
      </svg>
      {(centerLabel || centerValue) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerValue && <span className="font-display text-lg font-bold text-silkscreen">{centerValue}</span>}
          {centerLabel && (
            <span className="font-mono text-[9px] uppercase tracking-wide text-silkscreen/50">{centerLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}
