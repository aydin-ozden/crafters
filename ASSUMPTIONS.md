# ASSUMPTIONS

Bu proje "ara sıra soru sorma, makul varsayımlar yap" talimatıyla tek seferde inşa edildi.
Aşağıda yapılan tüm önemli varsayımlar ve gerekçeleri listelenmiştir.

## Ortam / Araç Zinciri

- **Node.js kurulu değildi.** Kullanıcının onayıyla, sistem genelini etkilemeyen (admin
  gerektirmeyen), kullanıcı kapsamlı bir Node.js 24 LTS kurulumu yapıldı ve yalnızca bu
  proje için PATH'e eklendi.
- **Prisma 7 kullanıldı** (proje geliştirilirken güncel sürüm buydu). Prisma 7, önceki
  sürümlerden önemli ölçüde farklı: Rust tabanlı sorgu motoru kaldırıldı, veritabanı
  bağlantısı artık bir "driver adapter" gerektiriyor (`@prisma/adapter-better-sqlite3`) ve
  bağlantı dizesi `schema.prisma` yerine `prisma.config.ts` içinde tanımlanıyor. Orijinal
  prompt daha eski bir Prisma API'si varsayıyordu; kod bu yeni mimariye göre yazıldı.
- **`bcrypt` yerine `bcryptjs` kullanıldı.** Native `bcrypt` paketi Windows'ta derleme
  araçları (Visual Studio Build Tools/Python) gerektirir; `bcryptjs` saf JavaScript
  olduğu için ek bir sistem bağımlılığı yaratmadan aynı işlevi görür.
- **npm'in yeni "allow-scripts" tedarik zinciri güvenlik özelliği** nedeniyle bazı
  paketlerin (`prisma`, `better-sqlite3`, `esbuild`, `unrs-resolver`) kurulum betikleri
  elle onaylandı — bunlar projenin doğrudan istediği, tanınmış araçlar. `sharp` paketinin
  betiği kasıtlı olarak onaylanmadı (yalnızca isteğe bağlı görüntü optimizasyonu için
  gerekli, bu projede kullanılmıyor).

## Donanım / Görüntü Tanıma

- **Kamera her zaman gerçek `getUserMedia`**, ama `ScannerAdapter` (Mock/Serial) ayrı bir
  soyutlama katmanı olarak da mevcut — spesifikasyonun hem "kamera gerçek olsun" hem de
  "ScannerAdapter arayüzü olsun" isteklerini birlikte karşılamak için: istasyon önce
  gerçek tarayıcıyı dener, kamera izni reddedilirse `MockScanner`'ın ürettiği yer tutucu
  görsele düşer.
- **Görüntüden cihaz tanıma modeli:** `claude-opus-5` kullanıldı (görüntü + yapılandırılmış
  JSON çıktı destekleyen güncel model). `ANTHROPIC_API_KEY` yoksa veya API hatası olursa
  sistem sessizce mock sınıflandırıcıya düşer ve kullanıcıya bir uyarı gösterir, hiçbir
  zaman çökmez.
- **Mock sınıflandırıcı**, gerçek bir görüntü işleme yapamadığından, bilinen cihaz
  kategorilerinden rastgele birini önerir; kullanıcı öneriyi açılır menüden her zaman
  değiştirebilir. Bu, gerçek donanım/AI olmadan akışı tam olarak test edilebilir kılmak
  için bilinçli bir tasarım kararıdır.
