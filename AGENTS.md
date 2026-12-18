# AGENTS.md — Yapay zekâ ajanları için proje kuralları

Bu dosya, bu depoda çalışan her kodlama ajanının (Claude, Cursor, Copilot, Codex…) uyması gereken kuralları tanımlar.
Kurallar dersin gereksinim belgesinden ve öğretim üyesinin derste söylediklerinden çıkarılmıştır.
Bir kural ile ajanın kendi tercihi çatışırsa **bu dosya kazanır**.

## 1. Proje

- **Ne:** Trendyol'un ön yüzüne birebir benzeyen e-ticaret ön yüz klonu (eğitim amaçlı). Marka adı **Çarşı**.
- **Hedef site:** trendyol.com (öğretim üyesi onaylı).
- **Telif:** Trendyol logosu, ürün fotoğrafları ve metinleri kopyalanmaz. Yer tutucu / serbest lisanslı görseller ve
  örnek veriler kullanılır. Trendyol API'lerine istek atılmaz (scraping yasak).

## 2. Teknoloji yığını (değiştirilemez)

| Katman | Teknoloji |
|---|---|
| Çatı | Nuxt 3 (Vue 3), dosya tabanlı rota, `routeRules` ile sayfa başına render modu |
| Dil | TypeScript, `strict: true`. **Açık `any` yasak.** |
| Bileşen | `<script setup lang="ts">`, Composition API. Options API yasak. |
| Durum | Pinia (`stores/`) |
| Katalog verisi | Kendi yazdığımız **Express** API'si (`server-api/`, port 3001), veri `server-api/data/*.json` |
| Kullanıcı verisi | **Firebase** Authentication + Cloud Firestore (`plugins/firebase.client.ts`) |
| Veri çekme | `useFetch` / `useAsyncData` / `$fetch`. **Düz `fetch()` kullanma** (SSR'da sorun çıkarır). |
| Stil | Düz CSS (CSS değişkenleri `assets/css/main.css`). UI kütüphanesi yok. |

## 3. Klasör yapısı

```
components/atoms/       en küçük parçalar (Button, Input, Icon, Badge…)
components/molecules/   birkaç atomun birleşimi (SearchBar, QuantitySelector…)
components/organisms/   bağımsız arayüz bölümleri (Header, Footer, ProductGrid…)
layouts/                şablonlar (default, auth, checkout, account)
pages/                  rotalar
stores/                 Pinia store'ları
composables/            use… fonksiyonları
middleware/             rota korumaları
types/                  TÜM paylaşılan tipler (API yanıtları, store'lar, prop'lar)
utils/                  saf yardımcı fonksiyonlar (fiyat, para formatı…)
plugins/                firebase.client.ts
server-api/             Express uygulaması + data/*.json
tests/                  Vitest testleri
```

## 4. Atomic Design kuralları (puanlanır — kesinlikle uy)

1. **Pinia store'ları yalnızca `pages/` ve `layouts/` içinde kullanılır.** Hiçbir bileşen (`components/**`)
   `useXxxStore()` çağırmaz. Store'a erişen bir composable (`useCart`, `useAuth`…) da bileşende çağrılmaz.
2. **Bileşenler "kapalı kutu"dur:** veriyi **props** ile alır, olayları **emit** ile bildirir. API çağrısı yapmaz.
3. Sayfalar ve layout'lar **controller** gibi çalışır: veriyi çeker (useFetch/useAsyncData), store'u okur/değiştirir,
   organism'lere props geçer, emit'leri dinler.
4. Bağımlılık yönü yalnızca yukarı doğrudur: atom hiçbir bileşeni içe aktarmaz; molecule yalnızca atom kullanır;
   organism atom ve molecule kullanır. Atom → molecule / molecule → organism **yasak**.
5. Bileşenlerde kullanılabilecek composable'lar yalnızca **durumsuz/yardımcı** olanlardır
   (`useDebounce`, `useFormValidation`, `useClickOutside` gibi; store veya API'ye dokunmayanlar).
6. Modal ve çekmecelerin açık/kapalı durumu `ui` store'unda tutulur; layout bunu props olarak organism'e verir.

## 5. TypeScript kuralları

- Her prop `defineProps<Props>()` ile tiplenir; her emit `defineEmits<{ … }>()` ile tiplenir.
- API yanıtları `types/api.ts` içindeki `ApiResponse<T>` / `Paginated<T>` ile tiplenir.
- `as any`, `: any`, `@ts-ignore` yasak. Gerekirse `unknown` + daraltma kullan.
- Tipler `types/` altında; bileşen içinde tip tanımlamak yerine oradan içe aktar.

## 6. İsimlendirme

- Bileşen dosyaları PascalCase, katman klasörüyle otomatik öneklenir: `components/atoms/Button.vue` → `<AtomsButton>`.
- Store: `stores/cart.ts` → `useCartStore`. Composable: `composables/useCart.ts` → `useCart`.
- Rotalar Türkçe ve küçük harf (`/sepet`, `/hesabim/siparislerim`), Trendyol'un URL mantığına benzer.
- Commit mesajları Türkçe, `tür: açıklama` biçiminde (`feat: sepet çekmecesi`, `fix: …`, `docs: …`).

## 7. Güvenlik

- Fiyat, indirim ve sipariş toplamı **istemciden asla alınmaz**. Sipariş Express `POST /api/orders` ucundan geçer;
  Express fiyatı JSON katalogdan yeniden hesaplar ve siparişi `firebase-admin` ile Firestore'a yazar.
- Firestore kuralları: kullanıcı yalnızca kendi verisine erişir; `orders` koleksiyonuna istemci yazamaz.
- Gizli anahtarlar `.env` dosyasındadır; repoya ve ajan bağlamına **konmaz**. Yalnızca `.env.example` paylaşılır.
- Kullanıcı girdisi `v-html` ile basılmaz.

## 8. Yapılmaması gerekenler

- Bileşen içinde Pinia / store kullanan composable / `$fetch` çağrısı.
- Düz `fetch()`; `axios`; json-server gibi hazır sahte API araçları.
- Options API, `any`, `@ts-ignore`.
- Trendyol logosu, fotoğrafı, metni; gerçek ödeme/kargo entegrasyonu.
- Tek seferde devasa commit. Her mantıklı adım ayrı commit olur ve commit'ten önce çalıştırılıp denenir.

## 9. Doğrulama (her değişiklikten sonra)

```
npm run api        # Express (3001)
npm run dev        # Nuxt (3000)
npm run typecheck  # vue-tsc, strict
npm test           # Vitest
npm run build && npm run generate
```

Ajanın ürettiği kod çalıştırılmadan commit edilmez. Uydurma paket veya API kullanımı yakalanıp düzeltilir ve
`AI-LOG.md` dosyasına not edilir.
