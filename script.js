/* INII.tech — homepage script v5 ("Sky"). ~3.2 KB, no dependencies. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // Nav: turn white once the page has scrolled past the hero sky
  const nav = document.querySelector('.nav');
  const sentinel = document.querySelector('.top-sentinel');
  if (nav && sentinel && hasIO) {
    new IntersectionObserver(([entry]) => {
      nav.classList.toggle('is-scrolled', !entry.isIntersecting);
    }).observe(sentinel);
  }

  // Reveal on scroll
  const revealables = document.querySelectorAll('[data-reveal]');
  if (!reduceMotion && hasIO) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('in'));
  }

  // Pointer parallax: the hero title drifts slightly against the cursor.
  // rAF-throttled, writes two CSS variables only (transform-only, no repaint).
  const title = document.querySelector('.hero-title');
  if (title && finePointer && !reduceMotion) {
    let raf = 0;
    window.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const dx = e.clientX / window.innerWidth - 0.5;
        const dy = e.clientY / window.innerHeight - 0.5;
        title.style.setProperty('--hx', `${(dx * -26).toFixed(1)}px`);
        title.style.setProperty('--hy', `${(dy * -18).toFixed(1)}px`);
        raf = 0;
      });
    }, { passive: true });
  }

  // Occasional meteors across the hero sky, upper right → lower left.
  // One element at a time, a few seconds apart, removed on animationend.
  const hero = document.querySelector('.hero');
  if (hero && !reduceMotion) {
    const spawn = () => {
      if (hero.getBoundingClientRect().bottom > 0) {
        const m = document.createElement('i');
        m.className = 'meteor';
        const angle = (26 + Math.random() * 8) * Math.PI / 180;   // 26–34° below horizontal
        const dist = Math.max(160, hero.clientWidth * 0.38);
        const s = m.style;
        s.setProperty('--x', `${(48 + Math.random() * 32).toFixed(1)}%`);
        s.setProperty('--y', `${Math.max(72, hero.clientHeight * (0.04 + Math.random() * 0.18)).toFixed(0)}px`);  // below the nav
        s.setProperty('--len', `${Math.round(90 + Math.random() * 70)}px`);
        s.setProperty('--dx', `${(-Math.cos(angle) * dist).toFixed(1)}px`);
        s.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
        s.setProperty('--angle', `${(-angle * 180 / Math.PI).toFixed(1)}deg`);
        s.setProperty('--fly', `${Math.round(700 + Math.random() * 500)}ms`);
        m.addEventListener('animationend', () => m.remove(), { once: true });
        hero.appendChild(m);
      }
      setTimeout(spawn, 4000);   // one meteor every 4 s
    };
    setTimeout(spawn, 1600);
  }
})();
