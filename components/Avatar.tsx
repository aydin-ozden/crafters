const PALETTE = ["var(--copper)", "var(--gold)", "var(--esd)", "var(--rarity-uncommon)", "var(--rarity-rare)"];

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function Avatar({
  seed,
  displayName,
  size = 36,
}: {
  seed: string;
  displayName: string;
  size?: number;
}) {
  const color = PALETTE[hashSeed(seed) % PALETTE.length];
  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-pcb"
      style={{ width: size, height: size, background: color, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
