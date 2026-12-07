"use client";

import { useActionState } from "react";
import { createThreadAction, type ThreadFormState } from "@/lib/actions/community";

const initialState: ThreadFormState = {};
const TAGS = ["SORU", "REHBER", "GÖSTERI", "GENEL"];

export function NewThreadForm() {
  const [state, formAction, isPending] = useActionState(createThreadAction, initialState);

  return (
    <form action={formAction} className="space-y-3 rounded-sm border border-flux bg-flux/30 p-4">
      <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
        Yeni Konu Aç
      </h2>
      <input
        name="title"
        placeholder="Başlık"
        required
        className="w-full rounded-sm border border-flux bg-pcb px-3 py-2 text-sm text-silkscreen outline-none focus:border-copper"
      />
      <textarea
        name="body"
        placeholder="Sorunu veya paylaşımını yaz..."
        required
        rows={3}
        className="w-full rounded-sm border border-flux bg-pcb px-3 py-2 text-sm text-silkscreen outline-none focus:border-copper"
      />
      <div className="flex flex-wrap items-center gap-3">
        <select
          name="tag"
          defaultValue="SORU"
          className="rounded-sm border border-flux bg-pcb px-2.5 py-1.5 text-sm text-silkscreen outline-none focus:border-copper"
        >
          {TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isPending}
          className="ml-auto rounded-sm bg-copper px-4 py-1.5 text-sm font-semibold text-pcb hover:bg-copper/90 disabled:opacity-50"
        >
          {isPending ? "Paylaşılıyor..." : "Paylaş"}
        </button>
      </div>
      {state.error && <p className="text-sm text-esd">{state.error}</p>}
    </form>
  );
}
