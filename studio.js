const modes = {
  edit: { project: 'Выше облаков', layer: 'ПРЕДПРОСМОТР', track: 'Звук', tip: 'Передвигай ползунок на дорожках, чтобы сменить момент в кадре.' },
  glow: { project: 'Свечение тела', layer: 'ДОПОЛНИТЕЛЬНЫЙ СЛОЙ', track: 'Свет', tip: 'Выберите точки для подсветки и сравните результат с исходным кадром.' },
  cartoon: { project: 'Фонарь Лины', layer: 'АНИМАЦИОННАЯ СЦЕНА', track: 'Сцены', tip: 'Запусти сцену или переключи планы камеры вручную.' },
};
const shots = [
  { start: 0, zoom: 1.03, point: [50, 46], flame: [37, 81], caption: 'Среди скал Лина замечает, что фонарь загорается сам.' },
  { start: 6, zoom: 1.03, point: [54, 48], flame: [55, 76], caption: 'Лина замечает: свет тянется к старому мосту.', bridge: true },
  { start: 11, zoom: 2.36, point: [53, 90], flame: [55, 76], caption: 'Фонарь вспыхивает. Теперь понятно, куда идти.', bridge: true },
];
const byId = (id) => document.getElementById(id);
const viewer = byId('viewer');
const scrub = byId('scrub');
const play = byId('play');
const glow = byId('glow');
const modeButtons = document.querySelectorAll('.feature');
const shotButtons = document.querySelectorAll('[data-seek]');
const chakraControls = [...document.querySelectorAll('.chakra-controls input')];
const compare = byId('compare');
const duration = Number(scrub.max);
let position = Number(scrub.value);
let animation;
let lastFrame;
let activeShot;

function paint() {
  byId('clock').textContent = `00:${String(Math.floor(position)).padStart(2, '0')} / 00:${duration}`;
  scrub.parentElement.style.setProperty('--position', `${position / duration * 100}%`);
  viewer.style.setProperty('--frame-zoom', 1 + position / duration * 0.14);
  if (viewer.dataset.mode !== 'cartoon') return;
  const shot = shots.findLast((item) => item.start <= position);
  if (shot !== activeShot) {
    activeShot = shot;
    viewer.style.setProperty('--camera-point', shot.point.map((value) => `${value}%`).join(' '));
    byId('cartoon-bridge').hidden = !shot.bridge;
    byId('cartoon-image').hidden = Boolean(shot.bridge);
    byId('scene-caption').textContent = shot.caption;
    shotButtons.forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.seek) === shot.start)));
  }
  const zoom = shot.zoom + (position - shot.start) * 0.022;
  viewer.style.setProperty('--camera', zoom);
  const [x, y] = shot.flame.map((value, index) => shot.point[index] + (value - shot.point[index]) * zoom);
  viewer.style.setProperty('--flame-x', `${x}%`);
  viewer.style.setProperty('--flame-y', `${y}%`);
  viewer.style.setProperty('--flame-strength', 0.58 + Math.sin(position * 4) * 0.2);
}

function seek(seconds) {
  position = seconds;
  scrub.value = seconds;
  paint();
}

function pause() {
  cancelAnimationFrame(animation);
  animation = undefined;
  lastFrame = undefined;
  play.firstElementChild.textContent = '▶';
  play.setAttribute('aria-label', 'Запустить демонстрацию');
}

function advance(timestamp) {
  seek(Math.min(duration, position + (timestamp - (lastFrame ?? timestamp)) / 1000));
  lastFrame = timestamp;
  if (position >= duration) pause();
  else animation = requestAnimationFrame(advance);
}

function showOriginal(show) {
  viewer.classList.toggle('show-original', show);
  compare.setAttribute('aria-pressed', String(show));
  compare.textContent = show ? 'Показать эффект' : 'Без эффекта';
}

function setMode(mode, scroll) {
  const selected = modes[mode];
  if (viewer.dataset.mode !== mode) {
    pause();
    viewer.dataset.mode = mode;
    byId('project').textContent = `Проект / ${selected.project}`;
    byId('layer').textContent = selected.layer;
    byId('track-label').textContent = selected.track;
    byId('mode-tip').textContent = selected.tip;
    byId('effect-tools').hidden = mode !== 'glow';
    byId('effect-photo').hidden = mode !== 'glow';
    byId('cartoon-image').hidden = true;
    byId('cartoon-bridge').hidden = true;
    activeShot = undefined;
    byId('cartoon-tools').hidden = mode !== 'cartoon';
    byId('scene-caption').hidden = mode !== 'cartoon';
    byId('still').hidden = mode !== 'edit';
    modeButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    seek(mode === 'cartoon' ? 0 : 4);
  }
  if (scroll) {
    viewer.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
}

play.addEventListener('click', () => {
  if (animation !== undefined) {
    pause();
    return;
  }
  if (position >= duration) seek(0);
  play.firstElementChild.textContent = 'Ⅱ';
  play.setAttribute('aria-label', 'Поставить демонстрацию на паузу');
  animation = requestAnimationFrame(advance);
});
byId('reset').addEventListener('click', () => {
  pause();
  seek(0);
});
scrub.addEventListener('input', () => seek(Number(scrub.value)));
glow.addEventListener('input', () => {
  showOriginal(false);
  viewer.style.setProperty('--glow', Number(glow.value) / 100);
  byId('glow-value').value = `${glow.value}%`;
});
compare.addEventListener('click', () => showOriginal(compare.getAttribute('aria-pressed') !== 'true'));
function showChakras() {
  chakraControls.forEach((option) => {
    viewer.querySelector(`[data-chakra="${option.value}"]`).hidden = !option.checked;
  });
  byId('chakra-all').textContent = chakraControls.every((option) => option.checked) ? 'Снять все' : 'Все семь';
}
chakraControls.forEach((option) => option.addEventListener('change', () => {
  showOriginal(false);
  showChakras();
}));
byId('chakra-all').addEventListener('click', () => {
  const enable = chakraControls.some((option) => !option.checked);
  chakraControls.forEach((option) => { option.checked = enable; });
  showOriginal(false);
  showChakras();
});
showChakras();
shotButtons.forEach((button) => button.addEventListener('click', () => {
  pause();
  seek(Number(button.dataset.seek));
}));
modeButtons.forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode, true)));

