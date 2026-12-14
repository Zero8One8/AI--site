(() => {
  const root = document.getElementById('friends');
  const slider = root.querySelector('#paidFriends');
  const cards = [...root.querySelectorAll('[data-friends]')];
  const en = document.documentElement.lang.startsWith('en');
  function render() {
    const count = Number(slider.value);
    const active = cards.filter(el => count >= Number(el.dataset.friends)).at(-1);
    const next = cards.find(el => count < Number(el.dataset.friends));
    for (const el of cards) el.setAttribute('aria-pressed', String(el === active));
    root.querySelector('output').value = count;
    slider.style.setProperty('--fill', count / slider.max * 100 + '%');
    const level = active?.dataset.tier;
    const bonus = Number(active?.dataset.rub || 0);
    const balance = bonus.toLocaleString(en?'en-US':'ru-RU')+' ₽';
    root.querySelector('#rewardTitle').textContent = level || (en ? 'Your current plan' : 'Ваш текущий тариф');
    root.querySelector('#rewardAI').textContent = bonus
      ? (en ? balance+' in studio AI credits per rolling 30 days' : balance+' на AI в студии за последние 30 дней')
      : (en ? 'No bonus AI credits' : 'Без бонусных AI-кредитов');
    root.querySelector('#rewardNext').textContent = next
      ? (en ? (next.dataset.friends-count)+' more to unlock '+next.dataset.tier : 'До '+next.dataset.tier+' осталось '+(next.dataset.friends-count))
      : (en ? 'All levels unlocked' : 'Все уровни открыты');
  }
  for (const card of cards) card.addEventListener('click', () => {
    slider.value = card.dataset.friends;
    render();
  });
  slider.addEventListener('input',render);
  render();
})();
