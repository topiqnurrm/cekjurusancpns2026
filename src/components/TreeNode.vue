<script setup>
import Accordion from './Accordion.vue'

const props = defineProps({
  node: Object,
  tokens: { type: Array, default: () => [] },
})

const rp = (n) => (n == null ? '-' : 'Rp ' + new Intl.NumberFormat('id-ID').format(n))
const prodi = (s) => (s || '').split('|').map((x) => x.trim()).filter(Boolean)

function isMatch(p) {
  const l = p.toLowerCase()
  return props.tokens.length > 0 && props.tokens.every((t) => l.includes(t))
}

// prodi yang cocok dengan pencarian ditaruh paling atas
function sortedProdi(s) {
  const list = prodi(s)
  return [...list.filter(isMatch), ...list.filter((p) => !isMatch(p))]
}
</script>

<template>
  <!-- Level grup (jenis formasi) -->
  <Accordion v-if="node.type === 'group'" :title="node.label" :count="node.count">
    <TreeNode v-for="(c, i) in node.children" :key="i" :node="c" :tokens="tokens" />
  </Accordion>

  <!-- Level jabatan -->
  <Accordion v-else :title="node.item.nama_jabatan">
    <div class="row"><b>Jenis formasi</b> {{ node.item.jenis_formasi }}</div>
    <div class="row"><b>Lokasi formasi</b> {{ node.item.lokasi_formasi }}</div>
    <div class="row"><b>Jumlah</b> {{ node.item.jumlah }}</div>
    <div class="row"><b>Jobdesc</b> {{ node.item.jobdesc }}</div>
    <div class="row"><b>Penghasilan min</b> {{ rp(node.item.penghasilan_min) }}</div>
    <div class="row"><b>Penghasilan max</b> {{ rp(node.item.penghasilan_max) }}</div>
    <div class="row"><b>is_disabilitas</b> {{ node.item.is_disabilitas ?? '-' }}</div>
    <Accordion title="Nama pendidikan" :count="prodi(node.item.nama_pendidikan).length">
      <div
        v-for="p in sortedProdi(node.item.nama_pendidikan)"
        :key="p"
        class="row"
        :class="{ match: isMatch(p) }"
      >
        • {{ p }}
      </div>
    </Accordion>
  </Accordion>
</template>