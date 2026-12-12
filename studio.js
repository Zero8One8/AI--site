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
  glass: {
    name: 'Glass', kicker: 'СЪЁМКА В ГОРАХ', title: 'Выбрать точку старта',
    description: 'Стеклянная плашка поверх записи. Для пояснения без смены плана.',
    image: 'alpine.webp', controls: ['palette', 'accent', 'height', 'opacity'],
  },
  greenscreen: {
    name: 'Greenscreen', kicker: 'РАЗБОР ЭКРАНА', title: 'Маршрут на карте',
    description: 'Спикер поверх демонстрационного кадра. Для рабочего рендера нужен исходник на зелёном фоне.',
    image: 'generated-scene.webp', controls: ['palette', 'accent', 'background'],
  },
  card: {
    name: 'Split Card', kicker: 'ИНСТРУКЦИЯ · 1 ИЗ 3', title: 'Открыть нужный кадр',
    description: 'Скриншот и номер шага сверху, спикер снизу. Метку можно поставить на нужное место.',
    image: 'alpine.webp', controls: ['palette', 'accent', 'marker', 'markerX', 'markerY'],
  },
  journal: {
    name: 'Split Journal', kicker: 'ПОЛЕВОЙ ЖУРНАЛ', title: 'Запомнить ориентир',
    description: 'Бумажная карточка с курсивным заголовком и отметкой поверх изображения.',
    image: 'alpine.webp', controls: ['palette', 'accent', 'marker', 'markerX', 'markerY'],
  },
  motivate: {
    name: 'Motivate', kicker: 'МОНОЛОГ', title: 'Вверх до рассвета',
    description: 'Центральный кадр, курсивный заголовок и субтитры для вертикального монолога.',
    image: 'alpine.webp', controls: ['accent', 'size', 'subtitles'],
  },
  ugc: {
    name: 'UGC', kicker: 'ПОДБОРКА КАДРОВ', title: 'Собрать референсы',
    description: 'Визуальная доска и разговорный кадр. Подходит для разбора примеров и коротких обзоров.',
    image: 'lantern.webp', controls: ['palette', 'accent', 'background'],
  },
  animate: {
    name: 'Animate', kicker: 'ВИЗУАЛЬНАЯ ПЕРЕБИВКА', title: 'Следующий план',
    description: 'Карточка въезжает сверху. Длительность влияет на скорость движения.',
    image: 'generated-scene.webp', controls: ['palette', 'accent', 'speed'],
  },
};

const settingsFields = {
  palette: { label: 'Палитра', type: 'select', values: { soft: 'Мягкая', bold: 'Контрастная', clean: 'Спокойная' } },
  accent: { label: 'Цвет акцента', type: 'color' },
  height: { label: 'Плашка сверху вниз', type: 'range', min: 0, max: 100, step: 1, unit: '%' },
  opacity: { label: 'Непрозрачность', type: 'range', min: 20, max: 100, step: 1, unit: '%' },
  background: { label: 'Изображение сцены', type: 'select', values: { 'alpine.webp': 'Горы', 'generated-scene.webp': 'Город', 'lantern.webp': 'Фонарь' } },
  marker: { label: 'Показать метку', type: 'checkbox' },
  markerX: { label: 'Метка по горизонтали', type: 'range', min: 0, max: 100, step: 1, unit: '%' },
  markerY: { label: 'Метка по вертикали', type: 'range', min: 0, max: 100, step: 1, unit: '%' },
  size: { label: 'Размер заголовка', type: 'range', min: 24, max: 110, step: 1, unit: '' },
  subtitles: { label: 'Показать субтитры', type: 'checkbox' },
  speed: { label: 'Длительность въезда', type: 'range', min: 0.1, max: 2, step: 0.01, unit: ' с' },
};
const styleShot = byId('style-shot');
const styleButtons = [...document.querySelectorAll('.style-option')];
const styleTime = byId('style-time');
const styleFields = byId('style-parameters');
const styleStates = new Map();
const accentPalette = { soft: '#e5a8c6', bold: '#c5adfa', clean: '#9fdbbc' };
let styleName = 'glass';
let styleAnimation;

function defaultStyle(name) {
  return {
    title: styleDemos[name].title, palette: 'soft', accent: name === 'motivate' ? '#ffffff' : accentPalette.soft,
    height: 67, opacity: 78, background: styleDemos[name].image,
    marker: true, markerX: 61, markerY: 53, size: 74, subtitles: true, speed: 0.55, time: 1,
  };
}

function paintStyle() {
  const style = styleStates.get(styleName);
  styleShot.dataset.palette = style.palette;
  styleShot.dataset.marker = String(style.marker);
  styleShot.dataset.subtitles = String(style.subtitles);
  byId('style-title').textContent = style.title;
  byId('style-example-image').setAttribute('src', 'assets/' + style.background);
  for (const [property, value] of Object.entries({
    accent: style.accent, height: `${style.height * 0.67}%`,
    opacity: style.opacity / 100, 'marker-x': `${style.markerX}%`, 'marker-y': `${style.markerY}%`,
    'headline-size': style.size / 10, travel: `${-118 * Math.max(0, 1 - style.time / style.speed)}%`,
  })) styleShot.style.setProperty('--style-' + property, value);
}

