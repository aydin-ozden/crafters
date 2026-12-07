import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-pcb px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 font-display text-3xl font-bold text-silkscreen tracking-wide">
            <Image src="/logo.png" alt="CRAFTERS logosu" width={40} height={40} className="rounded-sm" />
            CRAFTERS
          </div>
          <p className="mt-1 text-sm text-silkscreen/60 font-mono">{"// e-atık looting & crafting"}</p>
        </div>
        <div className="border border-flux bg-flux/40 p-6 rounded-sm">{children}</div>
      </div>
    </div>
  );
}
