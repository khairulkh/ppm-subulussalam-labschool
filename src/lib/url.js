// Semua link internal & path gambar lewat url() agar tetap benar di GitHub Pages (/<nama-repo>/).
// Contoh: url('berita/') · url('images/berita/x.webp')
export function url(p = '') {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + String(p).replace(/^\//, '');
}
