// Every pixel of Lantern of Emberdeep. One canvas, 1280x720, drawn in
// code: parchment cards, procedural cave creatures, a branching room map.
// render() reads the game object and fills game.ui with the clickable
// regions input.js needs (cards, enemies, buttons, map nodes).

import { CARDS, ENEMIES, RELICS, VIEW_W, VIEW_H } from './config.js';
import { intentText, intentDamage } from './enemies.js';

const INK = '#241d18';
const PARCHMENT = '#f3e7c8';
const PARCHMENT_DARK = '#e2d0a4';
const EMBER = '#e4572e';
const GOLD = '#e8c547';
const PANEL = '#1e2438';
const PANEL_LINE = '#3a4364';

export function render(ctx, game) {
  // Deep cavern backdrop, same on every screen.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#0d1226');
  bg.addColorStop(0.6, '#191230');
  bg.addColorStop(1, '#241626');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawEmbers(ctx, game);
  game.ui = { cards: [], enemies: [], buttons: [], nodes: [] };
  if (game.screen === 'title') drawTitle(ctx, game);
  else if (game.screen === 'map') drawMap(ctx, game);
  else if (game.screen === 'combat') drawCombat(ctx, game);
  else if (game.screen === 'reward') drawReward(ctx, game);
  else if (game.screen === 'rest') drawRest(ctx, game);
  else if (game.screen === 'treasure') drawTreasure(ctx, game);
  else if (game.screen === 'gameover') drawEnd(ctx, game, false);
  else if (game.screen === 'victory') drawEnd(ctx, game, true);
  drawFloats(ctx, game);
  if (game.message) {
    ctx.fillStyle = 'rgba(13,18,38,0.92)';
    ctx.fillRect(VIEW_W / 2 - 260, 12, 520, 34);
    ctx.fillStyle = '#f3e7c8';
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(game.message, VIEW_W / 2, 35);
  }
}

// A few slow-drifting ember dots, so the backdrop is never flat.
function drawEmbers(ctx, game) {
  const t = game.time || 0;
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + t * (6 + (i % 5))) % VIEW_W);
    const y = (VIEW_H - ((i * 97 + t * (3 + (i % 3))) % (VIEW_H + 40))) % VIEW_H;
    ctx.globalAlpha = 0.12 + (i % 4) * 0.05;
    ctx.fillStyle = i % 3 === 0 ? EMBER : GOLD;
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function button(ctx, game, id, x, y, w, h, label, enabled = true) {
  ctx.save();
  ctx.fillStyle = enabled ? '#2c3552' : '#232838';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = enabled ? GOLD : '#555';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = enabled ? '#f3e7c8' : '#888';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  ctx.restore();
  game.ui.buttons.push({ id, x, y, w, h, enabled });
}

// ---- cards ----

export function cardColor(card) {
  const def = CARDS[card.id];
  if (def.kind === 'skill') return '#7fb069';
  if (card.id === 'drain' || card.id === 'cinderBurst') return '#e4572e';
  return '#c98a4b';
}

export function drawCard(ctx, game, card, x, y, w, h, opts = {}) {
  const def = CARDS[card.id];
  const selected = opts.selected;
  const playable = opts.playable !== false;
  const lift = selected ? -26 : (opts.hover ? -12 : 0);
  const cy = y + lift;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = selected ? 18 : 8;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = playable ? PARCHMENT : '#cbbd97';
  roundRect(ctx, x, cy, w, h, 10);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = selected ? EMBER : '#8a6d3b';
  ctx.lineWidth = selected ? 4 : 2;
  roundRect(ctx, x, cy, w, h, 10);
  ctx.stroke();
  // Cost gem.
  ctx.fillStyle = '#2b6cb0';
  ctx.beginPath();
  ctx.arc(x + 22, cy + 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(def.cost), x + 22, cy + 29);
  // Name.
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  const name = card.up ? `${def.name}+` : def.name;
  ctx.fillText(name, x + 42, cy + 28, w - 50);
  // Art band: a flat colour field with the card's sigil.
  ctx.fillStyle = cardColor(card);
  ctx.fillRect(x + 10, cy + 44, w - 20, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(def.kind === 'attack' ? '⚔' : '✦', x + w / 2, cy + 90);
  // Text.
  ctx.fillStyle = INK;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, def.text, w - 24);
  lines.forEach((line, i) => ctx.fillText(line, x + 12, cy + 132 + i * 18));
  ctx.restore();
  if (opts.register !== false) {
    game.ui.cards.push({ x, y: cy, w, h, index: opts.index ?? -1 });
  }
}

