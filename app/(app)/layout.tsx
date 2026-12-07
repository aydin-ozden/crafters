import { requireUser } from "@/lib/auth/currentUser";
import { TopBar } from "@/components/TopBar";
import { UstaBotChatWidget } from "@/components/community/UstaBotChatWidget";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-pcb">
      <TopBar user={user} />
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <UstaBotChatWidget />
    </div>
  );
}
