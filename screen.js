// Экран игроков: получает состояние от судьи по коду комнаты.
const room = new URLSearchParams(location.search).get('room')?.trim().toLowerCase();
const board = document.getElementById('board');
if (!room) {
  document.getElementById('join').hidden = false;
} else {
  let state = null;
  let got = 0;
  board.innerHTML = '<p class="wait">Ждём судью…</p>';
  const publish = connectRoom(room, 'screen', data => {
    got = Date.now();
    state = data.state;
    if (!state) { board.innerHTML = '<p class="wait">Судья выбирает тему…</p>'; return; }
    if (state.runningSince) state.runningSince = got;
    if (state.flash) state.flash.until = got + state.flash.ms;
  }, ok => { if (ok) publish({ hello: true }); });
  setInterval(() => publish({ hello: true }), 2000);
  (function loop() {
    const lost = got && Date.now() - got > 4000;
    document.getElementById('lost').hidden = !lost;
    // без связи время на экране не крутим
    if (state && !lost) renderBoard(board, state);
    requestAnimationFrame(loop);
  })();
}
document.addEventListener('dblclick', () => document.documentElement.requestFullscreen?.());
