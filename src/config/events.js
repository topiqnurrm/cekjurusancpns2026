// Untuk CPNS 2027, tambahkan satu objek baru di sini.
export const events = [
  {
    slug: 'cpns-2026',
    label: 'CPNS 2026',
    namaEvent: 'Seleksi CASN Nasional 2026',
    // Lewat proxy: lokal pakai vite.config.js, di Vercel pakai vercel.json
    apiUrls: ['/api-bkn/spf'],
    backupUrl: '/data/cpns2026.json', // cadangan jika API bermasalah
  },
]