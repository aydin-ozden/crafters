"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { ComponentIcon } from "@/components/ComponentIcon";
import { RarityBadge } from "@/components/RarityBadge";
import { createListingAction } from "@/lib/actions/market";
import type { Rarity } from "@/lib/loot/engine";

export interface ListingCardData {
  id: string;
  quantity: number;
  priceTRY: number;
  isSponsored: boolean;
  sponsorName: string | null;
  createdAt: string;
  seller: { username: string; displayName: string };
  component: { id: string; code: string; name: string; rarity: Rarity; category: string };
}

export interface InventoryOption {
  componentId: string;
  code: string;
  name: string;
  available: number;
}

interface CartItem {
  listingId: string;
  componentCode: string;
  componentName: string;
  rarity: Rarity;
  category: string;
  unitPriceTRY: number;
  maxQuantity: number;
  quantity: number;
  sellerUsername: string;
}

const CART_STORAGE_KEY = "salvage_cart_v1";

export function MarketClient({
  listings,
  missingComponentIds,
  inventoryOptions,
}: {
  listings: ListingCardData[];
  missingComponentIds: string[];
  inventoryOptions: InventoryOption[];
}) {
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const missingSet = useMemo(() => new Set(missingComponentIds), [missingComponentIds]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) setCart(JSON.parse(raw));
    } catch {
      // localStorage kullanılamıyorsa sepet bu oturumda boş başlar.
    } finally {
      setCartLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!cartLoaded) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart, cartLoaded]);

  const filtered = onlyMissing ? listings.filter((l) => missingSet.has(l.component.id)) : listings;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.quantity * item.unitPriceTRY, 0);

  function addToCart(listing: ListingCardData) {
    setCart((prev) => {
      const existing = prev.find((item) => item.listingId === listing.id);
      if (existing) {
        if (existing.quantity >= listing.quantity) return prev;
        return prev.map((item) =>
          item.listingId === listing.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          listingId: listing.id,
          componentCode: listing.component.code,
          componentName: listing.component.name,
          rarity: listing.component.rarity,
          category: listing.component.category,
          unitPriceTRY: listing.priceTRY,
          maxQuantity: listing.quantity,
          quantity: 1,
          sellerUsername: listing.seller.username,
        },
      ];
    });
    setShowCart(true);
  }

  function changeQuantity(listingId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.listingId === listingId
            ? { ...item, quantity: Math.min(item.maxQuantity, Math.max(0, item.quantity + delta)) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(listingId: string) {
    setCart((prev) => prev.filter((item) => item.listingId !== listingId));
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-silkscreen/70">
          <input
            type="checkbox"
            checked={onlyMissing}
            onChange={(e) => setOnlyMissing(e.target.checked)}
            className="accent-copper"
          />
          Sadece bana eksik olanlar
        </label>
        <button
          type="button"
          onClick={() => setShowCart(true)}
          className="ml-auto flex items-center gap-1.5 rounded-sm border border-flux px-3 py-1.5 text-sm text-silkscreen/70 hover:border-gold hover:text-gold"
        >
          Sepet
          {cartCount > 0 && (
            <span className="rounded-full bg-gold px-1.5 py-0.5 font-mono text-[10px] font-semibold text-pcb">
              {cartCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          disabled={inventoryOptions.length === 0}
          className="rounded-sm bg-copper px-3 py-1.5 text-sm font-semibold text-pcb hover:bg-copper/90 disabled:opacity-50"
        >
          + İlan Aç
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-sm border border-dashed border-flux p-6 text-center text-sm text-silkscreen/50">
          Bu filtreyle eşleşen ilan yok.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((listing) => {
            const inCart = cart.find((item) => item.listingId === listing.id);
            const atMax = (inCart?.quantity ?? 0) >= listing.quantity;
            return (
              <div key={listing.id} className="relative rounded-sm border border-flux bg-flux/30 p-3">
                {listing.isSponsored && (
                  <span className="absolute right-2 top-2 rounded-sm bg-gold px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-pcb">
                    {listing.sponsorName ?? "Sponsorlu"}
                  </span>
                )}
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-flux/60 bg-pcb/60">
                    <ComponentIcon category={listing.component.category} className="h-6 w-6 text-silkscreen/60" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] text-copper">{listing.component.code}</p>
                    <p className="truncate text-sm text-silkscreen">{listing.component.name}</p>
                  </div>
                </div>
                <div className="mt-2">
                  <RarityBadge rarity={listing.component.rarity} />
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="font-mono text-silkscreen/60">x{listing.quantity}</span>
                  <span className="font-mono font-semibold text-gold">{listing.priceTRY} TL</span>
                </div>
                <p className="mt-1 truncate text-xs text-silkscreen/40">@{listing.seller.username}</p>
                <button
                  type="button"
                  onClick={() => addToCart(listing)}
                  disabled={atMax}
                  className="mt-2 w-full rounded-sm border border-copper py-1.5 text-xs font-semibold text-copper transition-colors hover:bg-copper hover:text-pcb disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-copper"
                >
                  {atMax ? "Sepette (tümü)" : inCart ? `+ Sepete Ekle (${inCart.quantity} sepette)` : "+ Sepete Ekle"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showForm && <ListingForm inventoryOptions={inventoryOptions} onClose={() => setShowForm(false)} />}

      {showCart && (
        <div className="fixed inset-0 z-30 flex justify-end bg-black/50" onClick={() => setShowCart(false)}>
          <div
            className="flex h-full w-full max-w-sm flex-col border-l border-flux bg-pcb p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg text-silkscreen">Sepet</h2>
              <button
                type="button"
                onClick={() => setShowCart(false)}
                className="text-sm text-silkscreen/50 hover:text-silkscreen"
              >
                Kapat ✕
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="mt-6 text-center text-sm text-silkscreen/40">Sepetin boş. Pazardan parça ekle.</p>
            ) : (
              <>
                <div className="mt-4 flex-1 space-y-2 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.listingId} className="rounded-sm border border-flux bg-flux/20 p-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] text-copper">{item.componentCode}</p>
                          <p className="truncate text-sm text-silkscreen">{item.componentName}</p>
                          <p className="text-[11px] text-silkscreen/40">@{item.sellerUsername}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.listingId)}
                          className="shrink-0 text-xs text-esd/70 hover:text-esd"
                        >
                          Kaldır
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => changeQuantity(item.listingId, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded-sm border border-flux text-sm text-silkscreen hover:border-copper"
                          >
                            −
                          </button>
                          <span className="w-5 text-center font-mono text-sm">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => changeQuantity(item.listingId, 1)}
                            disabled={item.quantity >= item.maxQuantity}
                            className="flex h-6 w-6 items-center justify-center rounded-sm border border-flux text-sm text-silkscreen hover:border-copper disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-gold">
                          {item.quantity * item.unitPriceTRY} TL
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t border-flux pt-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-silkscreen/60">Toplam</span>
                    <span className="font-mono text-base font-semibold text-gold">{cartTotal} TL</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCart([])}
                    className="mt-3 w-full rounded-sm border border-flux py-1.5 text-xs text-silkscreen/60 hover:border-esd hover:text-esd"
                  >
                    Sepeti Temizle
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ListingForm({ inventoryOptions, onClose }: { inventoryOptions: InventoryOption[]; onClose: () => void }) {
  const [componentId, setComponentId] = useState(inventoryOptions[0]?.componentId ?? "");
  const [quantity, setQuantity] = useState(1);
  const [priceTRY, setPriceTRY] = useState(10);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const selected = inventoryOptions.find((o) => o.componentId === componentId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createListingAction(componentId, quantity, priceTRY);
      if (result.success) {
        onClose();
      } else {
        setError(result.error ?? "İlan oluşturulamadı.");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-sm border border-flux bg-pcb p-5"
      >
        <h2 className="mb-4 font-display text-lg text-silkscreen">İlan Aç</h2>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-silkscreen/70">
              Bileşen
            </label>
            <select
              value={componentId}
              onChange={(e) => {
                setComponentId(e.target.value);
                setQuantity(1);
              }}
              className="w-full rounded-sm border border-flux bg-pcb px-2.5 py-2 text-sm text-silkscreen outline-none focus:border-copper"
            >
              {inventoryOptions.map((option) => (
                <option key={option.componentId} value={option.componentId}>
                  {option.name} ({option.code}) — elinde {option.available}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-silkscreen/70">
                Miktar
              </label>
              <input
                type="number"
                min={1}
                max={selected?.available ?? 1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full rounded-sm border border-flux bg-pcb px-2.5 py-2 text-sm text-silkscreen outline-none focus:border-copper"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block font-mono text-xs uppercase tracking-wide text-silkscreen/70">
                Fiyat (TL)
              </label>
              <input
                type="number"
                min={1}
                value={priceTRY}
                onChange={(e) => setPriceTRY(Number(e.target.value))}
                className="w-full rounded-sm border border-flux bg-pcb px-2.5 py-2 text-sm text-silkscreen outline-none focus:border-copper"
              />
            </div>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-esd">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-sm border border-flux py-2 text-sm text-silkscreen/70 hover:border-copper hover:text-silkscreen"
          >
            Vazgeç
          </button>
          <button
            type="submit"
            disabled={isPending || !componentId}
            className="flex-1 rounded-sm bg-copper py-2 text-sm font-semibold text-pcb hover:bg-copper/90 disabled:opacity-50"
          >
            {isPending ? "Oluşturuluyor..." : "İlanı Yayınla"}
          </button>
        </div>
      </form>
    </div>
  );
}
