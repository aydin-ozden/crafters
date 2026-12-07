import Link from "next/link";

const DIFFICULTY_LABELS = ["", "Çok Kolay", "Kolay", "Orta", "Zor", "Çok Zor"];
const DIFFICULTY_TIME = ["", "~20 dakika", "~30 dakika", "~45 dakika", "~1-2 saat", "~2+ saat"];

export function GuideHeader({
  title,
  difficulty,
  description,
  requirements,
}: {
  title: string;
  difficulty: number;
  description: string;
  requirements: string[];
}) {
  return (
    <>
      <Link href="/semalar" className="text-sm text-silkscreen/50 hover:text-silkscreen">
        ← Şemalar
      </Link>
      <div className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-bold text-silkscreen">{title}</h1>
          <span className="rounded-sm bg-rarity-rare/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-rarity-rare">
            Zorluk: {DIFFICULTY_LABELS[difficulty] ?? "Orta"}
          </span>
          <span className="rounded-sm bg-flux px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-silkscreen/60">
            {DIFFICULTY_TIME[difficulty] ?? "~30 dakika"}
          </span>
        </div>
        <p className="mt-2 text-sm text-silkscreen/60">{description}</p>
      </div>
      <div className="mt-4 rounded-sm border border-gold/40 bg-gold/10 px-4 py-3 text-xs text-gold">
        <strong className="font-semibold">Gerekenler:</strong> {requirements.join(", ")}, lehim
        havyası + lehim teli, gövde için karton/plastik gibi elinde kalan bir malzeme. Lehim
        yaparken havalandırılmış bir ortamda çalış —{" "}
        <Link href="/rehberler/lehim-temelleri" className="underline">
          lehim temelleri
        </Link>
        .
      </div>
    </>
  );
}

export function TroubleshootBox({ tips }: { tips: string[] }) {
  return (
    <div className="mt-6 rounded-sm border border-esd/40 bg-esd/10 px-4 py-3 text-xs text-esd">
      <strong className="font-semibold">Çalışmıyor mu?</strong> En sık sebepler:{" "}
      {tips.map((tip, i) => (
        <span key={tip}>
          {i > 0 && "; "}
          {tip}
        </span>
      ))}
      . Panik yapma — yanlış bağlantı genelde hiçbir parçayı kalıcı olarak bozmaz, sökup tekrar
      deneyebilirsin.
    </div>
  );
}

export function FirmwareNote({ what }: { what: string }) {
  return (
    <div className="mt-4 rounded-sm border border-flux bg-flux/40 px-4 py-3 text-xs text-silkscreen/60">
      <strong className="font-semibold text-silkscreen/80">Not:</strong> Bu projenin tam olarak
      çalışması için ayrıca {what}. Bu rehber parçaların doğru bağlanmasını ve gövdeye
      yerleştirilmesini kapsıyor — yazılım/programlama kısmı ayrı bir konudur.
    </div>
  );
}

export function GuideFooter() {
  return (
    <p className="mt-6 text-xs text-silkscreen/30">
      Bu kılavuz demo/sunum amaçlı basitleştirilmiş bir şemadır, tam bir devre şeması değildir.
    </p>
  );
}
