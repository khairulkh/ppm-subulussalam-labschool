# STATUS — PPM Subulussalam Labschool

Terakhir diperbarui: 3 Desember 2026 (malam — gelombang 2: parallax PageHero + kartu program)

## Tujuan
Situs PPM Subulussalam (23 halaman) memakai kerangka/design DNA Labschool v2 sebagai
wajah, diisi konten asli PPM (teks, data, gambar). Sumber rujukan `smp-labs-jakarta/v2`
hanya dibaca — tidak dimodifikasi, tetap bisa dibandingkan/dibatalkan.

## Fase & Kondisi
| Fase | Status | Bukti |
|---|---|---|
| Struktur repo + kerja, .gitignore | selesai | `tools/cek-repo.mjs` LULUS: 181 file, 5.2 MB, tanpa rahasia |
| Design DNA v2 → tokens.css/base.css | selesai | token navy/sky/amber + komponen UI |
| Gambar PPM → webp | selesai | 101 webp, 8.2 MB → 4.7 MB, 0 file > 400 KB |
| Komponen global & UI | selesai | Header/Footer/Marquee, Hero/PageHero/Gallery/Contact |
| Data JSON | selesai | 17 file (site, navigation, program, keunggulan, kegiatan, prestasi, fasilitas, ekskul, alur-ppdb, syarat, pimpinan, profil, akademik, kompetensi, makna-santri, berita) |
| Halaman | selesai | 23 halaman (19 utama + 404 + berita + [slug] + 3 detail) |
| Build | selesai | `npm run build` exit 0, 23 halaman |
| cek-selesai.mjs | selesai | HASIL: LULUS — 23 halaman × 2 lebar (1440/390), 0 masalah |
| QA visual (vision) | selesai | Beranda 1440 & 390 bersih: tanpa tumpang tindih, teks tak terpotong, gambar utuh |
| Kinetic UI (scroll-reveal + micro-interactions) | selesai | `src/scripts/scroll-reveal.js` (IntersectionObserver), `.labs-rise` + delay pada grid index; hover/tap transform+shadow di .card/.feature/.progcard/.btn |
| Kinetic UI — gelombang 2 (entrance + kelengkapan) | selesai | Hero entrance stagger murni CSS (`heroEnter`, `tools/qa-kinetik.mjs` LULUS 7/7); `.labs-rise` kini di 23/23 halaman; `gating .js` + fallback JS-mati terverifikasi |

## Keputusan penting
- Tema biru Labschool (navy/sky/amber) sebagai DNA; tanpa elemen daun/tanaman
- Berita = data JSON (`src/data/berita.json`), bukan Astro content collection
- Form pendaftaran submit ke WhatsApp (tidak ada backend di repo statis)
- Lightbox galeri = `<dialog>` native, tanpa library eksternal
- **Panel menu mobile & scrim harus berada di LUAR `<header>`**: header memakai
  `backdrop-filter: blur(...)`, dan backdrop-filter membuat header menjadi containing
  block untuk elemen `position: fixed` — dulu panel menu ada di dalam header sehingga
  tingginya ikut tinggi header (32px), daftar link ter-clip, dan link tak bisa diklik.
  Pindah ke luar header, panel kembali relatif viewport dan menu mobile LULUS.
- Scroll-lock menu pakai `overflow-y: clip`, bukan `hidden` (lihat pelajaran di skill)
- `overflow-x` di html/body pakai `clip`, bukan `hidden` (hidden membuat body scroll
  container dan meng-clip anak `position: fixed`)
- **Scroll-reveal via IntersectionObserver**: `.labs-rise.is-in` trigger animasi masuk
  staggered (via CSS `--delay`), respects `prefers-reduced-motion: reduce`
- **Micro-interactions**: .card/.feature/.progcard hover `translateY(-2px)` + shadow;
  .btn hover `translateY(-1px)`; link arrow slide `translateX(3px)`; card image zoom
  `scale(1.04)` — semuanya `transition: 0.25s cubic-bezier(0.2,0.7,0.2,1)`

## Celah yang diketahui
- `hero-loop.mp4` (±17 MB) belum dikompres/dimasukkan — perlu keputusan user
- Belum di-push ke remote `khairulkh/smp-labschool-jakarta` (dist belum pernah naik)
- `build.mjs` idempoten src→dist belum dibuat (build saat ini lewat `npm run build`
  Astro langsung; hasil dist sudah terverifikasi cek-repo LULUS)
- Saran visual (bukan error): tombol aksi header pada 390px bisa ditumpuk vertikal agar
  lebih lega — dinilai dari QA vision 85/100, opsional

## Keputusan efek kinetik gelombang 2 (3 Des 2026 sore)
- **State awal tersembunyi hanya aktif bila `<html>` punya class `.js`** — dipasang skrip
  inline di `<head>` sebelum body dicat, jadi tanpa JS semua konten tetap tampil
  (`html:not(.js) .labs-rise { opacity: 1 }`). Ini mencegah konten hilang permanen.
