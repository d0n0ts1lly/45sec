// Окно судьи: хранит состояние игры и рассылает его на экран игроков.
const $ = id => document.getElementById(id);
let state = null;
let deck = [];
let allCards = [];
let history = [];
let penalty = 3;

const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function draw() {
  const card = deck.pop();
  const next = deck[deck.length - 1];
  if (next?.img) new Image().src = next.img; // подгружаем заранее
  return card;
}

let room = null;
try { room = localStorage.getItem('45sec-room'); } catch {}
if (!room) {
  room = newRoomCode();
  try { localStorage.setItem('45sec-room', room); } catch {}
}
const screenUrl = new URL(`screen.html?room=${room}`, location.href).href;
let screenSeen = 0;
let online = false;

// на экран уходит остаток времени (часы устройств могут расходиться) и никогда не уходит ответ
function send() {
  if (!state) return publish({ state: null });
  const { a, ...card } = state.card;
  publish({ state: {
    ...state,
    card,
    left: [timeLeft(state, 0), timeLeft(state, 1)],
    runningSince: state.phase === 'play',
    flash: state.flash && state.flash.until > Date.now() ? { icon: state.flash.icon, text: state.flash.text, player: state.flash.player, penalty: state.flash.penalty, ms: state.flash.until - Date.now() } : null,
  } });
}

const publish = connectRoom(room, 'judge', () => { screenSeen = Date.now(); send(); }, ok => { online = ok; });

function update() {
  send();
  render();
}

function render() {
  if (!state) return;
  renderBoard($('board'), state);
  const live = state.phase === 'play';
  $('answerBox').hidden = state.phase === 'over';
  $('answer').textContent = state.card.a;
  $('start').hidden = !(state.phase === 'ready' || state.phase === 'paused');
  $('startText').textContent = state.phase === 'paused' ? 'Продолжить' : 'Старт';
  $('correct').disabled = $('skip').disabled = $('pause').disabled = !live;
  $('undo').disabled = !history.length;
  $('swap').disabled = state.phase === 'over';
}

function startRound(theme) {
  allCards = theme.cards;
  deck = shuffle(allCards);
  history = [];
  const seconds = Math.max(1, Number($('seconds').value) || 45);
  penalty = Math.max(0, Number($('penalty').value) || 0);
  state = {
    theme: theme.name, hint: theme.hint,
    names: [$('name0').value || 'Игрок 1', $('name1').value || 'Игрок 2'],
    left: [seconds * 1000, seconds * 1000],
    turn: Number($('first').value),
    phase: 'ready', runningSince: null, card: draw(), winner: null, flash: null,
  };
  $('setup').hidden = true;
  $('share').open = false;
  $('game').hidden = false;
  update();
}

// списываем с активного игрока время, прошедшее с последнего замера
function settle() {
  if (!state.runningSince) return;
  state.left[state.turn] = timeLeft(state, state.turn);
  state.runningSince = Date.now();
}

// без аргумента — у активного игрока вышло время
function finish(winner = 1 - state.turn) {
  state.winner = winner;
  state.phase = 'over';
  state.runningSince = null;
  beep(180, 0.9);
}

// карточки кончились: побеждает тот, у кого осталось больше времени (null — ничья)
function finishByTime() {
  settle();
  const [a, b] = state.left;
  state.outOfCards = true;
  finish(a === b ? null : a > b ? 0 : 1);
}

function nextCard() {
  if (deck.length) state.card = draw();
  else finishByTime();
}

const snapshot = () => history.push({ left: [...state.left], turn: state.turn, card: state.card });
const flash = (icon, text) => { state.flash = { icon, text, player: state.turn, until: Date.now() + 1200 }; };

