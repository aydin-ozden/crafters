import { RarityBadge } from "@/components/RarityBadge";
import type { ScanResultRow } from "@/lib/actions/station";

export function LootTable({ rows }: { rows: ScanResultRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-silkscreen/60">Bu taramadan hiçbir bileşen sağlam çıkmadı.</p>;
  }

  return (
    <div className="overflow-hidden rounded-sm border border-flux">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-flux bg-flux/60 text-left font-mono text-[11px] uppercase tracking-wide text-silkscreen/60">
            <th className="px-3 py-2">Kod</th>
            <th className="px-3 py-2">Bileşen</th>
            <th className="px-3 py-2">Nadirlik</th>
            <th className="px-3 py-2 text-right">Sağlam</th>
            <th className="px-3 py-2 text-right">Kırık</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={row.componentId}
              className="bom-row border-b border-flux/60 last:border-0"
              style={{ animationDelay: `${index * 90}ms` }}
            >
              <td className="px-3 py-2 font-mono text-xs text-copper">{row.componentCode}</td>
              <td className="px-3 py-2 text-silkscreen">{row.componentName}</td>
              <td className="px-3 py-2">
                <RarityBadge rarity={row.rarity} />
              </td>
              <td className="px-3 py-2 text-right font-mono tabular-nums text-silkscreen">{row.qtyFound}</td>
              <td className="px-3 py-2 text-right font-mono tabular-nums text-silkscreen/40">{row.qtyBroken}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
