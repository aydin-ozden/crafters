"use client";

import { useActionState } from "react";
import { createReplyAction, type ReplyFormState } from "@/lib/actions/community";

const initialState: ReplyFormState = {};

export function ReplyForm({ threadId }: { threadId: string }) {
  const action = createReplyAction.bind(null, threadId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-2">
      <textarea
        name="body"
        placeholder="Bir cevap yaz..."
        required
        rows={2}
        className="w-full rounded-sm border border-flux bg-pcb px-3 py-2 text-sm text-silkscreen outline-none focus:border-copper"
      />
      <div className="flex items-center justify-between">
        {state.error ? <p className="text-xs text-esd">{state.error}</p> : <span />}
        <button
          type="submit"
          disabled={isPending}
          className="rounded-sm border border-copper/60 px-3 py-1.5 text-xs font-medium text-copper hover:bg-copper/10 disabled:opacity-50"
        >
          {isPending ? "Gönderiliyor..." : "Cevapla"}
        </button>
      </div>
    </form>
  );
}
