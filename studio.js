const modes = {
  edit: { project: 'Выше облаков', layer: 'ПРЕДПРОСМОТР', track: 'Звук', tip: 'Передвигай ползунок на дорожках, чтобы сменить момент в кадре.' },
  glow: { project: 'Световой акцент', layer: 'ЭФФЕКТ СВЕТА', track: 'Свет', tip: 'Под кадром появился ползунок силы свечения.' },
  cartoon: { project: 'История ветра', layer: 'СЦЕНА МУЛЬТФИЛЬМА', track: 'Голос', tip: 'На таймлайне видны дорожки сцен и голоса персонажа.' },
};
const byId = (id) => document.getElementById(id);
const viewer = byId('viewer');
const scrub = byId('scrub');
const play = byId('play');
const glow = byId('glow');
const modeButtons = document.querySelectorAll('.feature');
const duration = Number(scrub.max);
let position = Number(scrub.value);
let animation;
let lastFrame;

function paint() {
  byId('clock').textContent = `00:${String(Math.floor(position)).padStart(2, '0')} / 00:${duration}`;
  scrub.parentElement.style.setProperty('--position', `${position / duration * 100}%`);
  viewer.style.setProperty('--frame-zoom', 1 + position / duration * 0.14);
}

function pause() {
  cancelAnimationFrame(animation);
  animation = undefined;
  lastFrame = undefined;
  play.firstElementChild.textContent = '▶';
  play.setAttribute('aria-label', 'Запустить демонстрацию');
}

function advance(timestamp) {
  position = Math.min(duration, position + (timestamp - (lastFrame ?? timestamp)) / 1000);
  lastFrame = timestamp;
  scrub.value = position;
  paint();
  if (position >= duration) pause();
  else animation = requestAnimationFrame(advance);
}

play.addEventListener('click', () => {
  if (animation !== undefined) {
    pause();
    return;
  }
  if (position >= duration) position = 0;
  play.firstElementChild.textContent = 'Ⅱ';
  play.setAttribute('aria-label', 'Поставить демонстрацию на паузу');
  animation = requestAnimationFrame(advance);
});
byId('reset').addEventListener('click', () => {
  pause();
  position = 0;
  scrub.value = 0;
  paint();
});
scrub.addEventListener('input', () => {
  position = Number(scrub.value);
  paint();
});
glow.addEventListener('input', () => {
  viewer.style.setProperty('--glow', Number(glow.value) / 100);
  byId('glow-value').value = `${glow.value}%`;
});
modeButtons.forEach((button) => button.addEventListener('click', () => {
  const mode = button.dataset.mode;
  const selected = modes[mode];
  viewer.dataset.mode = mode;
  byId('project').textContent = `Проект / ${selected.project}`;
  byId('layer').textContent = selected.layer;
  byId('track-label').textContent = selected.track;
  byId('mode-tip').textContent = selected.tip;
  byId('intensity').hidden = mode !== 'glow';
  byId('still').hidden = mode === 'cartoon';
  modeButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  viewer.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}));
paint();
