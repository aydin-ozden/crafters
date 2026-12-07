import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideFooter, GuideHeader, TroubleshootBox, FirmwareNote } from "@/components/tutorials/GuideChrome";
import { BatteryPart, CheckMark, LabeledBoxPart, PowerSourcePart, QtyBadge, SolderDot, UsbPart } from "@/components/tutorials/parts";
import { StepPanel } from "@/components/tutorials/StepPanel";
import { prisma } from "@/lib/prisma";

interface BlueprintRequirement {
  componentId: string;
  componentName: string;
  quantity: number;
}

function shortLabel(code: string): string {
  return code.split("-")[0];
}

function layoutX(index: number, count: number): number {
  if (count <= 1) return 140;
  const start = 50;
  const end = 230;
  return start + (index * (end - start)) / (count - 1);
}

export default async function RehberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const blueprint = await prisma.blueprint.findFirst({ where: { tutorialUrl: `/rehberler/${slug}` } });

  if (!blueprint) notFound();

  const requirements = blueprint.requirements as unknown as BlueprintRequirement[];
  const components = await prisma.component.findMany({
    where: { id: { in: requirements.map((r) => r.componentId) } },
    select: { id: true, code: true, category: true },
  });
  const componentById = new Map(components.map((c) => [c.id, c]));
  const boxWidth = Math.max(30, Math.min(48, 220 / Math.max(1, requirements.length) - 10));

  const hasUsb = components.some((c) => c.code.startsWith("CON-USB"));
  const hasBattery = components.some((c) => c.code.startsWith("PWR-BATT"));
  const hasProcessor = components.some((c) => c.category === "İşlemci");

  return (
    <div className="mx-auto max-w-4xl">
      <GuideHeader
        title={blueprint.name}
        difficulty={blueprint.difficulty}
        description={blueprint.description}
        requirements={requirements.map((req) => `${req.quantity}× ${req.componentName}`)}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <StepPanel
          n={1}
          title="Parçaları hazırla"
          caption="Aşağıdaki bileşenleri envanterinden ayır ve her birinin gerekli adedini bir kenara koy."
        >
          {requirements.map((req, i) => (
            <g key={req.componentId}>
              <LabeledBoxPart
                x={layoutX(i, requirements.length)}
                y={50}
                label={shortLabel(componentById.get(req.componentId)?.code ?? "PRT")}
                width={boxWidth}
              />
              <QtyBadge x={layoutX(i, requirements.length)} y={95} n={req.quantity} />
            </g>
          ))}
        </StepPanel>

        <StepPanel
          n={2}
          title="Bağlantıları yap"
          caption="Her bileşenin bir ucunu ortak bir hatta, diğer ucunu şemadaki karşılığına lehimle."
          tip="Karışıklığı önlemek için hangi bileşeni nereye bağladığını küçük bir kağıda not al."
        >
          {requirements.map((req, i) => {
            const x = layoutX(i, requirements.length);
            return (
              <g key={req.componentId}>
                <LabeledBoxPart x={x} y={40} label={shortLabel(componentById.get(req.componentId)?.code ?? "PRT")} width={Math.max(24, boxWidth - 6)} height={20} />
                <line x1={x} y1={50} x2={x} y2={110} />
              </g>
            );
          })}
          <line x1={30} y1={110} x2={250} y2={110} />
          <text x={16} y={114} fontSize="11" fill="var(--copper)" stroke="none">
            HAT
          </text>
        </StepPanel>

        <StepPanel
          n={3}
          title="Güç / veri bağlantısı"
          caption={
            hasUsb
              ? "Modülü USB konektörüne bağla — hem güç hem (varsa) veri hattını sağlar."
              : hasBattery
                ? "Modülü pil yuvasına bağla."
                : "Modülü güç kaynağına bağla."
          }
        >
          <LabeledBoxPart x={95} y={85} label="MODÜL" width={90} />
          <line x1={140} y1={85} x2={175} y2={85} />
          <SolderDot x={175} y={85} />
          {hasUsb ? <UsbPart x={215} y={85} /> : hasBattery ? <BatteryPart x={215} y={85} /> : <PowerSourcePart x={215} y={85} />}
        </StepPanel>

        <StepPanel
          n={4}
          title="Gövdeye yerleştir ve test et"
          caption="Parçaları karton/plastik gibi elinde kalan bir gövdeye sabitle, bağlantıları gözden geçir ve çalıştığını doğrula."
          tip="Önce güç vermeden tüm lehim noktalarını gözle kontrol et, sonra bağlan."
        >
          <LabeledBoxPart x={130} y={80} label={`MODÜL ×${requirements.length}`} width={150} height={46} />
          <CheckMark x={130} y={140} />
        </StepPanel>
      </div>

      {hasProcessor && (
        <FirmwareNote what="mikrodenetleyiciye bu proje için basit bir kod yüklemen" />
      )}
      <TroubleshootBox
        tips={[
          "bir bileşenin ayağı tam lehimlenmemiş olabilir",
          "ortak hat (GND) bir yerde kopuk olabilir",
          hasProcessor ? "mikrodenetleyiciye henüz kod yüklenmemiş olabilir" : "bağlantı yönü ters olabilir",
        ]}
      />
      <GuideFooter />

      <p className="mt-4 text-xs text-silkscreen/30">
        Bu, {blueprint.name} şemasının gereksinimlerinden otomatik türetilmiş kısa bir kılavuzdur —
        tam bir devre şeması yerine geçmez.{" "}
        <Link href="/semalar" className="underline">
          Şemalara dön
        </Link>
        .
      </p>
    </div>
  );
}
