// Окно судьи: хранит состояние игры и рассылает его на экран игроков.
const $ = id => document.getElementById(id);
const channel = new BroadcastChannel('45sec');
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
  if (!deck.length) deck = shuffle(allCards);
  const card = deck.pop();
  const next = deck[deck.length - 1];
  if (next?.img) new Image().src = next.img; // подгружаем заранее
  return card;
}

const send = () => channel.postMessage({ type: 'state', state });
channel.onmessage = e => { if (e.data.type === 'hello' && state) send(); };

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
  $('start').firstChild.textContent = state.phase === 'paused' ? '▶ Продолжить ' : '▶ Старт ';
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
  $('game').hidden = false;
  update();
}

// списываем с активного игрока время, прошедшее с последнего замера
function settle() {
  if (!state.runningSince) return;
  state.left[state.turn] = timeLeft(state, state.turn);
  state.runningSince = Date.now();
}

function finish() {
  state.winner = 1 - state.turn;
  state.phase = 'over';
  state.runningSince = null;
  beep(180, 0.9);
}

const snapshot = () => history.push({ left: [...state.left], turn: state.turn, card: state.card });
const flash = text => { state.flash = { text, until: Date.now() + 1200 }; };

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
    flash(`✔ ${state.card.a}`);
    state.turn = 1 - state.turn;
    state.card = draw();
    beep(880, 0.12);
  },
  skip() {
    if (state?.phase !== 'play') return;
    settle();
    snapshot();
    state.left[state.turn] = Math.max(0, state.left[state.turn] - penalty * 1000);
    if (state.left[state.turn] <= 0) return finish();
    flash(`⏭ −${penalty} сек · это был(а) ${state.card.a}`);
    state.card = draw();
    beep(300, 0.2);
  },
  // отмена ошибочного нажатия: возвращаем ход, время и карточку, ставим паузу
  undo() {
    const last = history.pop();
    if (!last) return;
    deck.push(state.card);
    Object.assign(state, last, { phase: 'paused', runningSince: null, winner: null, flash: null });
  },
  // картинка не загрузилась или вопрос неудачный: замена без штрафа
  swap() {
    if (!state || state.phase === 'over') return;
    state.card = draw();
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
  const icon = document.createElement('span');
  icon.textContent = theme.icon;
  const count = document.createElement('small');
  count.textContent = `${theme.cards.length} карточек`;
  button.append(icon, theme.name, count);
  button.onclick = () => startRound(theme);
  return button;
}

THEMES.forEach(t => $('themes').append(themeButton(t)));

$('files').onchange = async e => {
  const cards = await Promise.all([...e.target.files].map(file => new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve({ a: file.name.replace(/\.[^.]+$/, ''), img: reader.result });
    reader.readAsDataURL(file);
  })));
  if (cards.length) startRound({ name: 'Своя тема', hint: 'Что на картинке?', cards });
  e.target.value = '';
};

['start', 'correct', 'skip', 'pause', 'undo', 'swap'].forEach(name => {
  $(name).onclick = () => { $(name).blur(); act(name); };
});

$('quit').onclick = () => {
  if (state.phase !== 'over' && !confirm('Прервать раунд?')) return;
  state = null;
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

$('openScreen').onclick = e => {
  e.preventDefault();
  window.open('screen.html', 'screen45', 'popup,width=1000,height=700');
};

setInterval(() => {
  if (!state) return;
  if (state.phase === 'play' && timeLeft(state, state.turn) <= 0) {
    settle();
    finish();
    send();
  }
  render();
}, 50);
