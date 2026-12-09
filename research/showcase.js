const slides = Array.from(document.querySelectorAll('.slide'));
const stage = document.querySelector('#stage');
const previous = document.querySelector('#prev');
const next = document.querySelector('#next');
const fullscreen = document.querySelector('#fullscreen');
const position = document.querySelector('.position');
const progress = document.querySelector('.progress i');
let current = 0;

function showSlide(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => {
    slide.hidden = i !== current;
    if (slide.hidden) slide.querySelectorAll('video').forEach(video => video.pause());
  });
  stage.scrollTop = 0;
  previous.disabled = current === 0;
  next.textContent = current === slides.length - 1 ? 'Restart ↺' : 'Next →';
  position.textContent = 'Slide ' + (current + 1) + ' / ' + slides.length;
  progress.style.width = (100 * (current + 1) / slides.length) + '%';
}
function readLocation() {
  const index = slides.findIndex(slide => '#' + slide.id === location.hash);
  showSlide(index < 0 ? 0 : index);
}
function go(index) {
  if (index < 0 || index >= slides.length || index === current) return;
  history.replaceState(null, '', '#' + slides[index].id);
  showSlide(index);
}
previous.addEventListener('click', () => go(current - 1));
next.addEventListener('click', () => go(current === slides.length - 1 ? 0 : current + 1));
window.addEventListener('hashchange', readLocation);
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video,input,textarea,select')) return;
  const targets = {ArrowRight: current + 1, PageDown: current + 1, ArrowLeft: current - 1, PageUp: current - 1, Home: 0, End: slides.length - 1};
  if (Object.hasOwn(targets, event.key)) {
    event.preventDefault();
    go(targets[event.key]);
  }
});
let startTouch;
stage.addEventListener('touchstart', event => {
  startTouch = event.touches.length === 1 && !event.target.closest('video,button,a') ? event.touches[0] : null;
}, {passive: true});
stage.addEventListener('touchcancel', () => { startTouch = null; });
stage.addEventListener('touchend', event => {
  if (!startTouch) return;
  const dx = event.changedTouches[0].clientX - startTouch.clientX;
  const dy = event.changedTouches[0].clientY - startTouch.clientY;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) go(current + (dx < 0 ? 1 : -1));
  startTouch = null;
}, {passive: true});
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.textContent = 'Fullscreen unavailable';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? '⛶  Exit fullscreen' : '⛶  Fullscreen';
  });
}
if (window.self !== window.top) {
  document.body.classList.add('embedded');
  const brand = document.querySelector('.brand');
  brand.textContent = 'Research presentation';
  brand.href = location.href;
  brand.target = '_blank';
  brand.rel = 'noopener';
  brand.setAttribute('aria-label', 'Open the presentation in a new tab');
  brand.addEventListener('click', () => { brand.hash = slides[current].id; });
}
document.body.classList.add('presenting');
document.querySelector('footer').hidden = false;
readLocation();
