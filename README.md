# Pondok Pesantren Modern Subulussalam — Redesign Situs Resmi

Redesign situs one-page Tall Tree Style untuk Pondok Pesantren Modern Subulussalam (Padang Pariaman, Sumatera Barat) sebagai proyek portofolio.

> **Catatan penting tentang data.** Nama dan identitas Pondok Pesantren Modern Subulussalam di sini adalah salinan fasih dari referensi audit dan digunakan sebagai *tema* proyek. Isi data dibuat untuk *placeholder proyek portofolio*, **bukan data resmi pondok**.
> Hanya tiga hal berasal dari situs asli dan perlu Anda ganti kalau dipakai serius: **telepon/WA di `src/data/site.json`, email, dan URL peta**.

## 1. Masalah yang ditemukan (hasil audit)

- Nama institusi tidak konsisten: ada campuran "MI", "PPM", "Pondok Modern", tagline lama di berbagai halaman.
- Struktur halaman induk panjang dan berantakan: **tidak ada urutan** yang jelas, sub-section menggantung.
- Heading lompat (H1 ke H3/H4), footer **bulat-bulat** "Informasi Situs" sebagai H2.
- CTA menduplikasi target: tombol "Daftar Sekarang" dan "Konsultasi Gratis" menuju halaman yang berbeda.
- Gambar hero tanpa ukuran declaratif → halaman melompat saat load.
- Kontras warna aksen peach Amber di bawah standar AA di beberapa tempat.

## 2. Keputusan desain

**Warna & tema.** Aksen utama hijau Emerald (sempadan), aksen premium Emas (nomor, garis nilai, tombol primer), dasar navy gelap. Seluruh token ada di `src/styles/tokens.css`. Kontras semua pasangan token terhitung ulang dan tercatat:

- emas `--c-gold #c9a24a` vs navy = **7.44:1** (boleh di section gelap)
- emas teks `--c-gold-ink #7d641b` vs putih = **5.66:1**, vs surface = **5.17:1** (boleh section terang)
- garis emas `--c-gold-line #a8862f` vs surface = **3.13:1** (boleh elemen non-teks)
- muted vs surface = **6.92:1**

Karena itu emas yang dipakai untuk teks di halaman terang adalah `--c-gold-ink`, bukan `--c-gold`.

**Tipografi.** Teks utama Inter, judul Plus Jakarta Sans (mirip Poppins, referensi Labschool School), Amiri hanya untuk teks Arab. Semua dimuat `display=swap` dan weightnya dipangkas.

**Struktur halaman beranda.** Satu alur naratif dengan nomor 01–09, bukan dump section: Pilar → Keunggulan → Rutinitas → Fasilitas → Prestasi → Testimoni → Sambutan → Galeri → FAQ, lalu CTA band. Heading ketat (H1 satu, H2 per section, H3 di dalam).

**Identitas.** Lockup logo 2 baris "PONDOK PESANTREN MODERN / Subulussalam" sebagai komponen, dipakai Header dan Footer. Footer punya informasi kontak lengkap (alamat, `tel:`, `mailto:`, peta kecil, Instagram, YouTube, Facebook, TikTok).

**Tone voice.** Kalimat pendek, konduitif Indonesia, impersonal. Tidak ada kata "menargetkan target", tidak ada istilah "jenjang MI" (MI hanya disebut sebagai riwayat di halaman Tentang).

**Motif islami.** Bintang 8 (Rub el Hizb) sebagai pola background section gelap, opacity 0.05, tidak dianimasikan, `aria-hidden`, `pointer-events: none`. **Tidak ada elemen daun/tanaman.**

## 3. Hasil

- **23 halaman × 2 lebar (1440/390) LULUS** lewat `cek-selesai.mjs`: 0 error console/JS, 0 request 404, 0 gambar rusak/tanpa alt, 0 scroll horizontal, 0 link mati, 0 tombol tertutup.
- Menu mobile diklik dengan mouse asli (bukan simulasi JS).
- Berat gambar dibawah 200 KB per berkas (webp).
- `npm run build` hijau, statis, GitHub Pages otomatis.

## 4. Struktur

```
src/
  styles/        tokens.css (warna, font, jarak: SATU sumber tema) · base.css
  layouts/       BaseLayout.astro — canonical, OG, JSON-LD, font, skip link
  components/
    global/      Header, Footer
    ui/          Logo, Card, SectionHead, Stat, MotifIslami, ...
    sections/    Hero, Marquee, Gallery, Contact, CTABand, PageHero
  content/       berita/*.md (1 file = 1 berita)
  data/          site.json (kontak), navigation.json (menu),
                 program.json, keunggulan.json, fasilitas.json,
                 prestasi.json, kegiatan.json, momen.json, testimoni.json,
                 pimpinan.json, faq.json
  lib/           url.js (link aman GitHub Pages), berita.js
  pages/         routing = URL
public/          images/ webp — hero-poster.webp, og-image.webp 1200x630, peta-lokasi.webp
tools/cek-repo.mjs  penjaga ukuran & rahasia (otomatis saat commit + CI)
```

Bahan kerja (foto mentah, riset, screenshot, STATUS.md) ada di `../kerja`, tidak pernah di-push.

## 5. Kerja harian

- `npm install` sekali, lalu `npm run dev` → http://localhost:4321
- Ubah kontak: `src/data/site.json`. Ubah menu: `src/data/navigation.json`. Ubah tema: `src/styles/tokens.css`.
- Link internal dan gambar selalu lewat `url('...')` dari `src/lib/url.js`.
- Sebelum push: `npm run build` sukses dan `npm run cek` LULUS.