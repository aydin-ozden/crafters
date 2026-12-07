import type { PortType, ProbeAdapter, ProbeResult, ScannerAdapter } from "./types";
import { HardwareNotConnectedError } from "./types";

interface SerialPortLike {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
}

interface SerialLike {
  requestPort(): Promise<SerialPortLike>;
  getPorts(): Promise<SerialPortLike[]>;
}

declare global {
  interface Navigator {
    serial?: SerialLike;
  }
}

/**
 * Faz 3 iskeleti: firmware JSON protokolü docs/PROTOCOL.md içinde
 * tanımlanacak (PING, SCAN_PORT, READ_ALL, STATUS). Şimdilik yalnızca
 * bağlantı kurar; gerçek komut alışverişi henüz yok.
 */
export class SerialScanner implements ScannerAdapter {
  private port: SerialPortLike | null = null;

  async connect(): Promise<void> {
    if (!navigator.serial) {
      throw new HardwareNotConnectedError("scanner");
    }
    this.port = await navigator.serial.requestPort();
    await this.port.open({ baudRate: 115200 });
    // TODO(Faz 3): PING komutu ile firmware handshake'i yap.
  }

  async captureFrame(): Promise<Blob> {
    if (!this.port) {
      throw new HardwareNotConnectedError("scanner");
    }
    // TODO(Faz 3): kamera modülünden JPEG akışını `this.port.readable`
    // üzerinden oku ve Blob'a dönüştür.
    throw new HardwareNotConnectedError("scanner");
  }

  isConnected(): boolean {
    return this.port !== null;
  }
}

export class SerialProbe implements ProbeAdapter {
  private port: SerialPortLike | null = null;

  async connect(): Promise<void> {
    if (!navigator.serial) {
      throw new HardwareNotConnectedError("probe");
    }
    this.port = await navigator.serial.requestPort();
    await this.port.open({ baudRate: 115200 });
    // TODO(Faz 3): PING komutu ile firmware handshake'i yap.
  }

  async runTest(portType: PortType): Promise<ProbeResult[]> {
    if (!this.port) {
      throw new HardwareNotConnectedError("probe");
    }
    // TODO(Faz 3): `SCAN_PORT <portType>` komutunu satır bazlı JSON
    // protokolüyle gönder ve tek satırlık JSON cevabını ProbeResult[]'e
    // dönüştür. `portType` parametresi protokol tamamlanınca kullanılacak.
    void portType;
    throw new HardwareNotConnectedError("probe");
  }

  isConnected(): boolean {
    return this.port !== null;
  }
}
