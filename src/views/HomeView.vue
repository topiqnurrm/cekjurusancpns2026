<script setup>
import { events } from '../config/events'
</script>

<template>
  <section class="hero">
    <h1>Cek Jurusanku 🎓</h1>
    <p class="lead">
      Cari formasi CPNS yang cocok dengan jurusan kamu. Ketik nama jurusan, lalu lihat
      instansi, jabatan, lokasi, dan gajinya.
    </p>
  </section>

  <h2 class="section-title">Pilih menu</h2>
  <nav class="menu">
    <router-link v-for="e in events" :key="e.slug" :to="'/' + e.slug" class="menu-card">
      <span class="menu-ico">📋</span>
      <span class="menu-txt">
        <strong>{{ e.label }}</strong>
        <small>{{ e.namaEvent }}</small>
      </span>
      <span class="menu-go">Cek sekarang →</span>
    </router-link>
  </nav>

  <h2 class="section-title">Cara pakai</h2>
  <ol class="steps">
    <li>
      <span class="step">1</span>
      <div><strong>Ketik jurusan</strong><small>Contoh: informatika, hukum, akuntansi.</small></div>
    </li>
    <li>
      <span class="step">2</span>
      <div><strong>Persempit hasil</strong><small>Pilih instansi, jabatan, lokasi, atau jenis formasi.</small></div>
    </li>
    <li>
      <span class="step">3</span>
      <div><strong>Simpan &amp; download</strong><small>Beri bintang pada formasi favorit, lalu download datanya.</small></div>
    </li>
  </ol>
</template>