import { describe, expect, it } from "vitest";
import type { ProbeResult } from "@/lib/hardware/types";
import {
  canCraftBlueprint,
  craftBlueprint,
  difficultyFactor,
  formatSignatureMessage,
  getNearestBlueprints,
  levelForTotalXp,
  probeBonus,
  rollLoot,
  skillFactor,
  totalXpForLoot,
  xpForRarity,
  xpToNextLevel,
  type BlueprintSummary,
  type InventorySummary,
  type LootEngineEntry,
} from "./engine";

const baseEntry: LootEngineEntry = {
  componentId: "comp-switch",
  minQty: 4,
  maxQty: 4,
  survivalChance: 0.9,
  portDependency: null,
  rarity: "COMMON",
};

describe("difficultyFactor", () => {
  it("returns 1.0 for the easiest teardown difficulty", () => {
    expect(difficultyFactor(1)).toBe(1);
  });

  it("decreases monotonically as difficulty rises", () => {
    const factors = [1, 2, 3, 4, 5].map(difficultyFactor);
    for (let i = 1; i < factors.length; i++) {
      expect(factors[i]).toBeLessThan(factors[i - 1]);
    }
  });

  it("clamps difficulty outside the 1-5 range", () => {
    expect(difficultyFactor(10)).toBe(difficultyFactor(5));
    expect(difficultyFactor(0)).toBe(difficultyFactor(1));
  });
});

describe("probeBonus", () => {
  it("is neutral when the loot entry has no port dependency", () => {
    const results: ProbeResult[] = [{ portType: "POWER", passed: true, readingLabel: "OK" }];
    expect(probeBonus(null, results)).toBe(1);
  });

  it("is neutral when the dependent port was never tested", () => {
    const results: ProbeResult[] = [{ portType: "DATA", passed: true, readingLabel: "OK" }];
    expect(probeBonus("POWER", results)).toBe(1);
  });

  it("grants +25% when the dependent port test passed", () => {
    const results: ProbeResult[] = [{ portType: "POWER", passed: true, readingLabel: "OK" }];
    expect(probeBonus("POWER", results)).toBe(1.25);
  });

  it("stays neutral when the dependent port test failed", () => {
    const results: ProbeResult[] = [{ portType: "POWER", passed: false, readingLabel: "FAIL" }];
    expect(probeBonus("POWER", results)).toBe(1);
  });
});

describe("skillFactor", () => {
  it("grows by 1.5% per level below the cap", () => {
    expect(skillFactor(1)).toBeCloseTo(1.015, 5);
    expect(skillFactor(4)).toBeCloseTo(1.06, 5);
  });

  it("caps the bonus at +15%", () => {
    expect(skillFactor(10)).toBeCloseTo(1.15, 5);
    expect(skillFactor(50)).toBeCloseTo(1.15, 5);
  });

  it("never drops below 1 for level 0", () => {
    expect(skillFactor(0)).toBe(1);
  });
});

describe("rollLoot", () => {
  it("is deterministic for the same seed", () => {
    const rollA = rollLoot(1, [baseEntry], [], 1, 42);
    const rollB = rollLoot(1, [baseEntry], [], 1, 42);
    expect(rollA).toEqual(rollB);
  });

  it("can produce different results for different seeds", () => {
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    const outcomes = seeds.map((seed) => rollLoot(1, [baseEntry], [], 1, seed)[0].qtyFound);
    const distinctOutcomes = new Set(outcomes);
    expect(distinctOutcomes.size).toBeGreaterThan(1);
  });

  it("always splits the rolled quantity into found + broken", () => {
    const [roll] = rollLoot(3, [{ ...baseEntry, minQty: 6, maxQty: 6 }], [], 1, 7);
    expect(roll.qtyFound + roll.qtyBroken).toBe(6);
  });

  it("never finds more units than were rolled, even at high survival chance", () => {
    const highSurvival: LootEngineEntry = {
      ...baseEntry,
      minQty: 10,
      maxQty: 10,
      survivalChance: 5,
      portDependency: "POWER",
    };
    const passingProbe: ProbeResult[] = [{ portType: "POWER", passed: true, readingLabel: "OK" }];
    const [roll] = rollLoot(1, [highSurvival], passingProbe, 50, 99);
    expect(roll.qtyFound).toBeLessThanOrEqual(10);
    expect(roll.qtyFound).toBeGreaterThanOrEqual(0);
  });

  it("rolls quantity within [minQty, maxQty]", () => {
    const entry: LootEngineEntry = { ...baseEntry, minQty: 1, maxQty: 3 };
    for (let seed = 0; seed < 20; seed++) {
      const [roll] = rollLoot(1, [entry], [], 1, seed);
      const total = roll.qtyFound + roll.qtyBroken;
      expect(total).toBeGreaterThanOrEqual(1);
      expect(total).toBeLessThanOrEqual(3);
    }
  });

  it("carries the component id and rarity through to the roll", () => {
    const [roll] = rollLoot(1, [{ ...baseEntry, rarity: "LEGENDARY" }], [], 1, 1);
    expect(roll.componentId).toBe("comp-switch");
    expect(roll.rarity).toBe("LEGENDARY");
  });
});

