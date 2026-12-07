"use client";

import { useMemo, useState } from "react";
import { ComponentIcon } from "@/components/ComponentIcon";
import { RarityBadge } from "@/components/RarityBadge";
import type { Rarity } from "@/lib/loot/engine";
import { RARITY_COLOR_VAR, RARITY_LABELS, RARITY_ORDER } from "@/lib/rarity";

export interface InventoryCardItem {
  id: string;
  quantity: number;
  conditionGrade: string;
  salvagedAt: string | Date;
  component: {
    id: string;
    code: string;
    name: string;
    category: string;
    rarity: Rarity;
    specs: unknown;
    avgWeightGrams: number;
    marketValueTRY: number;
  };
  sourceDevice: { name: string };
}

export function InventoryGrid({ items }: { items: InventoryCardItem[] }) {
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [rarityFilter, setRarityFilter] = useState("ALL");
  const [selected, setSelected] = useState<InventoryCardItem | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.component.category))).sort(),
    [items]
  );

  const filtered = items.filter((item) => {
    if (categoryFilter !== "ALL" && item.component.category !== categoryFilter) return false;
    if (rarityFilter !== "ALL" && item.component.rarity !== rarityFilter) return false;
    return true;
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-sm border border-flux bg-pcb px-2.5 py-1.5 text-sm text-silkscreen outline-none focus:border-copper"
        >
          <option value="ALL">Tüm Kategoriler</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select
          value={rarityFilter}
          onChange={(e) => setRarityFilter(e.target.value)}
          className="rounded-sm border border-flux bg-pcb px-2.5 py-1.5 text-sm text-silkscreen outline-none focus:border-copper"
        >
          <option value="ALL">Tüm Nadirlikler</option>
          {RARITY_ORDER.map((rarity) => (
            <option key={rarity} value={rarity}>
              {RARITY_LABELS[rarity]}
            </option>
          ))}
        </select>
        <span className="ml-auto font-mono text-xs text-silkscreen/50">
          {filtered.length} / {items.length} kalem
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-sm border border-dashed border-flux p-6 text-center text-sm text-silkscreen/50">
          Bu filtrelerle eşleşen bileşen yok.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="rounded-sm border bg-flux/30 p-3 text-left transition-colors hover:bg-flux/60"
              style={{ borderColor: RARITY_COLOR_VAR[item.component.rarity] }}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="truncate font-mono text-[10px] text-copper">{item.component.code}</span>
                <span className="font-mono text-xs text-silkscreen/50">x{item.quantity}</span>
              </div>
              <p className="mt-1 text-sm text-silkscreen">{item.component.name}</p>
              <div className="mt-2">
                <RarityBadge rarity={item.component.rarity} />
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-30 flex justify-end bg-black/50"
          onClick={() => setSelected(null)}
        >
          <div
            className="h-full w-full max-w-sm overflow-y-auto border-l border-flux bg-pcb p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mb-4 text-sm text-silkscreen/50 hover:text-silkscreen"
            >
              Kapat ✕
            </button>
            <h2 className="font-display text-lg text-silkscreen">{selected.component.name}</h2>
            <p className="font-mono text-xs text-copper">{selected.component.code}</p>
            <div className="mt-2">
              <RarityBadge rarity={selected.component.rarity} />
            </div>
            <div
              className="mt-4 flex items-center justify-center rounded-sm border bg-flux/20 py-6"
              style={{ borderColor: RARITY_COLOR_VAR[selected.component.rarity] }}
            >
              <ComponentIcon category={selected.component.category} className="h-16 w-16 text-silkscreen/70" />
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-silkscreen/50">Miktar</dt>
                <dd className="font-mono">{selected.quantity}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-silkscreen/50">Durum</dt>
                <dd className="font-mono">{selected.conditionGrade}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-silkscreen/50">Kaynak Cihaz</dt>
                <dd>{selected.sourceDevice.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-silkscreen/50">Söküm Tarihi</dt>
                <dd className="font-mono">{new Date(selected.salvagedAt).toLocaleDateString("tr-TR")}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-silkscreen/50">Ort. Ağırlık</dt>
                <dd className="font-mono">{selected.component.avgWeightGrams} g</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-silkscreen/50">Piyasa Değeri</dt>
                <dd className="font-mono">{selected.component.marketValueTRY} TL</dd>
              </div>
            </dl>
            <h3 className="mt-5 font-mono text-xs uppercase tracking-wide text-silkscreen/50">
              Teknik Özellikler
            </h3>
            <dl className="mt-2 space-y-1 text-sm">
              {Object.entries((selected.component.specs as Record<string, string>) ?? {}).map(([key, value]) => (
                <div key={key} className="flex justify-between border-b border-flux/40 py-1">
                  <dt className="text-silkscreen/50">{key}</dt>
                  <dd className="font-mono">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
