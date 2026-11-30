<script setup>
import Accordion from './Accordion.vue'
defineProps({ node: Object })

const rp = (n) => (n == null ? '-' : 'Rp ' + new Intl.NumberFormat('id-ID').format(n))
const prodi = (s) => (s || '').split('|').map((x) => x.trim()).filter(Boolean)
</script>

<template>
  <!-- Level grup (disabilitas / jenis formasi) -->
  <Accordion v-if="node.type === 'group'" :title="node.label" :count="node.count">
    <TreeNode v-for="(c, i) in node.children" :key="i" :node="c" />
  </Accordion>

  <!-- Level jabatan -->
  <Accordion v-else :title="node.item.nama_jabatan">
    <div class="row"><b>Lokasi formasi</b> {{ node.item.lokasi_formasi }}</div>
    <div class="row"><b>Jumlah</b> {{ node.item.jumlah }}</div>
    <div class="row"><b>Jobdesc</b> {{ node.item.jobdesc }}</div>
    <div class="row"><b>Penghasilan min</b> {{ rp(node.item.penghasilan_min) }}</div>
    <div class="row"><b>Penghasilan max</b> {{ rp(node.item.penghasilan_max) }}</div>
    <Accordion title="Nama pendidikan" :count="prodi(node.item.nama_pendidikan).length">
      <div v-for="p in prodi(node.item.nama_pendidikan)" :key="p" class="row">• {{ p }}</div>
    </Accordion>
  </Accordion>
</template>