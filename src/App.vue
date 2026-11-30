<template>
  <header class="topbar">
    <div class="container topbar-in">
      <router-link to="/" class="brand">
        <span class="logo">🎓</span>
        <span>Cek Jurusan Orang Have</span>
      </router-link>
      <router-link to="/" class="home-link">Beranda</router-link>
    </div>
  </header>

  <main class="container">
    <router-view />
  </main>

  <footer class="footer">
    <div class="container">
      Data bersumber dari API BKN. Selalu cocokkan dengan pengumuman resmi di SSCASN sebelum mendaftar.
    </div>
  </footer>
</template>