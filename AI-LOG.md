# AI-LOG.md — Yapay zekâ kullanım günlüğü

Bu projede kullanılan yapay zekâ araçları, önemli istemler, çıktının değerlendirmesi ve elle yapılan düzeltmeler.
Her kayıt: **tarih · araç · istem (özet) · çıktı · değerlendirme / düzeltme**.

Kullanılan araç: **Claude (Anthropic) — Claude Code ajanı**. Kod ajan tarafından yazıldı; mimari kararlar,
gereksinim yorumu, doğrulama ve son karar öğrenciye (Mert Ali Akpınar) aittir.

---

## 1 · 2026-12-19 · Claude · Gereksinim analizi
- **İstem:** "Hocanın sözlü anlattıkları ve gereksinim PDF'i bunlar, incele, soruların varsa sor."
- **Çıktı:** Eski Vite+Express+SQLite projesiyle farklar tablosu, asgari sayılar tablosu, eksik sayfa listesi, 7 soru.
- **Değerlendirme:** Ajan, sözlü kural ("komponentte Pinia kullanılmaz, sayfa/layout controller'dır") ile PDF'teki
  kural ("organism store kullanabilir, template veri içermez") arasındaki **çelişkiyi yakaladı**. Hocaya sorulana kadar
  daha katı olan sözlü kurala uyulmasına karar verdim (store yalnızca pages/layouts).
- **Düzeltme:** Ajan ilk önerisinde yerel API için Nuxt `server/api` önermişti; PDF Express'i şart koştuğu için
  bu öneriyi reddettim, Express'e geçildi.

## 2 · 2026-12-19 · Claude · Paket sürümleri
- **İstem:** "Nuxt 3 + TS + Pinia + Firebase iskeletini kur."
- **Çıktı:** `npm install` ile en güncel paketler kuruldu.
- **Değerlendirme / düzeltme:** İlk kurulum **uyumsuz sürümler** getirdi; ajan kontrol edip düzeltti:
  - `@pinia/nuxt@1.x` → `@nuxt/kit@4` istiyor (Nuxt 4 için). Nuxt 3 ile uyumlu `@pinia/nuxt@0.11.2` + `pinia@3` seçildi.
  - `typescript@7` (yeni Go tabanlı derleyici) `vue-tsc` ile uyumsuz → `typescript@5.9` sabitlendi.
  - `firebase@13` Node ≥ 24.12 istiyor, bilgisayardaki Node 22 → `firebase@12` sabitlendi.
  - Ders: ajanın "en son sürüm" varsayımı her zaman doğru değil; peerDependencies kontrol edilmeli.

## 3 · 2026-12-19 · Claude · AGENTS.md
- **İstem:** "Ajan kural dosyasını gereksinimlere göre yaz."
- **Çıktı:** Yığın, Atomic Design kuralları, TS kuralları, isimlendirme, güvenlik, yapılmaması gerekenler.
- **Değerlendirme:** Hocanın "store yalnızca sayfa/layout" kuralını 1. madde yaptım; ajanın ilk taslağında
  organism'lerde store'a izin veren PDF ifadesi vardı, sözlü kurala göre değiştirildi.

## 4 · 2026-12-19 · Claude · Express katalog API'si
- **İstem:** "Katalog verisini RAM'de tutan Express API'yi yaz; en az 12 uç, ikisinde filtre/sıralama/sayfalama olsun."
- **Çıktı:** 17 katalog ucu (`/products` filtre+sıralama+sayfalama+facet, `/search` yazım düzeltmeli arama, öneriler, kampanyalar…).
- **Değerlendirme:** Facet sayılarının marka/fiyat filtresi **uygulanmadan önce** hesaplanması (yoksa seçili olmayan
  markalar kayboluyor) ve tükenen ürünlerin sona atılması Trendyol davranışına uygun. `curl` ile hatalı sıralama,
  olmayan ürün, bilinmeyen uç ve bozuk JSON denendi; hepsi tutarlı `{ error: { code, message } }` döndü.

