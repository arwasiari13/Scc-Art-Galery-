(() => {
  const delay = 5000;
  const speed = 28; // pixels per second
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.getElementById('menu');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'fullscreen-toggle scroll-toggle';
  document.querySelector('header .account-links').append(toggle);

  let enabled = !motion.matches;
  let direction = 1;
  let lastY = window.scrollY;
  let position = lastY;
  let previousTime = 0;
  let frame, timer;
  const pointers = new Set();

  function resumeAfter(ms) {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    previousTime = 0;
    if (!enabled || document.hidden || pointers.size) return;
    timer = setTimeout(() => {
      position = lastY = window.scrollY;
      frame = requestAnimationFrame(step);
    }, ms);
  }
  const pause = () => resumeAfter(delay);

  function step(now) {
    if (document.querySelector('dialog[open]') || menu.getAttribute('aria-expanded') === 'true') return;
    if (window.scrollY !== lastY) return pause();
    const end = document.documentElement.scrollHeight - window.innerHeight;
    if (end <= 0) return pause();
    const elapsed = previousTime ? Math.min(now - previousTime, 100) : 0;
    previousTime = now;
    position += direction * speed * elapsed / 1000;
    const target = Math.min(end, Math.max(0, Math.round(position)));
    if (target !== lastY) {
      window.scrollTo({top: target, behavior: 'instant'});
      lastY = window.scrollY;
    }
    if ((direction > 0 && target >= end) || (direction < 0 && target <= 0)) {
      direction *= -1;
      return pause();
    }
    frame = requestAnimationFrame(step);
  }

  function setEnabled(value, wait) {
    enabled = value;
    toggle.title = enabled ? 'Pause auto-scroll' : 'Start auto-scroll';
    toggle.setAttribute('aria-label', toggle.title);
    const shape = enabled ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3v18l15-9z';
    toggle.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + shape + '"/></svg>';
    resumeAfter(wait);
  }
  toggle.addEventListener('click', () => setEnabled(!enabled, 0));
  motion.addEventListener('change', () => setEnabled(!motion.matches, delay));
  window.addEventListener('scroll', () => {
    // Only external movement should restart the idle countdown.
    if (window.scrollY !== lastY) pause();
  }, {passive:true});
  window.addEventListener('pointerdown', e => { pointers.add(e.pointerId); pause(); });
  for (const event of ['pointerup', 'pointercancel']) {
    window.addEventListener(event, e => { pointers.delete(e.pointerId); pause(); });
  }
  for (const event of ['wheel', 'touchmove', 'touchend', 'keydown', 'resize', 'hashchange']) {
    window.addEventListener(event, pause, {passive:true});
  }
  window.addEventListener('blur', () => { pointers.clear(); pause(); });
  document.addEventListener('visibilitychange', pause);
  document.addEventListener('close', pause, true);
  menu.addEventListener('click', pause);
  document.getElementById('navigation').addEventListener('click', pause);
  setEnabled(enabled, delay);
})();
