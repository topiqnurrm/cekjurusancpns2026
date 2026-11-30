const cache = {}

// ---------- penyimpanan browser (IndexedDB) ----------
function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('cekjurusan', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('events')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function readSaved(key) {
  try {
    const db = await openDb()
    return await new Promise((resolve, reject) => {
      const req = db.transaction('events').objectStore('events').get(key)
      req.onsuccess = () => resolve(req.result || null)
      req.onerror = () => reject(req.error)
    })
  } catch (e) {
    return null
  }
}

async function writeSaved(key, value) {
  try {
    const db = await openDb()
    const tx = db.transaction('events', 'readwrite')
    tx.onabort = () => console.warn('Gagal menyimpan cache:', tx.error)
    tx.objectStore('events').put(value, key)
  } catch (e) {
    console.warn('Gagal menyimpan cache:', e.message)
  }
}

// ---------- ambil & olah data ----------
async function fetchJson(url, timeoutMs) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const json = await res.json()
    return Array.isArray(json) ? json : json.data || []
  } finally {
    clearTimeout(timer)
  }
}

// Semua event disimpan. Pemilihan event dilakukan lewat dropdown di halaman.
function processRows(raw) {
  const rows = raw.map((r) => ({
    ...r,
    // field bantu pencarian (huruf kecil)
    _prodi: (r.nama_pendidikan || '')
      .split('|')
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean),
    _jabatan: (r.nama_jabatan || '').toLowerCase(),
    _lokasi: (r.lokasi_formasi || '').toLowerCase(),
  }))
  if (!rows.length) throw new Error('Data kosong / format tidak sesuai')
  return rows
}

async function fetchFromApi(ev) {
  for (const url of ev.apiUrls) {
    try {
      const raw = await fetchJson(url, 30000)
      const rows = processRows(raw)
      const savedAt = Date.now()
      writeSaved(ev.slug, { raw, savedAt }) // tidak perlu ditunggu
      cache[ev.slug] = { rows, source: 'api', savedAt }
      return cache[ev.slug]
    } catch (e) {
      console.warn('API gagal (' + url + '):', e.message)
    }
  }
  return null
}

// return: { rows, source: 'api' | 'cache' | 'stale' | 'backup', savedAt }
// onUpdate dipanggil setelah data tersimpan selesai dicek ke API
export async function loadEvent(ev, onUpdate) {
  if (cache[ev.slug]) return cache[ev.slug]

  const saved = await readSaved(ev.slug)
  if (saved) {
    try {
      const old = { rows: processRows(saved.raw), savedAt: saved.savedAt }
      // jeda singkat supaya data lama sempat tampil dulu
      setTimeout(async () => {
        const fresh = await fetchFromApi(ev)
        onUpdate?.(fresh || { ...old, source: 'stale' })
      }, 100)
      return { ...old, source: 'cache' }
    } catch (e) {
      console.warn('Cache rusak:', e.message)
    }
  }

  const fresh = await fetchFromApi(ev)
  if (fresh) return fresh

  return {
    rows: processRows(await fetchJson(ev.backupUrl, 30000)),
    source: 'backup',
  }
}