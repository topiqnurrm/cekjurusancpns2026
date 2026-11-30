const cache = {}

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

// return: { rows, source: 'api' | 'backup' }
export async function loadEvent(ev) {
  if (cache[ev.slug]) return cache[ev.slug]

  let result = null

  for (const url of ev.apiUrls) {
    try {
      result = { rows: processRows(await fetchJson(url, 8000)), source: 'api' }
      break
    } catch (e) {
      console.warn('API gagal (' + url + '):', e.message)
    }
  }

  if (!result) {
    result = {
      rows: processRows(await fetchJson(ev.backupUrl, 30000)),
      source: 'backup',
    }
  }

  cache[ev.slug] = result
  return result
}