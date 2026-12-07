export function StepPanel({
  n,
  title,
  caption,
  tip,
  children,
}: {
  n: number;
  title: string;
  caption: string;
  tip?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-sm border border-flux bg-flux/20 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-copper font-display text-sm font-bold text-pcb">
          {n}
        </span>
        <h3 className="font-display text-sm font-semibold text-silkscreen">{title}</h3>
      </div>
      <svg
        viewBox="0 0 280 170"
        className="w-full text-silkscreen"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
      <p className="mt-3 text-xs leading-relaxed text-silkscreen/70">{caption}</p>
      {tip && (
        <p className="mt-2 rounded-sm border border-gold/30 bg-gold/5 px-2 py-1.5 text-[11px] leading-relaxed text-gold">
          <strong className="font-semibold">İpucu: </strong>
          {tip}
        </p>
      )}
    </div>
  );
}
