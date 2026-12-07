export interface TrendPoint {
  label: string;
  value: number;
}

const WIDTH = 480;
const HEIGHT = 140;
const PAD_X = 8;
const PAD_TOP = 12;
const PAD_BOTTOM = 24;

export function TrendChart({ points }: { points: TrendPoint[] }) {
  if (points.length < 2) {
    return (
      <div className="flex h-[140px] items-center justify-center text-xs text-silkscreen/40">
        Trend çizgisi için en az iki günlük veri gerekir.
      </div>
    );
  }

  const maxValue = Math.max(...points.map((p) => p.value), 1);
  const plotWidth = WIDTH - PAD_X * 2;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const stepX = plotWidth / (points.length - 1);

  const coords = points.map((point, index) => {
    const x = PAD_X + index * stepX;
    const y = PAD_TOP + plotHeight - (point.value / maxValue) * plotHeight;
    return { x, y, point };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${PAD_TOP + plotHeight} L${coords[0].x.toFixed(1)},${PAD_TOP + plotHeight} Z`;

  const gridLines = [0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height={HEIGHT} preserveAspectRatio="none">
      <defs>
        <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--copper)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--copper)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridLines.map((fraction) => (
        <line
          key={fraction}
          x1={PAD_X}
          x2={WIDTH - PAD_X}
          y1={PAD_TOP + plotHeight * (1 - fraction)}
          y2={PAD_TOP + plotHeight * (1 - fraction)}
          stroke="var(--flux)"
          strokeWidth={1}
        />
      ))}
      <path d={areaPath} fill="url(#trend-fill)" />
      <path d={linePath} fill="none" stroke="var(--copper)" strokeWidth={2} />
      {coords.map((c, index) => (
        <circle
          key={index}
          cx={c.x}
          cy={c.y}
          r={index === coords.length - 1 ? 3.5 : 2}
          fill={index === coords.length - 1 ? "var(--gold)" : "var(--copper)"}
        />
      ))}
      <text x={PAD_X} y={HEIGHT - 6} fontSize="9" fill="var(--silkscreen)" opacity={0.5} fontFamily="var(--font-mono)">
        {points[0].label}
      </text>
      <text
        x={WIDTH - PAD_X}
        y={HEIGHT - 6}
        fontSize="9"
        fill="var(--silkscreen)"
        opacity={0.5}
        fontFamily="var(--font-mono)"
        textAnchor="end"
      >
        {points[points.length - 1].label}
      </text>
    </svg>
  );
}
