"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/currentUser";
import { toBlueprintSummary } from "@/lib/data/blueprints";
import type { ProbeResult } from "@/lib/hardware/types";
import {
  formatSignatureMessage,
  getNearestBlueprints,
  levelForTotalXp,
  rollLoot,
  totalXpForLoot,
  type LootEngineEntry,
  type LootRoll,
  type Rarity,
} from "@/lib/loot/engine";
import { prisma } from "@/lib/prisma";
import { identifyDevice, type IdentifyDeviceResult } from "@/lib/vision/identifyDevice";

function base64DataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = /data:(.*);base64/.exec(header ?? "");
  const mediaType = mimeMatch?.[1] ?? "image/jpeg";
  const binary = Buffer.from(base64 ?? "", "base64");
  return new Blob([binary], { type: mediaType });
}

export interface IdentifySuggestion extends IdentifyDeviceResult {
  suggestedDeviceId: string | null;
}

export interface DeviceLootPreviewItem {
  label: string;
  rarity: Rarity;
}

export async function getDeviceLootPreviewAction(deviceId: string): Promise<DeviceLootPreviewItem[]> {
  await requireUser();
  const lootEntries = await prisma.lootEntry.findMany({
    where: { deviceId },
    include: { component: true },
    orderBy: { survivalChance: "desc" },
    take: 6,
  });
  return lootEntries.map((entry) => ({ label: entry.component.name, rarity: entry.component.rarity }));
}

export async function identifyDeviceAction(dataUrl: string | null): Promise<IdentifySuggestion> {
  await requireUser();
  const devices = await prisma.device.findMany({ select: { id: true, name: true, category: true } });
  const categories = Array.from(new Set(devices.map((d) => d.category)));

  const blob = dataUrl ? base64DataUrlToBlob(dataUrl) : new Blob([], { type: "application/octet-stream" });
  const result = await identifyDevice(blob, categories);

  const needle = result.deviceType.toLocaleLowerCase("tr");
  const suggestedDevice =
    devices.find((d) => d.category.toLocaleLowerCase("tr") === needle) ??
    devices.find((d) => d.name.toLocaleLowerCase("tr").includes(needle) || needle.includes(d.name.toLocaleLowerCase("tr")));

  return { ...result, suggestedDeviceId: suggestedDevice?.id ?? null };
}

export interface ScanResultRow {
  componentId: string;
  componentName: string;
  componentCode: string;
  qtyFound: number;
  qtyBroken: number;
  rarity: Rarity;
}

export interface ScanResultView {
  scanSessionId: string;
  deviceName: string;
  rolls: ScanResultRow[];
  totalXp: number;
  signatureMessage: string | null;
}

export async function scanDeviceAction(deviceId: string, probeResults: ProbeResult[]): Promise<ScanResultView> {
  const user = await requireUser();
  const device = await prisma.device.findUniqueOrThrow({ where: { id: deviceId } });
  const lootEntries = await prisma.lootEntry.findMany({ where: { deviceId }, include: { component: true } });

  const entries: LootEngineEntry[] = lootEntries.map((entry) => ({
    componentId: entry.componentId,
    minQty: entry.minQty,
    maxQty: entry.maxQty,
    survivalChance: entry.survivalChance,
    portDependency: entry.portDependency,
    rarity: entry.component.rarity,
  }));

  const seed = Math.floor(Math.random() * 2 ** 31);
  const rolls = rollLoot(device.teardownDifficulty, entries, probeResults, user.level, seed);

  const scanSession = await prisma.scanSession.create({
    data: {
      userId: user.id,
      deviceId,
      rolledLoot: JSON.parse(JSON.stringify(rolls)),
      probeResults: JSON.parse(JSON.stringify(probeResults)),
      claimed: false,
    },
  });

  const componentById = new Map(lootEntries.map((entry) => [entry.componentId, entry.component]));
  const rows: ScanResultRow[] = rolls.map((roll) => {
    const component = componentById.get(roll.componentId)!;
    return {
      componentId: roll.componentId,
      componentName: component.name,
      componentCode: component.code,
      qtyFound: roll.qtyFound,
      qtyBroken: roll.qtyBroken,
      rarity: roll.rarity,
    };
  });

  const [inventory, blueprints] = await Promise.all([
    prisma.inventoryItem.findMany({ where: { userId: user.id }, select: { componentId: true, quantity: true } }),
    prisma.blueprint.findMany(),
  ]);
  const nearest = getNearestBlueprints(inventory, blueprints.map(toBlueprintSummary), 1);

  return {
    scanSessionId: scanSession.id,
    deviceName: device.name,
    rolls: rows,
    totalXp: totalXpForLoot(rolls),
    signatureMessage: formatSignatureMessage(nearest[0]),
  };
}

export interface ClaimResult {
  leveledUp: boolean;
  newLevel: number;
}

export async function claimScanAction(scanSessionId: string): Promise<ClaimResult> {
  const user = await requireUser();
  const scanSession = await prisma.scanSession.findUniqueOrThrow({ where: { id: scanSessionId } });
  if (scanSession.userId !== user.id) {
    throw new Error("Bu tarama oturumu sana ait değil.");
  }
  if (scanSession.claimed) {
    return { leveledUp: false, newLevel: user.level };
  }

  const rolls = scanSession.rolledLoot as unknown as LootRoll[];

  await prisma.$transaction(async (tx) => {
    for (const roll of rolls) {
      if (roll.qtyFound <= 0) continue;
      const existing = await tx.inventoryItem.findFirst({
        where: { userId: user.id, componentId: roll.componentId, sourceDeviceId: scanSession.deviceId },
      });
      if (existing) {
        await tx.inventoryItem.update({
          where: { id: existing.id },
          data: { quantity: { increment: roll.qtyFound } },
        });
      } else {
        await tx.inventoryItem.create({
          data: {
            userId: user.id,
            componentId: roll.componentId,
            quantity: roll.qtyFound,
            sourceDeviceId: scanSession.deviceId,
            conditionGrade: "GOOD",
          },
        });
      }
    }
    await tx.scanSession.update({ where: { id: scanSession.id }, data: { claimed: true } });
  });

  const gainedXp = totalXpForLoot(rolls);
  const progress = levelForTotalXp(user.xp + gainedXp);
  await prisma.user.update({ where: { id: user.id }, data: { xp: user.xp + gainedXp, level: progress.level } });

  revalidatePath("/");
  revalidatePath("/envanter");
  revalidatePath("/semalar");
  revalidatePath("/etki");

  return { leveledUp: progress.level > user.level, newLevel: progress.level };
}
