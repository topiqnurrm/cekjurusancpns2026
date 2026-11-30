<script setup>
import { ref, inject } from 'vue'
import JobCard from './JobCard.vue'

defineProps({ items: Array })

const ui = inject('ui')
const PAGE = 30
const shown = ref(PAGE)
</script>

<template>
  <div class="grid" :class="ui.cols === 3 ? 'cols-3' : 'cols-1'">
    <JobCard v-for="it in items.slice(0, shown)" :key="it.id" :item="it" />
  </div>
  <button v-if="items.length > shown" class="btn more" @click="shown += PAGE">
    Tampilkan {{ Math.min(PAGE, items.length - shown) }} lagi
    ({{ items.length - shown }} tersisa)
  </button>
</template>