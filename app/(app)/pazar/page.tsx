import { MarketClient } from "@/components/market/MarketClient";
import { requireUser } from "@/lib/auth/currentUser";
import { toBlueprintSummary } from "@/lib/data/blueprints";
import { prisma } from "@/lib/prisma";

export default async function PazarPage() {
  const user = await requireUser();
  const [listings, inventory, blueprints] = await Promise.all([
    prisma.listing.findMany({
      where: { status: "ACTIVE" },
      include: { seller: true, component: true },
      orderBy: [{ isSponsored: "desc" }, { createdAt: "desc" }],
    }),
    prisma.inventoryItem.findMany({ where: { userId: user.id }, include: { component: true } }),
    prisma.blueprint.findMany(),
  ]);

  const haveMap = new Map<string, number>();
  const componentById = new Map<string, { code: string; name: string }>();
  for (const item of inventory) {
    haveMap.set(item.componentId, (haveMap.get(item.componentId) ?? 0) + item.quantity);
    componentById.set(item.componentId, { code: item.component.code, name: item.component.name });
  }

  const missingSet = new Set<string>();
  for (const blueprint of blueprints) {
    const summary = toBlueprintSummary(blueprint);
    for (const req of summary.requirements) {
      if ((haveMap.get(req.componentId) ?? 0) < req.quantity) missingSet.add(req.componentId);
    }
  }

  const inventoryOptions = Array.from(haveMap.entries())
    .filter(([, quantity]) => quantity > 0)
    .map(([componentId, available]) => ({
      componentId,
      code: componentById.get(componentId)!.code,
      name: componentById.get(componentId)!.name,
      available,
    }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-silkscreen">Pazar</h1>
        <p className="text-sm text-silkscreen/60">Fazla parçalarını sat, eksik olanları bul.</p>
      </div>
      <MarketClient
        listings={listings.map((listing) => ({
          id: listing.id,
          quantity: listing.quantity,
          priceTRY: listing.priceTRY,
          isSponsored: listing.isSponsored,
          sponsorName: listing.sponsorName,
          createdAt: listing.createdAt.toISOString(),
          seller: { username: listing.seller.username, displayName: listing.seller.displayName },
          component: {
            id: listing.component.id,
            code: listing.component.code,
            name: listing.component.name,
            rarity: listing.component.rarity,
            category: listing.component.category,
          },
        }))}
        missingComponentIds={Array.from(missingSet)}
        inventoryOptions={inventoryOptions}
      />
    </div>
  );
}