function buildStyleFields() {
  const style = styleStates.get(styleName);
  const demo = styleDemos[styleName];
  styleFields.replaceChildren();
  for (const field of demo.controls) {
    const config = settingsFields[field];
    const label = document.createElement('label');
    label.className = 'style-field';
    const caption = document.createElement('span');
    caption.textContent = styleName === 'motivate' && field === 'accent' ? 'Цвет заголовка' : config.label;
    label.append(caption);
    const input = document.createElement(config.type === 'select' ? 'select' : 'input');
    input.id = 'sample-' + field;
    if (config.type === 'select') {
      for (const [value, name] of Object.entries(config.values)) input.add(new Option(name, value));
    } else input.type = config.type;
    if (config.type === 'checkbox') {
      input.checked = style[field];
      label.classList.add('style-check');
    } else {
      input.value = style[field];
      if (config.type === 'range') {
        input.min = config.min;
        input.max = config.max;
        input.step = config.step;
        input.value = style[field];
      }
    }
    label.append(input);
    const output = document.createElement('output');
    if (config.type === 'range') {
      output.setAttribute('for', input.id);
      output.value = style[field] + config.unit;
      caption.append(output);
    }
    input.addEventListener('input', () => {
      style[field] = config.type === 'checkbox' ? input.checked : config.type === 'range' ? Number(input.value) : input.value;
      if (field === 'palette') {
        style.accent = accentPalette[style.palette];
        byId('sample-accent').value = style.accent;
      }
      if (config.type === 'range') output.value = style[field] + config.unit;
      paintStyle();
    });
    styleFields.append(label);
  }
}

function selectStyle(name) {
  cancelAnimationFrame(styleAnimation);
  styleName = name;
  if (!styleStates.has(name)) styleStates.set(name, defaultStyle(name));
  const style = styleStates.get(name);
  const demo = styleDemos[name];
  styleShot.dataset.style = name;
  styleShot.classList.remove('style-original');
  byId('style-original').setAttribute('aria-pressed', 'false');
  byId('style-original').textContent = 'Исходный кадр';
  byId('style-motion').hidden = name !== 'animate';
  styleTime.value = style.time;
  byId('style-label').textContent = demo.name;
  byId('style-kicker').textContent = demo.kicker;
  byId('style-description').textContent = demo.description;
  byId('style-headline').value = style.title;
  styleButtons.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.style === name)));
  buildStyleFields();
  paintStyle();
}

styleButtons.forEach((button) => button.addEventListener('click', () => selectStyle(button.dataset.style)));
byId('style-headline').addEventListener('input', (event) => {
  styleStates.get(styleName).title = event.currentTarget.value;
  paintStyle();
});
byId('style-reset').addEventListener('click', () => {
  styleStates.delete(styleName);
  selectStyle(styleName);
  byId('style-reset').focus();
});
byId('style-original').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const show = button.getAttribute('aria-pressed') !== 'true';
  styleShot.classList.toggle('style-original', show);
  button.setAttribute('aria-pressed', String(show));
  button.textContent = show ? 'Показать оформление' : 'Исходный кадр';
});
styleTime.addEventListener('input', () => {
  cancelAnimationFrame(styleAnimation);
  styleStates.get(styleName).time = Number(styleTime.value);
  paintStyle();
});
byId('style-replay').addEventListener('click', () => {
  cancelAnimationFrame(styleAnimation);
  const item = styleStates.get('animate');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    item.time = item.speed;
    styleTime.value = item.time;
    paintStyle();
    return;
  }
  const start = performance.now();
  function update(timestamp) {
    item.time = Math.min(item.speed, (timestamp - start) / 1000);
    styleTime.value = item.time;
    paintStyle();
    if (item.time < item.speed) styleAnimation = requestAnimationFrame(update);
  }
  styleAnimation = requestAnimationFrame(update);
});
selectStyle('glass');

function revealAccessInstructions(hash = location.hash) {
  const id = hash.slice(1);
  if (!id.startsWith('access-')) return;
  const instruction = byId(id);
  if (!(instruction instanceof HTMLDetailsElement) || !instruction.closest('.access-instructions')) return;
  instruction.open = true;
  requestAnimationFrame(() => instruction.scrollIntoView({block:'start'}));
}
document.querySelectorAll('.access-guide a[href^="#access-"]').forEach((link) => {
  link.addEventListener('click', () => revealAccessInstructions(link.hash));
});
window.addEventListener('hashchange', () => revealAccessInstructions());
revealAccessInstructions();
