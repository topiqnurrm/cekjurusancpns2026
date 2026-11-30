<script setup>
import { ref } from 'vue'
defineProps({ title: String, count: Number })
const open = ref(false)
</script>

<template>
  <div class="acc">
    <button class="acc-head" @click="open = !open">
      <span>{{ open ? '▾' : '▸' }} {{ title }}</span>
      <span v-if="count != null" class="badge">{{ count }}</span>
    </button>
    <div v-if="open" class="acc-body"><slot /></div>
  </div>
</template>