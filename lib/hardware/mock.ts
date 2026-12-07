import type { PortType, ProbeAdapter, ProbeResult, ScannerAdapter } from "./types";

const MOCK_DELAY_MS = 600;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const MOCK_FRAME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">
  <rect width="640" height="480" fill="#0E2E1F"/>
  <text x="50%" y="50%" fill="#E8EDE9" font-family="monospace" font-size="20" text-anchor="middle">MOCK FRAME</text>
</svg>`;

export class MockScanner implements ScannerAdapter {
  async captureFrame(): Promise<Blob> {
    await delay(MOCK_DELAY_MS);
    return new Blob([MOCK_FRAME_SVG], { type: "image/svg+xml" });
  }

  isConnected(): boolean {
    return true;
  }
}

const READING_LABELS: Record<PortType, { pass: string; fail: string }> = {
  POWER: { pass: "3.3V/5V hat: OK", fail: "3.3V/5V hat: dalgalanma tespit edildi" },
  DATA: { pass: "Veri hattı sürekliliği: OK", fail: "Veri hattı sürekliliği: kopuk" },
  SIGNAL: { pass: "Sinyal bütünlüğü: OK", fail: "Sinyal bütünlüğü: gürültülü" },
  GROUND: { pass: "Toprak hattı: OK", fail: "Toprak hattı: yüksek direnç" },
};

export class MockProbe implements ProbeAdapter {
  async runTest(portType: PortType): Promise<ProbeResult[]> {
    await delay(MOCK_DELAY_MS);
    const passed = Math.random() < 0.7;
    const labels = READING_LABELS[portType];
    return [
      {
        portType,
        passed,
        readingLabel: passed ? labels.pass : labels.fail,
      },
    ];
  }

  isConnected(): boolean {
    return true;
  }
}
