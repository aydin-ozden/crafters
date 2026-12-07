"use client";

import { useState, useTransition } from "react";
import { askUstaBotAction } from "@/lib/actions/community";

export function AskBotButton({ threadId }: { threadId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleAsk() {
    setError(null);
    startTransition(async () => {
      const result = await askUstaBotAction(threadId);
      if (!result.success) setError(result.error ?? "Usta Bot şu anda cevap veremedi.");
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleAsk}
        disabled={isPending}
        className="rounded-sm border border-gold/60 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/10 disabled:opacity-50"
      >
        {isPending ? "Usta Bot düşünüyor..." : "Usta Bot'a Sor"}
      </button>
      {error && <p className="mt-1 text-xs text-esd">{error}</p>}
    </div>
  );
}
