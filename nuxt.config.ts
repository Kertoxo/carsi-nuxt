// Nuxt yapılandırması: render modları (routeRules), ortam değişkenleri ve modüller.
// Render dağılımının gerekçeleri README.md > "Render stratejisi" bölümündedir.

const SSG = { prerender: true } as const
const CSR = { ssr: false } as const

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
      apiBase: 'http://localhost:3001/api',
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

  routeRules: {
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
