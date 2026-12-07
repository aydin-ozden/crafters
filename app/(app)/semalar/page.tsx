import { BlueprintCard, type BlueprintCardData } from "@/components/blueprints/BlueprintCard";
import { requireUser } from "@/lib/auth/currentUser";
import { toBlueprintSummary } from "@/lib/data/blueprints";
import { canCraftBlueprint, sumQuantitiesByComponent } from "@/lib/loot/engine";
import { prisma } from "@/lib/prisma";

export default async function SemalarPage() {
  const user = await requireUser();
  const [blueprints, inventory] = await Promise.all([
    prisma.blueprint.findMany({ orderBy: { difficulty: "asc" } }),
    prisma.inventoryItem.findMany({ where: { userId: user.id }, select: { componentId: true, quantity: true } }),
  ]);

  const haveMap = sumQuantitiesByComponent(inventory);

  const cards: BlueprintCardData[] = blueprints.map((blueprint) => {
    const summary = toBlueprintSummary(blueprint);
    return {
      id: blueprint.id,
      name: blueprint.name,
      description: blueprint.description,
      difficulty: blueprint.difficulty,
      rewardXp: blueprint.rewardXp,
      tutorialUrl: blueprint.tutorialUrl,
      craftable: canCraftBlueprint(inventory, summary),
      isActiveGoal: blueprint.id === user.activeGoalBlueprintId,
      requirements: summary.requirements.map((req) => ({
        componentId: req.componentId,
        componentName: req.componentName,
        need: req.quantity,
        have: haveMap.get(req.componentId) ?? 0,
      })),
    };
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-silkscreen">Şemalar</h1>
        <p className="text-sm text-silkscreen/60">Envanterindeki parçalarla üretebileceğin projeler.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <BlueprintCard key={card.id} blueprint={card} />
        ))}
      </div>
    </div>
  );
}
