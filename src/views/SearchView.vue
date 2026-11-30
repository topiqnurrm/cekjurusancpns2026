<script setup>
import { ref, shallowRef, reactive, computed, watch, provide, onMounted } from 'vue'
import { events } from '../config/events'
import { loadEvent } from '../composables/useEventData'
import { useStars } from '../composables/useStars'
import Accordion from '../components/Accordion.vue'
import CardGrid from '../components/CardGrid.vue'
import InstansiSection from '../components/InstansiSection.vue'

const props = defineProps({ slug: String })
const ev = computed(() => events.find((e) => e.slug === props.slug))

// shallowRef: data besar tidak perlu dibuat reaktif per objek (lebih cepat)
const rows = shallowRef([])
const loading = ref(true)
const source = ref('')
const error = ref('')

// ---------- state filter ----------
const evName = ref('')
const instansi = ref('')
const jenis = ref('')
const input = ref('')
const fJabatan = ref('')
const fLokasi = ref('')
const fPend = ref('')
const applied = reactive({ q: '', jab: '', lok: '', pend: '' })
const withProdi = ref(false) // download hasil filter (ringkas)
const withProdiStar = ref(false) // download berbintang (ringkas)

// ---------- preferensi tampilan (disimpan di browser) ----------
function loadPrefs() {
  try {
    return JSON.parse(localStorage.getItem('ui:prefs')) || {}
  } catch (e) {
    return {}
  }
}
const saved = loadPrefs()
const ui = reactive({
  cols: saved.cols === 1 ? 1 : 3,
  openProdi: saved.openProdi !== false, // default: terbuka otomatis
})
watch(ui, (v) => {
  try {
    localStorage.setItem('ui:prefs', JSON.stringify(v))
  } catch (e) {
    /* abaikan */
  }
})

// ---------- bintang ----------
const { ids: starIds, set: starSet, toggle: toggleStar } = useStars(props.slug)

// ---------- load data ----------
onMounted(async () => {
  try {
    if (ev.value) {
      const res = await loadEvent(ev.value)
      rows.value = res.rows
      source.value = res.source
      const names = eventNames.value
      evName.value = names.includes(ev.value.namaEvent) ? ev.value.namaEvent : names[0] || ''
    }
  } catch (e) {
    error.value = 'Gagal memuat data dari API BKN maupun backup.'
  }
  loading.value = false
})

// ---------- debounce input teks ----------
let t
watch([input, fJabatan, fLokasi, fPend], () => {
  clearTimeout(t)
  t = setTimeout(() => {
    applied.q = input.value
    applied.jab = fJabatan.value
    applied.lok = fLokasi.value
    applied.pend = fPend.value
  }, 250)
})

watch(evName, () => {
  instansi.value = ''
  jenis.value = ''
})
watch(instansi, () => {
  jenis.value = ''
})

// ---------- token pencarian ----------
const toTokens = (s) => s.trim().toLowerCase().split(/\s+/).filter(Boolean)
const tk = (s) => (s.trim().length >= 2 ? toTokens(s) : [])

const qTokens = computed(() => tk(applied.q))
const pendTokens = computed(() => tk(applied.pend))
const jabTokens = computed(() => tk(applied.jab))
const lokTokens = computed(() => tk(applied.lok))
// token untuk mencocokkan & menandai prodi
const prodiTokens = computed(() => [...qTokens.value, ...pendTokens.value])

const active = computed(
  () =>
    !!(
      instansi.value ||
      jenis.value ||
      qTokens.value.length ||
      pendTokens.value.length ||
      jabTokens.value.length ||
      lokTokens.value.length
    )
)

// ---------- data bertahap ----------
// event -> (cocok dengan input jurusan) -> (instansi) -> filter lainnya
const eventNames = computed(() =>
  [...new Set(rows.value.map((r) => r.nama_event))].filter(Boolean).sort()
)
const eventRows = computed(() => rows.value.filter((r) => r.nama_event === evName.value))

// Baris yang cocok dengan input jurusan. Jika input kosong: semua baris event.
const qRows = computed(() => {
  const qt = qTokens.value
  if (!qt.length) return eventRows.value
  return eventRows.value.filter((r) => r._prodi.some((p) => qt.every((k) => p.includes(k))))
})