describe("getNearestBlueprints", () => {
  const inventory: InventorySummary[] = [
    { componentId: "switch", quantity: 3 },
    { componentId: "led", quantity: 10 },
  ];

  const blueprints: BlueprintSummary[] = [
    {
      id: "bp-almost",
      name: "Özel Makro Klavye",
      requirements: [{ componentId: "switch", componentName: "Mekanik Switch", quantity: 4 }],
    },
    {
      id: "bp-far",
      name: "Mini CNC Kalem Çizici",
      requirements: [
        { componentId: "switch", componentName: "Mekanik Switch", quantity: 20 },
        { componentId: "led", componentName: "LED", quantity: 20 },
      ],
    },
    {
      id: "bp-ready",
      name: "USB Volume Knob",
      requirements: [{ componentId: "led", componentName: "LED", quantity: 2 }],
    },
  ];

  it("sorts by ascending missing-component count", () => {
    const nearest = getNearestBlueprints(inventory, blueprints);
    expect(nearest[0].blueprintId).toBe("bp-almost");
  });

  it("excludes blueprints with more than 3 missing parts", () => {
    const nearest = getNearestBlueprints(inventory, blueprints);
    expect(nearest.find((b) => b.blueprintId === "bp-far")).toBeUndefined();
  });

  it("excludes blueprints that are already fully craftable", () => {
    const nearest = getNearestBlueprints(inventory, blueprints);
    expect(nearest.find((b) => b.blueprintId === "bp-ready")).toBeUndefined();
  });

  it("sums quantities when the same component spans multiple inventory rows (different source devices)", () => {
    const splitInventory: InventorySummary[] = [
      { componentId: "switch", quantity: 2 },
      { componentId: "switch", quantity: 2 },
      { componentId: "led", quantity: 10 },
    ];
    const nearest = getNearestBlueprints(splitInventory, blueprints);
    expect(nearest.find((b) => b.blueprintId === "bp-almost")).toBeUndefined();
  });

  it("respects the limit parameter", () => {
    const manyBlueprints: BlueprintSummary[] = Array.from({ length: 5 }, (_, i) => ({
      id: `bp-${i}`,
      name: `Şema ${i}`,
      requirements: [{ componentId: "switch", componentName: "Mekanik Switch", quantity: 4 }],
    }));
    const nearest = getNearestBlueprints(inventory, manyBlueprints, 2);
    expect(nearest).toHaveLength(2);
  });
});

