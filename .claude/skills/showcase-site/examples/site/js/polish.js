// polish.js: small behaviours that read as professional. No dependencies.

// 1. Sound is OFF by default and costs nothing until asked for.
//    The audio file is not requested until the first press (preload none, created lazily).
//    It stops when the tab is hidden, and the button says what pressing it will do.
document.querySelectorAll('.sound-toggle').forEach(btn => {
  let audio = null;
  const set = on => {
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Sound on' : 'Sound off';
  };
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    if (on && !audio) { audio = new Audio(btn.dataset.audio); audio.preload = 'none'; audio.loop = true; }
    if (audio) on ? audio.play().catch(() => set(false)) : audio.pause();
    set(on);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && audio && !audio.paused) { audio.pause(); set(false); }
  });
});

// 2. Save-Data (Chrome on Android "Lite"/data saver): mark the page so CSS/JS can
//    skip heavy media. prefers-reduced-data has no browser support, so use this.
if (navigator.connection && navigator.connection.saveData) {
  document.documentElement.classList.add('save-data');
}
