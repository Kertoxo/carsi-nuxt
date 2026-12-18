// Bir değerin gecikmeli kopyası (arama kutusu her tuşta istek atmasın)
export function useDebounce<T>(source: Ref<T>, ms = 250): Ref<T> {
  const out = ref(source.value) as Ref<T>
  let t: ReturnType<typeof setTimeout> | undefined
  watch(source, (v) => {
    clearTimeout(t)
    t = setTimeout(() => (out.value = v), ms)
  })
  if (getCurrentInstance()) onBeforeUnmount(() => clearTimeout(t))
  return out
}
