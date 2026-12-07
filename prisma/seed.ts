import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../app/generated/prisma/client";
import { BOT_DISPLAY_NAME, BOT_USERNAME } from "../lib/constants";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

// ───────────────────────────── Bileşenler (45) ─────────────────────────────

interface ComponentDef {
  code: string;
  name: string;
  rarity: "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";
  category: string;
  specs: Record<string, string>;
  avgWeightGrams: number;
  marketValueTRY: number;
}

const COMPONENTS: ComponentDef[] = [
  { code: "SW-MX-RD", name: "Mekanik Switch (Kırmızı)", rarity: "COMMON", category: "Anahtar", specs: { aktuasyon: "45cN", darbe: "4mm", ömür: "50M tıklama" }, avgWeightGrams: 4, marketValueTRY: 6 },
  { code: "SW-MX-BL", name: "Mekanik Switch (Mavi)", rarity: "COMMON", category: "Anahtar", specs: { aktuasyon: "50cN", darbe: "4mm", ömür: "50M tıklama" }, avgWeightGrams: 4, marketValueTRY: 6 },
  { code: "SW-MEM-01", name: "Membran Switch Matrisi", rarity: "COMMON", category: "Anahtar", specs: { katman: "3 katlı", tip: "esnek PET" }, avgWeightGrams: 18, marketValueTRY: 12 },
  { code: "SW-MICRO-01", name: "Mikro Switch (Tık)", rarity: "COMMON", category: "Anahtar", specs: { aktuasyon: "160gf", ömür: "1M tıklama" }, avgWeightGrams: 1, marketValueTRY: 3 },
  { code: "SEN-OPT-01", name: "Optik Sensör", rarity: "UNCOMMON", category: "Sensör", specs: { çözünürlük: "1000 DPI", arayüz: "SPI" }, avgWeightGrams: 2, marketValueTRY: 22 },
  { code: "SEN-LSR-01", name: "Lazer Sensör Modülü", rarity: "RARE", category: "Sensör", specs: { dalgaboyu: "780nm", güç: "<1mW" }, avgWeightGrams: 3, marketValueTRY: 55 },
  { code: "SEN-LSR-DVD", name: "Optik Disk Lazer Kafası", rarity: "EPIC", category: "Sensör", specs: { dalgaboyu: "650/780nm", eksen: "2 eksenli aktüatör" }, avgWeightGrams: 15, marketValueTRY: 90 },
  { code: "ENC-ROT-01", name: "Dönel Enkoder", rarity: "UNCOMMON", category: "Sensör", specs: { adım: "20 pals/tur", tip: "artımlı" }, avgWeightGrams: 6, marketValueTRY: 28 },
  { code: "MOT-STP-28", name: "Step Motor", rarity: "RARE", category: "Motor", specs: { adım: "5.625°/64", voltaj: "5V DC" }, avgWeightGrams: 35, marketValueTRY: 65 },
  { code: "MOT-DC-S", name: "DC Motor (Küçük)", rarity: "UNCOMMON", category: "Motor", specs: { voltaj: "3-6V", devir: "~9000 RPM" }, avgWeightGrams: 12, marketValueTRY: 24 },
  { code: "MOT-DC-VIB", name: "DC Motor (Titreşim)", rarity: "COMMON", category: "Motor", specs: { voltaj: "3V", tip: "eksantrik ağırlıklı" }, avgWeightGrams: 3, marketValueTRY: 10 },
  { code: "LED-RD-5", name: "LED (Kırmızı 5mm)", rarity: "COMMON", category: "Görüntü", specs: { akım: "20mA", parlaklık: "800mcd" }, avgWeightGrams: 0.3, marketValueTRY: 1 },
  { code: "LED-GR-5", name: "LED (Yeşil 5mm)", rarity: "COMMON", category: "Görüntü", specs: { akım: "20mA", parlaklık: "1200mcd" }, avgWeightGrams: 0.3, marketValueTRY: 1 },
  { code: "LED-BL-5", name: "LED (Mavi 5mm)", rarity: "COMMON", category: "Görüntü", specs: { akım: "20mA", parlaklık: "1500mcd" }, avgWeightGrams: 0.3, marketValueTRY: 2 },
  { code: "LED-RGB-01", name: "LED (RGB)", rarity: "UNCOMMON", category: "Görüntü", specs: { tip: "ortak katot", kanal: "3 renk" }, avgWeightGrams: 0.5, marketValueTRY: 8 },
  { code: "LED-SMD-STR", name: "LED (SMD Şerit)", rarity: "UNCOMMON", category: "Görüntü", specs: { yoğunluk: "60 LED/m", voltaj: "12V" }, avgWeightGrams: 8, marketValueTRY: 20 },
  { code: "DIS-7SEG-01", name: "7-Segment Display", rarity: "UNCOMMON", category: "Görüntü", specs: { basamak: "1 haneli", tip: "ortak anot" }, avgWeightGrams: 2, marketValueTRY: 14 },
  { code: "DIS-LCD-16x2", name: "LCD Panel (16x2)", rarity: "RARE", category: "Görüntü", specs: { karakter: "16x2", sürücü: "HD44780 uyumlu" }, avgWeightGrams: 25, marketValueTRY: 60 },
  { code: "DIS-LCD-CALC", name: "LCD Panel (Hesap Makinesi)", rarity: "UNCOMMON", category: "Görüntü", specs: { basamak: "8 haneli", tip: "segment LCD" }, avgWeightGrams: 5, marketValueTRY: 18 },
  { code: "CAP-ELCO-01", name: "Elektrolitik Kondansatör", rarity: "COMMON", category: "Pasif", specs: { kapasite: "1000µF", voltaj: "16V" }, avgWeightGrams: 3, marketValueTRY: 3 },
  { code: "CAP-CER-01", name: "Seramik Kondansatör", rarity: "COMMON", category: "Pasif", specs: { kapasite: "100nF", voltaj: "50V" }, avgWeightGrams: 0.2, marketValueTRY: 1 },
  { code: "CAP-FILM-01", name: "Film Kondansatör", rarity: "UNCOMMON", category: "Pasif", specs: { kapasite: "0.33µF", voltaj: "275VAC" }, avgWeightGrams: 4, marketValueTRY: 9 },
  { code: "RES-CARB-01", name: "Karbon Direnç Seti", rarity: "COMMON", category: "Pasif", specs: { tolerans: "±5%", güç: "1/4W" }, avgWeightGrams: 0.3, marketValueTRY: 1 },
  { code: "RES-POT-01", name: "Potansiyometre", rarity: "UNCOMMON", category: "Pasif", specs: { direnç: "10kΩ", tip: "döner" }, avgWeightGrams: 4, marketValueTRY: 12 },
  { code: "MCU-DIP-01", name: "Mikrodenetleyici (DIP)", rarity: "RARE", category: "İşlemci", specs: { mimari: "8-bit", paket: "DIP-28" }, avgWeightGrams: 2, marketValueTRY: 70 },
  { code: "MCU-SMD-01", name: "Mikrodenetleyici (SMD)", rarity: "EPIC", category: "İşlemci", specs: { mimari: "32-bit", paket: "QFN-32" }, avgWeightGrams: 0.1, marketValueTRY: 130 },
  { code: "MCU-EEPROM", name: "EEPROM Çip", rarity: "RARE", category: "İşlemci", specs: { kapasite: "256Kbit", arayüz: "I2C" }, avgWeightGrams: 0.2, marketValueTRY: 40 },
  { code: "OSC-XTAL-01", name: "Kristal Osilatör", rarity: "UNCOMMON", category: "İşlemci", specs: { frekans: "16MHz", tolerans: "±20ppm" }, avgWeightGrams: 0.5, marketValueTRY: 7 },
  { code: "MAT-CU-WIRE", name: "Bakır Tel (Sarım)", rarity: "COMMON", category: "Malzeme", specs: { çap: "0.2mm", uzunluk: "~2m" }, avgWeightGrams: 5, marketValueTRY: 8 },
  { code: "MAT-CU-COIL", name: "Bakır Bobin (Trafo)", rarity: "UNCOMMON", category: "Malzeme", specs: { sarım: "~300 tur", çekirdek: "ferrit" }, avgWeightGrams: 40, marketValueTRY: 35 },
  { code: "MAT-MAG-S", name: "Neodyum Mıknatıs (Küçük)", rarity: "RARE", category: "Malzeme", specs: { boyut: "5x2mm", sınıf: "N35" }, avgWeightGrams: 1, marketValueTRY: 15 },
  { code: "MAT-MAG-HDD", name: "Neodyum Mıknatıs (HDD)", rarity: "EPIC", category: "Malzeme", specs: { boyut: "20x10mm", sınıf: "N42" }, avgWeightGrams: 22, marketValueTRY: 45 },
  { code: "CON-USB-A", name: "USB Port (Tip A)", rarity: "COMMON", category: "Bağlantı", specs: { standart: "USB 2.0", montaj: "THT" }, avgWeightGrams: 3, marketValueTRY: 5 },
  { code: "CON-USB-B", name: "USB Port (Tip B)", rarity: "UNCOMMON", category: "Bağlantı", specs: { standart: "USB 2.0", montaj: "THT" }, avgWeightGrams: 3, marketValueTRY: 6 },
  { code: "CON-FFC-01", name: "Şerit Kablo Konnektörü", rarity: "COMMON", category: "Bağlantı", specs: { pin: "24 pin", aralık: "0.5mm" }, avgWeightGrams: 1, marketValueTRY: 4 },
  { code: "CON-RJ45", name: "RJ45 Soket", rarity: "UNCOMMON", category: "Bağlantı", specs: { port: "1x", tip: "ekranlı" }, avgWeightGrams: 5, marketValueTRY: 10 },
  { code: "SND-BUZZ-01", name: "Buzzer (Piezo)", rarity: "COMMON", category: "Ses", specs: { frekans: "2.7kHz", voltaj: "3-5V" }, avgWeightGrams: 2, marketValueTRY: 5 },
  { code: "SND-SPK-S", name: "Hoparlör (Küçük)", rarity: "UNCOMMON", category: "Ses", specs: { güç: "1W", empedans: "8Ω" }, avgWeightGrams: 8, marketValueTRY: 16 },
  { code: "SND-MIC-01", name: "Mikrofon Kapsülü", rarity: "UNCOMMON", category: "Ses", specs: { tip: "elektret", hassasiyet: "-42dB" }, avgWeightGrams: 1, marketValueTRY: 11 },
  { code: "PWR-BATT-AA", name: "Pil Yuvası (AA)", rarity: "COMMON", category: "Güç", specs: { hücre: "2xAA", montaj: "kablo uçlu" }, avgWeightGrams: 10, marketValueTRY: 6 },
  { code: "PWR-BATT-CR", name: "Pil Yuvası (Düğme)", rarity: "COMMON", category: "Güç", specs: { hücre: "CR2032", montaj: "SMD" }, avgWeightGrams: 2, marketValueTRY: 4 },
  { code: "PWR-FERRITE", name: "Ferrit Bobin", rarity: "COMMON", category: "Güç", specs: { işlev: "EMI bastırma", çap: "5mm" }, avgWeightGrams: 6, marketValueTRY: 3 },
  { code: "PWR-CHRG-01", name: "Şarj Devresi (Li-ion)", rarity: "RARE", category: "Güç", specs: { çip: "TP4056 benzeri", akım: "1A" }, avgWeightGrams: 2, marketValueTRY: 22 },
  { code: "PWR-REG-01", name: "Voltaj Regülatörü", rarity: "UNCOMMON", category: "Güç", specs: { çıkış: "5V/3.3V", paket: "TO-220" }, avgWeightGrams: 2, marketValueTRY: 9 },
  { code: "PWR-THERM-01", name: "Termal Kesici", rarity: "UNCOMMON", category: "Güç", specs: { eşik: "85°C", tip: "tek kullanımlık" }, avgWeightGrams: 1, marketValueTRY: 6 },
];

