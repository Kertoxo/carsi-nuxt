// Testler: npm test
//   unit:       saf fonksiyonlar (fiyat, kampanya, kupon, arama, biçimlendirme, doğrulama)
//   api:        Express uygulaması geçici bir portta açılır (Firebase gerekmez)
//   components: atom/molecule bileşenleri happy-dom'da (@vue/test-utils)
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  resolve: { alias: { '~': root, '@': root } },
  test: {
    projects: [
      { resolve: { alias: { '~': root } }, test: { name: 'unit', include: ['tests/unit/**/*.test.ts'], environment: 'node' } },
      { resolve: { alias: { '~': root } }, test: { name: 'api', include: ['tests/api/**/*.test.ts'], environment: 'node' } },
      {
        plugins: [vue()],
        resolve: { alias: { '~': root } },
        test: { name: 'components', include: ['tests/components/**/*.test.ts'], environment: 'happy-dom', setupFiles: ['tests/components/setup.ts'] }
      }
    ]
  }
})
