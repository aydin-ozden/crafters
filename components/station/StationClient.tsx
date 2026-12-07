"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { DeviceIcon } from "@/components/DeviceIcon";
import {
  claimScanAction,
  getDeviceLootPreviewAction,
  identifyDeviceAction,
  scanDeviceAction,
  type IdentifySuggestion,
  type ScanResultView,
} from "@/lib/actions/station";
import { getProbeAdapter } from "@/lib/hardware";
import type { PortType, ProbeResult } from "@/lib/hardware/types";
import { RARITY_COLOR_VAR } from "@/lib/rarity";
import { hashSeed, layoutDetectionRegions, type DetectedRegion } from "@/lib/vision/regionLayout";
import { LootTable } from "./LootTable";

interface DeviceOption {
  id: string;
  name: string;
  category: string;
  icon: string;
}

const PORT_TYPES: { type: PortType; label: string }[] = [
  { type: "POWER", label: "Güç" },
  { type: "DATA", label: "Veri" },
  { type: "SIGNAL", label: "Sinyal" },
  { type: "GROUND", label: "Toprak" },
];

type CameraStatus = "idle" | "requesting" | "live" | "denied";

export function StationClient({ devices }: { devices: DeviceOption[] }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(devices[0]?.id ?? "");
  const [aiHint, setAiHint] = useState<IdentifySuggestion | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [detectedRegions, setDetectedRegions] = useState<DetectedRegion[]>([]);

  const [probeResults, setProbeResults] = useState<ProbeResult[]>([]);
  const [probingPort, setProbingPort] = useState<PortType | null>(null);

  const [scanResult, setScanResult] = useState<ScanResultView | null>(null);
  const [claimed, setClaimed] = useState(false);
  const [leveledUp, setLeveledUp] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraStatus("denied");
        return;
      }
      setCameraStatus("requesting");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraStatus("live");
      } catch {
        if (!cancelled) setCameraStatus("denied");
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  function captureFrame(): string | null {
    if (cameraStatus !== "live" || !videoRef.current) return null;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  }

  async function handleIdentify() {
    setIdentifying(true);
    setDetectedRegions([]);
    try {
      const frame = captureFrame();
      const suggestion = await identifyDeviceAction(frame);
      setAiHint(suggestion);
      const previewDeviceId = suggestion.suggestedDeviceId ?? selectedDeviceId;
      if (suggestion.suggestedDeviceId) {
        setSelectedDeviceId(suggestion.suggestedDeviceId);
      }
      if (previewDeviceId) {
        const lootPreview = await getDeviceLootPreviewAction(previewDeviceId);
        setDetectedRegions(layoutDetectionRegions(hashSeed(previewDeviceId), lootPreview));
      }
    } finally {
      setIdentifying(false);
    }
  }

  async function handleProbeTest(portType: PortType) {
    setProbingPort(portType);
    try {
      const results = await getProbeAdapter().runTest(portType);
      setProbeResults((prev) => [...prev.filter((r) => r.portType !== portType), ...results]);
    } finally {
      setProbingPort(null);
    }
  }

  function handleStartScan() {
    if (!selectedDeviceId) return;
    startTransition(async () => {
      const result = await scanDeviceAction(selectedDeviceId, probeResults);
      setScanResult(result);
      setClaimed(false);
      setLeveledUp(false);
    });
  }

  function handleClaim() {
    if (!scanResult) return;
    startTransition(async () => {
      const { leveledUp: didLevelUp } = await claimScanAction(scanResult.scanSessionId);
      setClaimed(true);
      setLeveledUp(didLevelUp);
    });
  }

  function handleReset() {
    setScanResult(null);
    setClaimed(false);
    setLeveledUp(false);
    setProbeResults([]);
    setAiHint(null);
    setDetectedRegions([]);
  }

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <section className="rounded-sm border border-flux bg-flux/30 p-4">
          <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
            Kamera
          </h2>
          <div className="relative aspect-video overflow-hidden rounded-sm border border-flux bg-pcb">
            <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
            {cameraStatus !== "live" && (
              <div className="absolute inset-0 flex items-center justify-center bg-pcb/90 px-4 text-center text-sm text-silkscreen/60">
                {cameraStatus === "requesting" && "Kamera erişimi isteniyor..."}
                {cameraStatus === "denied" &&
                  "Kamera erişimi yok. Mock görsel ve el ile cihaz seçimiyle devam edebilirsin."}
                {cameraStatus === "idle" && "Kamera başlatılıyor..."}
              </div>
            )}
            {detectedRegions.map((region, index) => (
              <div
                key={region.id}
                className="bbox-in absolute rounded-[2px] border-2"
                style={{
                  left: `${region.x * 100}%`,
                  top: `${region.y * 100}%`,
                  width: `${region.w * 100}%`,
                  height: `${region.h * 100}%`,
                  borderColor: RARITY_COLOR_VAR[region.rarity],
                  animationDelay: `${index * 90}ms`,
                }}
              >
                <span
                  className="absolute -top-5 left-0 whitespace-nowrap rounded-[2px] px-1 font-mono text-[10px] uppercase tracking-wide text-pcb"
                  style={{ background: RARITY_COLOR_VAR[region.rarity] }}
                >
                  {region.label} · %{Math.round(region.confidence * 100)}
                </span>
              </div>
            ))}
          </div>
          {detectedRegions.length > 0 && (
            <p className="mt-2 text-[11px] text-silkscreen/40">
              AI tahmini bileşen tespiti (kavramsal görselleştirme) — Loot Engine&apos;in bu cihaz için
              beklediği parçalara dayanır.
            </p>
          )}
          <button
            type="button"
            onClick={handleIdentify}
            disabled={identifying}
            className="mt-3 w-full rounded-sm border border-copper/60 py-2 text-sm font-medium text-copper transition-colors hover:bg-copper/10 disabled:opacity-50"
          >
            {identifying ? "Cihaz tanınıyor..." : "CİHAZI TANI"}
          </button>
          {aiHint && (
            <div className="mt-3 rounded-sm border border-flux bg-pcb/60 p-3 text-xs">
              <p className="text-silkscreen/80">
                Öneri: <span className="font-medium text-gold">{aiHint.deviceType}</span> · %
                {Math.round(aiHint.confidence * 100)} güven
                {aiHint.source === "mock" && <span className="text-silkscreen/40"> · mock sınıflandırıcı</span>}
              </p>
              {aiHint.visibleCues.length > 0 && (
                <p className="mt-1 text-silkscreen/50">{aiHint.visibleCues.join(" · ")}</p>
              )}
              {aiHint.warning && <p className="mt-1 text-esd">{aiHint.warning}</p>}
            </div>
          )}
        </section>

        <section className="rounded-sm border border-flux bg-flux/30 p-4">
          <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
            Cihaz Seçimi
          </h2>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-flux bg-pcb text-copper">
              <DeviceIcon icon={selectedDevice?.icon ?? ""} className="h-7 w-7" />
            </div>
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="flex-1 rounded-sm border border-flux bg-pcb px-3 py-2 text-sm text-silkscreen outline-none focus:border-copper"
            >
              {devices.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.name} ({device.category})
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="rounded-sm border border-flux bg-flux/30 p-4">
          <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
            Prob Testi
          </h2>
          <div className="space-y-2">
            {PORT_TYPES.map(({ type, label }) => {
              const result = probeResults.find((r) => r.portType === type);
              return (
                <div key={type} className="flex items-center justify-between gap-2 rounded-sm border border-flux/60 px-3 py-2">
                  <span className="font-mono text-xs uppercase tracking-wide text-silkscreen/70">{label}</span>
                  <div className="flex items-center gap-2">
                    {result && (
                      <span className={`text-xs ${result.passed ? "text-rarity-rare" : "text-esd"}`}>
                        {result.readingLabel}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleProbeTest(type)}
                      disabled={probingPort === type}
                      className="rounded-sm border border-flux px-2 py-1 text-xs text-silkscreen/70 hover:border-copper hover:text-silkscreen disabled:opacity-50"
                    >
                      {probingPort === type ? "Test ediliyor..." : "Test Et"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-silkscreen/40">
            Geçen bir port testi, o porta bağlı bileşenlerin sağlam çıkma ihtimalini +%25 artırır.
          </p>
        </section>

        <button
          type="button"
          onClick={handleStartScan}
          disabled={!selectedDeviceId || isPending}
          className="w-full rounded-sm bg-copper py-3 font-display text-base font-semibold tracking-wide text-pcb transition-colors hover:bg-copper/90 disabled:opacity-50"
        >
          {isPending && !scanResult ? "TARANIYOR..." : "TARAMAYI BAŞLAT"}
        </button>
      </div>

      <div className="space-y-4">
        {!scanResult && (
          <div className="flex h-full min-h-[300px] items-center justify-center rounded-sm border border-dashed border-flux p-6 text-center text-sm text-silkscreen/40">
            Ganimet tablosu burada görünecek. Cihazı tanıt, prob testlerini yap ve taramayı başlat.
          </div>
        )}

        {scanResult && (
          <>
            {scanResult.signatureMessage && (
              <div className="rounded-sm border border-gold/50 bg-gold/10 px-4 py-3 text-sm font-medium text-gold">
                {scanResult.signatureMessage}
              </div>
            )}
            <section className="rounded-sm border border-flux bg-flux/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
                  {scanResult.deviceName} — Ganimet Tablosu (BOM)
                </h2>
                <span className="font-mono text-xs text-gold">+{scanResult.totalXp} XP</span>
              </div>
              <LootTable rows={scanResult.rolls} />
              <div className="mt-4">
                {!claimed ? (
                  <button
                    type="button"
                    onClick={handleClaim}
                    disabled={isPending}
                    className="w-full rounded-sm bg-copper py-2.5 font-semibold text-pcb transition-colors hover:bg-copper/90 disabled:opacity-50"
                  >
                    Envantere Ekle
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm text-rarity-rare">
                      Envantere eklendi.{leveledUp ? " Seviye atladın!" : ""}
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full rounded-sm border border-flux py-2 text-sm text-silkscreen/70 hover:border-copper hover:text-silkscreen"
                    >
                      Yeni Tarama
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
