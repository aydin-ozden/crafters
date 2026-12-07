import Link from "next/link";
import { notFound } from "next/navigation";
import { AskBotButton } from "@/components/community/AskBotButton";
import { ReplyForm } from "@/components/community/ReplyForm";
import { prisma } from "@/lib/prisma";

export default async function ThreadDetailPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  const { threadId } = await params;
  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    include: {
      author: true,
      replies: { include: { author: true }, orderBy: { createdAt: "asc" } },
    },
  });

  if (!thread) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/topluluk" className="text-sm text-silkscreen/50 hover:text-silkscreen">
        ← Topluluk
      </Link>

      <div className="mt-3 rounded-sm border border-flux bg-flux/30 p-4">
        <div className="flex items-center gap-2">
          <span className="rounded-sm bg-flux px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-silkscreen/60">
            {thread.tag}
          </span>
          <span className="text-xs text-silkscreen/40">@{thread.author.username}</span>
        </div>
        <h1 className="mt-2 font-display text-xl font-semibold text-silkscreen">{thread.title}</h1>
        <p className="mt-2 whitespace-pre-wrap text-sm text-silkscreen/80">{thread.body}</p>
      </div>

      <div className="mt-4 space-y-3">
        {thread.replies.map((reply) => (
          <div
            key={reply.id}
            className={`rounded-sm border p-3 ${
              reply.isBotReply ? "border-gold/40 bg-gold/5" : "border-flux bg-flux/20"
            }`}
          >
            <div className="flex items-center gap-2 text-xs">
              <span className={reply.isBotReply ? "font-medium text-gold" : "text-silkscreen/60"}>
                {reply.author.displayName}
              </span>
              {reply.isBotReply && (
                <span className="rounded-sm bg-gold px-1 py-0.5 font-mono text-[9px] uppercase text-pcb">
                  Usta Bot
                </span>
              )}
            </div>
            <p className="mt-1 whitespace-pre-wrap text-sm text-silkscreen/80">{reply.body}</p>
          </div>
        ))}
        {thread.replies.length === 0 && (
          <p className="text-sm text-silkscreen/40">Henüz cevap yok. İlk cevabı sen yaz.</p>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-flux pt-4">
        <ReplyForm threadId={thread.id} />
        <AskBotButton threadId={thread.id} />
      </div>
    </div>
  );
}
