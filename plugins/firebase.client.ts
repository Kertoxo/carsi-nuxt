// Firebase istemci eklentisi (yalnızca tarayıcıda). Yapılandırma .env -> runtimeConfig.public.firebase'den gelir;
// SDK burada YÜKLENMEZ, ilk ihtiyaçta services/firebase.ts dinamik olarak indirir (ilk açılış hızlı kalsın).
import { configureFirebase } from '~/services/firebase'

export default defineNuxtPlugin({
  name: 'firebase',
  setup() {
    const config = useRuntimeConfig().public
    configureFirebase(config.firebase, !!config.firebaseEmulator)
    if (!config.firebase.apiKey) console.warn('[firebase] .env içinde NUXT_PUBLIC_FIREBASE_* tanımlı değil — giriş, sepet senkronu ve siparişler devre dışı.')
  }
})
