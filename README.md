# Çarşı — Nuxt 3 + TypeScript e-ticaret sitesi

Web Programlama dersi dönem projesi. **Hedef site: [Trendyol](https://www.trendyol.com)**. Sayfa düzeni, akışlar ve turuncu
görsel dil Trendyol'a benzetildi.

**Neden Trendyol:** Türkiye'nin en çok kullanılan pazaryeri. Gereksinimdeki her sayfa türünün (kategori, marka/mağaza, kampanya,
çok adımlı ödeme, hesap alt sayfaları, yardım) gerçek bir karşılığı var. Kampanya geri sayımı, şans çarkı, kupon ve
"kargo bedava" gibi kuralları da sunucu tarafında fiyat hesaplamayı ve güvenliği göstermek için iyi örnekler. Logo ("çarşı."), ürün adları, markalar ve metinler projeye özgüdür. Trendyol'a ait logo,
fotoğraf ya da metin kullanılmadı, siteden veri kazınmadı.

| | |
|---|---|
| Öğrenci | Mert Ali Akpınar (bireysel) |
| Yığın | Nuxt 3 · Vue 3 Composition API (`<script setup lang="ts">`) · TypeScript strict · Pinia |
| Yerel API | Express 5 + JSON dosyaları (RAM'de) — `server-api/` |
| Kullanıcı verisi | Firebase Authentication + Cloud Firestore |
| Test | Vitest (unit + api + components) |

---

## 1. Kurulum ve çalıştırma

Gereken: **Node 22+**, npm.

```bash
npm install
cp .env.example .env          # Windows: copy .env.example .env  → değerleri doldur (aşağıya bakın)
npm run dev:all               # Express API (3001) + Nuxt (3000) birlikte
```

Ayrı ayrı çalıştırmak için: `npm run api` (http://localhost:3001/api) ve `npm run dev` (http://localhost:3000).

| Komut | Ne yapar |
|---|---|
| `npm run typecheck` | Nuxt + Vue tip denetimi (`vue-tsc`) |
| `npm run api:typecheck` | Express API tip denetimi |
| `npm test` | Tüm Vitest testleri (87 test) |
| `npm run seed` | Firebase'e örnek kullanıcı, adres ve sipariş yazar |
| `npm run build` | SSR üretim derlemesi → `node .output/server/index.mjs` (**önce `npm run api` ile API'yi açın**, statik sayfalar build sırasında üretilir) |
| `npm run generate` | Statik çıktı → `.output/public` (**API çalışıyor olmalı**, katalog verisi build sırasında çekilir) |

### Örnek kullanıcı ve sipariş (Firebase)

```bash
npm run seed      # demo@carsi.test kullanıcısı + profil + adres + 2 örnek sipariş
```

Şifre `SEED_PASSWORD` ortam değişkeniyle verilir. Verilmezse betikteki demo şifre kullanılır, kendi projende değiştir.
Betik siparişlerin fiyatını gerçek siparişle aynı teklif motoruyla hesaplar.

### Firebase (.env)

Gizli anahtarlar repoda yok. `.env.example` dosyasındaki alanlar doldurulur:

- `NUXT_PUBLIC_FIREBASE_*`: Firebase Console → Proje ayarları → Web uygulaması yapılandırması. Bu alanlar tarayıcıya açıktır, güvenlik Firestore kurallarıyla sağlanır.
- `FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY`: Hizmet hesabı anahtarı. **Gizlidir**, yalnızca Express kullanır. Sipariş, yorum, çark ve kupon yazımları bunu kullanır.
- Kurallar ve indeksler: `firebase deploy --only firestore` (`firestore.rules`, `firestore.indexes.json`).
- Emülatörle çalışma: `firebase emulators:start`, ardından `.env` içinde `NUXT_PUBLIC_FIREBASE_EMULATOR=true` ve `FIRESTORE_EMULATOR_HOST` / `FIREBASE_AUTH_EMULATOR_HOST` satırları açılır.

Firebase tanımlı değilse site yine açılır: katalog, arama, sepet (misafir, tarayıcıda) ve karşılaştırma çalışır. Giriş, sipariş ve yorum
özellikleri bunu belirten bir uyarı gösterir. Express de bu durumda sipariş uçlarından `503 CONFIG` döndürür.

---

## 2. Klasör yapısı

```
app.vue  error.vue  nuxt.config.ts        kök bileşen, 404/genel hata sayfası, routeRules
pages/                                    34 sayfa dosyası (dosya tabanlı yönlendirme)
layouts/        default · auth · checkout · account · static
components/
  atoms/        17  Button, Input, Icon, Img, Price, Rating, Badge, Switch…   (en küçük parçalar)
  molecules/    24  FormField, SearchBar, Pagination, Dialog, Drawer, OrderCard…
  organisms/    30  Header, ProductCard, FilterSidebar, CheckoutSummary, PaymentForm, SpinWheel…
composables/    13  useApi, useProducts, useListingQuery, useFormValidation, useCart, useTheme…
stores/          8  ui, auth, cart, favorites, catalog, account, checkout, compare   (Pinia)
middleware/      3  auth, guest, cart-not-empty
plugins/            firebase.client.ts, session.client.ts
types/              catalog.ts, api.ts, user.ts, ui.ts   (60+ tip/arayüz)
utils/              format.ts, validators.ts            (saf fonksiyonlar, otomatik import)
server-api/
  data/             products.json (122), categories (11), brands (31), campaigns, coupons, wheel…
  src/routes/       catalog, orders, reviews, support, wheel   (26 uç)
  src/lib/          pricing, quote, search, catalog, params, wheel, errors
tests/              unit/ · api/ · components/
firestore.rules  firestore.indexes.json  firebase.json
AGENTS.md  AI-LOG.md
```

**Atomic Design kuralı:** Pinia store'ları ve store kullanan composable'lar **yalnızca `pages/` ve `layouts/` içinde** kullanılır.
Atom, molecule ve organism'ler props alır, emit eder; dışarıdan veri çekmez. Sayfa ve layout'lar "controller" görevi görür.
Bunun kanıtı: `grep -rn "Store()" components/` boş döner.

---

## 3. Sayfa → render modu

`nuxt.config.ts` → `routeRules`

| Mod | Sayfa | Adres | Neden |
|---|---|---|---|
| **SSR** | Ana sayfa | `/` | SEO, kampanyalar sık değişir |
| SSR | Kategori listeleme | `/kategori/[slug]` | SEO; filtre/sıralama URL'de |
| SSR | Ürün detayı | `/urun/[slug]-p-[id]` | SEO, JSON-LD, kanonik adres |
| SSR | Arama sonuçları | `/arama?q=` | Paylaşılabilir arama |
| SSR | Marka / mağaza | `/marka/[slug]` | SEO |
| SSR | Kampanyalar | `/kampanyalar` | Güncel kampanya durumu |
| SSR | Kampanya detayı | `/kampanya/[slug]` | SEO, geri sayım |
| SSR | Ürün karşılaştırma | `/karsilastir?urunler=` | Paylaşılabilir bağlantı |
| **SSG** | Hakkımızda | `/hakkimizda` | Nadiren değişir |
| SSG | Yardım / SSS | `/yardim` | Nadiren değişir, FAQ JSON-LD |
| SSG | İletişim | `/iletisim` | İskelet statik, form tarayıcıda |
| SSG | Gizlilik politikası | `/gizlilik-politikasi` | Yasal metin |
| SSG | İade koşulları | `/iade-kosullari` | Yasal metin |
| SSG | Kullanım koşulları | `/kullanim-kosullari` | Yasal metin |
| **CSR** | Sepet | `/sepet` | Kişiye özel, SEO gerekmez |
| CSR | Ödeme (iç içe) | `/odeme/adres` → `/odeme/kargo` → `/odeme/odeme` | Giriş zorunlu |
| CSR | Sipariş onayı | `/siparis-onay/[id]` | Kişiye özel |
| CSR | Hesabım (iç içe) | `/hesabim`, `/siparislerim`, `/siparislerim/[id]`, `/adreslerim`, `/favorilerim`, `/degerlendirmelerim`, `/kuponlarim` | Kişiye özel |
| CSR | Giriş / Üye ol / Şifremi unuttum | `/giris`, `/kayit`, `/sifremi-unuttum` | Firebase Auth tarayıcıda |
| CSR | Şans çarkı | `/cark` | Kişiye özel hak |
| — | 404 / hata | `error.vue`, `[...slug].vue` | SSR'da gerçek 404 kodu |

Sayılar: SSR 8, SSG 6, CSR 7 grup. Asgari şart SSR 6 / SSG 4 / CSR 2.

Veri çekme yalnızca `useFetch` / `useAsyncData` + `$fetch` ile yapılır, projede `fetch()` yoktur. Her sayfada `useSeoMeta` bulunur.

---

## 4. Sayfa listesi

| # | Sayfa | Öne çıkanlar |
|---|---|---|
| 1 | Ana sayfa | Slider, kategori balonları, kampanya kartları (geri sayım), flaş/çok satan rafları, markalar, son gezilenler |
| 2 | Kategori | Alt kategori çipleri, marka/fiyat/puan/kargo/stok filtreleri, 6 sıralama, sayfalama, mobil filtre çekmecesi |
| 3 | Arama | Türkçe karakter duyarsız arama, "Bunu mu demek istediniz?", öneri kutusu (ürün/kategori/marka) |
| 4 | Ürün detayı | Galeri, varyant seçimi, adet, kampanya geri sayımı, satıcı, sekmeler, yorumlar (yalnız satın alan yazar), benzerler |
| 5 | Marka | Mağaza başlığı (puan, takipçi), markanın ürünleri |
| 6 | Kampanyalar | Aktif ve yaklaşan kampanyalar |
| 7 | Kampanya detayı | Kapsadığı ürünler, geri sayım |
| 8 | Sepet | Sunucu fiyat teklifi, kupon, kargo bedava çubuğu, tükenen ürün uyarısı |
| 9–11 | Ödeme | Adres seçimi/ekleme → kargo seçimi → kart formu (Luhn, SKT, CVC, taksit) |
| 12 | Sipariş onayı | Durum çizgisi, sipariş özeti |
| 13 | Giriş | Giriş sonrası `?redirect=` adrese dönüş (açık yönlendirme engelli) |
| 14 | Üye ol | Şifre gücü göstergesi, sözleşme onayı |
| 15 | Şifremi unuttum | Hesap var/yok bilgisi sızdırılmaz |
| 16 | Kullanıcı bilgilerim | Profil formu, şifre yenileme bağlantısı |
| 17–18 | Siparişlerim | Durum sekmeleri, arama; detay + iptal (yalnız "Hazırlanıyor") |
| 19 | Adreslerim | Ekle / düzenle (modal) / sil (onaylı), varsayılan adres |
| 20 | Favorilerim | Firestore'daki kimlikler → API'den ürünler |
| 21 | Değerlendirmelerim | Kendi yorumları, silme |
| 22 | Kuponlarım | Çark kuponları (geçerli / kullanıldı / süresi doldu) + genel kuponlar |
| 23 | Karşılaştırma | 4 ürüne kadar, yalnızca farkları göster, en uygun fiyat rozeti |
| 24 | Şans çarkı | Günde bir çevirme, olasılık tablosu, kişisel kupon |
| 25–30 | Kurumsal (SSG) | Hakkımızda, SSS (akordeon + arama), İletişim (doğrulamalı form), Gizlilik, İade, Kullanım |
| 31 | 404 / hata | Arama kutusu, ana sayfaya dönüş |

**Pencereler ve çekmeceler:** mini sepet çekmecesi, mobil menü, mobil filtre, adres ekle/düzenle modalı, giriş modalı,
hızlı bakış (quick view), bildirim (toast), sipariş iptal onayı, çark sonucu, karşılaştırma çubuğu.

**Doğrulamalı formlar (8):** giriş, üye ol, şifremi unuttum, profil, adres, kart, iletişim, yorum.

**Kırılımlar:** ≤ 560 px, ≤ 640 px, ≤ 760 px, ≤ 860/900 px, ≤ 1023 px (telefon, büyük telefon, küçük tablet, tablet, küçük masaüstü).

**Sayfa geçişleri:** Rotalar arasında kısa bir soluklaşma geçişi var (`app.pageTransition`). Hareketi azaltma tercihi açık olan kullanıcılarda kapalı.

**Koyu tema:** başlıktaki düğmeyle açılır. Tercih çerezde saklanır ve sunucu da aynı temayla render eder, sayfa yüklenirken yanıp sönmez.

---

## 5. Express API uçları

Taban adres: `http://localhost:3001/api`. Site bu uçlara kendi kökeninden `/api/**` olarak erişir; Nuxt `routeRules` vekili istekleri Express'e aktarır, bu yüzden CORS'a gerek kalmaz. Yanıt biçimi `{ data }`, hata biçimi `{ error: { code, message, details? } }`.

| # | Uç | Açıklama |
|---|---|---|
| 1 | `GET /health` | Durum |
| 2 | `GET /home` | Ana sayfa blokları |
| 3 | `GET /products` | **Filtre** (kategori, alt kategori, marka, fiyat, puan, kargo, stok, kampanya, q) + **sıralama** (6) + **sayfalama** + facet sayıları |
| 4 | `GET /products/:id` | Ürün detayı (kampanyalı fiyat) |
| 5 | `GET /products/:id/similar` | Benzer ürünler |
| 6 | `GET /products-by-ids?ids=` | Favoriler, son gezilenler, karşılaştırma |
| 7 | `GET /search` | **Arama + filtre + sıralama + sayfalama**, yazım düzeltme |
| 8 | `GET /search/suggest?q=` | Öneri kutusu |
| 9–10 | `GET /categories`, `/categories/:slug` | Kategoriler |
| 11–12 | `GET /brands`, `/brands/:slug` | Markalar |
| 13–14 | `GET /campaigns`, `/campaigns/:slug` | Kampanyalar (durumlu) |
| 15 | `GET /banners` | Slider |
| 16 | `GET /shipping-options` | Kargo seçenekleri |
| 17–18 | `GET /pages/:slug`, `GET /faq` | Statik içerik |
| 19 | `POST /cart/quote` | Sepet fiyat teklifi (fiyat, kampanya, kupon, kargo **sunucuda**) |
| 20 | `POST /orders` 🔒 | Sipariş: fiyat yeniden hesaplanır, `expectedTotal` tutmazsa 409, stok düşülür, Firestore'a yazılır |
| 21 | `POST /orders/:id/cancel` 🔒 | İptal (transaction) |
| 22–23 | `GET /reviews/eligibility`, `POST /reviews` 🔒 | Yalnızca satın alan yorum yazar |
| 24 | `POST /contact` | İletişim formu (sunucu doğrulaması) |
| 25–26 | `GET /wheel`, `POST /wheel/spin` 🔒 | Şans çarkı |

🔒 = `Authorization: Bearer <Firebase ID token>` gerekir.

## 6. Firestore koleksiyonları

| Koleksiyon | Yazan | Okuyan |
|---|---|---|
| `users/{uid}` (+ `addresses` alt koleksiyonu) | Sahibi | Sahibi |
| `carts/{uid}` | Sahibi | Sahibi |
| `favorites/{uid}` | Sahibi | Sahibi |
| `orders/{id}` | **Yalnızca Express** | Sahibi |
| `reviews/{uid_productId}` | **Yalnızca Express** (silme: sahibi) | Herkes |
| `coupons/{kod}` (çark) | **Yalnızca Express** | Sahibi |
| `wheelSpins/{uid}` | **Yalnızca Express** | Sahibi |

## 7. Güvenlik özeti

- Fiyat, kampanya, kupon, kargo ve toplam **sunucuda** hesaplanır. İstemcinin gönderdiği fiyat yok sayılır (testle doğrulandı).
- Kart numarası hiçbir yerde saklanmaz, sunucuya yalnızca son 4 hane gider.
- Firestore kuralları: herkes yalnızca kendi verisine erişir. Sipariş, yorum ve kupon istemciden yazılamaz.
- Çark sonucu sunucuda `crypto.randomInt` ile belirlenir. "Günde bir" kuralı transaction ile korunur.
- Kişisel kupon ön koşullu yazmayla tek kullanımlıktır, aynı kupon iki eşzamanlı siparişte kullanılamaz.
- Giriş sonrası yönlendirme yalnızca site içi yollara yapılır (`//evil.com` engellenir).
- Kullanıcı metinleri `{{ }}` ile basılır, kullanıcı girdisinde `v-html` kullanılmaz.
- Olmayan kupon ile süresi dolmuş kupon aynı mesajı alır, böylece kupon listesi dışarı sızmaz.

## 8. Testler

```bash
npm test     # 87 test
```

| Proje | Kapsam |
|---|---|
| `unit` | Kampanya motoru, sepet teklifi, kuponlar (ilk sipariş, alt limit, süre, kişisel), arama (Türkçe katlama, yazım düzeltme), listeleme, çark olasılıkları, İstanbul gün sınırı, biçimlendirme, form kuralları (Luhn, SKT…) |
| `api` | Express uçları gerçek portta: filtre/sıralama/sayfalama, hata kodları, istemci fiyatının yok sayılması, yetkisiz sipariş/yorum/çark |
| `components` | Atom/molecule/organism bileşenleri (happy-dom). Giriş formu store'suz "kapalı kutu" olarak test edilir |

## 9. Lighthouse (üretim derlemesi, yerel)

| Sayfa | Performans (masaüstü) | Performans (mobil, yavaş 4G) | Erişilebilirlik | En iyi uygulamalar | SEO |
|---|---|---|---|---|---|
| Ana sayfa | 99 | 71 | 96 | 100 | 100 |
| Ürün detayı | 98 | 78 | 96 | 100 | 100 |
| Kategori | 98 | 77 | 96 | 100 | 100 |
| Hakkımızda (SSG) | — | 92 | 100 | 100 | 100 |

Ürün görselleri ölçümde engellendi, çünkü dış kaynak (Unsplash). Erişilebilirlikteki tek uyarı, marka turuncusu düğme üstündeki
beyaz yazının kontrastı. Bu bilinçli bir tercih, `AI-LOG.md` 15. kayıtta gerekçesi var.

## 10. Bilinen eksikler

- Ürün fotoğrafları Unsplash bağlantısıdır. İnternet yoksa yer tutucu görünür.
- Ödeme gerçek değildir (demo). Kart doğrulaması yalnızca biçim ve Luhn kontrolüdür.
- Stok RAM'dedir. API yeniden başlatılınca JSON'daki başlangıç değerlerine döner (gereksinim gereği veritabanı yok).
- Firebase akışları (giriş, sipariş, yorum, çark) ancak `.env` doldurulunca çalışır. Bu ortamda emülatör indirilemediği için uçtan uca test bu adımdan sonra yapılır.
- Sipariş durumu otomatik ilerlemez (kargoya verildi / teslim edildi). Yönetim paneli bu sürümde yok.
- Yayına alma (deploy) yapılmadı.

## 11. Proje geçmişi

Proje önce Vite + Vue 3 (JavaScript) ön yüz, Express + SQLite arka uç olarak geliştirildi. Bu sürüm ayrı bir git deposunda
değildi; çalışma yapay zekâ ajanıyla yapılan oturumlarda ve yerel klasörde yürüdü. Öğretim üyesi gereksinimleri
Nuxt 3 + TypeScript + Pinia + Firebase + Atomic Design olarak güncelleyince proje bu depoda **sıfırdan** kuruldu. Commit'lerin
kısa bir döneme yoğunlaşmasının sebebi bu. Önceki sürümün özellikleri (şans çarkı, karşılaştırma, koyu tema, testler) yeni
mimariye taşındı (bkz. `AI-LOG.md`).

## 12. Teslim notu

Depo herkese açıktır (public): https://github.com/Kertoxo/carsi-nuxt. Gizli anahtarlar depoda ve geçmişinde yoktur, `.env` dosyası paylaşılmaz.

## 13. Yapay zekâ kullanımı

Bu proje Claude (Anthropic) kodlama ajanıyla geliştirildi. Ajan kuralları `AGENTS.md` dosyasında, önemli istemler, hatalar ve
düzeltmeler `AI-LOG.md` dosyasındadır. Gizli anahtarlar ajana verilmedi.