- **Entrance hero murni CSS (`heroEnter`)**, bukan scroll-reveal: hero selalu di atas
  fold, observer tak relevan. Stagger `--delay` 80→760ms, `transform: translateY` saja
  (tanpa scale) supaya tidak menggelembungkan layout / memicu scroll horizontal.
- `prefers-reduced-motion: reduce` mematikan animasi TAPI tetap memaksa `opacity: 1` —
  bukan hanya `animation: none`, karena state awal `opacity: 0` berdiri sendiri.
- **Pitfall QA**: `page.evaluate()` dengan `await new Promise(setTimeout)` WAJIB fungsi
  async; kalau tidak, evaluasi resolve lebih dulu dan hasil palsu "0 reveal".

## Keputusan gelombang 2 (3 Des 2026 malam)
- **BUG BESAR ditemukan & diperbaiki: `style="--delay: {i * 100}ms"`** tanpa backtick/`${}` →
  literal masuk ke DOM → `var(--delay)` invalid → **shorthand `animation` invalid → elemen
  `.labs-rise` tetap `opacity: 0` selamanya** (konten hilang). 33 instance di 12 berkas
  diperbaiki ke `style={`--delay: ${i * 100}ms`}`. Dua `<Faq>` tunggal (hubungi-kami,
  penerimaan-santri-baru) mewarisi bug ini sama dan bikin build GAGAL — delay dihapus.
  **Pelajaran: setiap animasi berbasis `--delay` wajib diverifikasi lewat computed style
  (`animationName !== 'none'` + `opacity === '1'`), bukan cuma class `is-in`.**
- **Parallax halaman dalam dibuat di `src/scripts/parallax.js`** (rAF, transform-only,
  kekuatan mobile dibatasi, IntersectionObserver + resize). Dipasang `data-parallax="46"`
  pada `.phero__media`; container `height: 116%; top: -8%` supaya translasi maks 46px tak
  menampakkan tepi kosong (hero `overflow: hidden`). Terverifikasi: desktop translateY
  −10.39px → −46px saat scroll, mobile −8.15px, 0 error JS.
- **Repo TIDAK mem-bundle `src/scripts/*.js`** — bundel statis datang dari `public/scripts/`.
  `parallax.js` harus di-copy manual ke `public/scripts/`; tanpa itu `<script src>` → 404
  dan parallax mati SENYAP (tidak ada error di console).
- **Kartu program (`.progcard`)**: sheen `::before` hanya aktif di `:hover`/`:focus-within`
  (diam = translateX −467px, di luar kartu), lift + ikon naik saat hover, gradient ambang
  bawah `.card`/`.feature` + `:focus-within` untuk aksesibilitas keyboard.

## Perbaikan bug render (4 Desember 2026)

Audit konten beranda (audit.txt revisi-2) menemukan 3 bug render nyata, kini sudah diperbaiki:

1. **`Faq.astro` tidak bisa memakai `items[]`** — komponen hanya menerima prop tunggal
   `tanya`/`jawab`, sementara 3 halaman (`index`, `hubungi-kami`,
   `penerimaan-santri-baru`) memanggil `<Faq items={faq} />`. Akibatnya section 09 FAQ
   di beranda **kosong total** (0 `<details>`). Komponen kini menerima `items[]` dan
   kembali kompatible dengan pemakaian tunggal. Terverifikasi: beranda 5 pertanyaan,
   PSB 4, Hubungi Kami 3.
2. **`momen.json` salah nama field** — data pakai `jam`/`nama`, template `index.astro`
   membaca `m.waktu`/`m.cat` → meta momen di section 03 dirender "· " (kosong).
   Data disamakan menjadi `waktu`/`nama`/`cat` beserta deskripsi singkat.
3. **Copy PSB salah jenjang** — "Seluruh jenjang MTs, MA, dan MA berasrama" (MA dobel)
   dan stat "Jenjang terbuka: MTs, MA, MA". Sudah menjadi "MA Takhasus" (3 jenjang:
   MTs, MA, MA Takhasus) sesuai data alur & deskripsi halaman.

Build `npm run build` exit 0 (24 halaman, termasuk 3 halaman rute baru) dan render
diverifikasi langsung di `dist/` dengan grep — bukan asumsi.

## 3 langkah berikutnya
1. Konfirmasi ke user: nama resmi PPM digital vs "Logo Labschool" yang dipakai sekarang
2. Putuskan `hero-loop.mp4`: kompres + masukkan, atau halaman tanpa video
3. Push ke remote `khairulkh/ppm-subulussalam-labschool` (branch baru, bukan force push)
   — dan buat `build.mjs` jika diperlukan alur CI. Catatan: baris di "Celah" masih menyebut remote lama
   `khairulkh/smp-labschool-jakarta`, perlu dibetulkan juga.