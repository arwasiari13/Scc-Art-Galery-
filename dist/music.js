(() => {
  const song = new Audio('assets/where-the-light-rests.mp3');
  song.loop = true;
  song.volume = 0.3;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'fullscreen-toggle music-toggle';
  button.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="sound-state"/></svg>';
  document.querySelector('header .account-links').append(button);
  function update() {
    button.title = (song.paused ? 'Play' : 'Pause') + ' music — Where the Light Rests';
    button.setAttribute('aria-label', button.title);
    button.querySelector('.sound-state').setAttribute('d', song.paused
      ? 'M16 10l5 5m0-5-5 5' : 'M16 8q4 4 0 8M19 5q7 7 0 14');
  }
  function play() {
    song.play().catch(update);
  }
  function firstGesture(event) {
    if (!event.target.closest('.music-toggle') && !event.repeat) play();
  }
  function stopListening() {
    document.removeEventListener('click', firstGesture);
    document.removeEventListener('keydown', firstGesture);
  }
  button.addEventListener('click', () => {
    stopListening();
    if (song.paused) play();
    else song.pause();
  });
  song.addEventListener('playing', stopListening);
  song.addEventListener('play', update);
  song.addEventListener('pause', update);
  document.addEventListener('click', firstGesture);
  document.addEventListener('keydown', firstGesture);
  update();
  play();
})();
