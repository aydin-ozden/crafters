# CRAFTERS

E-atık geri kazanımını video oyunlarındaki "looting & crafting" mekaniğine çeviren bir
istasyon yazılımı. Cihaz tara → ganimet tablosu → parçala & envantere ekle → şema aç →
üret → sergile.

## Gereksinimler

- Node.js 20+ (bu proje Node 24 LTS ile geliştirildi/test edildi)
- Ek bir veritabanı sunucusu **gerekmez** — SQLite dosyası proje içinde oluşur.

## Kurulum

```bash
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

`http://localhost:3000` adresinde açılır. Demo giriş bilgisi: **demo / demo1234**

Sorun çıkarsa:
- `npx prisma migrate reset` — veritabanını sıfırlar (yeniden seed gerekir).
- Kamera yalnızca `https://` veya `localhost` üzerinde çalışır; `127.0.0.1` bazı
  tarayıcılarda izin sorunları çıkarabilir, `localhost` kullanın.

## Ortam Değişkenleri (`.env`)

| Değişken | Zorunlu mu? | Açıklama |
|---|---|---|
| `DATABASE_URL` | Hayır (varsayılan gelir) | SQLite dosya yolu, varsayılan `file:./dev.db`. |
| `ANTHROPIC_API_KEY` | Hayır | Verilirse gerçek görüntü tanıma (Claude vision, cihaz tanıma) ve Usta Bot'un canlı cevapları aktifleşir. Verilmezse sistem otomatik olarak mock sınıflandırıcıya ve hazır cevap setine düşer — hiçbir akış bozulmaz, uyarı banner'ı gösterilir. |
| `SESSION_SECRET` | Hayır (geliştirme için dahili bir yedek değer var) | iron-session çerez şifreleme anahtarı, en az 32 karakter. **Prodüksiyonda mutlaka kendi değerinizi girin.** |
| `NEXT_PUBLIC_HARDWARE_MODE` | Hayır (varsayılan `mock`) | `mock` veya `serial`. Aşağıdaki Donanım Yol Haritası'na bakın. |

## Donanım Yol Haritası (mock'tan gerçeğe)

Bugün fiziksel tarayıcı/prob donanımı yok. Tüm donanım erişimi `lib/hardware/` altında bir
adaptör katmanının arkasına alındı, böylece yazılım bugün mock veriyle uçtan uca çalışır ve
donanım geldiğinde tek bir dosya değiştirilerek gerçeğe bağlanır:

- `lib/hardware/types.ts` — `ScannerAdapter` ve `ProbeAdapter` arayüzleri, ortak `PortType`/`ProbeResult` tipleri.
- `lib/hardware/mock.ts` — bugün kullanılan, gerçekçi bir gecikmeyle (600ms) sahte sonuç üreten implementasyon.
- `lib/hardware/serial.ts` — Web Serial API iskeleti. Derlenir, tipleri doğrudur; gövdeleri
  `TODO(Faz 3)` yorumludur ve bağlantı yoksa net bir `HardwareNotConnectedError` fırlatır.
- `lib/hardware/index.ts` — `NEXT_PUBLIC_HARDWARE_MODE` ortam değişkenine göre mock/serial
  seçimi yapan fabrika (`getScannerAdapter()`, `getProbeAdapter()`).

Gerçek donanım geldiğinde (Faz 3):
1. `docs/PROTOCOL.md` içinde firmware JSON protokolünü tanımlayın (`PING`, `SCAN_PORT`, `READ_ALL`, `STATUS`).
2. `SerialScanner` / `SerialProbe` içindeki `TODO` yorumlarını gerçek Web Serial okuma/yazma koduyla doldurun.
3. `.env` içinde `NEXT_PUBLIC_HARDWARE_MODE=serial` yapın.
4. Uygulamanın geri kalanı (loot motoru, UI, veritabanı) **hiç değişmeden** gerçek donanımla çalışmaya devam eder.

Kamera önizlemesi bu yol haritasının dışında, **her zaman gerçektir** (`getUserMedia`):
izin reddedilirse istasyon otomatik olarak mock adaptörün ürettiği görsele düşer, akış
kesilmez veya çökmez.

## Test ve Doğrulama

```bash
npx tsc --noEmit   # 0 hata
npm test           # vitest — loot motoru + craft doğrulama, 35+ birim testi
npm run build      # production build (lint + type-check + prerender dahil)
```

## Proje Yapısı (kısa)

```
app/                  Next.js App Router sayfaları ((auth) ve (app) route grupları)
components/           React bileşenleri (istasyon, envanter, şemalar, pazar, topluluk, profil)
lib/loot/engine.ts     Saf, yan etkisiz ganimet/seviye/craft doğrulama motoru
lib/hardware/          Donanım soyutlama katmanı (mock + serial iskeleti)
lib/vision/            Claude vision entegrasyonu + mock düşüş
lib/impact/            /etki sayfası için kaynak yorumlu katsayılar
lib/actions/           Server Actions (tarama, üretim, pazar, topluluk, sosyal)
lib/auth/              iron-session tabanlı kimlik doğrulama
prisma/schema.prisma    13 model
prisma/seed.ts          Zengin demo verisi (14 cihaz, 45 bileşen, 16 şema, 4 kullanıcı + Usta Bot)
```

## Bilinen Sınırlamalar (Faz 1 kapsamı — bkz. `ASSUMPTIONS.md`)

- Pazar'da sepete ekleme var ama gerçek "satın alma/ödeme" akışı yok (Faz 2 kapsamı).
- Topluluk canlı değil, sayfa yenilemeyle güncellenir (Faz 2: polling).
- `/rehberler/*` sayfaları şemanın gereksinimlerinden otomatik türetilmiş kısa kılavuzlardır;
  elle yazılmış, tam detaylı adım adım içerikler yalnızca 2 şema için mevcut (Faz 2: geri kalanı da elle zenginleştirmek).
- "Envantere Ekle" tek bir toplu işlemdir; tek tek onaylama Faz 2'ye bırakıldı.

## Ekran Görüntüleri

<p>
<img src="docs/screenshots/01.png" width="45%">
<img src="docs/screenshots/02.png" width="45%">
<img src="docs/screenshots/03.png" width="45%">
<img src="docs/screenshots/04.png" width="45%">
<img src="docs/screenshots/05.png" width="45%">
<img src="docs/screenshots/06.png" width="45%">
<img src="docs/screenshots/07.png" width="45%">
<img src="docs/screenshots/08.png" width="45%">
<img src="docs/screenshots/09.png" width="45%">
<img src="docs/screenshots/10.png" width="45%">
<img src="docs/screenshots/11.png" width="45%">
<img src="docs/screenshots/12.png" width="45%">
<img src="docs/screenshots/13.png" width="45%">
<img src="docs/screenshots/14.png" width="45%">
<img src="docs/screenshots/15.png" width="45%">
<img src="docs/screenshots/16.png" width="45%">
</p>
