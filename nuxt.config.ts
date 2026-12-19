// Nuxt yapılandırması: render modları (routeRules), ortam değişkenleri ve modüller.
// Render dağılımının gerekçeleri README.md > "Render stratejisi" bölümündedir.

const SSG = { prerender: true } as const
const CSR = { ssr: false } as const
// Express API'ye vekil. Nuxt 3'te routeRules tipi `proxy` alanını tanımadığı için ayrı nesne
// (cache: false ortak alan olduğu için tip denetimi geçer; API yanıtları zaten önbelleğe alınmamalı)
const API_PROXY = { proxy: `${process.env.API_ORIGIN ?? 'http://localhost:3001'}/api/**`, cache: false } as const

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },

  modules: ['@pinia/nuxt'],

  typescript: {
    strict: true,
    typeCheck: false // `npm run typecheck` ile ayrıca kontrol edilir (build'i yavaşlatmasın)
  },

  css: [
    '@fontsource/source-sans-3/400.css',
    '@fontsource/source-sans-3/600.css',
    '@fontsource/source-sans-3/700.css',
    '~/assets/css/main.css'
  ],

  // Bileşenler klasör adıyla öneklenir: components/atoms/Button.vue -> <AtomsButton>
  components: [{ path: '~/components', pathPrefix: true }],

  // Pinia store'ları stores/ klasöründen otomatik içe aktarılır
  pinia: { storesDirs: ['./stores/**'] },

  runtimeConfig: {
    public: {
      // Express katalog API'si (server-api/). Tarayıcı ve SSR aynı adresi kullanır.
      // Tarayıcı ve SSR aynı kökenden çağırır: /api/** Nuxt tarafından Express'e (API_ORIGIN) aktarılır.
      // Böylece CORS gerekmez ve site tek adresten çalışır.
      apiBase: '/api',
      // Kanonik bağlantılar ve paylaşım için sitenin tam adresi (NUXT_PUBLIC_SITE_URL)
      siteUrl: 'http://localhost:3000',
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: ''
      },
      // true ise Firebase emülatörlerine bağlanılır (yerel geliştirme/test)
      firebaseEmulator: false
    }
  },

  app: {
    // Sayfa geçişi (gereksinim: Vue Router sayfa geçişleri) — CSS: assets/css/main.css
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'tr' },
      titleTemplate: '%s | Çarşı',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#f27a1a' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  },

  vite: {
    // Tüm bileşen stilleri tek CSS dosyasında (ilk açılışta 25 küçük, render'ı engelleyen istek yerine 1)
    build: { cssCodeSplit: false }
  },

  hooks: {
    // Statik dosyaların gzip/brotli kopyaları üretilir (üretimde metin sıkıştırma).
    // Nuxt 3'te `nitro` alanının tipleri çözülemediği için ayar bu kancayla veriliyor.
    'nitro:config': (config) => { Object.assign(config, { compressPublicAssets: true }) },
    // Firebase SDK parçaları (~700 KB) ilk açılışta önden indirilmesin: yalnızca giriş/sepet senkronu gerektiğinde yüklenir
    'build:manifest': (manifest) => {
      for (const [id, chunk] of Object.entries(manifest)) {
        if (/firebase|@firebase/.test(id)) { chunk.prefetch = false; chunk.preload = false }
      }
    }
  },

  routeRules: {
    // Express API'ye vekil (proxy): /api/products → http://localhost:3001/api/products
    '/api/**': API_PROXY,

    // --- SSR: SEO gerekli, içerik sık değişir ---
    '/': {},
    '/kategori/**': {},
    '/urun/**': {},
    '/arama': {},
    '/marka/**': {},
    '/karsilastir': {},
    '/kampanyalar': {},
    '/kampanya/**': {},

    // --- SSG: build sırasında statik HTML (nadiren değişir) ---
    '/hakkimizda': SSG,
    '/yardim': SSG,
    '/iletisim': SSG,
    '/gizlilik-politikasi': SSG,
    '/iade-kosullari': SSG,
    '/kullanim-kosullari': SSG,

    // --- CSR: kullanıcıya özel, giriş gerektirir, SEO gerekmez ---
    '/sepet': CSR,
    '/cark': CSR,
    '/odeme/**': CSR,
    '/siparis-onay/**': CSR,
    '/hesabim/**': CSR,
    '/giris': CSR,
    '/kayit': CSR,
    '/sifremi-unuttum': CSR
  }
})
