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
