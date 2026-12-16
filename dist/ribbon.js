(() => {
  const ribbon = document.querySelector('header.ribbon');
  const hide = () => ribbon.classList.remove('is-revealed');
  let lastMenuY = 0;
  function updatePosition() {
    const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
    ribbon.classList.toggle('is-away', y > 24);
    if (y <= 24 || Math.abs(y - lastMenuY) >= 8) {
      ribbon.classList.toggle('scrolling-down', y > 24 && y > lastMenuY);
      lastMenuY = y;
    }
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    if (event.clientY <= 20) ribbon.classList.add('is-revealed');
    else if (event.clientY > ribbon.offsetHeight) hide();
  }, {passive: true});
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('scroll', updatePosition, {passive: true});
  updatePosition();

  const menuButton = ribbon.querySelector('#menu');
  const links = ribbon.querySelector('#navigation');
  function closeMenu() {
    links.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
  ribbon.addEventListener('click', event => {
    if (event.target === ribbon || event.target.closest('#navigation a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      closeMenu();
      menuButton.focus({preventScroll:true});
    }
  });
  matchMedia('(max-width: 860px)').addEventListener('change', closeMenu);

  const dock = ribbon.querySelector('.account-links');
  if (!dock.childElementCount) return;
  const panel = document.createElement('div');
  panel.id = 'display-controls';
  panel.append(...dock.children);
  const arrow = document.createElement('button');
  arrow.type = 'button';
  arrow.className = 'controls-arrow';
  arrow.setAttribute('aria-controls', panel.id);
  arrow.innerHTML = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3l5 5-5 5"/></svg>';
  dock.append(arrow, panel);

  function showControls(open) {
    panel.inert = !open;
    arrow.setAttribute('aria-expanded', String(open));
    arrow.setAttribute('aria-label', open ? 'Hide display controls' : 'Show display controls');
  }
  showControls(false);
  dock.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') showControls(true);
  });
  dock.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse' && !panel.querySelector(':focus-visible')) showControls(false);
  });
  arrow.addEventListener('click', () => showControls(panel.inert));
  document.addEventListener('pointerdown', e => {
    if (!dock.contains(e.target)) showControls(false);
  });
  dock.addEventListener('focusout', e => {
    if (!dock.contains(e.relatedTarget)) showControls(false);
  });
  dock.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      arrow.focus({preventScroll:true});
      showControls(false);
    }
  });
})();
