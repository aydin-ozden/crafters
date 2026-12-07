import type { Rarity } from "@/lib/loot/engine";

export const RARITY_LABELS: Record<Rarity, string> = {
  COMMON: "Sıradan",
  UNCOMMON: "Az Bulunur",
  RARE: "Nadir",
  EPIC: "Epik",
  LEGENDARY: "Efsanevi",
};

export const RARITY_COLOR_VAR: Record<Rarity, string> = {
  COMMON: "var(--rarity-common)",
  UNCOMMON: "var(--rarity-uncommon)",
  RARE: "var(--rarity-rare)",
  EPIC: "var(--rarity-epic)",
  LEGENDARY: "var(--rarity-legendary)",
};

export const RARITY_ORDER: Rarity[] = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY"];
