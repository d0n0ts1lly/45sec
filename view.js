// Общая отрисовка табло для судьи и для экрана игроков.
function timeLeft(s, i) {
  const spent = s.runningSince && s.turn === i ? Date.now() - s.runningSince : 0;
  return Math.max(0, s.left[i] - spent);
}

function renderBoard(root, s) {
  if (!root.querySelector('.players')) {
    root.innerHTML = `
      <div class="theme"></div>
      <div class="players">
        <div class="player"><div class="name"></div><div class="time"></div></div>
        <div class="player"><div class="name"></div><div class="time"></div></div>
      </div>
      <div class="card"><img alt=""><div class="text"></div></div>
      <div class="status"></div>`;
  }
  const set = (el, value) => { if (el.textContent !== value) el.textContent = value; };

  set(root.querySelector('.theme'), `${s.theme} · ${s.hint}`);
  root.querySelectorAll('.player').forEach((el, i) => {
    const ms = timeLeft(s, i);
    set(el.querySelector('.name'), s.names[i]);
    set(el.querySelector('.time'), (Math.ceil(ms / 100) / 10).toFixed(1));
    el.classList.toggle('active', s.phase !== 'over' && s.turn === i);
    el.classList.toggle('low', ms <= 10000);
    const hit = s.flash?.penalty && s.flash.player === i && Date.now() < s.flash.until;
    if (hit) el.dataset.penalty = `−${s.flash.penalty}`;
    el.classList.toggle('penalized', !!hit);
    el.classList.toggle('winner', s.phase === 'over' && s.winner === i);
  });

  const img = root.querySelector('img');
  const text = root.querySelector('.text');
  const card = s.phase === 'play' || s.phase === 'paused' ? s.card : null;
  const src = card?.img || '';
  if (img.dataset.src !== src) {
    img.dataset.src = src;
    src ? (img.src = src) : img.removeAttribute('src');
  }
  img.hidden = !src;
  set(text, card?.t || '');
  text.classList.toggle('emoji', !!card?.t && !/[0-9A-Za-zА-Яа-я]/.test(card.t));
  // на паузе экран игроков не показывает карточку, чтобы не думали бесплатно
  root.querySelector('.card').classList.toggle('blur', s.phase === 'paused' && document.body.classList.contains('screen'));
  root.querySelector('.card').hidden = !card;

  const why = s.outOfCards ? 'Карточки кончились. ' : '';
  const [icon, message] =
    s.phase === 'ready' ? ['', `Приготовились! Начинает ${s.names[s.turn]}`]
    : s.phase === 'paused' ? ['pause', 'Пауза']
    : s.phase !== 'over' ? (s.flash && Date.now() < s.flash.until ? [s.flash.icon, s.flash.text] : ['', ''])
    : s.winner === null ? ['handshake', `${why}Ничья!`]
    : ['trophy', `${why}Побеждает ${s.names[s.winner]}!`];
  const status = root.querySelector('.status');
  if (status.dataset.key !== icon + message) {
    status.dataset.key = icon + message;
    const i = document.createElement('i');
    i.className = `fa-solid fa-${icon}`;
    // имена игроков вставляются только как текст
    status.replaceChildren(...(icon ? [i, ' '] : []), message);
  }
}
