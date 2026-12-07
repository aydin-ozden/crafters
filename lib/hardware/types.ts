export type PortType = "POWER" | "DATA" | "SIGNAL" | "GROUND";

export interface ProbeResult {
  portType: PortType;
  passed: boolean;
  readingLabel: string;
}

export class HardwareNotConnectedError extends Error {
  constructor(deviceKind: "scanner" | "probe") {
    super(
      `${deviceKind === "scanner" ? "Tarayıcı" : "Prob"} bağlı değil. Web Serial API üzerinden bir cihaz bağlayın.`
    );
    this.name = "HardwareNotConnectedError";
  }
}

export interface ScannerAdapter {
  captureFrame(): Promise<Blob>;
  isConnected(): boolean;
}

export interface ProbeAdapter {
  runTest(portType: PortType): Promise<ProbeResult[]>;
  isConnected(): boolean;
}
