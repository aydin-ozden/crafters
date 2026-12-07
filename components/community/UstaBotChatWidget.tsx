"use client";

import { useRef, useState, useTransition } from "react";
import { askUstaBotChatAction, type ChatMessage } from "@/lib/actions/community";

const QUICK_PROMPTS = ["Lehim yaparken nelere dikkat etmeliyim?", "Güç kaynağını sökmeden önce ne yapmalıyım?", "ESD'den nasıl korunurum?"];

const WELCOME_MESSAGE: ChatMessage = {
  role: "bot",
  content:
    "Merhaba, ben Usta Bot. Lehimleme, montaj ve atölye güvenliği hakkında sorularını yanıtlarım. Nereden başlamak istersin?",
};

export function UstaBotChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);

  function scrollToBottom() {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    });
  }

  function sendMessage(text: string) {
    const question = text.trim();
    if (!question || isPending) return;
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    scrollToBottom();
    startTransition(async () => {
      const reply = await askUstaBotChatAction(question);
      setMessages((prev) => [...prev, reply]);
      scrollToBottom();
    });
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[420px] w-[340px] flex-col overflow-hidden rounded-sm border border-gold/40 bg-pcb shadow-lg shadow-black/40">
          <div className="flex items-center justify-between border-b border-flux bg-flux/40 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-gold text-pcb">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 3a7 7 0 0 0-7 7c0 2 .8 3.6 2 4.8V17a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2.2c1.2-1.2 2-2.8 2-4.8a7 7 0 0 0-7-7Z" />
                  <path d="M9.5 21h5" />
                </svg>
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-silkscreen">Usta Bot</p>
                <p className="font-mono text-[9px] uppercase tracking-wide text-silkscreen/40">DIY AI Copilot</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Sohbeti kapat"
              className="text-silkscreen/50 hover:text-silkscreen"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-sm border px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                    message.role === "user"
                      ? "border-copper/50 bg-copper/10 text-silkscreen"
                      : "border-gold/40 bg-gold/5 text-silkscreen/90"
                  }`}
                >
                  {message.role === "bot" && (
                    <span className="mb-1 block font-mono text-[9px] uppercase tracking-wide text-gold">Usta Bot</span>
                  )}
                  {message.content}
                </div>
              </div>
            ))}
            {isPending && (
              <div className="flex justify-start">
                <div className="rounded-sm border border-gold/40 bg-gold/5 px-3 py-2 text-xs text-silkscreen/50">
                  Usta Bot yazıyor...
                </div>
              </div>
            )}
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-flux px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-sm border border-flux px-2 py-1 text-[10px] text-silkscreen/60 hover:border-copper hover:text-silkscreen"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-flux p-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Bir soru yaz..."
              className="flex-1 rounded-sm border border-flux bg-flux/20 px-2.5 py-1.5 text-xs text-silkscreen outline-none focus:border-copper"
            />
            <button
              type="submit"
              disabled={isPending || !input.trim()}
              className="rounded-sm bg-gold px-3 py-1.5 text-xs font-semibold text-pcb transition-colors hover:bg-gold/90 disabled:opacity-40"
            >
              Gönder
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-sm border border-gold/60 bg-pcb px-3.5 py-2.5 text-sm font-medium text-gold shadow-lg shadow-black/40 hover:bg-gold/10"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3a7 7 0 0 0-7 7c0 2 .8 3.6 2 4.8V17a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2.2c1.2-1.2 2-2.8 2-4.8a7 7 0 0 0-7-7Z" />
          <path d="M9.5 21h5" />
        </svg>
        {open ? "Kapat" : "Usta Bot"}
      </button>
    </div>
  );
}
