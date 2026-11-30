<script setup>
import { events } from '../config/events'
</script>

<template>
  <h1>Cek Jurusanku</h1>
  <p class="muted">Pilih menu:</p>
  <nav class="menu">
    <router-link v-for="e in events" :key="e.slug" :to="'/' + e.slug">{{ e.label }}</router-link>
  </nav>
</template>