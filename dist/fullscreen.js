(() => {
  const header = document.querySelector('header');
  if (!header || !document.fullscreenEnabled) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'fullscreen-toggle';
  button.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path/></svg>';
  const icon = button.querySelector('path');
  function update() {
    const active = !!document.fullscreenElement;
    button.title = active ? 'Exit full screen (Esc)' : 'Full screen';
    button.setAttribute('aria-label', button.title);
    icon.setAttribute('d', active
      ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5'
      : 'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5');
  }
  button.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      window.alert('Full screen is unavailable here. Open the site in your browser and press F11.');
    }
  });
  document.addEventListener('fullscreenchange', update);
  update();
  (header.querySelector('.account-links') || header).append(button);
})();
