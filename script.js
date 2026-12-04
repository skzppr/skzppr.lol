(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const card = document.querySelector('.glass-card');
  const avatar = document.querySelector('button.profile-img-container');
  const particles = document.querySelector('.particles');
  let frame = 0;
  let glowTimer = 0;
  let lastBurst = -Infinity;

  function fillParticles() {
    particles.replaceChildren();
    if (motion.matches) return;
    const dots = document.createDocumentFragment();
    for (let i = 0; i < (finePointer.matches ? 16 : 8); i++) {
      const dot = document.createElement('span');
      dot.className = 'particle';
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${Math.random() * 100}%`;
      dot.style.setProperty('--duration', `${12 + Math.random() * 12}s`);
      dot.style.setProperty('--delay', `-${Math.random() * 14}s`);
      dots.append(dot);
    }
    particles.append(dots);
  }

  function clearTilt() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    card.style.removeProperty('--rx');
    card.style.removeProperty('--ry');
  }

  function trackPointer(event) {
    if (!finePointer.matches || motion.matches || event.pointerType !== 'mouse') return;
    if (frame) cancelAnimationFrame(frame);
    const {clientX, clientY} = event;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const bounds = card.parentElement.getBoundingClientRect();
      const clamp = (value) => Math.min(1, Math.max(-1, value));
      const x = clamp((clientX - bounds.left) / bounds.width * 2 - 1);
      const y = clamp((clientY - bounds.top) / bounds.height * 2 - 1);
      card.style.setProperty('--rx', `${-y * 4}deg`);
      card.style.setProperty('--ry', `${x * 5}deg`);
    });
  }

  function ripple() {
    if (motion.matches) {
      avatar.classList.add('is-still-active');
      clearTimeout(glowTimer);
      glowTimer = setTimeout(() => avatar.classList.remove('is-still-active'), 550);
      return;
    }
    const now = performance.now();
    if (now - lastBurst < 620) return;
    lastBurst = now;
    avatar.classList.add('is-rippling');
    const distance = avatar.clientWidth * .76;
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * 2 * Math.PI;
      const spark = document.createElement('span');
      spark.className = 'spark';
      spark.setAttribute('aria-hidden', 'true');
      spark.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
      spark.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
      avatar.append(spark);
      setTimeout(() => spark.remove(), 650);
    }
    setTimeout(() => avatar.classList.remove('is-rippling'), 370);
  }

  card.addEventListener('pointermove', trackPointer, {passive: true});
  card.addEventListener('pointerleave', clearTilt);
  window.addEventListener('blur', clearTilt);
  avatar.addEventListener('click', ripple);
  for (const query of [motion, finePointer]) {
    query.addEventListener('change', () => { clearTilt(); fillParticles(); });
  }
  fillParticles();
})();
