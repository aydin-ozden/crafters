import Image from "next/image";
import Link from "next/link";
import type { User } from "@/app/generated/prisma/client";
import { getUserNearestBlueprints, toBlueprintSummary } from "@/lib/data/blueprints";
import { levelForTotalXp, missingForBlueprint, sumQuantitiesByComponent } from "@/lib/loot/engine";
import { prisma } from "@/lib/prisma";
import { Avatar } from "./Avatar";
import { LogoutButton } from "./auth/LogoutButton";
import { NavLinks } from "./NavLinks";

export async function TopBar({ user }: { user: User }) {
  const [inventoryCount, inventory, pinnedBlueprint] = await Promise.all([
    prisma.inventoryItem.count({ where: { userId: user.id } }),
    prisma.inventoryItem.findMany({ where: { userId: user.id }, select: { componentId: true, quantity: true } }),
    user.activeGoalBlueprintId
      ? prisma.blueprint.findUnique({ where: { id: user.activeGoalBlueprintId } })
      : Promise.resolve(null),
  ]);

  const progress = levelForTotalXp(user.xp);
  const percent = Math.min(100, Math.round((progress.xpIntoLevel / progress.xpToNext) * 100));

  let target: { name: string; missingCount: number } | undefined;
  if (pinnedBlueprint) {
    const haveMap = sumQuantitiesByComponent(inventory);
    target = missingForBlueprint(haveMap, toBlueprintSummary(pinnedBlueprint));
  } else {
    const nearest = await getUserNearestBlueprints(user.id, 1);
    target = nearest[0];
  }

  return (
    <header className="sticky top-0 z-20 border-b border-flux bg-pcb/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-wide text-silkscreen">
          <Image src="/logo.png" alt="CRAFTERS logosu" width={28} height={28} className="rounded-sm" />
          CRAFTERS
        </Link>
        <NavLinks />
        <div className="ml-auto flex items-center gap-4">
          {target && (
            <Link
              href="/semalar"
              className="hidden max-w-[220px] flex-col rounded-sm border border-gold/40 bg-gold/10 px-2.5 py-1 text-xs leading-tight text-gold sm:flex"
              title={target.missingCount > 0 ? `${target.missingCount} parça kaldı` : "Üretime hazır!"}
            >
              <span className="font-mono text-[10px] uppercase tracking-wide text-gold/70">Aktif Hedef</span>
              <span className="truncate font-medium">{target.name}</span>
            </Link>
          )}
          <div
            className="hidden flex-col text-xs md:flex"
            title={`${progress.xpIntoLevel}/${progress.xpToNext} XP`}
          >
            <span className="font-mono text-silkscreen/70">SEV {progress.level}</span>
            <div className="mt-0.5 h-1.5 w-24 overflow-hidden rounded-full bg-flux">
              <div className="h-full bg-gold" style={{ width: `${percent}%` }} />
            </div>
          </div>
          <Link href="/envanter" className="hidden font-mono text-xs text-silkscreen/70 sm:block">
            {inventoryCount} envanter
          </Link>
          <Link href={`/u/${user.username}`} className="flex items-center gap-2">
            <Avatar seed={user.avatarSeed} displayName={user.displayName} size={30} />
          </Link>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