// ─────────────────────────────── Cihazlar (14) ──────────────────────────────

interface DeviceDef {
  name: string;
  category: string;
  teardownDifficulty: number;
  avgWeightGrams: number;
  icon: string;
}

const DEVICES: DeviceDef[] = [
  { name: "Mekanik Klavye", category: "Klavye", teardownDifficulty: 2, avgWeightGrams: 900, icon: "keyboard-mech" },
  { name: "Membran Klavye", category: "Klavye", teardownDifficulty: 1, avgWeightGrams: 600, icon: "keyboard-membrane" },
  { name: "Optik Mouse", category: "Fare", teardownDifficulty: 1, avgWeightGrams: 90, icon: "mouse" },
  { name: "Hesap Makinesi", category: "Ofis", teardownDifficulty: 1, avgWeightGrams: 110, icon: "calculator" },
  { name: "DVD Sürücü", category: "Depolama", teardownDifficulty: 3, avgWeightGrams: 450, icon: "dvd-drive" },
  { name: "Yazıcı", category: "Ofis", teardownDifficulty: 4, avgWeightGrams: 3200, icon: "printer" },
  { name: "Router", category: "Ağ", teardownDifficulty: 2, avgWeightGrams: 350, icon: "router" },
  { name: "Eski Cep Telefonu", category: "Mobil", teardownDifficulty: 3, avgWeightGrams: 120, icon: "phone" },
  { name: "LCD Monitör", category: "Ekran", teardownDifficulty: 4, avgWeightGrams: 3500, icon: "monitor" },
  { name: "Güç Kaynağı", category: "Güç", teardownDifficulty: 5, avgWeightGrams: 900, icon: "psu" },
  { name: "Oyuncak Araba", category: "Oyuncak", teardownDifficulty: 1, avgWeightGrams: 250, icon: "toy-car" },
  { name: "Kablosuz Kulaklık", category: "Ses", teardownDifficulty: 3, avgWeightGrams: 180, icon: "headphones" },
  { name: "Harici HDD", category: "Depolama", teardownDifficulty: 2, avgWeightGrams: 200, icon: "hdd" },
  { name: "Uzaktan Kumanda", category: "Ev Aletleri", teardownDifficulty: 1, avgWeightGrams: 80, icon: "remote" },
];

