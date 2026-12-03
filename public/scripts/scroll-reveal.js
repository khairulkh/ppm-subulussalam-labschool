/**
 * Scroll Reveal — IntersectionObserver untuk trigger animasi masuk (.labs-rise, .labs-pan).
 * Dipakai di BaseLayout supaya aktif di semua halaman tanpa boilerplate per-halaman.
 * Respect prefers-reduced-motion.
 */
export function initScrollReveal() {
  if (typeof window === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    // Bypass: langsung munculkan semua (termasuk .gallery__img — kalau lupa, thumbnail galeri hilang permanen)
    document.querySelectorAll('.labs-rise, .labs-pan, .gallery__img').forEach(el => el.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const t = entry.target;
        t.classList.add('is-in');
        // JANGAN observe .gallery__img secara terpisah: thumbnail semula clip-path kecil
        // sehingga hit-test hampir nol area — Threshold 0.1 tak tercapai meski terlihat.
        // Reveal gambar bersama parent-nya (.gallery__open) yang lebih besar.
        if (t.matches('.gallery__open')) {
          t.querySelectorAll('.gallery__img').forEach(img => img.classList.add('is-in'));
        }
        // Un-observe setelah animasi mulai (once)
        observer.unobserve(t);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -10% 0px', // trigger sedikit sebelum elemen masuk viewport
    threshold: 0.1
  });

  document.querySelectorAll('.labs-rise, .labs-pan').forEach(el => observer.observe(el));
}

// Auto-init saat DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollReveal, { once: true });
  } else {
    initScrollReveal();
  }
}