describe("formatSignatureMessage", () => {
  it("produces the exact signature sentence when exactly one part is missing", () => {
    const nearest = getNearestBlueprints(
      [{ componentId: "switch", quantity: 3 }],
      [
        {
          id: "bp-almost",
          name: "Özel Makro Klavye",
          requirements: [{ componentId: "switch", componentName: "buton", quantity: 4 }],
        },
      ]
    );
    expect(formatSignatureMessage(nearest[0])).toBe(
      "1 adet daha buton bulursan, Özel Makro Klavye şemasını açacağım."
    );
  });

  it("returns null when more than one unit is missing", () => {
    const nearest = getNearestBlueprints(
      [{ componentId: "switch", quantity: 1 }],
      [
        {
          id: "bp-far",
          name: "Şema",
          requirements: [{ componentId: "switch", componentName: "buton", quantity: 3 }],
        },
      ]
    );
    expect(formatSignatureMessage(nearest[0])).toBeNull();
  });

  it("returns null when there is no nearest blueprint", () => {
    expect(formatSignatureMessage(undefined)).toBeNull();
  });
});

describe("craft validation", () => {
  const blueprint: BlueprintSummary = {
    id: "bp-1",
    name: "USB Volume Knob",
    requirements: [
      { componentId: "encoder", componentName: "Enkoder", quantity: 1 },
      { componentId: "led", componentName: "LED", quantity: 2 },
    ],
  };

  it("canCraftBlueprint is true when inventory covers every requirement", () => {
    const inventory: InventorySummary[] = [
      { componentId: "encoder", quantity: 1 },
      { componentId: "led", quantity: 5 },
    ];
    expect(canCraftBlueprint(inventory, blueprint)).toBe(true);
  });

  it("canCraftBlueprint is false when any requirement is short", () => {
    const inventory: InventorySummary[] = [
      { componentId: "encoder", quantity: 1 },
      { componentId: "led", quantity: 1 },
    ];
    expect(canCraftBlueprint(inventory, blueprint)).toBe(false);
  });

  it("canCraftBlueprint is false when a component is entirely missing", () => {
    const inventory: InventorySummary[] = [{ componentId: "encoder", quantity: 1 }];
    expect(canCraftBlueprint(inventory, blueprint)).toBe(false);
  });

  it("canCraftBlueprint sums quantities when a component is split across multiple rows", () => {
    const inventory: InventorySummary[] = [
      { componentId: "encoder", quantity: 1 },
      { componentId: "led", quantity: 1 },
      { componentId: "led", quantity: 1 },
    ];
    expect(canCraftBlueprint(inventory, blueprint)).toBe(true);
  });

  it("craftBlueprint returns the exact deduction list when craftable", () => {
    const inventory: InventorySummary[] = [
      { componentId: "encoder", quantity: 2 },
      { componentId: "led", quantity: 4 },
    ];
    expect(craftBlueprint(inventory, blueprint)).toEqual([
      { componentId: "encoder", quantity: 1 },
      { componentId: "led", quantity: 2 },
    ]);
  });

  it("craftBlueprint throws when the inventory is insufficient", () => {
    const inventory: InventorySummary[] = [{ componentId: "encoder", quantity: 1 }];
    expect(() => craftBlueprint(inventory, blueprint)).toThrow();
  });
});

describe("xp and leveling", () => {
  it("orders rarity XP ascending with rarity tier", () => {
    const rarities = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY"] as const;
    const values = rarities.map(xpForRarity);
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThan(values[i - 1]);
    }
  });

  it("sums XP across every found unit in a loot roll", () => {
    const total = totalXpForLoot([
      { componentId: "a", qtyFound: 2, qtyBroken: 0, rarity: "COMMON" },
      { componentId: "b", qtyFound: 1, qtyBroken: 1, rarity: "RARE" },
    ]);
    expect(total).toBe(2 * xpForRarity("COMMON") + 1 * xpForRarity("RARE"));
  });

  it("xpToNextLevel grows super-linearly with level", () => {
    expect(xpToNextLevel(2)).toBeGreaterThan(xpToNextLevel(1));
    expect(xpToNextLevel(10) / xpToNextLevel(5)).toBeGreaterThan(2);
  });

  it("levelForTotalXp starts new users at level 1", () => {
    expect(levelForTotalXp(0).level).toBe(1);
  });

  it("levelForTotalXp advances a level once the threshold is crossed", () => {
    const threshold = xpToNextLevel(1);
    expect(levelForTotalXp(threshold - 1).level).toBe(1);
    expect(levelForTotalXp(threshold).level).toBe(2);
  });
});
