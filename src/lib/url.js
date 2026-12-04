// Semua link internal & path gambar lewat url() agar tetap benar di GitHub Pages (/<nama-repo>/).
// Contoh: url('berita/') · url('images/berita/x.webp')
export function url(p = '') {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + String(p).replace(/^\//, '');
}

// URL absolut untuk canonical / og:image / JSON-LD.
// PENTING: JANGAN pakai `new URL(path, 'https://host/repo')` — tanpa trailing slash pada base,
// path absolut ('/x') akan MENGHAPUS subpath repo sehingga canonical menunjuk ke root domain.
// Site URL di data/site.json memang tanpa slash akhir, jadi base dinormalkan di sini.
export function absolut(path = '', siteUrl) {
  const base = String(siteUrl ?? '').replace(/\/?$/, '/');
  const rel = String(path).replace(/^\//, '');
  return new URL(rel, base).href;
}