import type { Rarity } from "@/lib/loot/engine";
import { RARITY_COLOR_VAR, RARITY_LABELS } from "@/lib/rarity";

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide"
      style={{
        color: RARITY_COLOR_VAR[rarity],
        borderColor: RARITY_COLOR_VAR[rarity],
        background: `color-mix(in srgb, ${RARITY_COLOR_VAR[rarity]} 12%, transparent)`,
      }}
      title="Nadirlik rengi direnç renk kodundan esinlenmiştir."
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: RARITY_COLOR_VAR[rarity] }}
        aria-hidden="true"
      />
      {RARITY_LABELS[rarity]}
    </span>
  );
}
