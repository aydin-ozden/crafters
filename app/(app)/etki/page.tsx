import { DonutChart } from "@/components/charts/DonutChart";
import { TrendChart, type TrendPoint } from "@/components/charts/TrendChart";
import { computeImpact } from "@/lib/impact/coefficients";
import { prisma } from "@/lib/prisma";

const ACCENT_COLORS: Record<string, string> = {
  copper: "var(--copper)",
  gold: "var(--gold)",
  rare: "var(--rarity-rare)",
  legendary: "var(--rarity-legendary)",
  esd: "var(--esd)",
};

const CATEGORY_PALETTE = [
  "var(--copper)",
  "var(--gold)",
  "var(--rarity-rare)",
  "var(--rarity-epic)",
  "var(--esd)",
  "var(--rarity-uncommon)",
  "var(--rarity-legendary)",
  "var(--rarity-common)",
  "color-mix(in srgb, var(--copper) 55%, var(--esd))",
  "color-mix(in srgb, var(--gold) 55%, var(--rarity-rare))",
];

const currencyFormatter = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const dayLabelFormatter = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "short" });

function StatTile({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-sm border border-flux bg-flux/30 p-4">
      <p className="font-mono text-[10px] uppercase tracking-wide text-silkscreen/50">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold" style={{ color: ACCENT_COLORS[accent] }}>
        {value}
      </p>
    </div>
  );
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const isoDay = (d.getUTCDay() + 6) % 7; // 0 = Pazartesi
  d.setUTCDate(d.getUTCDate() - isoDay);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export default async function EtkiPage() {
  const [inventory, userCount] = await Promise.all([
    prisma.inventoryItem.findMany({ include: { component: true, sourceDevice: true } }),
    prisma.user.count(),
  ]);

  // Her (kullanıcı, cihaz) çifti için söküm ağırlığını yalnızca bir kez say —
  // aynı cihazdan çıkan farklı bileşenler ayrı envanter satırları olsa da tek
  // bir fiziksel söküm olayını temsil eder. Trend grafiği için de en erken
  // salvagedAt tarihini "söküm anı" olarak kullan.
  const deviceFirstSeen = new Map<string, { grams: number; date: Date }>();
  for (const item of inventory) {
    const key = `${item.userId}:${item.sourceDeviceId}`;
    const salvagedAt = new Date(item.salvagedAt);
    const existing = deviceFirstSeen.get(key);
    if (!existing) {
      deviceFirstSeen.set(key, { grams: item.sourceDevice.avgWeightGrams, date: salvagedAt });
    } else if (salvagedAt < existing.date) {
      existing.date = salvagedAt;
    }
  }

  let totalGrams = 0;
  for (const entry of deviceFirstSeen.values()) totalGrams += entry.grams;

  const impact = computeImpact(totalGrams);
  const economicValueTRY = inventory.reduce(
    (sum, item) => sum + item.quantity * item.component.marketValueTRY,
    0
  );

  const categoryTotals = new Map<string, number>();
  for (const item of inventory) {
    const grams = item.quantity * item.component.avgWeightGrams;
    categoryTotals.set(item.component.category, (categoryTotals.get(item.component.category) ?? 0) + grams);
  }
  const categoryRows = Array.from(categoryTotals.entries())
    .map(([category, grams], index) => ({ category, grams, color: CATEGORY_PALETTE[index % CATEGORY_PALETTE.length] }))
    .sort((a, b) => b.grams - a.grams);
  const categoryTotalGrams = categoryRows.reduce((sum, row) => sum + row.grams, 0);

  const weeklyGrams = new Map<string, number>();
  for (const entry of deviceFirstSeen.values()) {
    const weekKey = startOfWeek(entry.date).toISOString().slice(0, 10);
    weeklyGrams.set(weekKey, (weeklyGrams.get(weekKey) ?? 0) + entry.grams);
  }
  const sortedWeeks = Array.from(weeklyGrams.keys()).sort();
  let cumulativeGrams = 0;
  const trendPoints: TrendPoint[] = sortedWeeks.map((weekKey) => {
    cumulativeGrams += weeklyGrams.get(weekKey)!;
    return { label: dayLabelFormatter.format(new Date(weekKey)), value: Number((cumulativeGrams / 1000).toFixed(2)) };
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-silkscreen">Etki</h1>
        <p className="text-sm text-silkscreen/60">CRAFTERS topluluğunun e-atıktan kurtardığı toplam katkı.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatTile label="Kurtarılan E-Atık" value={`${(totalGrams / 1000).toFixed(1)} kg`} accent="copper" />
        <StatTile label="Önlenen CO2" value={`${impact.co2KgAvoided.toFixed(1)} kg`} accent="rare" />
        <StatTile label="Geri Kazanılan Bakır" value={`${impact.copperGramsRecovered.toFixed(0)} g`} accent="gold" />
        <StatTile label="Geri Kazanılan Altın" value={`${impact.goldGramsRecovered.toFixed(2)} g`} accent="legendary" />
        <StatTile label="Ekonomik Değer" value={`₺${currencyFormatter.format(economicValueTRY)}`} accent="esd" />
        <StatTile label="Platform Kullanıcısı" value={`${userCount}`} accent="copper" />
      </div>

      <h2 className="mb-3 mt-8 font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
        Zaman İçinde Kurtarılan E-Atık (kümülatif, haftalık)
      </h2>
      <div className="rounded-sm border border-flux bg-flux/20 p-4">
        <TrendChart points={trendPoints} />
      </div>

      <h2 className="mb-3 mt-8 font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
        Kategoriye Göre Geri Kazanım
      </h2>
      <div className="rounded-sm border border-flux bg-flux/20 p-4">
        {categoryRows.length === 0 ? (
          <p className="text-sm text-silkscreen/40">Henüz veri yok.</p>
        ) : (
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <DonutChart
              segments={categoryRows.map((row) => ({ label: row.category, value: row.grams, colorVar: row.color }))}
              centerValue={`${(categoryTotalGrams / 1000).toFixed(1)} kg`}
              centerLabel="Toplam"
            />
            <div className="w-full flex-1 space-y-2">
              {categoryRows.map((row) => (
                <div key={row.category} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 text-silkscreen/70">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: row.color }} aria-hidden="true" />
                    {row.category}
                  </span>
                  <span className="font-mono text-silkscreen/50">
                    {row.grams.toFixed(0)} g · %{Math.round((row.grams / categoryTotalGrams) * 100)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-xs text-silkscreen/30">
        Katsayı kaynakları için bkz. lib/impact/coefficients.ts — bu sayfa demo/sunum amaçlıdır, kesin
        doğrulanmış çevresel veriler değildir. Ekonomik değer, envanterdeki bileşenlerin
        Component.marketValueTRY alanına dayanır.
      </p>
    </div>
  );
}
