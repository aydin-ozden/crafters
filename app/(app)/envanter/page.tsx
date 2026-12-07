import { InventoryGrid } from "@/components/inventory/InventoryGrid";
import { requireUser } from "@/lib/auth/currentUser";
import { prisma } from "@/lib/prisma";

export default async function EnvanterPage() {
  const user = await requireUser();
  const items = await prisma.inventoryItem.findMany({
    where: { userId: user.id },
    include: { component: true, sourceDevice: true },
    orderBy: { salvagedAt: "desc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-silkscreen">Envanter</h1>
        <p className="text-sm text-silkscreen/60">Söktüğün tüm bileşenler, nadirlik rengine göre.</p>
      </div>
      <InventoryGrid items={items} />
    </div>
  );
}
