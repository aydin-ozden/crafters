const COLORS = ["var(--copper)", "var(--gold)", "var(--esd)", "var(--rarity-rare)", "var(--rarity-epic)"];

export function ConfettiBurst() {
  const pieces = Array.from({ length: 16 }, (_, i) => i);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
      {pieces.map((i) => {
        const angle = (i / pieces.length) * 360;
        const distance = 36 + (i % 3) * 18;
        return (
          <span
            key={i}
            className="confetti-piece absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-[1px]"
            style={
              {
                background: COLORS[i % COLORS.length],
                "--dx": `${Math.cos((angle * Math.PI) / 180) * distance}px`,
                "--dy": `${Math.sin((angle * Math.PI) / 180) * distance}px`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
