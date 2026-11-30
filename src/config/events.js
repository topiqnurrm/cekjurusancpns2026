// Untuk CPNS 2027, tambahkan satu objek baru di sini.
export const events = [
  {
    slug: 'cpns-2026',
    label: 'CPNS 2026',
    namaEvent: 'Seleksi CASN Nasional 2026',
    // Urutan percobaan API BKN: langsung dulu, lalu lewat proxy (jika kena CORS)
    apiUrls: [
      'https://api-rekrutmen.bkn.go.id/portal/api/spf',
      '/api-bkn/spf',
    ],
    backupUrl: '/data/cpns2026.json', // cadangan jika API bermasalah
  },
]