// ────────────────────────── Cihaz → Bileşen ganimeti ────────────────────────

type PortType = "POWER" | "DATA" | "SIGNAL" | "GROUND";

interface LootLink {
  device: string;
  component: string;
  minQty: number;
  maxQty: number;
  survivalChance: number;
  portDependency: PortType | null;
}

const LOOT_LINKS: LootLink[] = [
  // Mekanik Klavye
  { device: "Mekanik Klavye", component: "SW-MX-RD", minQty: 3, maxQty: 8, survivalChance: 0.9, portDependency: null },
  { device: "Mekanik Klavye", component: "SW-MX-BL", minQty: 3, maxQty: 8, survivalChance: 0.9, portDependency: null },
  { device: "Mekanik Klavye", component: "LED-BL-5", minQty: 1, maxQty: 3, survivalChance: 0.75, portDependency: null },
  { device: "Mekanik Klavye", component: "CON-USB-A", minQty: 1, maxQty: 1, survivalChance: 0.7, portDependency: "DATA" },
  { device: "Mekanik Klavye", component: "MAT-CU-WIRE", minQty: 1, maxQty: 2, survivalChance: 0.9, portDependency: null },
  { device: "Mekanik Klavye", component: "RES-CARB-01", minQty: 2, maxQty: 4, survivalChance: 0.8, portDependency: null },
  // Membran Klavye
  { device: "Membran Klavye", component: "SW-MEM-01", minQty: 1, maxQty: 1, survivalChance: 0.65, portDependency: null },
  { device: "Membran Klavye", component: "CON-USB-A", minQty: 1, maxQty: 1, survivalChance: 0.75, portDependency: "DATA" },
  { device: "Membran Klavye", component: "RES-CARB-01", minQty: 1, maxQty: 3, survivalChance: 0.85, portDependency: null },
  { device: "Membran Klavye", component: "MAT-CU-WIRE", minQty: 1, maxQty: 1, survivalChance: 0.9, portDependency: null },
  // Optik Mouse
  { device: "Optik Mouse", component: "SEN-OPT-01", minQty: 1, maxQty: 1, survivalChance: 0.8, portDependency: null },
  { device: "Optik Mouse", component: "SEN-LSR-01", minQty: 1, maxQty: 1, survivalChance: 0.3, portDependency: null },
  { device: "Optik Mouse", component: "SW-MICRO-01", minQty: 2, maxQty: 2, survivalChance: 0.85, portDependency: null },
  { device: "Optik Mouse", component: "CON-USB-A", minQty: 1, maxQty: 1, survivalChance: 0.7, portDependency: "DATA" },
  { device: "Optik Mouse", component: "RES-CARB-01", minQty: 1, maxQty: 2, survivalChance: 0.85, portDependency: null },
  // Hesap Makinesi
  { device: "Hesap Makinesi", component: "DIS-LCD-CALC", minQty: 1, maxQty: 1, survivalChance: 0.75, portDependency: null },
  { device: "Hesap Makinesi", component: "DIS-7SEG-01", minQty: 1, maxQty: 1, survivalChance: 0.4, portDependency: null },
  { device: "Hesap Makinesi", component: "SW-MEM-01", minQty: 1, maxQty: 1, survivalChance: 0.6, portDependency: null },
  { device: "Hesap Makinesi", component: "PWR-BATT-CR", minQty: 1, maxQty: 1, survivalChance: 0.9, portDependency: null },
  { device: "Hesap Makinesi", component: "CAP-CER-01", minQty: 1, maxQty: 3, survivalChance: 0.85, portDependency: null },
  // DVD Sürücü
  { device: "DVD Sürücü", component: "SEN-LSR-DVD", minQty: 1, maxQty: 1, survivalChance: 0.55, portDependency: null },
  { device: "DVD Sürücü", component: "MOT-STP-28", minQty: 1, maxQty: 1, survivalChance: 0.6, portDependency: null },
  { device: "DVD Sürücü", component: "MOT-DC-S", minQty: 1, maxQty: 1, survivalChance: 0.65, portDependency: null },
  { device: "DVD Sürücü", component: "CON-FFC-01", minQty: 1, maxQty: 2, survivalChance: 0.7, portDependency: null },
  { device: "DVD Sürücü", component: "MCU-SMD-01", minQty: 1, maxQty: 1, survivalChance: 0.4, portDependency: "DATA" },
  // Yazıcı
  { device: "Yazıcı", component: "MOT-STP-28", minQty: 1, maxQty: 2, survivalChance: 0.55, portDependency: null },
  { device: "Yazıcı", component: "SEN-OPT-01", minQty: 1, maxQty: 2, survivalChance: 0.6, portDependency: null },
  { device: "Yazıcı", component: "SEN-LSR-01", minQty: 1, maxQty: 1, survivalChance: 0.3, portDependency: null },
  { device: "Yazıcı", component: "ENC-ROT-01", minQty: 1, maxQty: 1, survivalChance: 0.55, portDependency: null },
  { device: "Yazıcı", component: "MCU-DIP-01", minQty: 1, maxQty: 1, survivalChance: 0.5, portDependency: null },
  { device: "Yazıcı", component: "SND-BUZZ-01", minQty: 1, maxQty: 1, survivalChance: 0.7, portDependency: null },
  { device: "Yazıcı", component: "CON-USB-B", minQty: 1, maxQty: 1, survivalChance: 0.65, portDependency: "DATA" },
  { device: "Yazıcı", component: "MAT-CU-WIRE", minQty: 2, maxQty: 4, survivalChance: 0.85, portDependency: null },
  { device: "Yazıcı", component: "PWR-REG-01", minQty: 1, maxQty: 1, survivalChance: 0.55, portDependency: "POWER" },
  // Router
  { device: "Router", component: "CON-RJ45", minQty: 2, maxQty: 5, survivalChance: 0.8, portDependency: null },
  { device: "Router", component: "MCU-SMD-01", minQty: 1, maxQty: 1, survivalChance: 0.55, portDependency: "DATA" },
  { device: "Router", component: "OSC-XTAL-01", minQty: 1, maxQty: 2, survivalChance: 0.75, portDependency: null },
  { device: "Router", component: "LED-GR-5", minQty: 2, maxQty: 4, survivalChance: 0.9, portDependency: null },
  { device: "Router", component: "PWR-REG-01", minQty: 1, maxQty: 1, survivalChance: 0.65, portDependency: "POWER" },
  // Eski Cep Telefonu
  { device: "Eski Cep Telefonu", component: "DIS-LCD-16x2", minQty: 1, maxQty: 1, survivalChance: 0.5, portDependency: null },
  { device: "Eski Cep Telefonu", component: "SW-MICRO-01", minQty: 5, maxQty: 12, survivalChance: 0.75, portDependency: null },
  { device: "Eski Cep Telefonu", component: "MCU-EEPROM", minQty: 1, maxQty: 1, survivalChance: 0.45, portDependency: null },
  { device: "Eski Cep Telefonu", component: "PWR-CHRG-01", minQty: 1, maxQty: 1, survivalChance: 0.5, portDependency: "POWER" },
  { device: "Eski Cep Telefonu", component: "SND-SPK-S", minQty: 1, maxQty: 1, survivalChance: 0.6, portDependency: null },
  { device: "Eski Cep Telefonu", component: "MOT-DC-VIB", minQty: 1, maxQty: 1, survivalChance: 0.65, portDependency: null },
  // LCD Monitör
  { device: "LCD Monitör", component: "LED-SMD-STR", minQty: 2, maxQty: 6, survivalChance: 0.6, portDependency: null },
  { device: "LCD Monitör", component: "CAP-ELCO-01", minQty: 3, maxQty: 8, survivalChance: 0.7, portDependency: null },
  { device: "LCD Monitör", component: "PWR-REG-01", minQty: 1, maxQty: 2, survivalChance: 0.55, portDependency: "POWER" },
  { device: "LCD Monitör", component: "MCU-SMD-01", minQty: 1, maxQty: 1, survivalChance: 0.4, portDependency: "DATA" },
  { device: "LCD Monitör", component: "MAT-CU-COIL", minQty: 1, maxQty: 2, survivalChance: 0.65, portDependency: null },
  { device: "LCD Monitör", component: "PWR-THERM-01", minQty: 1, maxQty: 1, survivalChance: 0.6, portDependency: null },
  // Güç Kaynağı
  { device: "Güç Kaynağı", component: "CAP-ELCO-01", minQty: 4, maxQty: 10, survivalChance: 0.55, portDependency: null },
  { device: "Güç Kaynağı", component: "CAP-FILM-01", minQty: 1, maxQty: 2, survivalChance: 0.6, portDependency: null },
  { device: "Güç Kaynağı", component: "MAT-CU-COIL", minQty: 1, maxQty: 3, survivalChance: 0.5, portDependency: null },
  { device: "Güç Kaynağı", component: "PWR-FERRITE", minQty: 1, maxQty: 3, survivalChance: 0.75, portDependency: null },
  { device: "Güç Kaynağı", component: "PWR-THERM-01", minQty: 1, maxQty: 1, survivalChance: 0.5, portDependency: null },
  { device: "Güç Kaynağı", component: "PWR-REG-01", minQty: 1, maxQty: 2, survivalChance: 0.45, portDependency: "POWER" },
  { device: "Güç Kaynağı", component: "RES-CARB-01", minQty: 3, maxQty: 6, survivalChance: 0.7, portDependency: null },
  // Oyuncak Araba
  { device: "Oyuncak Araba", component: "MOT-DC-S", minQty: 1, maxQty: 2, survivalChance: 0.85, portDependency: null },
  { device: "Oyuncak Araba", component: "PWR-BATT-AA", minQty: 1, maxQty: 2, survivalChance: 0.9, portDependency: null },
  { device: "Oyuncak Araba", component: "MAT-MAG-S", minQty: 1, maxQty: 2, survivalChance: 0.8, portDependency: null },
  { device: "Oyuncak Araba", component: "LED-RD-5", minQty: 1, maxQty: 2, survivalChance: 0.7, portDependency: null },
  // Kablosuz Kulaklık
  { device: "Kablosuz Kulaklık", component: "SND-SPK-S", minQty: 1, maxQty: 2, survivalChance: 0.6, portDependency: null },
  { device: "Kablosuz Kulaklık", component: "MCU-SMD-01", minQty: 1, maxQty: 1, survivalChance: 0.4, portDependency: "DATA" },
  { device: "Kablosuz Kulaklık", component: "PWR-CHRG-01", minQty: 1, maxQty: 1, survivalChance: 0.5, portDependency: "POWER" },
  { device: "Kablosuz Kulaklık", component: "SND-MIC-01", minQty: 1, maxQty: 1, survivalChance: 0.55, portDependency: null },
  { device: "Kablosuz Kulaklık", component: "MAT-MAG-S", minQty: 1, maxQty: 2, survivalChance: 0.75, portDependency: null },
  { device: "Kablosuz Kulaklık", component: "LED-RGB-01", minQty: 1, maxQty: 1, survivalChance: 0.6, portDependency: null },
  { device: "Kablosuz Kulaklık", component: "RES-POT-01", minQty: 1, maxQty: 1, survivalChance: 0.6, portDependency: null },
  // Harici HDD
  { device: "Harici HDD", component: "MAT-MAG-HDD", minQty: 1, maxQty: 2, survivalChance: 0.8, portDependency: null },
  { device: "Harici HDD", component: "MOT-DC-S", minQty: 1, maxQty: 1, survivalChance: 0.7, portDependency: null },
  { device: "Harici HDD", component: "CON-USB-B", minQty: 1, maxQty: 1, survivalChance: 0.75, portDependency: "DATA" },
  { device: "Harici HDD", component: "MCU-SMD-01", minQty: 1, maxQty: 1, survivalChance: 0.5, portDependency: "DATA" },
  { device: "Harici HDD", component: "PWR-REG-01", minQty: 1, maxQty: 1, survivalChance: 0.65, portDependency: "POWER" },
  // Uzaktan Kumanda
  { device: "Uzaktan Kumanda", component: "SW-MEM-01", minQty: 1, maxQty: 1, survivalChance: 0.7, portDependency: null },
  { device: "Uzaktan Kumanda", component: "PWR-BATT-AA", minQty: 1, maxQty: 2, survivalChance: 0.9, portDependency: null },
  { device: "Uzaktan Kumanda", component: "MCU-DIP-01", minQty: 1, maxQty: 1, survivalChance: 0.55, portDependency: null },
  { device: "Uzaktan Kumanda", component: "OSC-XTAL-01", minQty: 1, maxQty: 1, survivalChance: 0.7, portDependency: null },
];

