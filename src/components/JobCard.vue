<script setup>
import { ref, computed, inject } from 'vue'
import Accordion from './Accordion.vue'

const props = defineProps({ item: Object })

const { starSet, toggleStar } = inject('stars')
const tokens = inject('tokens')
const ui = inject('ui')

const open = ref(true)

const rp = (n) => (n == null ? '-' : 'Rp ' + new Intl.NumberFormat('id-ID').format(n))

// prodi yang cocok dengan pencarian ditaruh paling atas dan ditandai
const prodiList = computed(() => {
  const list = (props.item.nama_pendidikan || '')
    .split('|')
    .map((x) => x.trim())
    .filter(Boolean)
  const t = tokens.value
  if (!t.length) return list.map((name) => ({ name, match: false }))

  const matched = []
  const rest = []
  for (const p of list) {
    const l = p.toLowerCase()
    if (t.every((k) => l.includes(k))) matched.push({ name: p, match: true })
    else rest.push({ name: p, match: false })
  }
  return [...matched, ...rest]
})
</script>

<template>
  <article class="card" :class="{ starred: starSet.has(item.id) }">
    <div class="card-head">
      <button class="card-title" @click="open = !open">
        <span class="chev" :class="{ on: open }">›</span>
        {{ item.nama_jabatan }}
      </button>
      <button
        class="star"
        :class="{ on: starSet.has(item.id) }"
        :title="starSet.has(item.id) ? 'Hapus bintang' : 'Simpan dengan bintang'"
        @click="toggleStar(item.id)"
      >
        {{ starSet.has(item.id) ? '★' : '☆' }}
      </button>
    </div>

    <div class="chips-row">
      <span class="tag tag-blue">{{ item.jenis_formasi }}</span>
      <span class="tag">{{ item.instansi }}</span>
    </div>

    <div class="stats">
      <div class="stat">
        <small>Jumlah formasi</small>
        <strong>👥 {{ item.jumlah }}</strong>
      </div>
      <div class="stat">
        <small>Penghasilan</small>
        <strong>💰 {{ rp(item.penghasilan_min) }} – {{ rp(item.penghasilan_max) }}</strong>
      </div>
    </div>

    <div v-if="open" class="card-body">
      <div class="kv"><b>📍 Lokasi formasi</b><span>{{ item.lokasi_formasi }}</span></div>
      <div class="kv"><b>📝 Jobdesc</b><span>{{ item.jobdesc }}</span></div>

      <Accordion
        title="Nama pendidikan yang diterima"
        :count="prodiList.length"
        :default-open="ui.openProdi"
      >
        <div
          v-for="(p, i) in prodiList"
          :key="i"
          class="row"
          :class="{ match: p.match }"
        >
          {{ p.name }}
        </div>
      </Accordion>
    </div>
  </article>
</template>