// ---- enemies (procedural creatures) ----

function drawCreature(ctx, shape, x, y, s, hue, flash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = hue;
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  if (shape === 'mite') {
    ctx.beginPath(); ctx.ellipse(0, 0, 46 * s, 34 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = hue; ctx.lineWidth = 5;
    for (const side of [-1, 1]) {
      for (let leg = 0; leg < 3; leg++) {
        ctx.beginPath();
        ctx.moveTo(side * 20 * s, (leg - 1) * 14 * s);
        ctx.lineTo(side * 58 * s, (leg - 1) * 22 * s + 18 * s);
        ctx.stroke();
      }
    }
  } else if (shape === 'bat') {
    ctx.beginPath();
    ctx.moveTo(-58 * s, -6 * s); ctx.quadraticCurveTo(-30 * s, -52 * s, 0, -14 * s);
    ctx.quadraticCurveTo(30 * s, -52 * s, 58 * s, -6 * s);
    ctx.quadraticCurveTo(20 * s, 6 * s, 0, -2 * s);
    ctx.quadraticCurveTo(-20 * s, 6 * s, -58 * s, -6 * s);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 6 * s, 22 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14 * s, -10 * s); ctx.lineTo(-8 * s, -30 * s); ctx.lineTo(-2 * s, -10 * s);
    ctx.moveTo(14 * s, -10 * s); ctx.lineTo(8 * s, -30 * s); ctx.lineTo(2 * s, -10 * s);
    ctx.fill();
  } else if (shape === 'warden') {
    ctx.fillRect(-34 * s, -38 * s, 68 * s, 76 * s);
    ctx.strokeRect(-34 * s, -38 * s, 68 * s, 76 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-34 * s, -38 * s, 68 * s, 12 * s);
    ctx.fillStyle = hue;
    ctx.fillRect(-44 * s, -20 * s, 12 * s, 44 * s);
    ctx.fillRect(32 * s, -20 * s, 12 * s, 44 * s);
  } else if (shape === 'imp') {
    ctx.beginPath(); ctx.ellipse(0, 8 * s, 30 * s, 28 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20 * s, -12 * s); ctx.lineTo(-30 * s, -38 * s); ctx.lineTo(-8 * s, -20 * s);
    ctx.moveTo(20 * s, -12 * s); ctx.lineTo(30 * s, -38 * s); ctx.lineTo(8 * s, -20 * s);
    ctx.fill();
  } else if (shape === 'hound') {
    ctx.beginPath(); ctx.ellipse(0, 0, 52 * s, 30 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(44 * s, -18 * s, 26 * s, 22 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28 * s, -34 * s); ctx.lineTo(24 * s, -52 * s); ctx.lineTo(38 * s, -36 * s);
    ctx.moveTo(52 * s, -36 * s); ctx.lineTo(56 * s, -54 * s); ctx.lineTo(64 * s, -34 * s);
    ctx.fill();
  } else { // king
    ctx.beginPath(); ctx.ellipse(0, 6 * s, 44 * s, 48 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(-26 * s, -34 * s); ctx.lineTo(-26 * s, -52 * s); ctx.lineTo(-13 * s, -40 * s);
    ctx.lineTo(0, -56 * s); ctx.lineTo(13 * s, -40 * s); ctx.lineTo(26 * s, -52 * s); ctx.lineTo(26 * s, -34 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Eyes, always.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-12 * s, -6 * s, 6 * s, 0, Math.PI * 2); ctx.arc(12 * s, -6 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(-11 * s, -6 * s, 3 * s, 0, Math.PI * 2); ctx.arc(13 * s, -6 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  if (flash > 0) {
    ctx.globalAlpha = Math.min(0.7, flash);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, 0, 52 * s, 44 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawEnemy(ctx, game, enemy, x, y, index) {
  const def = ENEMIES[enemy.defId];
  const shakeX = enemy.shake > 0 ? Math.sin(game.time * 40) * 6 * enemy.shake : 0;
  const scale = def.boss ? 1.25 : def.elite ? 1.1 : 1;
  // Intent bubble above the creature.
  const ix = x + shakeX;
  const iy = y - 108 * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(13,18,38,0.9)';
  roundRect(ctx, ix - 52, iy - 20, 104, 36, 8);
  ctx.fill();
  ctx.strokeStyle = enemy.intent && enemy.intent.dmg !== undefined ? EMBER : GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f3e7c8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(intentText(enemy), ix, iy + 4);
  ctx.restore();
  drawCreature(ctx, def.shape, ix, y, scale, def.hue, enemy.flash);
  // Name + hp bar below.
  ctx.save();
  ctx.fillStyle = '#f3e7c8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(enemy.name, ix, y + 66);
  ctx.fillStyle = '#33161c';
  ctx.fillRect(ix - 55, y + 74, 110, 12);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(ix - 55, y + 74, 110 * Math.max(0, enemy.hp / enemy.maxHp), 12);
  ctx.fillStyle = '#fff';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`${Math.max(0, enemy.hp)} / ${enemy.maxHp}`, ix, y + 84);
  if (enemy.block > 0) {
    ctx.fillStyle = '#7fb3d5';
    ctx.beginPath(); ctx.arc(ix - 68, y + 78, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(String(enemy.block), ix - 68, y + 83);
  }
  if (enemy.strength > 0) {
    ctx.fillStyle = EMBER;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`+${enemy.strength} Str`, ix + 62, y + 82);
  }
  ctx.restore();
  game.ui.enemies.push({ x: ix - 60, y: y - 60, w: 120, h: 150, index });
}

// ---- shared panels ----

function drawTopBar(ctx, game) {
  const run = game.run;
  ctx.save();
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, 0, VIEW_W, 52);
  ctx.fillStyle = PANEL_LINE;
  ctx.fillRect(0, 52, VIEW_W, 2);
  ctx.fillStyle = '#f3e7c8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LANTERN OF EMBERDEEP', 18, 33);
  // HP bar.
  ctx.fillStyle = '#33161c';
  ctx.fillRect(300, 16, 180, 20);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(300, 16, 180 * Math.max(0, run.hp / run.maxHp), 20);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`HP ${run.hp} / ${run.maxHp}`, 390, 31);
  // Gold + relics + deck.
  ctx.fillStyle = GOLD;
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`◉ ${run.gold}`, 510, 33);
  ctx.fillStyle = '#f3e7c8';
  ctx.font = '15px Georgia, serif';
  const relicNames = run.relics.map((id) => RELICS[id].name).join('  ·  ');
  ctx.fillText(relicNames ? `Relics: ${relicNames}` : 'No relics yet', 600, 32);
  ctx.textAlign = 'right';
  ctx.fillText(`Deck: ${run.deck.length} cards`, VIEW_W - 18, 32);
  ctx.restore();
}

// ---- screens ----

function drawTitle(ctx, game) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('LANTERN OF', VIEW_W / 2, 210);
  ctx.fillText('EMBERDEEP', VIEW_W / 2, 285);
  ctx.fillStyle = '#f3e7c8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('A lantern-keeper descends the flooded ember mine.', VIEW_W / 2, 340);
  ctx.fillText('Build your deck. Read every enemy intent. Reach the Hollow King.', VIEW_W / 2, 372);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#b9aec4';
  ctx.fillText('Click a card, then click an enemy — or press 1-7. E ends the turn.', VIEW_W / 2, 420);
  ctx.restore();
  button(ctx, game, 'start', VIEW_W / 2 - 110, 470, 220, 56, 'Descend  ▼');
  ctx.save();
  ctx.fillStyle = '#8a8296';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('A complete roguelike deckbuilder: deck, hand, energy, enemy intents, room map, boss.', VIEW_W / 2, 570);
  ctx.restore();
}

function nodeLabel(type) {
  return { battle: '⚔ Battle', elite: '💀 Elite', rest: '▲ Rest', treasure: '◉ Treasure', boss: '♛ Boss' }[type] || type;
}

function drawMap(ctx, game) {
  drawTopBar(ctx, game);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e7c8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('The Descent — choose your next room', VIEW_W / 2, 96);
  const map = game.run.map;
  const pos = (node) => ({
    x: 320 + node.col * 320,
    y: 606 - node.row * 110,
  });
  // Links first, under the nodes.
  ctx.strokeStyle = '#4a5478';
  ctx.lineWidth = 3;
  for (const row of map.rows) {
    for (const node of row) {
      const a = pos(node);
      for (const nextId of node.next) {
        const b = pos(map.rows.flat().find((n) => n.id === nextId));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
  const avail = new Set(game.available.map((n) => n.id));
  for (const row of map.rows) {
    for (const node of row) {
      const p = pos(node);
      const isCurrent = map.currentId === node.id;
      const isAvail = avail.has(node.id);
      ctx.beginPath();
      ctx.arc(p.x, p.y, isCurrent ? 30 : 24, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? GOLD : node.visited ? '#3a4364' : node.type === 'boss' ? '#7a1f1f' : node.type === 'elite' ? '#5b2d8e' : node.type === 'rest' ? '#2e6b4f' : node.type === 'treasure' ? '#8a6d1f' : '#2c3552';
      ctx.fill();
      ctx.strokeStyle = isAvail ? '#fff' : isCurrent ? GOLD : '#555';
      ctx.lineWidth = isAvail ? 4 : 2;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(nodeLabel(node.type), p.x, p.y + 44);
      if (isAvail) game.ui.nodes.push({ x: p.x - 30, y: p.y - 30, w: 60, h: 60, id: node.id });
    }
  }
  ctx.fillStyle = '#b9aec4';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('White-ringed rooms are open to you. The boss waits at the top.', VIEW_W / 2, 690);
  ctx.restore();
}

function drawCombat(ctx, game) {
  const combat = game.combat;
  const run = game.run;
  drawTopBar(ctx, game);
  // Floor + turn line.
  ctx.save();
  ctx.fillStyle = '#b9aec4';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Floor ${run.floor}  ·  Turn ${combat.turn}`, 18, 84);
  ctx.restore();
  // Enemies, spread across the upper half.
  const n = combat.enemies.length;
  combat.enemies.forEach((enemy, i) => {
    const x = VIEW_W / 2 + (i - (n - 1) / 2) * 300;
    drawEnemy(ctx, game, enemy, x, 250, i);
  });
  // Player block + energy, bottom left.
  ctx.save();
  ctx.fillStyle = '#2b6cb0';
  ctx.beginPath();
  ctx.arc(90, 560, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9ec5e8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${combat.energy}/${combat.maxEnergy}`, 90, 569);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('ENERGY', 90, 622);
  if (combat.block > 0) {
    ctx.fillStyle = '#7fb3d5';
    ctx.beginPath(); ctx.arc(180, 560, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(String(combat.block), 180, 568);
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('BLOCK', 180, 606);
  }
  ctx.restore();
  // Piles: draw (left) and discard (right) counts.
  ctx.save();
  ctx.fillStyle = '#8a8296';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Draw: ${combat.piles.draw.length}`, 18, 680);
  ctx.textAlign = 'right';
  ctx.fillText(`Discard: ${combat.piles.discard.length}`, VIEW_W - 18, 680);
  ctx.restore();
  // End Turn.
  button(ctx, game, 'endTurn', VIEW_W - 190, 520, 160, 52, 'End Turn (E)', combat.phase === 'player');
  // Hand, fanned across the bottom centre.
  const hand = combat.piles.hand;
  const cw = 150;
  const ch = 200;
  const gap = Math.min(158, (VIEW_W - 420) / Math.max(1, hand.length));
  const startX = VIEW_W / 2 - ((hand.length - 1) * gap) / 2 - cw / 2;
  hand.forEach((card, i) => {
    const def = CARDS[card.id];
    const playable = combat.phase === 'player' && def.cost <= combat.energy;
    drawCard(ctx, game, card, startX + i * gap, 500, cw, ch, {
      index: i,
      selected: game.selected === i,
      hover: game.hover && game.hover.kind === 'card' && game.hover.index === i,
      playable,
    });
  });
  if (game.selected !== null && game.selected !== undefined) {
    ctx.save();
    ctx.fillStyle = '#f3e7c8';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Card selected — click an enemy to strike it, or click the card again to cancel.', VIEW_W / 2, 480);
    ctx.restore();
  }
}

function drawReward(ctx, game) {
  const reward = game.reward;
  drawTopBar(ctx, game);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(reward.elite ? 'Elite slain — take your spoils' : 'Victory — choose a card', VIEW_W / 2, 110);
  ctx.fillStyle = '#f3e7c8';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`+${reward.gold} gold${reward.relic ? `  ·  Relic found: ${RELICS[reward.relic].name}` : ''}`, VIEW_W / 2, 146);
  ctx.restore();
  const cw = 170;
  const ch = 226;
  reward.cards.forEach((card, i) => {
    const x = VIEW_W / 2 + (i - 1) * 210 - cw / 2;
    drawCard(ctx, game, card, x, 240, cw, ch, { index: i, register: true });
  });
  button(ctx, game, 'skipReward', VIEW_W / 2 - 80, 520, 160, 48, 'Skip');
  ctx.save();
  ctx.fillStyle = '#b9aec4';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click a card to add it to your deck.', VIEW_W / 2, 600);
  ctx.restore();
}

function drawRest(ctx, game) {
  drawTopBar(ctx, game);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Lantern Rest', VIEW_W / 2, 130);
  ctx.fillStyle = '#f3e7c8';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('A quiet alcove. Tend your wounds or sharpen a card.', VIEW_W / 2, 168);
  ctx.restore();
  button(ctx, game, 'restHeal', VIEW_W / 2 - 260, 260, 240, 64, `Rest — heal ${game.rest.heal} HP`);
  button(ctx, game, 'restUpgrade', VIEW_W / 2 + 20, 260, 240, 64, 'Sharpen a card');
  button(ctx, game, 'restLeave', VIEW_W / 2 - 80, 380, 160, 48, 'Move on');
  ctx.save();
  ctx.fillStyle = '#b9aec4';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  if (game.rest.upgraded) ctx.fillText(`Sharpened: ${game.rest.upgraded}`, VIEW_W / 2, 470);
  else ctx.fillText('Sharpening upgrades a random card in your deck.', VIEW_W / 2, 470);
  ctx.restore();
}

function drawTreasure(ctx, game) {
  drawTopBar(ctx, game);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('◉', VIEW_W / 2, 220);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Ember Cache', VIEW_W / 2, 280);
  ctx.fillStyle = '#f3e7c8';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`+${game.treasure.gold} gold${game.treasure.relic ? `  ·  Relic found: ${RELICS[game.treasure.relic].name}` : ''}`, VIEW_W / 2, 322);
  ctx.restore();
  button(ctx, game, 'treasureLeave', VIEW_W / 2 - 80, 400, 160, 52, 'Take it and go');
}

function drawEnd(ctx, game, won) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? GOLD : '#c0392b';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(won ? 'THE KING IS DARK' : 'THE LANTERN DIES', VIEW_W / 2, 240);
  ctx.fillStyle = '#f3e7c8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(
    won
      ? 'The Hollow King falls. Your lantern burns above the mine once more.'
      : 'The dark closes in. The mine keeps its embers — for now.',
    VIEW_W / 2, 300,
  );
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`Rooms cleared: ${game.run.roomsCleared}  ·  Gold: ${game.run.gold}  ·  Deck: ${game.run.deck.length} cards`, VIEW_W / 2, 350);
  ctx.restore();
  button(ctx, game, 'restart', VIEW_W / 2 - 110, 420, 220, 56, 'Descend again');
}

function drawFloats(ctx, game) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const f of game.floats) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}
