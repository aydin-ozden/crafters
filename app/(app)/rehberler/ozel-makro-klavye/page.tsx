import { GuideFooter, GuideHeader, TroubleshootBox, FirmwareNote } from "@/components/tutorials/GuideChrome";
import { LabeledBoxPart, QtyBadge, SolderDot, UsbPart } from "@/components/tutorials/parts";
import { StepPanel } from "@/components/tutorials/StepPanel";

export default function OzelMakroKlavyeGuidePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <GuideHeader
        title="Özel Makro Klavye"
        difficulty={3}
        description="Sökülen mekanik switch'lerden 4 tuşluk, kısayollara atanabilen küçük bir makro klavye."
        requirements={["4× kırmızı mekanik switch", "4× mavi mekanik switch", "1× mikrodenetleyici", "1× USB konektör"]}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <StepPanel
          n={1}
          title="Parçaları hazırla"
          caption="8 switch'i (4 kırmızı, 4 mavi) ve mikrodenetleyiciyi ayır. Her switch bir tuşa karşılık gelecek."
        >
          <LabeledBoxPart x={60} y={50} label="SW" width={34} />
          <LabeledBoxPart x={110} y={50} label="SW" width={34} />
          <LabeledBoxPart x={160} y={50} label="SW" width={34} />
          <QtyBadge x={110} y={95} n={8} />
          <LabeledBoxPart x={230} y={50} label="MCU" width={44} />
          <QtyBadge x={230} y={95} n={1} />
        </StepPanel>

        <StepPanel
          n={2}
          title="Switch'leri mikrodenetleyiciye bağla"
          caption="Her switch'in bir ayağını mikrodenetleyicinin ayrı bir pinine, diğer ayağını ortak bir toprak (GND) hattına lehimle."
          tip="Karışıklığı önlemek için önce hangi switch'i hangi pine bağladığını küçük bir kağıda not al."
        >
          <LabeledBoxPart x={140} y={28} label="MCU" width={50} />
          <line x1={100} y1={38} x2={60} y2={62} />
          <line x1={122} y1={38} x2={100} y2={62} />
          <line x1={180} y1={38} x2={180} y2={62} />
          <line x1={200} y1={38} x2={220} y2={62} />
          <LabeledBoxPart x={60} y={78} label="SW" width={30} height={20} rotate={90} />
          <LabeledBoxPart x={100} y={78} label="SW" width={30} height={20} rotate={90} />
          <LabeledBoxPart x={180} y={78} label="SW" width={30} height={20} rotate={90} />
          <LabeledBoxPart x={220} y={78} label="SW" width={30} height={20} rotate={90} />
          <line x1={40} y1={110} x2={240} y2={110} />
          <line x1={60} y1={98} x2={60} y2={110} />
          <line x1={100} y1={98} x2={100} y2={110} />
          <line x1={180} y1={98} x2={180} y2={110} />
          <line x1={220} y1={98} x2={220} y2={110} />
          <text x={16} y={114} fontSize="11" fill="var(--copper)" stroke="none">
            GND
          </text>
          <QtyBadge x={140} y={140} n={8} />
        </StepPanel>

        <StepPanel
          n={3}
          title="Mikrodenetleyiciyi USB'ye bağla"
          caption="Mikrodenetleyicinin güç ve veri pinlerini USB konektörüne lehimle — hem gücü hem bilgisayarla iletişimi sağlar."
        >
          <LabeledBoxPart x={90} y={85} label="MCU" width={50} />
          <line x1={115} y1={85} x2={165} y2={85} />
          <SolderDot x={165} y={85} />
          <UsbPart x={205} y={85} />
        </StepPanel>

        <StepPanel
          n={4}
          title="Gövdeye yerleştir, tak ve test et"
          caption="Switch'leri karton/plastik bir gövdeye 2×4 düzeninde sabitle, tuş kapaklarını (varsa) tak. USB'yi bilgisayara bağla."
          tip="Tuşlara bastığında mikrodenetleyicinin LED'i (varsa) yanıp sönüyorsa bağlantı elektriksel olarak doğrudur."
        >
          <LabeledBoxPart x={140} y={85} label="MCU + SW×8" width={130} height={50} />
        </StepPanel>
      </div>

      <FirmwareNote what="mikrodenetleyiciye her switch'e bir klavye kısayolu atayan basit bir USB HID kodu yüklemen" />
      <TroubleshootBox
        tips={[
          "bir switch'in her iki ayağı da lehimlenmemiş olabilir",
          "GND hattı bir yerde kopuk olabilir",
          "mikrodenetleyiciye henüz kod yüklenmemiş olabilir",
        ]}
      />
      <GuideFooter />
    </div>
  );
}
