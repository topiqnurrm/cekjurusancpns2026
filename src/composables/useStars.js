import { ref, computed } from 'vue'

// Menyimpan id formasi berbintang di localStorage. Urutan: terbaru di depan.
export function useStars(slug) {
  const key = 'stars:' + slug

  let initial = []
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(parsed)) initial = parsed
  } catch (e) {
    initial = []
  }

  const ids = ref(initial)
  const set = computed(() => new Set(ids.value))

  function toggle(id) {
    if (set.value.has(id)) {
      ids.value = ids.value.filter((x) => x !== id)
    } else {
      ids.value = [id, ...ids.value]
    }
    try {
      localStorage.setItem(key, JSON.stringify(ids.value))
    } catch (e) {
      /* abaikan jika storage penuh/diblokir */
    }
  }

  return { ids, set, toggle }
}