- **Kamera üzerindeki "bounding box" bileşen tespiti bir kavramsal görselleştirmedir**,
  gerçek nesne tespiti (object detection) değildir — sistem client-side bir CV modeli
  çalıştırmıyor. "Cihazı Tanı" sonrasında `lib/vision/regionLayout.ts` içindeki seed'li
  (deterministik, cihaz ID'sine bağlı) bir yerleşim fonksiyonu, o cihazın Loot Engine'deki
  gerçek olası parçalarını (`getDeviceLootPreviewAction`) kutucuklar halinde konumlandırır.
  Arayüzde bu açıkça "(kavramsal görselleştirme)" notuyla etiketlenmiştir; yarışma raporunun
  önerdiği "AI entegrasyonunu anında kavratan" görsel ihtiyacını karşılamak için eklendi.

## Ganimet Motoru Sayısal Değerleri

Spesifikasyon formülün *şeklini* verdi (`survivalChance × difficultyFactor × probeBonus ×
skillFactor`), ancak kesin sabitleri belirtmedi. Seçilen değerler (`lib/loot/engine.ts`
içinde yorumlu):

- `difficultyFactor`: zorluk 1 → ×1.0, zorluk 5 → ×0.6 (doğrusal azalan).
- `probeBonus`: ilgili port testi geçildiyse ×1.25, aksi halde nötr (×1.0) — testi
  başarısız olan veya hiç test edilmemiş portlar için bir ceza **yok**, spesifikasyon
  yalnızca bonus tanımlıyordu.
- `skillFactor`: seviye başına +%1.5, +%15'te tavan.
- Nadirlik başına XP: COMMON=5, UNCOMMON=10, RARE=25, EPIC=60, LEGENDARY=150.
- Seviye eşiği: `100 × seviye^1.4` (spesifikasyonda verilen formül, birebir uygulandı).

## Etki Sayfası Katsayıları

`lib/impact/coefficients.ts` içindeki CO2/bakır/altın katsayıları, kamuya açık e-atık geri
dönüşüm literatüründen derlenen **yaklaşık, bağımsız doğrulanmamış** değerlerdir (kaynak
notları dosyanın başında). `/etki` sayfası açıkça "sunum/demo amaçlıdır" şeklinde
etiketlenmiştir; gerçek bir çevresel iddia için bu katsayılar doğrulanmalıdır.

## Veri Modeli / İş Mantığı Kararları

- **Envanterde aynı bileşen birden fazla satırda bulunabilir** (farklı kaynak cihazlardan
  söküldüğü için — `InventoryItem` şemasında `[userId, componentId]` için bir benzersizlik
  kısıtı yok, çünkü `sourceDeviceId` kökeni ayrı ayrı takip etmek istendi). Şema ilerleme
  hesaplamaları (`getNearestBlueprints`, `canCraftBlueprint`) bunu doğru şekilde toplar;
  üretim (craft) işlemi düşümü birden fazla satıra doğru şekilde dağıtır.
- **"Envantere Ekle" tek bir toplu işlemdir** (spesifikasyonun "toplu veya tek tek" isteğinin
  toplu kısmı uygulandı). Tek tek onaylama, ekstra state karmaşıklığı gerektirdiği için Faz
  2'ye bırakıldı.
- **Pazar'da "ilan açma" envanterden hiçbir şey düşmez** — çünkü Faz 1'de bir satın alma/
  teklif tamamlama akışı yok (bu Faz 2 kapsamı: "teklif verme akışı"). İlan, mevcut
  envanter miktarıyla sınırlandırılır ama gerçek bir işlem gerçekleşene kadar envanteri
  değiştirmez.
- **`tutorialUrl` alanları ve Usta Bot'un önerdiği linkler dahili `/rehberler/[slug]`
  yollarını gösterir**, gerçek harici video URL'leri değil. Var olmayan/doğrulanmamış
  dış bağlantılar uydurmak yerine, Faz 2'de gerçek içerikle doldurulacak bir yer tutucu
  sayfa eklendi (`app/(app)/rehberler/[slug]/page.tsx`).
- **Cihaz görselleri gerçek fotoğraf değil, basit satır-ikon SVG'lerdir** (`components/DeviceIcon.tsx`).
  Gerçek cihaz fotoğrafı kaynağı olmadığından, "datasheet" estetiğine daha uygun düşen
  şematik ikonlar tercih edildi.
- **`Reply.isBotReply` satırları için ayrı bir sistem kullanıcısı** (`usta-bot`,
  görünen ad "SALVAGE Usta Bot") oluşturuldu. Bu, spesifikasyonun saydığı "4 demo
  kullanıcı"ya dahil değildir — bot cevaplarının bir insan kullanıcıya yanlış şekilde
  atfedilmesini önlemek için eklenen bir sistem/servis hesabıdır.
- **4 demo kullanıcının tamamı aynı şifreyi paylaşır** (`demo1234`) — yalnızca `demo`
  kullanıcısının şifresi spesifikasyonda belirtilmişti; diğer 3 hesap için basitlik adına
  aynı değer kullanıldı (bunlar zaten gerçek kullanıcı hesapları değil, sunum verisi).
- **`SESSION_SECRET` için geliştirme amaçlı güvensiz bir varsayılan değer** koda gömüldü,
  böylece proje sıfır ek yapılandırmayla açılır. Prodüksiyon dağıtımında mutlaka gerçek bir
  `SESSION_SECRET` ortam değişkeni tanımlanmalıdır (README'de belirtildi).

## Tasarım

- Renk paleti, tipografi ve nadirlik renkleri spesifikasyonda verilen tam değerlerle
  birebir uygulandı (`app/globals.css`). Ek olarak `prefers-reduced-motion` için hem BOM
  tablosu animasyonu hem de üretim konfetisi otomatik olarak devre dışı kalacak şekilde
  genel bir CSS kuralı eklendi.
