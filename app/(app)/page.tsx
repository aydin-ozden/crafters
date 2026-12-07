import { StationClient } from "@/components/station/StationClient";
import { prisma } from "@/lib/prisma";

export default async function StationPage() {
  const devices = await prisma.device.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, category: true, imageUrl: true },
  });

  const deviceOptions = devices.map((d) => ({
    id: d.id,
    name: d.name,
    category: d.category,
    icon: d.imageUrl,
  }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-silkscreen">İstasyon</h1>
        <p className="text-sm text-silkscreen/60">
          Cihazı kameraya göster, sök ve tara. Sistem parçaların hangileri sağlam çıktı görecek.
        </p>
      </div>
      <StationClient devices={deviceOptions} />
    </div>
  );
}
