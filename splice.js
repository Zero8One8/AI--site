(() => {
  const element = id => document.getElementById('splice-' + id);
  const [first, second] = document.querySelectorAll('.splice-screen img');
  const reel = document.querySelector('.splice-reel');
  const clock = element('clock');
  const overlap = element('length');
  const english = document.documentElement.lang.startsWith('en');
  const text = (ru, en) => english ? en : ru;
  const seconds = text(' с', ' s');
  const play = element('play');
  const playLabel = play.textContent;
  let mode = 1;
  let frame;

  function paint() {
    const duration = mode ? Number(overlap.value) : 0;
    const total = 6 - duration;
    const time = Number(clock.value);
    const phase = duration ? Math.max(0, Math.min(1, (time - 3 + duration) / duration)) : Number(time >= 3);
    first.style.transform = 'scale(' + (1 + Math.min(time, 3) * .06) + ')';
    first.style.opacity = mode === 2 ? Math.max(0, 1 - 2 * phase) : 1;
    second.style.opacity = mode === 2 ? Math.max(0, 2 * phase - 1) : mode <= 1 ? phase : 1;
    const scale = 1 + Math.min(3, total - time) * .06;
    const shift = mode === 4 ? (phase - 1) * 100 * scale : 0;
    second.style.transform = 'translateX(' + shift + '%) scale(' + scale + ')';
    const edge = 50 + (50 - 100 * phase) / scale;
    second.style.clipPath = mode === 3 ? 'inset(0 0 0 ' + edge + '%)' :
      mode === 5 ? 'circle(' + 71 * phase / scale + '% at center)' : 'none';
    reel.style.setProperty('--cursor', time / total * 100 + '%');
    reel.style.setProperty('--blend', duration / total * 100 + '%');
    element('time').textContent = time.toFixed(2) + ' / ' + total.toFixed(1) + seconds;
    element('value').textContent = duration.toFixed(1) + seconds;
    element('note').textContent = duration
      ? text('Переход с ', 'Transition from ') + (3 - duration).toFixed(1) + text(' до 3,0 с. ', ' to 3.0 s. ') +
        text('Длина ролика ', 'Total length ') + total.toFixed(1) + seconds + '.'
      : text('Мгновенная смена кадра на 3-й секунде. Для перекрытия выберите другой переход.', 'Instant cut at 3 seconds. Select another transition to adjust overlap.');
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    play.textContent = playLabel;
  }
  function update(center) {
    stop();
    overlap.disabled = !mode;
    const duration = mode ? Number(overlap.value) : 0;
    clock.max = 6 - duration;
    // Show a changing frame inside the overlap even when scrubbing started outside it.
    clock.value = center ? clock.max / 2 : 3 - duration * (.18 + .32 * duration);
    [...element('options').children].forEach((button, index) => button.setAttribute('aria-pressed', index === mode));
    paint();
  }
  const labels = english ? ['Cut','Dissolve','Fade to black','Wipe','Slide','Circle'] :
    ['Склейка','Растворение','Через чёрный','Шторка','Сдвиг','Круг'];
  labels.forEach((name,index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.onclick = () => {mode = index; update(true);};
    element('options').append(button);
  });
  clock.oninput = () => {stop(); paint();};
  overlap.oninput = () => update(false);
  play.onclick = () => {
    if (frame) return stop();
    const start = performance.now();
    play.textContent = text('Ⅱ Пауза','Ⅱ Pause');
    function tick(now) {
      clock.value = Math.max(0, (now - start) / 1000);
      paint();
      if (Number(clock.value) < Number(clock.max)) frame = requestAnimationFrame(tick);
      else stop();
    }
    frame = requestAnimationFrame(tick);
  };
  update(true);
})();