const actions = {
  start() {
    if (state?.phase !== 'ready' && state?.phase !== 'paused') return;
    state.phase = 'play';
    state.runningSince = Date.now();
  },
  pause() {
    if (state?.phase !== 'play') return;
    settle();
    state.runningSince = null;
    state.phase = 'paused';
  },
  correct() {
    if (state?.phase !== 'play') return;
    settle();
    if (state.left[state.turn] <= 0) return finish();
    snapshot();
    flash('check', state.card.a);
    state.turn = 1 - state.turn;
    beep(880, 0.12);
    nextCard();
  },
  skip() {
    if (state?.phase !== 'play') return;
    settle();
    snapshot();
    state.left[state.turn] = Math.max(0, state.left[state.turn] - penalty * 1000);
    if (state.left[state.turn] <= 0) return finish();
    flash('forward', `−${penalty} сек · это был(а) ${state.card.a}`);
    state.flash.penalty = penalty;
    beep(300, 0.2);
    nextCard();
  },
  // отмена ошибочного нажатия: возвращаем ход, время и карточку, ставим паузу
  undo() {
    const last = history.pop();
    if (!last) return;
    if (state.card !== last.card) deck.push(state.card);
    Object.assign(state, last, { phase: 'paused', runningSince: null, winner: null, flash: null, outOfCards: false });
  },
  // картинка не загрузилась или вопрос неудачный: замена без штрафа
  swap() {
    if (!state || state.phase === 'over') return;
    nextCard();
  },
};

function act(name) {
  if (!state) return;
  actions[name]();
  update();
}

let audio;
function beep(freq, length) {
  audio ||= new AudioContext();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.15, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + length);
}

function themeButton(theme) {
  const button = document.createElement('button');
  button.className = 'themeBtn';
  const icon = document.createElement('i');
  icon.className = `fa-solid fa-${theme.icon}`;
  const count = document.createElement('small');
  count.textContent = `${theme.cards.length} карточек`;
  button.append(icon, theme.name, count);
  button.onclick = () => startRound(theme);
  return button;
}

THEMES.forEach(t => $('themes').append(themeButton(t)));

$('files').onchange = async e => {
  const cards = await Promise.all([...e.target.files].map(async file => {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 700 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return { a: file.name.replace(/\.[^.]+$/, ''), img: canvas.toDataURL('image/jpeg', 0.8) };
  }));
  if (cards.length) startRound({ name: 'Своя тема', hint: 'Что на картинке?', cards });
  e.target.value = '';
};

['start', 'correct', 'skip', 'pause', 'undo', 'swap'].forEach(name => {
  $(name).onclick = () => { $(name).blur(); act(name); };
});

$('quit').onclick = () => {
  if (state.phase !== 'over' && !confirm('Прервать раунд?')) return;
  state = null;
  send();
  $('game').hidden = true;
  $('setup').hidden = false;
};

document.addEventListener('keydown', e => {
  if (!state || e.repeat || e.metaKey || e.ctrlKey) return;
  const name = { Space: 'correct', KeyS: 'skip', ArrowRight: 'skip', KeyP: 'pause', KeyZ: 'undo', Enter: 'start' }[e.code];
  if (!name) return;
  e.preventDefault();
  act(name);
});

$('openScreen').href = screenUrl;
$('link').value = screenUrl;
$('code').textContent = room;
const qr = qrcode(0, 'M');
qr.addData(screenUrl);
qr.make();
$('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
$('copy').onclick = async () => {
  await navigator.clipboard.writeText(screenUrl);
  $('copyText').textContent = 'Скопировано';
  setTimeout(() => { $('copyText').textContent = 'Копировать'; }, 1500);
};

// телефон судьи не должен засыпать посреди раунда
const keepAwake = () => navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('click', keepAwake, { once: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { keepAwake(); send(); } });

// регулярная отправка: держит экран в синхроне и переживает обрывы связи
setInterval(send, 700);

setInterval(() => {
  const linked = Date.now() - screenSeen < 5000;
  $('conn').dataset.status = !online ? 'off' : linked ? 'on' : 'wait';
  $('connText').textContent = !online ? 'нет связи с сервером' : linked ? 'экран подключён' : 'экран не подключён';
  if (!state) return;
  if (state.phase === 'play' && timeLeft(state, state.turn) <= 0) {
    settle();
    finish();
    send();
    render();
  }
}, 100);

// табло перерисовывается каждый кадр, так же как на экране игроков
(function loop() {
  render();
  requestAnimationFrame(loop);
})();
