"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { ProductIcon, slugFromTutorialUrl } from "@/components/blueprints/ProductIcon";
import { craftBlueprintAction } from "@/lib/actions/craft";
import { setActiveGoalAction } from "@/lib/actions/goal";

export interface RequirementProgress {
  componentId: string;
  componentName: string;
  need: number;
  have: number;
}

export interface BlueprintCardData {
  id: string;
  name: string;
  description: string;
  difficulty: number;
  rewardXp: number;
  tutorialUrl: string;
  requirements: RequirementProgress[];
  craftable: boolean;
  isActiveGoal: boolean;
}

export function BlueprintCard({ blueprint }: { blueprint: BlueprintCardData }) {
  const [isPending, startTransition] = useTransition();
  const [isGoalPending, startGoalTransition] = useTransition();
  const [celebrate, setCelebrate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justCrafted, setJustCrafted] = useState(false);

  function handleCraft() {
    setError(null);
    startTransition(async () => {
      const result = await craftBlueprintAction(blueprint.id);
      if (result.success) {
        setCelebrate(true);
        setJustCrafted(true);
        setTimeout(() => setCelebrate(false), 750);
      } else {
        setError(result.error ?? "Üretim başarısız.");
      }
    });
  }

  function handleToggleGoal() {
    startGoalTransition(async () => {
      await setActiveGoalAction(blueprint.isActiveGoal ? null : blueprint.id);
    });
  }

  return (
    <div className="relative overflow-hidden rounded-sm border border-flux bg-flux/30 p-4">
      {celebrate && <ConfettiBurst />}
      <div className="mb-3 flex items-center justify-center rounded-sm border border-flux/60 bg-pcb/60 py-2">
        <ProductIcon slug={slugFromTutorialUrl(blueprint.tutorialUrl)} className="h-14 w-auto text-silkscreen/70" />
      </div>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-silkscreen">{blueprint.name}</h3>
          <p className="mt-0.5 text-xs text-silkscreen/50">{blueprint.description}</p>
        </div>
        <div className="flex shrink-0 gap-0.5" title={`Zorluk: ${blueprint.difficulty}/5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <span
              key={i}
              className={`h-2 w-2 rounded-sm ${i < blueprint.difficulty ? "bg-copper" : "bg-flux"}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {blueprint.requirements.map((req) => {
          const percent = Math.min(100, Math.round((req.have / req.need) * 100));
          const done = req.have >= req.need;
          return (
            <div key={req.componentId}>
              <div className="flex justify-between text-xs">
                <span className={done ? "text-silkscreen/70" : "text-silkscreen/50"}>{req.componentName}</span>
                <span className={`font-mono ${done ? "text-rarity-rare" : "text-silkscreen/50"}`}>
                  {Math.min(req.have, req.need)}/{req.need}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-pcb">
                <div
                  className={`h-full ${done ? "bg-rarity-rare" : "bg-copper"}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <Link href={blueprint.tutorialUrl} className="text-xs text-gold hover:underline">
          Rehber →
        </Link>
        <span className="font-mono text-xs text-gold">+{blueprint.rewardXp} XP</span>
      </div>

      {error && <p className="mt-2 text-xs text-esd">{error}</p>}
      {justCrafted && !error && <p className="mt-2 text-xs text-rarity-rare">Üretildi!</p>}

      <button
        type="button"
        onClick={handleCraft}
        disabled={!blueprint.craftable || isPending}
        className={`mt-3 w-full rounded-sm py-2 text-sm font-semibold transition-colors disabled:opacity-60 ${
          blueprint.craftable ? "bg-copper text-pcb hover:bg-copper/90" : "cursor-not-allowed bg-flux text-silkscreen/30"
        }`}
      >
        {isPending ? "Üretiliyor..." : blueprint.craftable ? "ÜRET" : "KİLİTLİ"}
      </button>

      <button
        type="button"
        onClick={handleToggleGoal}
        disabled={isGoalPending}
        className={`mt-2 w-full rounded-sm border py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${
          blueprint.isActiveGoal
            ? "border-gold bg-gold/10 text-gold"
            : "border-flux text-silkscreen/50 hover:border-gold hover:text-gold"
        }`}
      >
        {isGoalPending ? "..." : blueprint.isActiveGoal ? "★ Aktif Hedef" : "Aktif Hedef Yap"}
      </button>
    </div>
  );
}
