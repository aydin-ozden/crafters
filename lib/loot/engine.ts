import type { PortType, ProbeResult } from "@/lib/hardware/types";

export type Rarity = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";

export interface LootEngineEntry {
  componentId: string;
  minQty: number;
  maxQty: number;
  survivalChance: number;
  portDependency: PortType | null;
  rarity: Rarity;
}

export interface LootRoll {
  componentId: string;
  qtyFound: number;
  qtyBroken: number;
  rarity: Rarity;
}

export interface InventorySummary {
  componentId: string;
  quantity: number;
}

export interface BlueprintRequirement {
  componentId: string;
  componentName: string;
  quantity: number;
}

export interface BlueprintSummary {
  id: string;
  name: string;
  requirements: BlueprintRequirement[];
}

export interface MissingComponent {
  componentId: string;
  componentName: string;
  missing: number;
}

export interface NearestBlueprint {
  blueprintId: string;
  name: string;
  missingCount: number;
  missingComponents: MissingComponent[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Zor cihaz = daha kırılgan: difficulty 1 -> 1.0, difficulty 5 -> 0.6 */
export function difficultyFactor(teardownDifficulty: number): number {
  const clamped = Math.min(5, Math.max(1, teardownDifficulty));
  return 1 - (clamped - 1) * 0.1;
}

/** İlgili port testi geçildiyse +25% bonus, aksi halde nötr. */
export function probeBonus(portDependency: PortType | null, probeResults: ProbeResult[]): number {
  if (!portDependency) return 1;
  const match = probeResults.find((result) => result.portType === portDependency);
  return match?.passed ? 1.25 : 1;
}

/** Seviye başına +%1.5, tavan +%15. */
export function skillFactor(userLevel: number): number {
  return 1 + Math.min(Math.max(userLevel, 0) * 0.015, 0.15);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rollLoot(
  teardownDifficulty: number,
  entries: LootEngineEntry[],
  probeResults: ProbeResult[],
  userLevel: number,
  seed: number
): LootRoll[] {
  const rng = mulberry32(seed);
  const dFactor = difficultyFactor(teardownDifficulty);
  const sFactor = skillFactor(userLevel);

  return entries.map((entry) => {
    const qty = entry.minQty + Math.floor(rng() * (entry.maxQty - entry.minQty + 1));
    const chance = clamp01(
      entry.survivalChance * dFactor * probeBonus(entry.portDependency, probeResults) * sFactor
    );

    let qtyFound = 0;
    for (let i = 0; i < qty; i++) {
      if (rng() < chance) qtyFound++;
    }

    return {
      componentId: entry.componentId,
      qtyFound,
      qtyBroken: qty - qtyFound,
      rarity: entry.rarity,
    };
  });
}

/**
 * Aynı bileşen kullanıcıda birden fazla envanter satırında bulunabilir
 * (farklı kaynak cihazlardan söküldüğü için) — miktarları componentId'ye
 * göre topla, üzerine yazma.
 */
export function sumQuantitiesByComponent(inventory: InventorySummary[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const item of inventory) {
    totals.set(item.componentId, (totals.get(item.componentId) ?? 0) + item.quantity);
  }
  return totals;
}

/** Bir şemanın belirli bir envanterle karşılaştırıldığında eksik parça durumu. */
export function missingForBlueprint(
  haveMap: Map<string, number>,
  blueprint: BlueprintSummary
): NearestBlueprint {
  const missingComponents: MissingComponent[] = [];
  let missingCount = 0;

  for (const req of blueprint.requirements) {
    const have = haveMap.get(req.componentId) ?? 0;
    const missing = Math.max(0, req.quantity - have);
    if (missing > 0) {
      missingComponents.push({
        componentId: req.componentId,
        componentName: req.componentName,
        missing,
      });
      missingCount += missing;
    }
  }

  return { blueprintId: blueprint.id, name: blueprint.name, missingCount, missingComponents };
}

/** Tamamlanmasına <=3 parça kalan şemaları eksik parça sayısına göre sırala. */
export function getNearestBlueprints(
  inventory: InventorySummary[],
  blueprints: BlueprintSummary[],
  limit = 3
): NearestBlueprint[] {
  const haveMap = sumQuantitiesByComponent(inventory);
  const withMissing = blueprints.map((blueprint) => missingForBlueprint(haveMap, blueprint));

  return withMissing
    .filter((entry) => entry.missingCount > 0 && entry.missingCount <= 3)
    .sort((a, b) => a.missingCount - b.missingCount)
    .slice(0, limit);
}

/** Ürünün imza cümlesi: "1 adet daha X bulursan, Y şemasını açacağım." */
export function formatSignatureMessage(nearest: NearestBlueprint | undefined): string | null {
  if (!nearest || nearest.missingCount !== 1 || nearest.missingComponents.length !== 1) {
    return null;
  }
  const [component] = nearest.missingComponents;
  return `1 adet daha ${component.componentName} bulursan, ${nearest.name} şemasını açacağım.`;
}

export function canCraftBlueprint(inventory: InventorySummary[], blueprint: BlueprintSummary): boolean {
  const haveMap = sumQuantitiesByComponent(inventory);
  return blueprint.requirements.every((req) => (haveMap.get(req.componentId) ?? 0) >= req.quantity);
}

export interface CraftDeduction {
  componentId: string;
  quantity: number;
}

/** Şemayı üretmek için envanterden düşülecek miktarları döndürür; yetersizse fırlatır. */
export function craftBlueprint(
  inventory: InventorySummary[],
  blueprint: BlueprintSummary
): CraftDeduction[] {
  if (!canCraftBlueprint(inventory, blueprint)) {
    throw new Error("Bu şema için envanterde yeterli parça yok.");
  }
  return blueprint.requirements.map((req) => ({
    componentId: req.componentId,
    quantity: req.quantity,
  }));
}

const RARITY_XP: Record<Rarity, number> = {
  COMMON: 5,
  UNCOMMON: 10,
  RARE: 25,
  EPIC: 60,
  LEGENDARY: 150,
};

export function xpForRarity(rarity: Rarity): number {
  return RARITY_XP[rarity];
}

export function totalXpForLoot(rolls: LootRoll[]): number {
  return rolls.reduce((sum, roll) => sum + roll.qtyFound * xpForRarity(roll.rarity), 0);
}

/** Seviye eşiği: 100 * level^1.4 */
export function xpToNextLevel(level: number): number {
  return Math.round(100 * Math.pow(Math.max(1, level), 1.4));
}

export interface LevelProgress {
  level: number;
  xpIntoLevel: number;
  xpToNext: number;
}

export function levelForTotalXp(totalXp: number): LevelProgress {
  let level = 1;
  let remaining = totalXp;
  let threshold = xpToNextLevel(level);

  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = xpToNextLevel(level);
  }

  return { level, xpIntoLevel: remaining, xpToNext: threshold };
}
