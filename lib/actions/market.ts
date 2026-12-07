"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/currentUser";
import { prisma } from "@/lib/prisma";

export interface ListingActionResult {
  success: boolean;
  error?: string;
}

export async function createListingAction(
  componentId: string,
  quantity: number,
  priceTRY: number
): Promise<ListingActionResult> {
  const user = await requireUser();

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { success: false, error: "Miktar pozitif bir sayı olmalı." };
  }
  if (!Number.isFinite(priceTRY) || priceTRY <= 0) {
    return { success: false, error: "Fiyat pozitif bir sayı olmalı." };
  }

  const rows = await prisma.inventoryItem.findMany({
    where: { userId: user.id, componentId },
    select: { quantity: true },
  });
  const available = rows.reduce((sum, row) => sum + row.quantity, 0);
  if (available < quantity) {
    return { success: false, error: "Envanterinde bu kadar parça yok." };
  }

  await prisma.listing.create({
    data: { sellerId: user.id, componentId, quantity, priceTRY, status: "ACTIVE" },
  });

  revalidatePath("/pazar");
  return { success: true };
}
