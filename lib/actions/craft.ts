"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/currentUser";
import { toBlueprintSummary } from "@/lib/data/blueprints";
import { canCraftBlueprint, craftBlueprint, levelForTotalXp } from "@/lib/loot/engine";
import { prisma } from "@/lib/prisma";

export interface CraftResult {
  success: boolean;
  error?: string;
  leveledUp?: boolean;
  rewardXp?: number;
}

export async function craftBlueprintAction(blueprintId: string): Promise<CraftResult> {
  const user = await requireUser();
  const blueprint = await prisma.blueprint.findUniqueOrThrow({ where: { id: blueprintId } });
  const summary = toBlueprintSummary(blueprint);

  const inventory = await prisma.inventoryItem.findMany({
    where: { userId: user.id },
    select: { id: true, componentId: true, quantity: true },
  });

  if (!canCraftBlueprint(inventory, summary)) {
    return { success: false, error: "Bu şema için envanterde yeterli parça yok." };
  }

  const deductions = craftBlueprint(inventory, summary);

  await prisma.$transaction(async (tx) => {
    for (const deduction of deductions) {
      let remaining = deduction.quantity;
      const rows = inventory.filter((item) => item.componentId === deduction.componentId);
      for (const row of rows) {
        if (remaining <= 0) break;
        const take = Math.min(row.quantity, remaining);
        remaining -= take;
        const newQuantity = row.quantity - take;
        if (newQuantity > 0) {
          await tx.inventoryItem.update({ where: { id: row.id }, data: { quantity: newQuantity } });
        } else {
          await tx.inventoryItem.delete({ where: { id: row.id } });
        }
      }
    }
    await tx.craftedItem.create({ data: { userId: user.id, blueprintId } });
  });

  const progress = levelForTotalXp(user.xp + blueprint.rewardXp);
  await prisma.user.update({
    where: { id: user.id },
    data: { xp: user.xp + blueprint.rewardXp, level: progress.level },
  });

  revalidatePath("/semalar");
  revalidatePath("/envanter");
  revalidatePath("/");
  revalidatePath(`/u/${user.username}`);

  return { success: true, leveledUp: progress.level > user.level, rewardXp: blueprint.rewardXp };
}
