<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  title: String,
  count: Number,
  defaultOpen: { type: Boolean, default: false },
})

const open = ref(props.defaultOpen)
watch(
  () => props.defaultOpen,
  (v) => (open.value = v)
)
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