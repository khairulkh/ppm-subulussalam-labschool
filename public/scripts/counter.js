// Animated Counters — jalankan angka dari 0 ke target saat masuk viewport
// Dipakai oleh <Stat> (prestasi.astro) dan hero__stat-num (Hero.astro)

(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const formatNumber = (num, locale = 'id-ID') => {
    // Handle "3–30" range format
    if (typeof num === 'string' && num.includes('–')) return num;
    // Handle "350+" suffix
    const suffix = String(num).slice(-1) === '+' ? '+' : '';
    const clean = parseFloat(String(num).replace('+', ''));
    if (isNaN(clean)) return String(num);
    return new Intl.NumberFormat(locale).format(clean) + suffix;
  };

  const parseTarget = (el) => {
    const text = el.textContent.trim();
    // "350+" -> { value: 350, suffix: '+', isRange: false }
    // "3–30" -> { isRange: true, display: '3–30' }
    if (text.includes('–')) return { isRange: true, display: text };
    const suffix = text.endsWith('+') ? '+' : '';
    const value = parseFloat(text.replace('+', ''));
    return { value: isNaN(value) ? 0 : value, suffix, isRange: false };
  };

  const animateCounter = (el, target) => {
    if (target.isRange) return; // Range format (3–30) tidak di-animate
    const duration = 1600; // ms
    const startTime = performance.now();
    const startValue = 0;
    const endValue = target.value;

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease-out cubic untuk feel "melayang"
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * eased);
      el.textContent = formatNumber(current, 'id-ID') + target.suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';
      const target = parseTarget(el);
      animateCounter(el, target);
      observer.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10%', threshold: 0.15 });

  // Target: .hero__stat-num (Hero) dan .stat__num (Stat component)
  document.querySelectorAll('.hero__stat-num, .stat__num').forEach((el) => {
    observer.observe(el);
  });
})();