## 5 · 2026-12-19 · Claude · Fiyatın sunucuda hesaplanması
- **İstem:** "Sipariş nasıl oluşturulsun?" (ajan iki seçenek sundu: istemci Firestore'a yazsın / Express yazsın)
- **Karar (benim):** Siparişi Express yazar. İstemci yalnızca ürün kimliği, adet, varyant, kupon kodu ve **beklediği
  toplamı** yollar; sunucu kampanya, kupon ve kargoyu yeniden hesaplar, tutmazsa `409 PRICE_CHANGED` döner.
- **Değerlendirme:** Firestore kurallarında `orders` istemciye yazmaya kapalı. Kart numarasının yalnızca son 4 hanesi
  sunucuya gider. Kampanyalar üst üste binmiyor, en yüksek indirim uygulanıyor (iş kuralı olarak ben seçtim).

## 6 · 2026-12-19 · Claude · Atomic Design ve "kapalı kutu" bileşenler
- **İstem:** "Atom/molecule/organism bileşenlerini yaz; hiçbiri store kullanmasın, props/emit ile konuşsun."
- **Çıktı:** 17 atom, 23 molecule, 30'a yakın organism.
- **Değerlendirme:** `grep -r "use.*Store" components/` boş döndü — kural sağlanıyor. Giriş formu hem `/giris`
  sayfasında hem giriş modalında aynı organism; giriş işlemini üst katman yapıyor.
- **Düzeltme:** Ajan `IconName` tipini bileşenin `<script setup>` içinden export etmişti; Vue bunu desteklemiyor,
  `types/ui.ts`'e taşındı.

## 7 · 2026-12-19 · Claude · SSR'da görsel hatası
- **Sorun:** Sunucuda render edilen bozuk görsel, Vue hydrate olmadan önce hata verdiği için `@error` hiç tetiklenmiyordu;
  kartlarda kırık resim simgesi kalıyordu.
- **Düzeltme:** `Img` atomuna `onMounted` içinde `naturalWidth === 0` kontrolü eklendi (yer tutucuya geçer).
  Playwright ile ekran görüntüsü alınarak doğrulandı.

## 8 · 2026-12-19 · Claude · Tip denetimi aslında çalışmıyormuş
- **Sorun:** `nuxi typecheck` önce temiz geçti, ama ürün sayfası eklenince yüzlerce "implicitly any" hatası çıktı.
  Ajan inceledi: `.nuxt/types/imports.d.ts` içinde `ref`, `computed`, `watch` gibi otomatik importlar
  `'../../node_modules/vue/index'` yoluna gidiyordu; orada `.d.ts` olmadığı için **hepsi `any`** sayılıyordu.
- **Neden:** Nuxt, `vue` paketi projenin `package.json` bağımlılıklarında yoksa yol üzerinden çözüyor.
- **Düzeltme:** `vue` ve `vue-router` açık bağımlılık yapıldı; artık `import('vue')` üretiliyor ve tip denetimi
  gerçekten çalışıyor (gerçek bir hata da yakaladı: `ReviewInput` tipinde fazladan alan).
- **Ders:** "Hata yok" çıktısına güvenmeden, bilerek hatalı bir satır ekleyip denetimin yakaladığını kontrol etmek gerekiyor.

## 9 · 2026-12-19 · Claude · Değerlendirme yazma kuralı
- **İstem:** "Ürünü yalnızca satın alan değerlendirebilsin."
- **Çıktı (ilk):** İstemci doğrudan Firestore `reviews` koleksiyonuna yazıyordu; "satın aldı mı" kontrolü yalnızca
  arayüzdeydi.
- **Değerlendirme / düzeltme:** Bu kontrol istemcide atlatılabilir. `POST /api/reviews` eklendi; sunucu kullanıcının
  iptal edilmemiş siparişlerinde ürünü arıyor. Firestore kuralı: `reviews` herkese okunur, yazma kapalı, yalnızca
  sahibi silebilir.

## 10 · 2026-12-19 · Claude · Çok adımlı ödeme ve iç içe rotalar
- **İstem:** "Adres → kargo → ödeme adımlarını iç içe rota olarak yap."
- **Çıktı:** `pages/odeme.vue` (sağda sipariş özeti) + `odeme/adres|kargo|odeme.vue`; `auth` ve `cart-not-empty`
  middleware'leri, adımlar arası durum için `checkout` store'u.
- **Değerlendirme:** Ajanın yazdığı giriş sayfası `?r=` parametresini okuyordu ama `auth` middleware'i `?redirect=`
  ile yönlendiriyordu; giriş sonrası ödeme adımına dönülmüyordu. Fark edildi, `redirect` olarak birleştirildi.
  Ayrıca siparişe kargo adı yerine kargo kimliği (`standart`) yazıldığı görüldü ve düzeltildi.

## 11 · 2026-12-19 · Claude · Firestore kuralları
- **Çıktı (ilk):** `carts` ve `favorites` için `allow read, write: if isOwner(uid) && (request.resource == null || …)`.
- **Değerlendirme / düzeltme:** Okuma isteğinde `request.resource` tanımlı değildir; kural okumayı da gereksiz
  karmaşıklaştırıyordu. Okuma/silme ve oluşturma/güncelleme ayrı kurallara bölündü, boyut sınırları (`items ≤ 50`,
  `productIds ≤ 500`) yalnızca yazmada kontrol ediliyor.

## 12 · 2026-12-19 · Claude · Build / generate doğrulaması
- **Komutlar:** `npm run typecheck`, `nuxt build`, `nuxt generate` — üçü de başarılı (generate 371 rota üretti).
- **Doğrulama:** Production sunucusunda 15 sayfa Playwright ile gezildi (masaüstü + 390 px mobil): konsolda
  hydration uyarısı yok; olmayan adres gerçek **404** durum kodu döndürüyor.

## 13 · 2026-12-20 · Claude · Eski projedeki ekstraların taşınması
- **İstem:** "Eski projedeki özellikler de olsun (çark, karşılaştırma, koyu mod, testler…)."
- **Çıktı:** Vitest (86 test), koyu tema, ürün karşılaştırma, şans çarkı + kişisel kuponlar.
- **Değerlendirme:** Eski projede çark sonucu ve kupon SQLite'taydı. Yeni mimaride çark sonucunu yine **sunucu** belirliyor
  (`crypto.randomInt`). "Günde bir" kuralı Firestore transaction'ıyla, kuponun tek kullanımlık olması da
  **ön koşullu yazmayla** (`lastUpdateTime`) korunuyor. Aynı kuponla iki eşzamanlı sipariş verilemez.
- **Düzeltme:** Ajanın ilk koyu tema denemesinde logo, slider düğmesi ve görsel yer tutucuları koyu zeminde kayboldu.
  Ekran görüntüsüyle fark edildi; sabit renkler tema değişkenlerine taşındı.
- **Düzeltme:** Bileşen testlerinde `Object.assign(globalThis, vue)` Vue'nun `Text`/`Comment` dışa aktarımlarıyla
  happy-dom'un DOM sınıflarını ezdi ve tüm testler çöktü. Yalnızca kullanılan Vue API'leri global yapıldı.

## 14 · 2026-12-20 · Claude · Lighthouse ölçümü ve performans
- **İlk ölçüm (mobil):** performans 40–50. Sebepler: Firebase SDK ilk pakette (841 KB JS), her ikon için satır içi
  SVG (ana sayfada 807 SVG, 190 KB HTML), 25 ayrı CSS dosyası, sıkıştırılmamış HTML.
- **Yapılanlar:** Firebase dinamik `import()` ile tembel yükleniyor (ilk JS 256 KB). SVG sprite + `<use>` kullanılıyor,
  salt okunur yıldızlar metinle çiziliyor. Tek CSS dosyası, Firebase parçalarına prefetch yok, statik dosyalar ve SSR
  HTML brotli/gzip ile sıkıştırılıyor.
- **Sonuç:** Masaüstü performans 98–99, mobil (yavaş 4G benzetimi) 71–78, statik sayfalar 92. Erişilebilirlik 96–100,
  en iyi uygulamalar 100, SEO 100 (arama sayfası bilerek `noindex`).
- **Yakalanan hata:** HTML sıkıştırma eklentisi, Nuxt'un hata sayfasını ürettiği iç isteği (`/__nuxt_error`) de
  sıkıştırınca 404 sayfası açılmaz hâle geldi (tarayıcı bekleyip kaldı). Playwright testinde fark edildi, iç istek hariç tutuldu.

## 15 · 2026-12-20 · Claude · Erişilebilirlik ve marka rengi
- **Bulgu:** Trendyol turuncusu (#f27a1a) beyaz zeminde metin olarak 2,77:1 kontrast veriyor (WCAG AA için 4,5 gerekir).
- **Karar (benim):** Marka turuncusu dolgu, kenar ve düğmelerde kalsın. Metinde koyu turuncu (#b04f05, 5,3:1) kullanılsın.
  Turuncu düğme üstündeki beyaz yazı Trendyol'daki gibi bırakıldı; bilinen ve gerekçeli tek kontrast uyarısı bu.

## 16 · 2026-12-19 · Claude · Gerçek Firebase ile ilk deneme: "yapılandırılmadı" uyarısı
- **Belirti:** `.env` doğru doldurulmuş olmasına rağmen kayıt sayfası "Firebase yapılandırılmadı" diyordu.
- **İnceleme:** Yapılandırma tarayıcıya doğru geliyordu. Hata yutulan bir istisnadaymış:
  `Component auth has not been registered yet`. `firebase-admin`, `@firebase/app` paketinin daha yeni bir sürümünü
  (0.16.8) `node_modules`'un en üstüne çıkarmış. `firebase` paketi ise kendi içinde 0.16.2'yi tutuyordu.
  `firebase/app` bir kopyayı, `firebase/auth` öbürünü kullanınca Auth bileşeni uygulamaya hiç kaydolmuyordu.
- **Düzeltme:** `package.json` → `overrides` ile `@firebase/*` çekirdek paketleri tek sürüme sabitlendi.
  Hata artık konsola da yazılıyor (sessizce "yapılandırılmadı"ya dönmüyor).
- **Ders:** Emülatörsüz geliştirilen akışlar gerçek servisle hiç çalıştırılmamıştı; testlerin hepsi geçse de
  bu hata ancak gerçek yapılandırmayla ortaya çıktı.

## 17 · 2026-12-19 · Claude · API'ye tek kökenden erişim (proxy)
- **Belirti:** Uçtan uca testte tarayıcı `localhost:3001`'e yapılan sepet fiyatı isteğini engelledi
  ("Sepet fiyatları alınamadı"). Sayfa 3000'de, API 3001'de olduğu için her istek ayrı kökene gidiyordu.
- **Düzeltme:** `routeRules` içinde `'/api/**': { proxy: … }`. Artık tarayıcı ve SSR `/api/...` adresini çağırıyor,
  Nuxt isteği Express'e aktarıyor. `Authorization` başlığı da aktarılıyor (curl ile doğrulandı).
  Tek köken olduğu için CORS ayarına gerek kalmıyor, yayına alırken tek adres yeterli.

## 18 · 2026-12-19 · Claude · Uçtan uca test (gerçek Firebase, Mert'in bilgisayarı)
- **Denenen akış:** üye ol → sepete ekle (varyantlı) → adres ekle → kargo seç → kartla öde → sipariş onayı →
  yorum yaz (yalnız alan yazabiliyor) → siparişi iptal et → çark çevir → çark kuponuyla yeni sipariş →
  "Kuponlarım"da kuponun "Kullanıldı" görünmesi → favoriler → çıkış → yanlış şifre ("E-posta veya şifre hatalı") → giriş.
  Hepsi gerçek Firestore ve Firebase Auth ile çalıştı.
- **Bulunan ve düzeltilen hatalar:**
  1. Yorum bölümünde ürün puanı **0** görünüyordu. Bileşende formun puanı için açılan `rating` değişkeni, aynı adlı
     prop'u (ürünün ortalaması) şablonda gölgeliyordu. Değişkenin adı `myRating` yapıldı.
  2. Sipariş ayrıntısında varyantlar boşluksuz yazılıyordu ("Renk: SiyahBeden: M").
  3. Ürün sayfası "Kargo Bedava" derken sepet kargo ücreti alıyordu. Artık sepetteki tüm ürünler kargo bedavaysa
     standart kargo ücretsiz (birim testi eklendi).
  4. `routeRules` içindeki `proxy` alanı Nuxt 3 tip tanımında yok; tip denetimi bunu yakaladı.
