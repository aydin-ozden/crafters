import "server-only";
import { prisma } from "@/lib/prisma";
import { getNearestBlueprints, type BlueprintSummary, type NearestBlueprint } from "@/lib/loot/engine";
import type { Blueprint } from "@/app/generated/prisma/client";

export function toBlueprintSummary(blueprint: Pick<Blueprint, "id" | "name" | "requirements">): BlueprintSummary {
  return {
    id: blueprint.id,
    name: blueprint.name,
    requirements: blueprint.requirements as unknown as {
      componentId: string;
      componentName: string;
      quantity: number;
    }[],
  };
}

export async function getUserNearestBlueprints(userId: string, limit = 3): Promise<NearestBlueprint[]> {
  const [inventory, blueprints] = await Promise.all([
    prisma.inventoryItem.findMany({ where: { userId }, select: { componentId: true, quantity: true } }),
    prisma.blueprint.findMany(),
  ]);
  return getNearestBlueprints(inventory, blueprints.map(toBlueprintSummary), limit);
}
