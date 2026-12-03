/**
 * Parallax — elemen bergerak lebih lambat dari halaman pada scroll.
 *
 * Aturan pakai:
 *   1. WAJIB nontransform-friendly: elemen `[data-parallax]` berada di dalam container
 *      `position: relative; overflow: hidden;` supaya translasi tidak menggeser layout lain.
 *   2. nilainya `[data-parallax]` = kekuatan dalam piksel (positif = bergerak ke bawah saat
 *      scroll ke bawah, negatif = berlawanan). Default 40px.
 *   3. Hanya `transform: translate3d()` yang ditulis ke elemen — murah, composited,
 *      tidak memaksa reflow, dan aman untuk `prefers-reduced-motion`.
 *   4. Satu rAF per frame (bukan per-scroll-event) — jaga 60fps.
 *   5. Pasang `will-change: transform` hanya saat aktif.
 */
export function initParallax() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    // Hargai preferensi: elemen diam, dan transisi dihilangkan dari elemen tersebut.
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      el.style.willChange = '';
      el.style.transition = 'none';
    });
    return;
  }

  const targets = [...document.querySelectorAll('[data-parallax]')];
  if (!targets.length) return;

  // Baca/offset hanya sekali per resize/windowchange; simpan posisi & tinggi baseline,
  // supaya tiap frame tinggal operasi aritmetik (tidak memicu layout thrash).
  const entri = targets.map((el) => ({
    el,
    top: 0,
    height: 0,
    speed: parseFloat(el.dataset.parallax || '40'),
  }));

  function ukur() {
    for (const e of entri) {
      const rect = e.el.getBoundingClientRect();
      // top absolut terhadap dokumen (bukan viewport) supaya jarak dari viewport bisa dihitung.
      e.top = rect.top + window.scrollY;
      e.height = rect.height;
    }
  }

  function perbarui() {
    const scrollY = window.scrollY;

    for (const e of entri) {
      // offset relatif: berapa jauh "titik tengah elemen" berada dari tengah viewport.
      // pos = (jarak_atas_elemen_ke_viewport + tinggi/2 - tinggi_viewport/2) / tinggi_viewport
      // berada di rentang -1..1 (saat elemen keluar jauh di atas/bawah → clamp).
      const jarak = e.top - scrollY + e.height / 2 - window.innerHeight / 2;
      const pos = Math.max(-1.5, Math.min(1.5, jarak / window.innerHeight));

      // translasi sebanding dengan jarak; skala supaya tetap halus di mobile.
      const px = (pos * e.speed) / (window.innerWidth <= 768 ? 2.2 : 1);

      // clamp kasar supaya tidak bergerak sangat jauh di layar kecil.
      const kecil = window.innerWidth <= 768;
      const batas = kecil ? e.speed / 2 : e.speed;
      const terbatas = Math.max(-batas, Math.min(batas, px));

      e.el.style.transform = 'translate3d(0, ' + terbatas.toFixed(2) + 'px, 0)';
      e.el.style.willChange = 'transform';
    }
  }

  let jadwal = false;
  function jadwalkan() {
    if (jadwal) return;
    jadwal = true;
    requestAnimationFrame(() => {
      perbarui();
      jadwal = false;
    });
  }

  // resize → ukur ulang. orientationchange → ukur ulang.
  window.addEventListener('scroll', jadwalkan, { passive: true });
  window.addEventListener('resize', () => {
    ukur();
    jadwalkan();
  });
  window.addEventListener('orientationchange', () => {
    ukur();
    jadwalkan();
  });

  ukur();
  perbarui();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initParallax, { once: true });
  } else {
    initParallax();
  }
}