<script setup>
import Accordion from './Accordion.vue'
import CardGrid from './CardGrid.vue'

defineProps({
  group: Object,
  open: { type: Boolean, default: false },
})
</script>

<template>
  <Accordion :title="group.instansi" :count="group.count" :default-open="open">
    <!-- hanya 1 jenis formasi: langsung tampilkan kartu -->
    <CardGrid v-if="group.sections.length === 1" :items="group.sections[0].items" />

    <!-- lebih dari 1 jenis formasi: dropdown per jenis, isinya langsung terbuka -->
    <template v-else>
      <Accordion
        v-for="s in group.sections"
        :key="s.label"
        :title="s.label"
        :count="s.items.length"
      >
        <CardGrid :items="s.items" />
      </Accordion>
    </template>
  </Accordion>
</template>