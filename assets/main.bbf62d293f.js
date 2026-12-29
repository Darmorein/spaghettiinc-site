// spaghettiinc.cloud — small progressive enhancements, no dependencies, no tracking.
(() => {
  // An iPhone or iPad (which says it is a Mac): the App Store first, Google Play second (style.css .ios).
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) document.documentElement.classList.add('ios');

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Feature loops: play only while on screen (or show controls when motion is reduced).
  const loops = document.querySelectorAll('video.loop');
  if (reduce) {
    loops.forEach((v) => (v.controls = true));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const v = e.target;
          if (e.isIntersecting) v.play().catch(() => (v.controls = true));
          else v.pause();
        }),
      { threshold: 0.35 },
    );
    loops.forEach((v) => io.observe(v));
  }

  // Mobile menu: close after picking a link.
  const mnav = document.querySelector('.mnav');
  if (mnav) {
    mnav.addEventListener('click', (e) => {
      if (e.target.closest('a')) mnav.open = false;
    });
    document.addEventListener('click', (e) => {
      if (mnav.open && !mnav.contains(e.target)) mnav.open = false;
    });
  }

  // Screenshot lightbox.
  const box = document.querySelector('dialog.lightbox');
  const links = [...document.querySelectorAll('.gallery:not(.flat) a[data-full]')];
  if (box && links.length && typeof box.showModal === 'function') {
    const img = box.querySelector('img');
    const cap = box.querySelector('figcaption');
    let i = 0;
    const show = (n) => {
      i = (n + links.length) % links.length;
      const a = links[i];
      img.src = a.dataset.full;
      img.alt = a.dataset.caption;
      cap.textContent = `${a.dataset.caption}  ·  ${i + 1}/${links.length}`;
    };
    links.forEach((a, n) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        show(n);
        box.showModal();
      }),
    );
    box.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
    box.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
    box.querySelector('.lb-close').addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => {
      if (e.target === box || e.target.tagName === 'FIGURE') box.close();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
    // swipe on phones
    let x0 = null;
    box.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    box.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(dx < 0 ? i + 1 : i - 1);
      x0 = null;
    });
  }
})();