// ─────────────────────────────── Şemalar (16) ───────────────────────────────

interface BlueprintDef {
  name: string;
  description: string;
  difficulty: number;
  requirements: { component: string; quantity: number }[];
  rewardXp: number;
  tutorialUrl: string;
}

const BLUEPRINTS: BlueprintDef[] = [
  { name: "Özel Makro Klavye", description: "Sökülen mekanik switch'lerden 4 tuşluk özel bir makro klavye.", difficulty: 3, rewardXp: 80, tutorialUrl: "/rehberler/ozel-makro-klavye", requirements: [{ component: "SW-MX-RD", quantity: 4 }, { component: "SW-MX-BL", quantity: 4 }, { component: "MCU-DIP-01", quantity: 1 }, { component: "CON-USB-A", quantity: 1 }] },
  { name: "USB Volume Knob", description: "Bilgisayara takılan, döndürerek ses ayarlayan basit bir enkoder düğmesi.", difficulty: 2, rewardXp: 40, tutorialUrl: "/rehberler/usb-volume-knob", requirements: [{ component: "ENC-ROT-01", quantity: 1 }, { component: "LED-RGB-01", quantity: 1 }, { component: "CON-USB-A", quantity: 1 }] },
  { name: "LED Matris Saat", description: "Kırmızı LED'lerden örülü, mikrodenetleyici ile sürülen dijital saat.", difficulty: 4, rewardXp: 120, tutorialUrl: "/rehberler/led-matris-saat", requirements: [{ component: "LED-RD-5", quantity: 8 }, { component: "MCU-SMD-01", quantity: 1 }, { component: "OSC-XTAL-01", quantity: 1 }, { component: "RES-CARB-01", quantity: 4 }] },
  { name: "Mini CNC Kalem Çizici", description: "İki step motorla çizim yapabilen küçük ölçekli bir çizim kolu.", difficulty: 5, rewardXp: 180, tutorialUrl: "/rehberler/mini-cnc-kalem-cizici", requirements: [{ component: "MOT-STP-28", quantity: 3 }, { component: "MCU-DIP-01", quantity: 1 }, { component: "PWR-REG-01", quantity: 1 }] },
  { name: "Akıllı Masa Lambası", description: "Ortam ışığına göre kendini ayarlayan LED şeritli masa lambası.", difficulty: 2, rewardXp: 50, tutorialUrl: "/rehberler/akilli-masa-lambasi", requirements: [{ component: "LED-SMD-STR", quantity: 2 }, { component: "SEN-OPT-01", quantity: 1 }, { component: "PWR-REG-01", quantity: 1 }] },
  { name: "Kablosuz Zil", description: "Buzzer ve mikrodenetleyiciyle çalışan basit bir kapı zili.", difficulty: 2, rewardXp: 45, tutorialUrl: "/rehberler/kablosuz-zil", requirements: [{ component: "SND-BUZZ-01", quantity: 1 }, { component: "MCU-SMD-01", quantity: 1 }, { component: "PWR-BATT-AA", quantity: 1 }] },
  { name: "Basit Oyun Kolu", description: "Mikro switch'ler ve enkoderlerle DIY bir oyun kolu.", difficulty: 3, rewardXp: 90, tutorialUrl: "/rehberler/basit-oyun-kolu", requirements: [{ component: "SW-MICRO-01", quantity: 6 }, { component: "ENC-ROT-01", quantity: 2 }, { component: "CON-USB-A", quantity: 1 }] },
  { name: "Sensörlü Çöp Kovası", description: "El yaklaşınca kapağı otomatik açılan çöp kovası mekanizması.", difficulty: 2, rewardXp: 55, tutorialUrl: "/rehberler/sensorlu-cop-kovasi", requirements: [{ component: "MOT-DC-S", quantity: 1 }, { component: "SEN-OPT-01", quantity: 1 }, { component: "PWR-BATT-AA", quantity: 2 }] },
  { name: "Mini Hoparlör", description: "Kondansatör filtreli basit bir amplifikatörle küçük hoparlör kutusu.", difficulty: 2, rewardXp: 40, tutorialUrl: "/rehberler/mini-hoparlor", requirements: [{ component: "SND-SPK-S", quantity: 1 }, { component: "CAP-ELCO-01", quantity: 2 }, { component: "PWR-REG-01", quantity: 1 }] },
  { name: "USB Işıklı Stant", description: "Telefon/tablet standı; kenarında RGB aydınlatma şeridi.", difficulty: 1, rewardXp: 25, tutorialUrl: "/rehberler/usb-isikli-stant", requirements: [{ component: "LED-RGB-01", quantity: 3 }, { component: "CON-USB-A", quantity: 1 }, { component: "RES-CARB-01", quantity: 3 }] },
  { name: "Hareket Sensörlü Gece Lambası", description: "Karanlıkta hareket algılayınca yanan basit bir gece lambası.", difficulty: 2, rewardXp: 45, tutorialUrl: "/rehberler/hareket-sensorlu-gece-lambasi", requirements: [{ component: "SEN-OPT-01", quantity: 1 }, { component: "LED-RD-5", quantity: 2 }, { component: "PWR-BATT-AA", quantity: 1 }] },
  { name: "Otomatik Kablo Sarıcı", description: "Mıknatıslı kavrama ile kabloyu kendiliğinden toplayan mekanizma.", difficulty: 3, rewardXp: 65, tutorialUrl: "/rehberler/otomatik-kablo-sarici", requirements: [{ component: "MOT-DC-S", quantity: 1 }, { component: "MAT-MAG-S", quantity: 1 }, { component: "PWR-BATT-AA", quantity: 2 }] },
  { name: "Elektronik Nişan Tahtası", description: "İsabetleri optik sensörle sayan, buzzer ile bildiren nişan tahtası.", difficulty: 3, rewardXp: 85, tutorialUrl: "/rehberler/elektronik-nisan-tahtasi", requirements: [{ component: "SEN-OPT-01", quantity: 3 }, { component: "SND-BUZZ-01", quantity: 1 }, { component: "DIS-7SEG-01", quantity: 1 }] },
  { name: "Mini Rüzgar Gülü Jeneratör", description: "DC motor ve mıknatıslarla kendi elektriğini üreten küçük jeneratör.", difficulty: 4, rewardXp: 100, tutorialUrl: "/rehberler/mini-ruzgar-gulu-jenerator", requirements: [{ component: "MOT-DC-S", quantity: 1 }, { component: "MAT-MAG-S", quantity: 2 }, { component: "MAT-CU-COIL", quantity: 1 }] },
  { name: "Akıllı Kapı Zili", description: "Ağa bağlanabilen, hareket algılayan gelişmiş bir kapı zili.", difficulty: 4, rewardXp: 110, tutorialUrl: "/rehberler/akilli-kapi-zili", requirements: [{ component: "SND-BUZZ-01", quantity: 1 }, { component: "SEN-OPT-01", quantity: 1 }, { component: "MCU-SMD-01", quantity: 1 }, { component: "CON-RJ45", quantity: 1 }] },
  { name: "Retro 7-Segment Sayaç", description: "İki haneli 7-segment display'le çalışan retro görünümlü sayaç.", difficulty: 3, rewardXp: 75, tutorialUrl: "/rehberler/retro-7-segment-sayac", requirements: [{ component: "DIS-7SEG-01", quantity: 2 }, { component: "MCU-DIP-01", quantity: 1 }, { component: "RES-CARB-01", quantity: 4 }] },
];

