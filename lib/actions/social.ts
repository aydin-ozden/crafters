"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/currentUser";
import { prisma } from "@/lib/prisma";

export interface ToggleFollowResult {
  following: boolean;
}

export async function toggleFollowAction(targetUserId: string): Promise<ToggleFollowResult> {
  const user = await requireUser();
  if (user.id === targetUserId) return { following: false };

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: user.id, followingId: targetUserId } },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
    revalidatePath("/u/[username]", "page");
    return { following: false };
  }

  await prisma.follow.create({ data: { followerId: user.id, followingId: targetUserId } });
  revalidatePath("/u/[username]", "page");
  return { following: true };
}
