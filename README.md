# PPM Subulussalam

Situs Astro (hasilnya HTML statis), di-deploy otomatis ke GitHub Pages setiap push ke `main`.

## Struktur

```
src/
  styles/        tokens.css (warna, font, jarak: SATU sumber tema) · base.css · components.css
  layouts/       BaseLayout.astro (head, header, footer untuk semua halaman)
  components/
    global/      Header, Footer
    ui/          Card, (Button, Badge, ...)
    sections/    Hero, (NewsGrid, CTA, ...)
  content/       konten saja: berita/*.md (1 file = 1 berita)
  data/          site.json (kontak), navigation.json (menu)
  lib/           url.js (link aman GitHub Pages), berita.js
  pages/         routing = URL. berita/[slug].astro = 1 template untuk semua berita
public/          disalin apa adanya: brand/, images/ (webp, maks 1 MB), fonts/, docs/
tools/cek-repo.mjs  penjaga ukuran & rahasia (otomatis saat commit dan di GitHub Actions)
```

Bahan kerja (foto mentah, riset, screenshot, STATUS.md) ada di `../kerja`, tidak ikut di-push.

## Kerja harian

- `npm install` sekali, lalu `npm run dev` untuk melihat di http://localhost:4321
- Berita baru: tambah `src/content/berita/YYYY-MM-slug.md` + cover di `public/images/berita/`.
- Ubah menu: `src/data/navigation.json`. Ubah tema: `src/styles/tokens.css`.
- Link internal dan gambar selalu lewat `url('...')` dari `src/lib/url.js`.
- Sebelum push: `npm run build` sukses dan `npm run cek` LULUS.
