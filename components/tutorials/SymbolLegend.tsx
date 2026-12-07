import { LedPart, ResistorPart, SolderDot, UsbPart } from "./parts";

const ITEMS: { label: string; note: string; render: React.ReactNode }[] = [
  {
    label: "LED",
    note: "ışık kaynağı — yönü var",
    render: <LedPart x={30} y={26} />,
  },
  {
    label: "Direnç",
    note: "akımı sınırlar — yönü yok",
    render: <ResistorPart x={30} y={30} />,
  },
  {
    label: "USB konektör",
    note: "güç kaynağı — yönü var",
    render: <UsbPart x={30} y={30} />,
  },
  {
    label: "Lehim noktası",
    note: "buraları birleştir",
    render: (
      <>
        <line x1={12} y1={30} x2={48} y2={30} />
        <SolderDot x={30} y={30} />
      </>
    ),
  },
];

export function SymbolLegend() {
  return (
    <div className="rounded-sm border border-flux bg-flux/20 p-4">
      <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
        Çizimlerdeki semboller ne anlama geliyor?
      </h2>
      <p className="mb-3 text-xs text-silkscreen/60">
        Aşağıdaki adımlarda gerçek fotoğraf yerine bu basit semboller kullanılıyor. Devam etmeden
        önce hangi sembolün hangi parçayı temsil ettiğine bir göz at.
      </p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {ITEMS.map((item) => (
          <div key={item.label} className="text-center">
            <svg
              viewBox="0 0 60 60"
              className="mx-auto h-14 w-14 text-silkscreen"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {item.render}
            </svg>
            <p className="mt-1 text-xs font-medium text-silkscreen">{item.label}</p>
            <p className="text-[10px] text-silkscreen/40">{item.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
