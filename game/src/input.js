// Mouse and keyboard: turn pointer positions into game actions.
// input.js never decides rules — it finds what the pointer is over in
// game.ui (filled by render.js) and hands the hit to main.js.

export function attachInput(canvas, game, handlers) {
  function scalePos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }
  function hit(list, x, y) {
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }
  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = scalePos(event);
    const card = hit(game.ui.cards, x, y);
    if (card) {
      game.hover = { kind: 'card', index: card.index };
      canvas.style.cursor = 'pointer';
      return;
    }
    const enemy = hit(game.ui.enemies, x, y);
    const btn = hit(game.ui.buttons, x, y);
    const node = hit(game.ui.nodes, x, y);
    if (enemy || btn || node) {
      game.hover = enemy ? { kind: 'enemy', index: enemy.index } : null;
      canvas.style.cursor = 'pointer';
    } else {
      game.hover = null;
      canvas.style.cursor = 'default';
    }
  });
  canvas.addEventListener('pointerdown', (event) => {
    handlers.ensureAudio();
    const { x, y } = scalePos(event);
    const btn = hit(game.ui.buttons, x, y);
    if (btn && btn.enabled) {
      handlers.onButton(btn.id);
      return;
    }
    const node = hit(game.ui.nodes, x, y);
    if (node) {
      handlers.onNode(node.id);
      return;
    }
    const enemy = hit(game.ui.enemies, x, y);
    if (enemy) {
      handlers.onEnemy(enemy.index);
      return;
    }
    const card = hit(game.ui.cards, x, y);
    if (card) {
      handlers.onCard(card.index);
      return;
    }
    handlers.onEmptyClick();
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') {
      handlers.onCard(Number(key) - 1);
    } else if (key === 'e' || key === ' ') {
      handlers.onButton('endTurn');
      event.preventDefault();
    } else if (key === 'escape') {
      handlers.onCard(-1);
    } else if (key === 'm') {
      handlers.toggleMute();
    }
  });
}