// ──────────────────────────────── Kullanıcılar ──────────────────────────────

const DEMO_PASSWORD = "demo1234";

interface UserDef {
  username: string;
  displayName: string;
  bio: string;
  avatarSeed: string;
  level: number;
  xp: number;
}

const USERS: UserDef[] = [
  { username: "demo", displayName: "Demo Atölye", bio: "CRAFTERS'ı denemek için buradayım. E-atık istasyonunda ilk haftam.", avatarSeed: "demo", level: 7, xp: 4047 },
  { username: "ustaelektronik", displayName: "Usta Elektronik", bio: "15 yıllık tamirci. Artık hurdadan proje çıkarıyorum.", avatarSeed: "ustaelektronik", level: 12, xp: 15200 },
  { username: "hurdaavcisi", displayName: "Hurda Avcısı", bio: "Sokakta gördüğüm her bozuk cihazı toplarım.", avatarSeed: "hurdaavcisi", level: 4, xp: 1050 },
  { username: "devremuhendisi", displayName: "Devre Mühendisi", bio: "Elektronik mühendisliği son sınıf. Atölye projelerimi burada paylaşıyorum.", avatarSeed: "devremuhendisi", level: 9, xp: 7600 },
];

async function main() {
  console.log("Mevcut veriler temizleniyor...");
  await prisma.reply.deleteMany();
  await prisma.thread.deleteMany();
  await prisma.post.deleteMany();
  await prisma.craftedItem.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.scanSession.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.lootEntry.deleteMany();
  await prisma.blueprint.deleteMany();
  await prisma.component.deleteMany();
  await prisma.device.deleteMany();
  await prisma.user.deleteMany();

  console.log("Bileşenler oluşturuluyor...");
  const componentByCode = new Map<string, { id: string; name: string }>();
  for (const def of COMPONENTS) {
    const created = await prisma.component.create({
      data: {
        code: def.code,
        name: def.name,
        rarity: def.rarity,
        category: def.category,
        specs: def.specs,
        avgWeightGrams: def.avgWeightGrams,
        marketValueTRY: def.marketValueTRY,
      },
    });
    componentByCode.set(def.code, { id: created.id, name: created.name });
  }

  console.log("Cihazlar oluşturuluyor...");
  const deviceByName = new Map<string, { id: string; teardownDifficulty: number }>();
  for (const def of DEVICES) {
    const created = await prisma.device.create({
      data: {
        name: def.name,
        category: def.category,
        teardownDifficulty: def.teardownDifficulty,
        avgWeightGrams: def.avgWeightGrams,
        imageUrl: def.icon,
      },
    });
    deviceByName.set(def.name, { id: created.id, teardownDifficulty: created.teardownDifficulty });
  }

  console.log("Ganimet tablosu (loot entries) oluşturuluyor...");
  for (const link of LOOT_LINKS) {
    const device = deviceByName.get(link.device);
    const component = componentByCode.get(link.component);
    if (!device || !component) {
      throw new Error(`Ganimet bağlantısı çözülemedi: ${link.device} -> ${link.component}`);
    }
    await prisma.lootEntry.create({
      data: {
        deviceId: device.id,
        componentId: component.id,
        minQty: link.minQty,
        maxQty: link.maxQty,
        survivalChance: link.survivalChance,
        portDependency: link.portDependency ?? undefined,
      },
    });
  }

  console.log("Şemalar oluşturuluyor...");
  const blueprintByName = new Map<string, { id: string; name: string; requirements: { componentId: string; componentName: string; quantity: number }[] }>();
  for (const def of BLUEPRINTS) {
    const requirements = def.requirements.map((req) => {
      const component = componentByCode.get(req.component);
      if (!component) throw new Error(`Şema gereksinimi çözülemedi: ${def.name} -> ${req.component}`);
      return { componentId: component.id, componentName: component.name, quantity: req.quantity };
    });
    const created = await prisma.blueprint.create({
      data: {
        name: def.name,
        description: def.description,
        difficulty: def.difficulty,
        requirements,
        rewardXp: def.rewardXp,
        tutorialUrl: def.tutorialUrl,
      },
    });
    blueprintByName.set(def.name, { id: created.id, name: created.name, requirements });
  }

  console.log("Kullanıcılar oluşturuluyor...");
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userByUsername = new Map<string, { id: string }>();
  for (const def of USERS) {
    const created = await prisma.user.create({
      data: {
        username: def.username,
        passwordHash,
        displayName: def.displayName,
        bio: def.bio,
        avatarSeed: def.avatarSeed,
        level: def.level,
        xp: def.xp,
      },
    });
    userByUsername.set(def.username, { id: created.id });
  }

  const demo = userByUsername.get("demo")!;
  const usta = userByUsername.get("ustaelektronik")!;
  const avci = userByUsername.get("hurdaavcisi")!;
  const muhendis = userByUsername.get("devremuhendisi")!;

  console.log("Usta Bot sistem hesabı oluşturuluyor...");
  const ustaBot = await prisma.user.create({
    data: {
      username: BOT_USERNAME,
      displayName: BOT_DISPLAY_NAME,
      passwordHash,
      bio: "Lehim, temel elektronik ve atölye güvenliği konusunda topluluğa yardımcı olan sistem hesabı.",
      avatarSeed: BOT_USERNAME,
      level: 99,
      xp: 0,
    },
  });

  console.log("Envanterler dolduruluyor...");
  const conditionRotation: Array<"PRISTINE" | "GOOD" | "WORN" | "DAMAGED"> = ["PRISTINE", "GOOD", "WORN"];
  const deviceList = DEVICES.map((d) => deviceByName.get(d.name)!.id);

  async function scatterInventory(userId: string, offset: number, coverage: number) {
    let i = 0;
    for (const def of COMPONENTS) {
      i += 1;
      if ((i + offset) % coverage === 0) continue;
      const component = componentByCode.get(def.code)!;
      const quantity = ((i * 13 + offset * 5) % 6) + 1;
      // Adım 4 gün (345_600_000 ms) — envanteri ~6 aylık bir söküm geçmişine
      // yayar ki Etki sayfasındaki e-atık trend grafiği daha uzun bir süreyi
      // kapsasın (bkz. app/(app)/etki/page.tsx).
      await prisma.inventoryItem.create({
        data: {
          userId,
          componentId: component.id,
          quantity,
          sourceDeviceId: deviceList[(i + offset) % deviceList.length],
          conditionGrade: conditionRotation[i % conditionRotation.length],
          salvagedAt: new Date(Date.now() - (i + offset) * 345_600_000),
        },
      });
    }
  }

  await scatterInventory(usta.id, 1, 3);
  await scatterInventory(avci.id, 2, 4);
  await scatterInventory(muhendis.id, 3, 3);
  await scatterInventory(demo.id, 4, 3);

  // demo kullanıcısının şema ilerlemesini elle ayarla:
  // - "USB Volume Knob" tam olarak 1 parça (Dönel Enkoder) eksik olsun.
  // - "Özel Makro Klavye" kısmen ilerlemiş olsun.
  // - "Akıllı Masa Lambası" kısmen ilerlemiş olsun.
  // - "Kablosuz Zil" tamamen üretilebilir olsun (demo akışı için).
  async function setDemoQuantity(code: string, quantity: number, sourceDeviceName: string) {
    const component = componentByCode.get(code)!;
    const sourceDeviceId = deviceByName.get(sourceDeviceName)!.id;
    const existing = await prisma.inventoryItem.findFirst({
      where: { userId: demo.id, componentId: component.id },
    });
    if (quantity <= 0) {
      if (existing) await prisma.inventoryItem.delete({ where: { id: existing.id } });
      return;
    }
    if (existing) {
      await prisma.inventoryItem.update({ where: { id: existing.id }, data: { quantity } });
    } else {
      await prisma.inventoryItem.create({
        data: {
          userId: demo.id,
          componentId: component.id,
          quantity,
          sourceDeviceId,
          conditionGrade: "GOOD",
          salvagedAt: new Date(),
        },
      });
    }
  }

  await setDemoQuantity("ENC-ROT-01", 0, "Yazıcı");
  await setDemoQuantity("LED-RGB-01", 1, "Kablosuz Kulaklık");
  await setDemoQuantity("CON-USB-A", 2, "Optik Mouse");
  await setDemoQuantity("SW-MX-RD", 2, "Mekanik Klavye");
  await setDemoQuantity("SW-MX-BL", 1, "Mekanik Klavye");
  await setDemoQuantity("MCU-DIP-01", 1, "Uzaktan Kumanda");
  await setDemoQuantity("LED-SMD-STR", 1, "LCD Monitör");
  await setDemoQuantity("SEN-OPT-01", 1, "Optik Mouse");
  await setDemoQuantity("PWR-REG-01", 0, "Router");
  await setDemoQuantity("SND-BUZZ-01", 2, "Yazıcı");
  await setDemoQuantity("MCU-SMD-01", 2, "Router");
  await setDemoQuantity("PWR-BATT-AA", 3, "Oyuncak Araba");

  console.log("Geçmiş tarama oturumları oluşturuluyor...");
  await prisma.scanSession.create({
    data: {
      userId: demo.id,
      deviceId: deviceByName.get("Mekanik Klavye")!.id,
      rolledLoot: [
        { componentId: componentByCode.get("SW-MX-RD")!.id, qtyFound: 4, qtyBroken: 1, rarity: "COMMON" },
        { componentId: componentByCode.get("CON-USB-A")!.id, qtyFound: 1, qtyBroken: 0, rarity: "COMMON" },
      ],
      probeResults: [{ portType: "DATA", passed: true, readingLabel: "Veri hattı sürekliliği: OK" }],
      claimed: true,
      createdAt: new Date(Date.now() - 2 * 86_400_000),
    },
  });
  await prisma.scanSession.create({
    data: {
      userId: demo.id,
      deviceId: deviceByName.get("Kablosuz Kulaklık")!.id,
      rolledLoot: [
        { componentId: componentByCode.get("LED-RGB-01")!.id, qtyFound: 1, qtyBroken: 0, rarity: "UNCOMMON" },
      ],
      probeResults: [{ portType: "POWER", passed: false, readingLabel: "3.3V/5V hat: dalgalanma tespit edildi" }],
      claimed: true,
      createdAt: new Date(Date.now() - 1 * 86_400_000),
    },
  });

  console.log("Üretilen ürünler (crafted items) oluşturuluyor...");
  const craftedZil = await prisma.craftedItem.create({
    data: { userId: demo.id, blueprintId: blueprintByName.get("Kablosuz Zil")!.id, note: "İlk projem!" },
  });
  const craftedStant = await prisma.craftedItem.create({
    data: { userId: demo.id, blueprintId: blueprintByName.get("USB Işıklı Stant")!.id, note: "" },
  });
  const craftedSaat = await prisma.craftedItem.create({
    data: { userId: usta.id, blueprintId: blueprintByName.get("LED Matris Saat")!.id, note: "Haftasonu projesi" },
  });
  const craftedCnc = await prisma.craftedItem.create({
    data: { userId: usta.id, blueprintId: blueprintByName.get("Mini CNC Kalem Çizici")!.id, note: "3 haftadır üzerinde çalışıyordum" },
  });
  const craftedCop = await prisma.craftedItem.create({
    data: { userId: avci.id, blueprintId: blueprintByName.get("Sensörlü Çöp Kovası")!.id, note: "" },
  });
  const craftedZil2 = await prisma.craftedItem.create({
    data: { userId: muhendis.id, blueprintId: blueprintByName.get("Akıllı Kapı Zili")!.id, note: "Kapıya taktım, çalışıyor" },
  });

  console.log("Pazar ilanları oluşturuluyor...");
  const listingDefs: Array<{ seller: string; component: string; quantity: number; priceTRY: number; isSponsored?: boolean; sponsorName?: string }> = [
    { seller: "ustaelektronik", component: "MCU-SMD-01", quantity: 3, priceTRY: 120 },
    { seller: "ustaelektronik", component: "MAT-MAG-HDD", quantity: 4, priceTRY: 40 },
    { seller: "hurdaavcisi", component: "SW-MX-RD", quantity: 20, priceTRY: 5 },
    { seller: "hurdaavcisi", component: "CON-RJ45", quantity: 6, priceTRY: 8 },
    { seller: "devremuhendisi", component: "MCU-DIP-01", quantity: 2, priceTRY: 65 },
    { seller: "devremuhendisi", component: "DIS-LCD-16x2", quantity: 1, priceTRY: 55 },
    { seller: "demo", component: "LED-RD-5", quantity: 30, priceTRY: 1 },
    { seller: "demo", component: "RES-CARB-01", quantity: 50, priceTRY: 1 },
    { seller: "ustaelektronik", component: "MOT-STP-28", quantity: 5, priceTRY: 60, isSponsored: true, sponsorName: "Robotistan" },
    { seller: "ustaelektronik", component: "ENC-ROT-01", quantity: 10, priceTRY: 25, isSponsored: true, sponsorName: "Robotistan" },
    { seller: "devremuhendisi", component: "MOT-DC-S", quantity: 8, priceTRY: 20, isSponsored: true, sponsorName: "Robotistan" },
    { seller: "hurdaavcisi", component: "PWR-CHRG-01", quantity: 3, priceTRY: 20 },
  ];
  for (const listing of listingDefs) {
    const seller = userByUsername.get(listing.seller)!;
    const component = componentByCode.get(listing.component)!;
    await prisma.listing.create({
      data: {
        sellerId: seller.id,
        componentId: component.id,
        quantity: listing.quantity,
        priceTRY: listing.priceTRY,
        isSponsored: listing.isSponsored ?? false,
        sponsorName: listing.sponsorName,
      },
    });
  }

  console.log("Topluluk thread'leri oluşturuluyor...");
  const threadDefs: Array<{ author: string; title: string; body: string; tag: string; replies: Array<{ author: string; body: string; isBotReply?: boolean }> }> = [
    {
      author: "hurdaavcisi",
      title: "İlk kez lehim yapacağım, nereden başlamalıyım?",
      body: "Elimde bozuk bir router var, söktüm ama parçaları nasıl güvenli lehimleyeceğimi bilmiyorum. Önerisi olan var mı?",
      tag: "SORU",
      replies: [
        { author: "ustaelektronik", body: "40W bir lehim havyası ve kurşunsuz lehim teli ile başla, önce hurda bir kart üzerinde pratik yap." },
        { author: "CRAFTERS Usta Bot", body: "Lehim yaparken mutlaka havalandırılmış bir ortamda çalış ve gözlük tak. /rehberler/lehim-temelleri sayfasındaki adım adım rehbere bakabilirsin.", isBotReply: true },
      ],
    },
    {
      author: "devremuhendisi",
      title: "ESD (statik elektrik) önlemi almadan çip söktüm, risk var mı?",
      body: "MCU-SMD çıkardım ama bileklik takmamıştım. Çip zarar görmüş olabilir mi?",
      tag: "SORU",
      replies: [
        { author: "CRAFTERS Usta Bot", body: "Statik elektrik hassas çiplerde görünmez hasarlara yol açabilir; çip çalışmıyorsa ilk şüphelenilecek şey budur. Bundan sonra ucuz bir ESD bileklik ve antistatik poşet kullanmanı öneririm.", isBotReply: true },
      ],
    },
    {
      author: "ustaelektronik",
      title: "Makro klavyemi bitirdim, işte sonuç!",
      body: "4 tuşlu özel makro klavyeyi hafta sonu bitirdim, video düzenleme kısayolları için kullanıyorum.",
      tag: "GÖSTERI",
      replies: [
        { author: "hurdaavcisi", body: "Çok güzel olmuş, hangi switch'leri kullandın?" },
        { author: "ustaelektronik", body: "Klavyeden çıkan kırmızı switch'ler, çok akıcı basıyorlar." },
      ],
    },
    {
      author: "demo",
      title: "Ferrit bobin ne işe yarar, atmalı mıyım?",
      body: "Güç kaynağından bir sürü küçük halka çıktı, bunlar neye yarıyor merak ediyorum.",
      tag: "SORU",
      replies: [
        { author: "devremuhendisi", body: "Ferrit bobinler elektromanyetik paraziti (EMI) bastırır. Atma, kablo sarma projelerinde parazit önlemek için çok işe yarıyor." },
      ],
    },
    {
      author: "hurdaavcisi",
      title: "Hangi lehim istasyonunu önerirsiniz?",
      body: "Bütçe dostu ama sıcaklık ayarlı bir istasyon arıyorum, önerisi olan var mı?",
      tag: "SORU",
      replies: [
        { author: "ustaelektronik", body: "Sıcaklık ayarlı, ucuz bir model bile temel havyalardan çok daha rahat kullanılıyor. Uç değiştirebilen bir model seç." },
      ],
    },
    {
      author: "devremuhendisi",
      title: "Bu switch'ler orijinal mi, tanıyan var mı?",
      body: "Eski bir mekanik klavyeden çıktı, gövdede marka yazmıyor. Kırmızı switch mi mavi mi emin değilim.",
      tag: "SORU",
      replies: [],
    },
    {
      author: "ustaelektronik",
      title: "Bu hafta ne söktünüz?",
      body: "Ben bu hafta eski bir yazıcıyı söktüm, step motor ve enkoder çıktı. Sizde neler var?",
      tag: "GENEL",
      replies: [
        { author: "hurdaavcisi", body: "Ben de bir harici HDD söktüm, mıknatıslar harika çıktı." },
        { author: "demo", body: "Kablosuz kulaklık söktüm, RGB LED çıktı, USB Volume Knob için lazım." },
      ],
    },
    {
      author: "demo",
      title: "Güç kaynağını sökerken nelere dikkat etmeliyim?",
      body: "İçinde kondansatörler var diye bir yerde okumuştum, tehlikeli mi?",
      tag: "SORU",
      replies: [
        { author: "CRAFTERS Usta Bot", body: "Evet — güç kaynaklarındaki büyük kondansatörler cihaz kapalıyken bile yüksek voltaj taşıyabilir. Sökmeden önce mutlaka deşarj etmeyi öğrenmelisin, aksi halde ciddi elektrik çarpması riski var.", isBotReply: true },
        { author: "devremuhendisi", body: "Usta Bot haklı, ben yalıtımlı bir tornavida ile terminalleri kısa devre yaparak deşarj ediyorum, acele etme." },
      ],
    },
  ];

  for (const threadDef of threadDefs) {
    const author = userByUsername.get(threadDef.author)!;
    const thread = await prisma.thread.create({
      data: { authorId: author.id, title: threadDef.title, body: threadDef.body, tag: threadDef.tag },
    });
    for (const reply of threadDef.replies) {
      const replyAuthorId = reply.isBotReply ? ustaBot.id : userByUsername.get(reply.author)!.id;
      await prisma.reply.create({
        data: { threadId: thread.id, authorId: replyAuthorId, body: reply.body, isBotReply: reply.isBotReply ?? false },
      });
    }
  }

  console.log("Gönderiler (posts) oluşturuluyor...");
  const postDefs = [
    { craftedItem: craftedZil, caption: "İlk üretimim: Kablosuz Zil çalışıyor!" },
    { craftedItem: craftedStant, caption: "USB Işıklı Stant, telefonuma tam oturdu." },
    { craftedItem: craftedSaat, caption: "LED Matris Saat sonunda tamamlandı, gece parlak duruyor." },
    { craftedItem: craftedCnc, caption: "Mini CNC kalem çizici ilk çizimini yaptı!" },
    { craftedItem: craftedCop, caption: "Sensörlü çöp kovası mutfakta göreve başladı." },
    { craftedItem: craftedZil2, caption: "Akıllı kapı zilini kapıya monte ettim, bildirim geliyor." },
  ];
  for (const postDef of postDefs) {
    await prisma.post.create({
      data: {
        userId: postDef.craftedItem.userId,
        craftedItemId: postDef.craftedItem.id,
        caption: postDef.caption,
        mediaUrl: "",
      },
    });
  }

  console.log("Takip ilişkileri oluşturuluyor...");
  const followPairs: Array<[string, string]> = [
    ["demo", "ustaelektronik"],
    ["demo", "devremuhendisi"],
    ["hurdaavcisi", "ustaelektronik"],
    ["hurdaavcisi", "demo"],
    ["devremuhendisi", "ustaelektronik"],
    ["ustaelektronik", "devremuhendisi"],
  ];
  for (const [follower, following] of followPairs) {
    await prisma.follow.create({
      data: {
        followerId: userByUsername.get(follower)!.id,
        followingId: userByUsername.get(following)!.id,
      },
    });
  }

  console.log("Seed tamamlandı.");
  console.log(`  ${COMPONENTS.length} bileşen, ${DEVICES.length} cihaz, ${LOOT_LINKS.length} ganimet bağlantısı`);
  console.log(`  ${BLUEPRINTS.length} şema, ${USERS.length} kullanıcı, ${listingDefs.length} ilan`);
  console.log(`  ${threadDefs.length} thread, ${postDefs.length} gönderi`);
  console.log("  Demo giriş bilgisi: demo / demo1234");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
