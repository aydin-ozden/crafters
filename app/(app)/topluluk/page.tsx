import Link from "next/link";
import { NewThreadForm } from "@/components/community/NewThreadForm";
import { prisma } from "@/lib/prisma";

export default async function TopullukPage() {
  const threads = await prisma.thread.findMany({
    include: { author: true, _count: { select: { replies: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-silkscreen">Topluluk</h1>
        <p className="text-sm text-silkscreen/60">Sorular, gösteriler ve atölye sohbeti.</p>
      </div>

      <div className="mb-6">
        <NewThreadForm />
      </div>

      <div className="space-y-2">
        {threads.map((thread) => (
          <Link
            key={thread.id}
            href={`/topluluk/${thread.id}`}
            className="block rounded-sm border border-flux bg-flux/20 p-3 transition-colors hover:bg-flux/40"
          >
            <div className="flex items-center gap-2">
              <span className="rounded-sm bg-flux px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-silkscreen/60">
                {thread.tag}
              </span>
              <h2 className="truncate text-sm font-medium text-silkscreen">{thread.title}</h2>
            </div>
            <p className="mt-1 line-clamp-1 text-xs text-silkscreen/50">{thread.body}</p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-silkscreen/40">
              <span>@{thread.author.username}</span>
              <span>{thread._count.replies} cevap</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
