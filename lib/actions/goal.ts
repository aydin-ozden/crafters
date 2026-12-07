"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/currentUser";
import { prisma } from "@/lib/prisma";

export interface SetActiveGoalResult {
  success: boolean;
  error?: string;
}

export async function setActiveGoalAction(blueprintId: string | null): Promise<SetActiveGoalResult> {
  const user = await requireUser();

  if (blueprintId) {
    const blueprint = await prisma.blueprint.findUnique({ where: { id: blueprintId }, select: { id: true } });
    if (!blueprint) {
      return { success: false, error: "Şema bulunamadı." };
    }
  }

  await prisma.user.update({ where: { id: user.id }, data: { activeGoalBlueprintId: blueprintId } });

  revalidatePath("/semalar");
  revalidatePath("/");

  return { success: true };
}
