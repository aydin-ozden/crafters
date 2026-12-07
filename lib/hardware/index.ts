import type { ProbeAdapter, ScannerAdapter } from "./types";
import { MockProbe, MockScanner } from "./mock";
import { SerialProbe, SerialScanner } from "./serial";

export * from "./types";

function isSerialMode(): boolean {
  return process.env.NEXT_PUBLIC_HARDWARE_MODE === "serial";
}

let scannerInstance: ScannerAdapter | null = null;
let probeInstance: ProbeAdapter | null = null;

export function getScannerAdapter(): ScannerAdapter {
  if (!scannerInstance) {
    scannerInstance = isSerialMode() ? new SerialScanner() : new MockScanner();
  }
  return scannerInstance;
}

export function getProbeAdapter(): ProbeAdapter {
  if (!probeInstance) {
    probeInstance = isSerialMode() ? new SerialProbe() : new MockProbe();
  }
  return probeInstance;
}