// ---------- opsi dropdown (mengikuti input jurusan) ----------
const instansiOptions = computed(() =>
  [...new Set(qRows.value.map((r) => r.instansi))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
)
const scopeRows = computed(() =>
  instansi.value ? qRows.value.filter((r) => r.instansi === instansi.value) : qRows.value
)
const jenisOptions = computed(() =>
  [...new Set(scopeRows.value.map((r) => r.jenis_formasi))].filter(Boolean).sort()
)

// Jika pilihan lama tidak ada lagi setelah input jurusan berubah, reset otomatis
watch(instansiOptions, (opts) => {
  if (instansi.value && !opts.includes(instansi.value)) instansi.value = ''
})
watch(jenisOptions, (opts) => {
  if (jenis.value && !opts.includes(jenis.value)) jenis.value = ''
})

// saran untuk kolom ketik (maks. 100 supaya ringan)
function suggestRows(field, lowerField, text) {
  const q = text.trim().toLowerCase()
  const out = new Set()
  for (const r of scopeRows.value) {
    const v = r[field]
    if (v && (!q || r[lowerField].includes(q))) {
      out.add(v)
      if (out.size >= 100) break
    }
  }
  return [...out].sort()
}
const sugJabatan = computed(() => suggestRows('nama_jabatan', '_jabatan', applied.jab))
const sugLokasi = computed(() => suggestRows('lokasi_formasi', '_lokasi', applied.lok))
const sugPend = computed(() => {
  const q = applied.pend.trim().toLowerCase()
  const base = qTokens.value
  const out = new Set()
  for (const r of scopeRows.value) {
    for (const raw of (r.nama_pendidikan || '').split('|')) {
      const p = raw.trim()
      if (!p) continue
      const l = p.toLowerCase()
      if ((!q || l.includes(q)) && base.every((k) => l.includes(k))) out.add(p)
    }
    if (out.size >= 100) break
  }
  return [...out].sort()
})

// ---------- hasil filter ----------
const filtered = computed(() => {
  if (!active.value) return []
  const pt = pendTokens.value
  const jt = jabTokens.value
  const lt = lokTokens.value
  const qt = qTokens.value
  return scopeRows.value.filter(
    (r) =>
      (!jenis.value || r.jenis_formasi === jenis.value) &&
      (!jt.length || jt.every((k) => r._jabatan.includes(k))) &&
      (!lt.length || lt.every((k) => r._lokasi.includes(k))) &&
      // lolos hanya jika ADA SATU prodi yang memuat semua kata
      // (input jurusan sudah dicek di qRows, di sini cek gabungan dengan filter pendidikan)
      (!pt.length || r._prodi.some((p) => pt.every((k) => p.includes(k)) && qt.every((k) => p.includes(k))))
  )
})

// Instansi -> jenis formasi -> daftar kartu
const groups = computed(() => {
  const byInstansi = new Map()
  for (const r of filtered.value) {
    let jm = byInstansi.get(r.instansi)
    if (!jm) {
      jm = new Map()
      byInstansi.set(r.instansi, jm)
    }
    const k = r.jenis_formasi || '-'
    if (!jm.has(k)) jm.set(k, [])
    jm.get(k).push(r)
  }
  return [...byInstansi.entries()]
    .map(([name, jm]) => {
      const sections = [...jm.entries()]
        .map(([label, items]) => ({ label, items }))
        .sort((a, b) => b.items.length - a.items.length)
      return {
        instansi: name,
        count: sections.reduce((s, x) => s + x.items.length, 0),
        sections,
      }
    })
    .sort((a, b) => b.count - a.count)
})

// ---------- berbintang (terbaru di kiri atas) ----------
const byId = computed(() => new Map(rows.value.map((r) => [r.id, r])))
const starredItems = computed(() =>
  starIds.value.map((id) => byId.value.get(id)).filter(Boolean)
)

// ---------- provide ke komponen anak ----------
provide('stars', { starSet, toggleStar })
provide('tokens', prodiTokens)
provide('ui', ui)

// ---------- reset ----------
function resetFilters() {
  input.value = ''
  fJabatan.value = ''
  fLokasi.value = ''
  fPend.value = ''
  instansi.value = ''
  jenis.value = ''
  Object.assign(applied, { q: '', jab: '', lok: '', pend: '' })
}

// ---------- download ----------
function saveJson(data, name) {
  const date = new Date().toISOString().slice(0, 10)
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.slug}-${name}-${date}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Lengkap: semua field asli dari API (termasuk persyaratan, is_butuh_str, dst.)
function toFull(list) {
  return list.map(({ _prodi, _jabatan, _lokasi, ...raw }) => raw)
}

// Ringkas: hanya yang tampil di web, nama pendidikan opsional
function toMin(list, includeProdi) {
  return list.map((r) => {
    const o = {
      nama_event: r.nama_event,
      instansi: r.instansi,
      jenis_formasi: r.jenis_formasi,
      nama_jabatan: r.nama_jabatan,
      lokasi_formasi: r.lokasi_formasi,
      jumlah: r.jumlah,
      jobdesc: r.jobdesc,
      penghasilan_min: r.penghasilan_min,
      penghasilan_max: r.penghasilan_max,
    }
    if (includeProdi) {
      o.nama_pendidikan = (r.nama_pendidikan || '')
        .split('|')
        .map((x) => x.trim())
        .filter(Boolean)
    }
    return o
  })
}

const downloadFull = () => saveJson(toFull(filtered.value), 'lengkap')
const downloadMin = () => saveJson(toMin(filtered.value, withProdi.value), 'ringkas')
const downloadStarFull = () => saveJson(toFull(starredItems.value), 'berbintang-lengkap')
const downloadStarMin = () =>
  saveJson(toMin(starredItems.value, withProdiStar.value), 'berbintang-ringkas')
</script>

<template>
  <div class="head">
    <h1 v-if="ev">{{ ev.label }}</h1>
    <h1 v-else>Menu tidak ditemukan.</h1>

    <div v-if="ev && !loading && !error" class="head-select">
      <select v-model="evName" aria-label="Nama event">
        <option v-for="n in eventNames" :key="n" :value="n">{{ n }}</option>
      </select>
      <select v-model="instansi" aria-label="Instansi">
        <option value="">Semua instansi ({{ instansiOptions.length }})</option>
        <option v-for="i in instansiOptions" :key="i" :value="i">{{ i }}</option>
      </select>
    </div>
  </div>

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

      <!-- filter tambahan (pilihannya mengikuti input jurusan) -->
      <div class="filters">
        <input
          v-model="fJabatan"
          class="f"
          list="dl-jab"
          placeholder="Nama jabatan"
          autocomplete="off"
        />
        <datalist id="dl-jab">
          <option v-for="s in sugJabatan" :key="s" :value="s" />
        </datalist>

        <input
          v-model="fLokasi"
          class="f"
          list="dl-lok"
          placeholder="Lokasi formasi"
          autocomplete="off"
        />
        <datalist id="dl-lok">
          <option v-for="s in sugLokasi" :key="s" :value="s" />
        </datalist>

        <select v-model="jenis" class="f" aria-label="Jenis formasi">
          <option value="">Semua jenis formasi</option>
          <option v-for="j in jenisOptions" :key="j" :value="j">{{ j }}</option>
        </select>

        <input
          v-model="fPend"
          class="f"
          list="dl-pend"
          placeholder="Nama pendidikan"
          autocomplete="off"
        />
        <datalist id="dl-pend">
          <option v-for="s in sugPend" :key="s" :value="s" />
        </datalist>
      </div>

      <!-- info hasil + reset -->
      <div class="toolbar">
        <span v-if="active" class="muted">
          {{ filtered.length }} formasi di {{ groups.length }} instansi
        </span>
        <span v-else class="muted">Ketik jurusan (min. 2 huruf) atau pilih filter.</span>
        <span class="spacer"></span>
        <button class="btn" @click="resetFilters">Reset filter</button>
      </div>

      <!-- tampilan -->
      <div class="toolbar">
        <div class="seg hide-sm">
          <span class="muted">Tampilan:</span>
          <button :class="{ on: ui.cols === 1 }" @click="ui.cols = 1">1 kolom</button>
          <button :class="{ on: ui.cols === 3 }" @click="ui.cols = 3">3 kolom</button>
        </div>
        <label class="chk">
          <input v-model="ui.openProdi" type="checkbox" />
          Buka nama pendidikan otomatis
        </label>
      </div>

      <!-- download hasil filter -->
      <div class="toolbar">
        <span class="muted">Download hasil filter:</span>
        <button class="btn primary" :disabled="!filtered.length" @click="downloadFull">
          Lengkap (JSON)
        </button>
        <button class="btn" :disabled="!filtered.length" @click="downloadMin">
          Ringkas (JSON)
        </button>
        <label class="chk">
          <input v-model="withProdi" type="checkbox" />
          sertakan nama pendidikan (ringkas)
        </label>
      </div>

      <!-- download berbintang -->
      <div v-if="starredItems.length" class="toolbar">
        <span class="muted">Download berbintang ({{ starredItems.length }}):</span>
        <button class="btn primary" @click="downloadStarFull">Lengkap (JSON)</button>
        <button class="btn" @click="downloadStarMin">Ringkas (JSON)</button>
        <label class="chk">
          <input v-model="withProdiStar" type="checkbox" />
          sertakan nama pendidikan (ringkas)
        </label>
      </div>

      <!-- berbintang: selalu di atas, terbaru di kiri atas -->
      <Accordion
        v-if="starredItems.length"
        title="⭐ Berbintang"
        :count="starredItems.length"
        :default-open="true"
      >
        <CardGrid :items="starredItems" />
      </Accordion>

      <!-- hasil per instansi -->
      <InstansiSection
        v-for="g in groups"
        :key="g.instansi"
        :group="g"
        :open="groups.length === 1"
      />
    </template>
  </template>
</template>