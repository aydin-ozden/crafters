# CLAUDE.md

Kurallar — sonraki fazlarda (Faz 2: pazar/topluluk/sosyal/oyunlaştırma genişletmeleri,
Faz 3: gerçek donanım) bunlara uyun.

## Sabit kurallar

1. **Tasarım tokenleri sabittir.** Renkler `app/globals.css` içindeki `--pcb`,
   `--silkscreen`, `--copper`, `--gold`, `--esd`, `--flux` ve nadirlik renkleri
   dışına çıkmaz. Jenerik "siyah zemin + neon yeşil" siberpunk estetiğine
   **kaymayın** — ve tersi yönde, jenerik "beyaz zemin + soluk pastel kurumsal
   SaaS" görünümüne de kaymayın. Palet **"kil (zanaat) + mavi (teknoloji)"**
   ikilisi üzerine kurulu — bilinçli bir seçim, bu ikiliyi bozmayın. 2026-08-13
   itibarıyla site **açık (light) temaya** çevrildi (ilk kullanım netliği ve
   okunabilirlik için; önceki koyu sürüm artık kullanılmıyor):
   - `--pcb` (zemin/kart/input yüzeyi, `#f7efe4`) = **açık kil/parşömen**
     tonu — jenerik beyaz değil, sıcak/kil tonlu kalmalı.
   - `--silkscreen` (birincil metin, `#3a2818`) = **koyu kil-kahve mürekkep**
     — gerçek bir devre kartındaki koyu silkscreen baskısına gönderme.
   - `--copper` = **kil/toprak tonu** (doygun toprak-kızılı `#96502f`) — zanaat,
     fiziksel söküm/üretim eylemlerini vurgular (CTA butonları, "TARAMAYI
     BAŞLAT", "ÜRET" gibi aksiyonlar). Açık zeminde okunabilmesi için önceki
     koyu-tema sürümünden (`#d4a090`, soluk) daha doygun/koyu seçildi.
   - `--gold` = **doygun mavi** (`#255f87`) — teknoloji/AI vurgusu (Usta Bot,
     AI tahmin rozetleri, avatar). Token adı tarihsel nedenlerle "gold"
     kaldı ama artık **altın rengi değil, mavi**; açık zeminde kontrast için
     önceki soluk mavi (`#86c2e0`) yerine daha doygun bir ton kullanılıyor.
   - `--esd` (`#bb3349`, uyarı/dikkat) ve `--flux` (`#b8905f`, kenarlık/panel
     tonu) bu iki ana rengin arasında sıcak bir köprü kurar.
   - Nadirlik renkleri (`--rarity-*`) direnç renk koduna esinlenmeye devam
     eder, ama artık düşük nadirlikten yükseğe **kilden teknolojiye** geçer:
     common/uncommon/rare sıcak kil-toprak tonları, epic/legendary mavi
     tonlarına kayar — "temel malzeme → yüksek teknoloji" hikâyesini
     görsel olarak taşır. Hepsi açık zeminde metin olarak da kullanıldığından
     (`RarityBadge`, `text-rarity-*`) WCAG AA'ya yakın kontrast gözetilerek
     koyultuldu — yeni bir nadirlik rengi eklerken `--pcb` üzerinde en az
     ~4.5:1 kontrast hedefleyin.
   Yeni bir renk eklemeden önce bu iki-renk mantığına (kil = zanaat, mavi =
   teknoloji) ve açık-zemin kontrast gereksinimine uyup uymadığını sorun.
   Başlık fontu Oswald (`font-display`), gövde Inter, kodlar/sayılar
   JetBrains Mono (`font-mono`/`.tabular`).
2. **`lib/loot/engine.ts` saf fonksiyon olarak kalmalı.** Prisma, `fetch`, veya
   herhangi bir yan etki içeremez — yalnızca düz veri girer, düz veri çıkar.
   Bu, dosyanın Prisma/DB olmadan `vitest` ile test edilebilir kalmasını sağlar
   (bkz. `lib/loot/engine.test.ts`, 35 test). Yeni oyun mekaniği eklerken saf
   fonksiyonlar buraya, Prisma sorguları çağıran sarmalayıcılar `lib/actions/`
   veya `lib/data/` altına yazılır.
3. **Donanım her zaman `lib/hardware/` adaptörünün arkasındadır.** Yeni bir
   donanım özelliği eklerken `ScannerAdapter`/`ProbeAdapter` arayüzünü genişletin,
   `Mock*` ve `Serial*` implementasyonlarını birlikte güncelleyin. İstisna:
   kamera önizlemesi (`getUserMedia`) bilinçli olarak bu soyutlamanın dışında,
   çünkü her zaman gerçek donanım (bkz. `ASSUMPTIONS.md`).
4. **Arayüz dili Türkçe, kod/değişken/yorum İngilizce.** Kullanıcıya gösterilen
   hiçbir metin İngilizce olmamalı; kod tarafında tam tersi.
5. **Prisma 7 kullanılıyor** — Rust motoru yok, `@prisma/adapter-better-sqlite3`
   driver adapter'ı zorunlu, bağlantı dizesi `prisma.config.ts` içinde. Şema
   dosyasına `datasource.url` eklemeyin (Prisma 7'de desteklenmiyor, hata verir).
   `lib/prisma.ts` içindeki `PrismaClient({ adapter })` kurulumunu değiştirmeyin.
6. **`ANTHROPIC_API_KEY` olmadan da her akış çalışmalı.** Yeni bir Claude
   entegrasyonu eklerken mutlaka bir mock/hazır-cevap düşüşü ve dener/yakalar
   hata yönetimi ekleyin — anahtar yokluğu asla çökmeye yol açmamalı.

## Hızlı komutlar

```bash
npx tsc --noEmit   # tip kontrolü
npm test           # vitest
npm run build      # tam doğrulama (lint + tip + prerender)
npm run seed        # veritabanını yeniden doldur
```
