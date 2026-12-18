import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import QuantitySelector from '../../components/molecules/QuantitySelector.vue'
import Pagination from '../../components/molecules/Pagination.vue'
import CouponInput from '../../components/molecules/CouponInput.vue'
import LoginForm from '../../components/organisms/LoginForm.vue'

describe('MoleculesQuantitySelector', () => {
  it('sınırlarda düğmeler pasif, değer aralıkta kalır', async () => {
    const q = mount(QuantitySelector, { props: { modelValue: 1, max: 3 } })
    const [minus, plus] = q.findAll('button')
    expect(minus!.attributes('disabled')).toBeDefined()
    await plus!.trigger('click')
    expect(q.emitted('update:modelValue')?.[0]).toEqual([2])
    await q.setProps({ modelValue: 3 })
    expect(q.findAll('button')[1]!.attributes('disabled')).toBeDefined()
  })
})

describe('MoleculesPagination', () => {
  it('sayfa değişimini emit eder, ilk sayfada geri pasif', async () => {
    const p = mount(Pagination, { props: { page: 1, totalPages: 5 } })
    expect(p.find('[aria-label="Önceki sayfa"]').attributes('disabled')).toBeDefined()
    await p.find('[aria-label="Sonraki sayfa"]').trigger('click')
    expect(p.emitted('change')?.[0]).toEqual([2])
    expect(p.find('[aria-current="page"]').text()).toBe('1')
  })
})

describe('MoleculesCouponInput', () => {
  it('boş kodla emit etmez, dolu kodu kırparak emit eder', async () => {
    const c = mount(CouponInput)
    await c.find('.ci__toggle').trigger('click')
    await c.find('form').trigger('submit')
    expect(c.emitted('apply')).toBeUndefined()
    await c.find('input').setValue('  efsane50 ')
    await c.find('form').trigger('submit')
    expect(c.emitted('apply')?.[0]).toEqual(['efsane50'])
  })
  it('uygulanmış kupon gösterilir ve kaldırılabilir', async () => {
    const c = mount(CouponInput, { props: { applied: 'EFSANE50' } })
    expect(c.text()).toContain('EFSANE50')
    await c.find('button').trigger('click')
    expect(c.emitted('remove')).toHaveLength(1)
  })
})

describe('OrganismsLoginForm (store kullanmayan kapalı kutu)', () => {
  it('geçersiz e-postada göndermez ve hata gösterir', async () => {
    const f = mount(LoginForm, { props: { loading: false, error: null } })
    await f.find('#login-email').setValue('mert@')
    await f.find('#login-password').setValue('x')
    await f.find('form').trigger('submit')
    expect(f.emitted('submit')).toBeUndefined()
    expect(f.text()).toContain('Geçerli bir e-posta adresi girin')
  })
  it('geçerli formda değerleri emit eder', async () => {
    const f = mount(LoginForm, { props: { loading: false, error: null } })
    await f.find('#login-email').setValue('mert@ornek.com')
    await f.find('#login-password').setValue('gizli123')
    await f.find('form').trigger('submit')
    expect(f.emitted('submit')?.[0]).toEqual([{ email: 'mert@ornek.com', password: 'gizli123' }])
  })
})
