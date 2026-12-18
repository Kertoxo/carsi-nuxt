// Basit, tipli form doğrulama: alan -> kurallar. Her alan "dokunulduktan" (blur/submit) sonra hata gösterir.
import type { FormErrors, ValidationRule } from '~/types/ui'

export function useFormValidation<K extends string>(values: Record<K, string>, rules: Partial<Record<K, ValidationRule[]>>) {
  const touched = reactive({}) as Record<K, boolean>
  const errors = computed<FormErrors<K>>(() => {
    const out: FormErrors<K> = {}
    for (const key of Object.keys(rules) as K[]) {
      if (!touched[key]) continue
      for (const rule of rules[key] ?? []) {
        const r = rule(values[key] ?? '')
        if (r !== true) {
          out[key] = r
          break
        }
      }
    }
    return out
  })
  const touch = (key: K): void => { touched[key] = true }
  /** Tüm alanları dokunulmuş sayar; geçerliyse true */
  function validate(): boolean {
    for (const key of Object.keys(rules) as K[]) touched[key] = true
    return Object.keys(errors.value).length === 0
  }
  function reset(): void {
    for (const key of Object.keys(touched) as K[]) touched[key] = false
  }
  return { errors, touch, validate, reset }
}
