// Nuxt'un otomatik importlarını (vue API'leri, utils, composables) ve bileşen öneklerini test ortamında taklit eder.
import { config, RouterLinkStub } from '@vue/test-utils'
import * as vue from 'vue'
import type { Component } from 'vue'
import * as format from '../../utils/format'
import * as validators from '../../utils/validators'
import { useFormValidation } from '../../composables/useFormValidation'

// Yalnızca bileşenlerin kullandığı Vue API'leri (vue'nun Text/Comment gibi dışa aktarımları DOM sınıflarını ezmesin)
const VUE_APIS = ['ref', 'shallowRef', 'computed', 'reactive', 'watch', 'watchEffect', 'nextTick', 'toRef', 'toRefs', 'onMounted', 'onBeforeUnmount', 'onUnmounted', 'useId', 'useSlots', 'useAttrs', 'useTemplateRef', 'resolveComponent', 'h', 'defineComponent'] as const
for (const k of VUE_APIS) Object.assign(globalThis, { [k]: vue[k] })
Object.assign(globalThis, format, validators, { useFormValidation })

// components/atoms/Button.vue -> AtomsButton (Nuxt'taki pathPrefix davranışı)
const modules = import.meta.glob<{ default: Component }>('../../components/{atoms,molecules,organisms}/*.vue', { eager: true })
const components: Record<string, Component> = {}
for (const [path, mod] of Object.entries(modules)) {
  const m = /components\/(\w+)\/(\w+)\.vue$/.exec(path)
  if (m) components[`${m[1]!.charAt(0).toUpperCase()}${m[1]!.slice(1)}${m[2]}`] = mod.default
}
config.global.components = { ...components, NuxtLink: RouterLinkStub, ClientOnly: { template: '<slot />' } }
config.global.stubs = { Teleport: true }
// Şablonlarda kullanılan utils (Nuxt bunları şablona da otomatik ekler)
config.global.mocks = { ...format, ...validators }
