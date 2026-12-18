import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Button from '../../components/atoms/Button.vue'
import Rating from '../../components/atoms/Rating.vue'
import Price from '../../components/atoms/Price.vue'
import Input from '../../components/atoms/Input.vue'

describe('AtomsButton', () => {
  it('to verilirse bağlantı, verilmezse button', () => {
    expect(mount(Button, { props: { to: '/sepet' }, slots: { default: 'Sepet' } }).findComponent(RouterLinkStub).exists()).toBe(true)
    const b = mount(Button, { slots: { default: 'Ekle' } })
    expect(b.element.tagName).toBe('BUTTON')
    expect(b.attributes('type')).toBe('button')
  })
  it('yükleniyorken tıklanamaz', () => {
    const b = mount(Button, { props: { loading: true }, slots: { default: 'Kaydet' } })
    expect(b.attributes('disabled')).toBeDefined()
  })
})

describe('AtomsRating', () => {
  it('etkileşimli modda tıklanan yıldızı emit eder', async () => {
    const r = mount(Rating, { props: { value: 0, interactive: true } })
    const stars = r.findAll('button')
    expect(stars).toHaveLength(5)
    await stars[3]!.trigger('click')
    expect(r.emitted('select')?.[0]).toEqual([4])
  })
  it('salt okunur modda buton yok', () => {
    expect(mount(Rating, { props: { value: 3.5 } }).findAll('button')).toHaveLength(0)
  })
})

describe('AtomsPrice', () => {
  it('Türk lirası biçiminde yazar', () => {
    expect(mount(Price, { props: { value: 1299.9 } }).text()).toContain('1.299,90 TL')
  })
})

describe('AtomsInput', () => {
  it('v-model güncellenir', async () => {
    const i = mount(Input, { props: { modelValue: '', 'onUpdate:modelValue': (v: string) => i.setProps({ modelValue: v }) } })
    await i.find('input').setValue('kahve')
    expect(i.props('modelValue')).toBe('kahve')
  })
})
