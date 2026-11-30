<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { events } from '../config/events'
import { loadEvent } from '../composables/useEventData'
import Accordion from '../components/Accordion.vue'
import TreeNode from '../components/TreeNode.vue'

const props = defineProps({ slug: String })
const ev = computed(() => events.find((e) => e.slug === props.slug))

const rows = ref([])
const loading = ref(true)
const source = ref('')
const error = ref('')
const input = ref('')
const query = ref('')

onMounted(async () => {
  try {
    if (ev.value) {
      const res = await loadEvent(ev.value)
      rows.value = res.rows
      source.value = res.source
    }
  } catch (e) {
    error.value = 'Gagal memuat data dari API BKN maupun backup.'
  }
  loading.value = false
})

// debounce input pencarian
let t
watch(input, (v) => {
  clearTimeout(t)
  t = setTimeout(() => (query.value = v.trim().toLowerCase()), 250)
})

// Bangun tree: jika hanya 1 grup pada suatu level, level itu dilewati
function buildTree(items, levels) {
  if (!levels.length) return items.map((item) => ({ type: 'item', item }))
  const [keyFn, ...rest] = levels
  const map = new Map()
  for (const it of items) {
    const k = keyFn(it)
    if (!map.has(k)) map.set(k, [])
    map.get(k).push(it)
  }
  if (map.size === 1) return buildTree(items, rest)
  return [...map.entries()].map(([label, list]) => ({
    type: 'group',
    label,
    count: list.length,
    children: buildTree(list, rest),
  }))
}

// Hanya kelompokkan per jenis formasi (UMUM, PENYANDANG DISABILITAS, dst.)
const levels = [(r) => r.jenis_formasi || '-']

const tokens = computed(() => (query.value.length >= 2 ? query.value.split(/\s+/) : []))

const groups = computed(() => {
  if (!tokens.value.length) return []

  // Lolos hanya jika ADA SATU prodi yang memuat semua kata pencarian
  const found = rows.value.filter((r) =>
    r._prodi.some((p) => tokens.value.every((tk) => p.includes(tk)))
  )

  const byInstansi = new Map()
  for (const r of found) {
    if (!byInstansi.has(r.instansi)) byInstansi.set(r.instansi, [])
    byInstansi.get(r.instansi).push(r)
  }
  return [...byInstansi.entries()]
    .map(([instansi, list]) => ({
      instansi,
      count: list.length,
      tree: buildTree(list, levels),
    }))
    .sort((a, b) => b.count - a.count)
})

const total = computed(() => groups.value.reduce((s, g) => s + g.count, 0))
</script>

<template>
  <h1 v-if="ev">{{ ev.label }}</h1>
  <p v-else>Menu tidak ditemukan.</p>

  <template v-if="ev">
    <p v-if="loading" class="muted">Memuat data…</p>
    <p v-else-if="error" class="muted">{{ error }}</p>

    <template v-else>
      <p class="source" :class="source">
        <template v-if="source === 'api'">
          ✅ Sumber data: API BKN (api-rekrutmen.bkn.go.id)
        </template>
        <template v-else>
          ⚠️ API BKN sedang bermasalah. Memakai data backup (bisa tidak terbaru).
        </template>
      </p>

      <input
        v-model="input"
        class="search"
        autofocus
        placeholder="Ketik jurusan, contoh: komunikasi, informatika, hukum"
      />

      <p v-if="tokens.length" class="muted">
        {{ total }} formasi di {{ groups.length }} instansi
      </p>
      <p v-else class="muted">Ketik minimal 2 huruf.</p>

      <Accordion v-for="g in groups" :key="g.instansi" :title="g.instansi" :count="g.count">
        <TreeNode v-for="(n, i) in g.tree" :key="i" :node="n" :tokens="tokens" />
      </Accordion>
    </template>
  </template>
</template>