const links = { '#glow-settings': 'glow', '#cartoon': 'cartoon' };
function applyLink() {
  const mode = links[location.hash];
  if (mode === 'glow') byId('extra-effects').open = true;
  if (mode) requestAnimationFrame(() => setMode(mode, true));
}
document.querySelectorAll('a[href="#glow-settings"],a[href="#cartoon"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (location.hash === link.hash) {
      event.preventDefault();
      setMode(links[link.hash], true);
    }
  });
});
window.addEventListener('hashchange', applyLink);

const scriptText = byId('script-text');
const feedback = byId('script-feedback');
byId('script-example').addEventListener('click', () => {
  scriptText.setCustomValidity('');
  scriptText.value = 'Я думал, что на этой тропе фонарь не пригодится.\nНа первом перевале поднялся туман, и через десять минут тропа исчезла.\nПоказываю на своих кадрах, как я нашёл ориентир и вышел обратно.';
  feedback.hidden = true;
  scriptText.focus();
});
scriptText.addEventListener('input', () => {
  feedback.hidden = true;
  scriptText.setCustomValidity('');
});
byId('script-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const opening = scriptText.value.trim().split(/\r?\n/, 1)[0];
  if (!opening) {
    scriptText.setCustomValidity('Вставь хотя бы первую строку сценария.');
    scriptText.reportValidity();
    return;
  }
  const excerpt = opening.length > 190 ? `${opening.slice(0, 190)}…` : opening;
  byId('script-opening').textContent = `Твоё начало: «${excerpt}». Проверь, понятно ли из него, зачем зрителю досматривать.`;
  feedback.hidden = false;
  feedback.focus();
});
paint();
applyLink();

const gates = [...document.querySelectorAll('.gate-list input')];
document.querySelector('.gate-list').addEventListener('change', () => {
  const reviewed = gates.filter((gate) => gate.checked).length;
  byId('gate-status').value = `Отмечено ${reviewed} из ${gates.length}`;
});

const styleDemos = {
  glass: ['Glass', 'ПОДГОТОВКА', 'Найти маршрут', 'Полупрозрачный заголовок поверх записи. В студии можно менять его палитру, прозрачность и положение.'],
  greenscreen: ['Greenscreen', 'ПОКАЗ ЭКРАНА', 'Разбор маршрута', 'Спикер появляется поверх скриншота. Для удаления фона в ролике нужна запись на зелёном фоне.'],
  card: ['Split Card', 'ШАГ 1 ИЗ 3', 'Выбрать точку старта', 'Скриншот с номером шага и меткой клика сверху, спикер снизу. Время каждой карточки можно менять.'],
  journal: ['Split Journal', 'ЗАМЕТКА НА ПОЛЯХ', 'Проверить ориентир', 'Журнальная карточка с бумажным фоном и пометкой поверх скриншота.'],
  motivate: ['Motivate', 'ВЫШЕ ОБЛАКОВ', 'С чего начать', 'Вертикальный монолог с центральным кадром, крупным заголовком и субтитрами.'],
  ugc: ['UGC', 'ПОЛЕВЫЕ ЗАМЕТКИ', 'Идея для выпуска', 'Окно со спикером и карточка мудборда. Можно настроить палитру оформления.'],
  animate: ['Animate', 'ПЕРЕБИВКА', 'Открыть карту', 'Карточка с изображением въезжает в кадр. В студии можно менять скорость и палитру.'],
};
const styleShot = byId('style-shot');
const replay = byId('style-replay');
function animateCard() {
  styleShot.classList.remove('moving-card');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (styleShot.dataset.style === 'animate') styleShot.classList.add('moving-card');
  }));
}
document.querySelectorAll('.style-option').forEach((button, _, buttons) => button.addEventListener('click', () => {
  const style = button.dataset.style;
  const [name, kicker, title, description] = styleDemos[style];
  styleShot.dataset.style = style;
  byId('style-label').textContent = `${name} · пример оформления`;
  byId('style-kicker').textContent = kicker;
  byId('style-title').textContent = title;
  byId('style-description').textContent = description;
  replay.hidden = style !== 'animate';
  buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  if (style === 'animate') animateCard();
}));
replay.addEventListener('click', animateCard);
