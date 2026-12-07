import Link from "next/link";
import {
  CheckMark,
  LedPart,
  PhoneSilhouette,
  PowerSourcePart,
  QtyBadge,
  ResistorPart,
  SolderDot,
  StandBody,
  UsbPart,
} from "@/components/tutorials/parts";
import { StepPanel } from "@/components/tutorials/StepPanel";
import { SymbolLegend } from "@/components/tutorials/SymbolLegend";

export default function UsbIsikliStantGuidePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/semalar" className="text-sm text-silkscreen/50 hover:text-silkscreen">
        ← Şemalar
      </Link>

      <div className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-bold text-silkscreen">USB Işıklı Stant</h1>
          <span className="rounded-sm bg-rarity-rare/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-rarity-rare">
            Zorluk: Çok Kolay
          </span>
          <span className="rounded-sm bg-flux px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-silkscreen/60">
            ~20 dakika
          </span>
        </div>
        <p className="mt-2 text-sm text-silkscreen/60">
          Telefon/tablet standı; kenarında USB&apos;den beslenen RGB LED aydınlatma. Bu, CRAFTERS&apos;daki
          en kolay şemalardan biri — hiç lehim yapmadıysan bile buradan başlayabilirsin. Aşağıdaki
          adımlar gerçek fotoğraf değil, montaj kılavuzu tarzında basit çizimlerdir; her adımda
          <em> ne</em> yaptığını değil <em>neden</em> yaptığını da açıklıyoruz.
        </p>
      </div>

      <div className="mt-4">
        <SymbolLegend />
      </div>

      <div className="mt-4 rounded-sm border border-gold/40 bg-gold/10 px-4 py-3 text-xs text-gold">
        <strong className="font-semibold">Gerekenler:</strong> 3× RGB LED, 3× direnç (elinde tam
        220Ω yoksa 150Ω–470Ω arası herhangi biri de iş görür — kırmızı-kırmızı-kahverengi renk
        kodu 220Ω&apos;dur), 1× USB Tip-A konektör (envanterinden), lehim havyası + lehim teli, ve
        gövde için karton/plastik gibi elinde kalan bir malzeme.
        <br />
        Lehim yaparken havalandırılmış bir ortamda çalış, havyanın ucuna dokunma — bkz.{" "}
        <Link href="/rehberler/lehim-temelleri" className="underline">
          lehim temelleri
        </Link>
        .
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <StepPanel
          n={1}
          title="Parçaları hazırla"
          caption="Envanterinden 3 RGB LED, 3 direnç ve 1 USB Tip-A konektör ayır. Direnç, LED'e giden akımı sınırlayan küçük bir güvenlik parçasıdır — direnç olmadan LED aşırı akımdan anında yanıp söner ve bir daha çalışmaz."
          tip="Direncin üzerindeki renkli bantlar değerini gösterir; emin değilsen paketleme/etikete bak, ya da 'yaklaşık orta değerli' herhangi bir direnci dene — bu devre çok toleranslıdır."
        >
          <LedPart x={60} y={50} />
          <LedPart x={90} y={50} />
          <LedPart x={120} y={50} />
          <QtyBadge x={90} y={95} n={3} />

          <ResistorPart x={190} y={50} />
          <QtyBadge x={190} y={95} n={3} />

          <UsbPart x={245} y={50} />
          <QtyBadge x={245} y={95} n={1} />
        </StepPanel>

        <StepPanel
          n={2}
          title="Her LED'e bir direnç lehimle"
          caption="LED'in İKİ farklı bacağı var: uzun bacak (+) artı uçtur, kısa bacak (−) eksi uçtur — bunu karıştırmak devreyi bozmaz, sadece o LED yanmaz. Direnci LED'in + bacağına seri şekilde (arka arkaya, bir çizgi üzerinde) lehimle. Direncin kendisi yönsüzdür, istediğin ucundan bağlayabilirsin."
          tip="Lehim ucunu bir noktada 2-3 saniyeden fazla tutma; hem parçayı hem kendi elini yakabilirsin. Bu adımı 3 kez tekrarla (3 LED, 3 direnç)."
        >
          <LedPart x={110} y={40} />
          <text x={118} y={58} fontSize="9" fill="var(--copper)" stroke="none">
            +
          </text>
          <text x={96} y={58} fontSize="9" fill="var(--copper)" stroke="none">
            −
          </text>
          <line x1={110} y1={64} x2={110} y2={80} />
          <SolderDot x={110} y={80} />
          <ResistorPart x={110} y={104} rotate={90} />
          <line x1={110} y1={128} x2={110} y2={145} />
          <QtyBadge x={190} y={85} n={3} />
        </StepPanel>

        <StepPanel
          n={3}
          title="Üç grubu paralel bağla"
          caption="'Paralel bağlamak' demek, üç LED'in de aynı anda ve aynı güç kaynağından ışık alması demektir — sırayla değil, hepsi birlikte yanar. Üç dirençin serbest uçlarını tek bir (+) hattında, üç LED'in kısa (−) bacaklarını tek bir (−) hattında birleştir."
          tip="Bir grubu ters bağlarsan sadece o LED yanmaz; devrede kısa devre olmadığı sürece hiçbir şey zarar görmez, sökup düzeltebilirsin."
        >
          <line x1={40} y1={20} x2={240} y2={20} />
          <line x1={40} y1={145} x2={240} y2={145} />
          <text x={16} y={17} fontSize="12" fill="var(--copper)" stroke="none">
            +
          </text>
          <text x={16} y={150} fontSize="12" fill="var(--copper)" stroke="none">
            −
          </text>
          {[60, 140, 220].map((cx) => (
            <g key={cx}>
              <line x1={cx} y1={20} x2={cx} y2={26} />
              <ResistorPart x={cx} y={50} rotate={90} />
              <line x1={cx} y1={74} x2={cx} y2={90} />
              <LedPart x={cx} y={100} />
              <line x1={cx} y1={124} x2={cx} y2={145} />
              <SolderDot x={cx} y={20} />
              <SolderDot x={cx} y={145} />
            </g>
          ))}
        </StepPanel>

        <StepPanel
          n={4}
          title="USB konektörüne bağla"
          caption="USB'nin de bir yönü vardır: kırmızı kablo/uç genelde (+) 5V güç, siyah kablo/uç ise (−) topraktır (GND). Az önce birleştirdiğin (+) hattını USB'nin güç ucuna, (−) hattını topraklama ucuna lehimle."
          tip="Hangi ucun + hangi ucun − olduğundan emin değilsen bir multimetre ile ölçerek doğrula — bkz. multimetre kullanımı rehberi."
        >
          <line x1={20} y1={50} x2={140} y2={50} />
          <line x1={20} y1={120} x2={140} y2={120} />
          <text x={8} y={47} fontSize="12" fill="var(--copper)" stroke="none">
            +
          </text>
          <text x={8} y={124} fontSize="12" fill="var(--copper)" stroke="none">
            −
          </text>
          <line x1={140} y1={50} x2={190} y2={70} />
          <line x1={140} y1={120} x2={190} y2={100} />
          <SolderDot x={190} y={70} />
          <SolderDot x={190} y={100} />
          <UsbPart x={225} y={85} />
        </StepPanel>

        <StepPanel
          n={5}
          title="Gövdeye yerleştir"
          caption="Elektronik kısım bitti — şimdi fiziksel gövdeyi hazırla. Karton, eski bir kutu ya da sökülen bir cihazın plastik parçasını kullanabilirsin. LED'leri gövdenin ön/üst kenarına bantla veya sıcak tutkalla sabitle, telefon/tabletin yaslanacağı açıyı ayarla."
          tip="İlk denemede kusursuz olması gerekmiyor — önemli olan çalışması. Görünüşü sonraki versiyonda iyileştirebilirsin."
        >
          <StandBody x={140} y={130} />
          <PhoneSilhouette x={150} y={108} />
          <LedPart x={112} y={128} />
          <LedPart x={140} y={128} />
          <LedPart x={168} y={128} />
        </StepPanel>

        <StepPanel
          n={6}
          title="Tak ve test et"
          caption="USB ucunu bir bilgisayara veya duvar adaptörüne tak. Üç LED de aynı anda yanıyorsa proje tamamlandı — envanterindeki parçalar düşer ve XP kazanırsın."
          tip="Işık yanmıyorsa sırayla kontrol et: (1) lehim noktaları gevşek/soğuk lehim olabilir, (2) bir LED ters takılmış olabilir, (3) kullandığın USB portu güç vermiyor olabilir — başka bir port dene."
        >
          <PowerSourcePart x={55} y={85} />
          <line x1={73} y1={85} x2={128} y2={85} />
          <UsbPart x={158} y={85} />
          <LedPart x={215} y={68} lit />
          <LedPart x={233} y={90} lit />
          <LedPart x={215} y={112} lit />
          <CheckMark x={262} y={30} />
        </StepPanel>
      </div>

      <div className="mt-6 rounded-sm border border-esd/40 bg-esd/10 px-4 py-3 text-xs text-esd">
        <strong className="font-semibold">Işık yanmıyor mu?</strong> En sık üç sebep: (1) bir
        LED&apos;in + ve − bacağı ters bağlanmış, (2) lehim noktalarından biri soğuk lehim (parlak
        değil, mat/kırık görünür) yapmış, (3) USB portu güç sağlamıyor. Panik yapma — bu devrede
        yanlış bağlantı hiçbir parçayı kalıcı olarak bozmaz, sökup tekrar deneyebilirsin.
      </div>

      <p className="mt-6 text-xs text-silkscreen/30">
        Bu kılavuz demo/sunum amaçlı basitleştirilmiş bir şemadır, tam bir devre şeması değildir.
      </p>
    </div>
  );
}
