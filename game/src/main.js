// JAGA TERAS — Penjaga Terakhir Candi di Atas Awan. Turn-based tactics on stepped temple terraces:
// hold the highest terrace (+2 damage, +1 bow range per level), protect the Golden Arca, 8 maps.
import { VIEW, BOARD, PANEL, COLORS, SEED } from './config.js';
import { CLASSES, ENEMIES, PLAYER_ORDER } from './classes.js';
import { MAPS, PLAYER_STARTS } from './maps.js';
import { terrainAt, elevationAt, TERRAIN_LEGEND } from './terrain.js';
import { moveRange, manhattan } from './pathfind.js';
import { turnOrder, phaseLabel } from './turn-order.js';
import { previewDamage, inRange, attackRange } from './preview.js';
import { resolveAttack } from './combat.js';
import { enemyIntent, chooseEnemyMove, enemyTarget } from './enemy-ai.js';
import { gamelanPerang, elephantTrample } from './abilities.js';
import { freshCampaign, starsFor, applyVictory } from './campaign.js';
import { makeRng } from './random.js';
import { drawUnit, drawArca } from './render-units.js';
import { panel, wrapText, hpBar } from './hud.js';
import { playSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width; canvas.height = VIEW.height;
let nextId = 1;
const G = {
  screen: 'title', campaign: freshCampaign(), mapIndex: 0, map: MAPS[0], units: [],
  arca: { x: 4, y: 0, hp: 15, maxHp: 15 }, turn: 1, phase: 'player', selectedId: null,
  previewId: null, log: [], banner: '', seed: SEED, rng: makeRng(SEED), stars: 0,
  hover: null, cursor: { x: 4, y: 1 }, busy: false, buttons: [], floaters: [],
};
function makeUnit(kind, side, x, y) {
  const base = side === 'player' ? CLASSES[kind] : ENEMIES[kind];
  const lvl = side === 'player' ? G.campaign.level - 1 : 0;
  return { id: nextId++, kind, side, x, y, name: base.name, short: base.short, color: base.color,
    note: base.note, maxHp: base.hp + lvl * 2, hp: base.hp + lvl * 2, move: base.move,
    range: base.range, dmg: base.dmg + lvl, speed: base.speed, acted: false, moved: false, buff: 0 };
}
function setupMap(index) {
  G.mapIndex = index; G.map = MAPS[index]; G.screen = 'battle';
  G.turn = 1; G.phase = 'player'; G.selectedId = null; G.previewId = null; G.busy = false;
  G.rng = makeRng(G.seed + index * 977);
  G.banner = 'REBUT TERAS TERTINGGI: +2 DAMAGE PER TINGKAT';
  let ax = 4, ay = 0;
  G.map.rows.forEach((row, y) => { const x = row.indexOf('A'); if (x >= 0) { ax = x; ay = y; } });
  G.arca = { x: ax, y: ay, hp: G.map.arcaHp, maxHp: G.map.arcaHp };
  G.units = PLAYER_ORDER.map((kind, i) => makeUnit(kind, 'player', PLAYER_STARTS[i][0], PLAYER_STARTS[i][1]));
  for (const [kind, x, y] of G.map.enemies) G.units.push(makeUnit(kind, 'enemy', x, y));
  G.log = ['Peta ' + (index + 1) + '/8 ' + G.map.name + ': ' + G.map.enemies.length + ' perampok naik.',
           'Klik penjaga: overlay gerak + jangkauan. Klik musuh: preview.'];
  selectUnit(G.units.find(u => u.kind === 'pemanah'));
}
function unitAt(x, y) { return G.units.find(u => u.hp > 0 && u.x === x && u.y === y); }
function selected() { return G.units.find(u => u.id === G.selectedId && u.hp > 0); }
function selectUnit(u) { G.selectedId = u ? u.id : null; G.previewId = null; if (u) G.cursor = { x: u.x, y: u.y }; }
function addLog(lines) { for (const l of [].concat(lines)) G.log.push(l); G.log = G.log.slice(-6); }
function floater(x, y, text, color) { G.floaters.push({ x, y, text, color, t: Date.now() }); }
function checkEnd() {
  if (G.screen !== 'battle') return true;
  const foes = G.units.filter(u => u.side === 'enemy' && u.hp > 0).length;
  const alive = G.units.filter(u => u.side === 'player' && u.hp > 0).length;
  if (foes === 0 || (G.turn > G.map.maxTurns && G.arca.hp > 0)) {
    G.stars = starsFor(G); applyVictory(G.campaign, G.mapIndex, G.stars);
    G.screen = 'victory'; G.phase = 'done'; playSound('win');
    addLog(['Gelombang bersih. Arca Emas utuh ' + G.arca.hp + '/' + G.arca.maxHp + '.']);
    return true;
  }
  if (G.arca.hp <= 0 || alive === 0) {
    G.screen = 'defeat'; G.phase = 'done'; playSound('lose');
    addLog([G.arca.hp <= 0 ? 'Arca Emas jatuh ke tangan perampok.' : 'Regu penjaga habis.']);
    return true;
  }
  return false;
}
function finishUnit(u) {
  u.acted = true; G.previewId = null;
  if (checkEnd()) return;
  const next = G.units.find(p => p.side === 'player' && p.hp > 0 && !p.acted);
  if (next) selectUnit(next);
  else { addLog(['Semua penjaga sudah jalan — giliran perampok.']); enemyPhase(); }
}
function playerAttack(att, def) {
  const before = def.hp;
  addLog(resolveAttack(G, att, def));
  floater(def.x, def.y, '-' + Math.max(0, before - def.hp), '#fde047');
  playSound(att.kind === 'pemanah' ? 'arrow' : 'slash');
  finishUnit(att);
}
function useGamelan(dalang) {
  const hit = gamelanPerang(G, dalang);
  G.banner = 'GAMELAN PERANG: +3 DAMAGE UNTUK ' + hit.length + ' SEKUTU';
  addLog(['Dalang: Gamelan Perang +3 dmg, sembuh 3 (' + hit.map(u => u.short).join(', ') + ').']);
  playSound('gong'); finishUnit(dalang);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function enemyPhase() {
  if (G.busy || G.screen !== 'battle') return;
  G.busy = true; G.phase = 'enemy'; G.selectedId = null; G.previewId = null; draw();
  await sleep(500);
  for (const e of turnOrder(G.units).filter(u => u.side === 'enemy')) {
    if (G.screen !== 'battle' || e.hp <= 0) continue;
    G.selectedId = e.id; draw(); await sleep(320);
    const [mx, my] = chooseEnemyMove(G, e);
    if (mx !== e.x || my !== e.y) { e.x = mx; e.y = my; playSound('move'); draw(); await sleep(320); }
    const target = enemyTarget(G, e);
    if (target === 'arca') {
      const dmg = Math.max(1, e.dmg - 2); G.arca.hp -= dmg;
      addLog([e.name + ' menghantam Arca Emas: ' + dmg + ' dmg (sisa ' + Math.max(0, G.arca.hp) + ').']);
      floater(G.arca.x, G.arca.y, '-' + dmg, '#f87171'); playSound('gajah');
    } else if (target) {
      const before = target.hp;
      addLog(resolveAttack(G, e, target));
      floater(target.x, target.y, '-' + Math.max(0, before - target.hp), '#fca5a5');
      playSound(e.kind === 'pemanahR' ? 'arrow' : 'slash');
    } else addLog([e.name + ' naik tangga menuju Arca Emas.']);
    draw();
    if (checkEnd()) { G.busy = false; draw(); return; }
    await sleep(380);
  }
  G.turn++; G.phase = 'player'; G.busy = false;
  for (const u of G.units) { u.acted = false; u.moved = false; if (u.side === 'player') u.buff = 0; }
  if (checkEnd()) { draw(); return; }
  G.banner = 'GILIRAN ' + G.turn + ' — REBUT TERAS TERTINGGI: +2 DAMAGE PER TINGKAT';
  selectUnit(G.units.find(u => u.side === 'player' && u.hp > 0));
  draw();
}
function tileFromEvent(ev) {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * VIEW.width / r.width;
  const py = (ev.clientY - r.top) * VIEW.height / r.height;
  return { px, py, x: Math.floor((px - BOARD.x) / BOARD.cellW), y: Math.floor((py - BOARD.y) / BOARD.cellH) };
}
function clickTile(x, y) {
  if (G.screen !== 'battle' || G.phase !== 'player' || G.busy) return;
  if (x < 0 || y < 0 || x > 9 || y > 7) return;
  G.cursor = { x, y };
  const clicked = unitAt(x, y);
  const sel = selected();
  if (clicked && clicked.side === 'player' && !clicked.acted) { selectUnit(clicked); playSound('move'); return; }
  if (!sel || sel.side !== 'player' || sel.acted) return;
  if (clicked && clicked.side === 'enemy') {
    if (!inRange(G, sel, clicked)) { addLog([clicked.name + ' di luar jangkauan ' + sel.name + ' (' + attackRange(G, sel).join('-') + '). Naik teras untuk +jangkauan panah.']); return; }
    if (G.previewId === clicked.id) playerAttack(sel, clicked);
    else { G.previewId = clicked.id; addLog(['Preview: klik musuh sekali lagi / Enter untuk menyerang.']); }
    return;
  }
  if (clicked === sel) { addLog([sel.name + ' menunggu di teras tingkat ' + elevationAt(G.map, sel.x, sel.y) + '.']); finishUnit(sel); return; }
  if (!sel.moved) {
    const range = moveRange(G, sel);
    if (range.dist.has(x + ',' + y) && !(x === sel.x && y === sel.y)) {
      sel.x = x; sel.y = y; sel.moved = true; G.previewId = null; playSound('move');
      addLog([sel.name + ' pindah ke teras tingkat ' + elevationAt(G.map, x, y) + '. Klik musuh untuk preview serangan.']);
      if (sel.kind === 'gajah') {
        const hit = elephantTrample(G, sel);
        if (hit.length) { addLog(['Gajah Perang menginjak 2x2: ' + hit.map(u => u.name).join(', ') + ' -3 HP.']); playSound('gajah'); checkEnd(); }
      }
    }
  }
}
canvas.addEventListener('click', ev => {
  const { px, py, x, y } = tileFromEvent(ev);
  for (const b of G.buttons) if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) { b.fn(); draw(); return; }
  clickTile(x, y); draw();
});
canvas.addEventListener('mousemove', ev => {
  const { x, y } = tileFromEvent(ev);
  G.hover = (x >= 0 && y >= 0 && x <= 9 && y <= 7) ? { x, y } : null;
  const sel = selected();
  if (G.screen === 'battle' && G.phase === 'player' && sel && sel.side === 'player' && G.hover) {
    const u = unitAt(x, y);
    if (u && u.side === 'enemy' && inRange(G, sel, u)) G.previewId = u.id;
  }
  draw();
});
window.addEventListener('keydown', ev => {
  if (ev.key === 'Tab') {
    ev.preventDefault();
    const ready = G.units.filter(u => u.side === 'player' && u.hp > 0 && !u.acted);
    if (ready.length) { const i = ready.findIndex(u => u.id === G.selectedId); selectUnit(ready[(i + 1) % ready.length]); }
  } else if (ev.key === ' ') {
    ev.preventDefault();
    if (G.screen === 'battle' && G.phase === 'player' && !G.busy) enemyPhase();
    else if (G.screen === 'title') setupMap(Math.min(G.campaign.unlocked - 1, 7));
  } else if (ev.key === 'Escape') {
    if (G.screen === 'battle') { G.screen = 'title'; } else G.previewId = null;
  } else if (ev.key === 'Enter') {
    const sel = selected(), def = G.units.find(u => u.id === G.previewId && u.hp > 0);
    if (sel && def && G.phase === 'player') playerAttack(sel, def);
    else clickTile(G.cursor.x, G.cursor.y);
  } else if (ev.key.toLowerCase() === 'g') {
    const sel = selected();
    if (sel && sel.kind === 'dalang' && !sel.acted && G.phase === 'player') useGamelan(sel);
  } else if (ev.key.startsWith('Arrow')) {
    ev.preventDefault();
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    G.cursor.x = Math.max(0, Math.min(9, G.cursor.x + d[0]));
    G.cursor.y = Math.max(0, Math.min(7, G.cursor.y + d[1]));
  }
  draw();
});
function button(x, y, w, h, label, fn, fill = '#14532d') {
  G.buttons.push({ x, y, w, h, fn });
  panel(ctx, x, y, w, h, fill, COLORS.gold);
  ctx.fillStyle = '#fff7ed'; ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 7); ctx.textAlign = 'left';
}
function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, '#1e3a4c'); grad.addColorStop(0.55, '#33566b'); grad.addColorStop(1, '#17202b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(226,232,240,0.16)'; // cloud sea around the temple
  for (let i = 0; i < 26; i++) {
    const cx = (i * 173) % 1280, cy = 640 + ((i * 67) % 150);
    ctx.beginPath(); ctx.ellipse(cx, cy, 90, 17, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(15,23,42,0.55)'; // distant peaks
  for (const [px, ph] of [[60, 210], [300, 160], [1050, 230], [1220, 170]]) {
    ctx.beginPath(); ctx.moveTo(px - 150, 800); ctx.lineTo(px, 800 - ph); ctx.lineTo(px + 150, 800); ctx.closePath(); ctx.fill();
  }
}
function drawTopStrip() {
  panel(ctx, 12, 10, 1256, 56, 'rgba(13,24,36,0.94)', COLORS.gold);
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 25px system-ui';
  ctx.fillText('JAGA TERAS', 26, 46);
  ctx.fillStyle = '#f4e8cf'; ctx.font = 'bold 17px system-ui';
  ctx.fillText('PETA ' + (G.mapIndex + 1) + '/8 ' + G.map.name.toUpperCase(), 205, 32);
  ctx.fillStyle = G.phase === 'enemy' ? '#fca5a5' : '#86efac'; ctx.font = 'bold 17px system-ui';
  ctx.fillText(phaseLabel(G.phase) + '  •  ' + G.turn + '/' + G.map.maxTurns, 205, 56);
  // initiative strip: order of every living unit, active ringed, spent dimmed
  const order = turnOrder(G.units);
  const x0 = 492, step = Math.min(47, 520 / Math.max(1, order.length));
  ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px system-ui'; ctx.fillText('URUTAN GILIRAN', x0, 24);
  order.forEach((u, i) => {
    const cx = x0 + 24 + i * step, cy = 46;
    ctx.fillStyle = u.side === 'player' ? '#14532d' : '#7c2d12';
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = u.id === G.selectedId ? '#fde047' : (u.side === 'player' ? '#22c55e' : '#ef4444');
    ctx.lineWidth = u.id === G.selectedId ? 4 : 2; ctx.stroke();
    drawUnit(ctx, u, cx, cy + 3, 26, { spent: u.side === 'player' && u.acted });
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(String(u.speed), cx, cy + 30); ctx.textAlign = 'left';
    if (i < order.length - 1) { ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 14px system-ui'; ctx.fillText('›', cx + step / 2 - 3, cy + 5); }
  });
  ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'right';
  ctx.fillText('SEED ' + G.seed, 1252, 32);
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 16px system-ui';
  ctx.fillText('ARCA EMAS ' + Math.max(0, G.arca.hp) + '/' + G.arca.maxHp + (G.arca.hp >= G.arca.maxHp ? ' UTUH' : ''), 1252, 56);
  ctx.textAlign = 'left';
}
function drawBoard() {
  const sel = selected();
  const range = sel && sel.side === 'player' && !sel.acted && !sel.moved && G.phase === 'player' ? moveRange(G, sel) : null;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 10; x++) {
    const px = BOARD.x + x * BOARD.cellW, py = BOARD.y + y * BOARD.cellH;
    const t = terrainAt(G.map, x, y), elev = elevationAt(G.map, x, y);
    ctx.fillStyle = COLORS.stone[elev]; ctx.fillRect(px, py, BOARD.cellW, BOARD.cellH);
    ctx.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(px, py, BOARD.cellW, BOARD.cellH);
    ctx.strokeStyle = COLORS.stoneEdge; ctx.lineWidth = 1.5; ctx.strokeRect(px + 0.5, py + 0.5, BOARD.cellW - 1, BOARD.cellH - 1);
    // terrace front face on the south edge of higher bands
    if (y < 7 && elevationAt(G.map, x, y + 1) < elev) {
      ctx.fillStyle = 'rgba(71,60,44,0.85)'; ctx.fillRect(px, py + BOARD.cellH - 9, BOARD.cellW, 9);
      ctx.fillStyle = '#e8b93e'; ctx.fillRect(px, py + BOARD.cellH - 11, BOARD.cellW, 2);
    }
    if (t === 'F') { // teak trees
      for (const [ox, oy, s] of [[22, 32, 15], [54, 26, 12], [40, 50, 14]]) {
        ctx.fillStyle = '#5b3a1e'; ctx.fillRect(px + ox - 3, py + oy, 6, 16);
        ctx.fillStyle = COLORS.forest; ctx.beginPath(); ctx.arc(px + ox, py + oy - 6, s, 0, 7); ctx.fill();
        ctx.fillStyle = '#3f8f5f'; ctx.beginPath(); ctx.arc(px + ox - 6, py + oy - 13, s * 0.6, 0, 7); ctx.fill();
      }
    } else if (t === '~') {
      ctx.fillStyle = COLORS.pond; ctx.beginPath(); ctx.ellipse(px + 40, py + 38, 32, 23, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
      for (const oy of [30, 42]) { ctx.beginPath(); ctx.moveTo(px + 22, py + oy); ctx.quadraticCurveTo(px + 31, py + oy - 5, px + 40, py + oy); ctx.quadraticCurveTo(px + 49, py + oy + 5, px + 58, py + oy); ctx.stroke(); }
    } else if (t === 'S') {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? '#a89a7c' : '#c9bb96';
        ctx.fillRect(px + 8, py + 8 + i * 15, BOARD.cellW - 16, 12);
      }
      ctx.fillStyle = '#5b4a2a'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('TANGGA', px + 40, py + 66); ctx.textAlign = 'left';
    } else if (t === '#') {
      ctx.fillStyle = '#5d5348'; ctx.fillRect(px + 2, py + 10, BOARD.cellW - 4, BOARD.cellH - 14);
      ctx.fillStyle = '#776b5c'; ctx.fillRect(px + 2, py + 10, BOARD.cellW - 4, 10);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + 26, py + 12); ctx.lineTo(px + 26, py + 66);
      ctx.moveTo(px + 53, py + 12); ctx.lineTo(px + 53, py + 66); ctx.stroke();
    } else if (t === 'o') {
      ctx.fillStyle = '#44403c'; ctx.fillRect(px + 34, py + 30, 10, 34);
      const fl = ctx.createRadialGradient(px + 39, py + 22, 2, px + 39, py + 22, 22);
      fl.addColorStop(0, '#fef08a'); fl.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(px + 39, py + 22, 22, 0, 7); ctx.fill();
    }
    // elevation number, always readable
    ctx.fillStyle = 'rgba(13,24,36,0.78)'; ctx.fillRect(px + 3, py + 3, 21, 18);
    ctx.fillStyle = '#fde68a'; ctx.font = 'bold 13px system-ui'; ctx.fillText('T' + elev, px + 6, py + 17);
    // thin move overlay that never hides the board
    if (range && range.dist.has(x + ',' + y) && !(sel.x === x && sel.y === y)) {
      ctx.fillStyle = 'rgba(46,111,216,0.30)'; ctx.fillRect(px + 2, py + 2, BOARD.cellW - 4, BOARD.cellH - 4);
      ctx.strokeStyle = 'rgba(147,197,253,0.95)'; ctx.lineWidth = 2;
      ctx.strokeRect(px + 3, py + 3, BOARD.cellW - 6, BOARD.cellH - 6);
      ctx.fillStyle = '#dbeafe'; ctx.font = 'bold 12px system-ui';
      ctx.fillText(String(range.dist.get(x + ',' + y)), px + BOARD.cellW - 16, py + 16);
    }
  }
  // attackable enemies: red ring only, board stays visible
  if (sel && sel.side === 'player' && !sel.acted && G.phase === 'player') {
    for (const e of G.units.filter(u => u.side === 'enemy' && u.hp > 0 && inRange(G, sel, u))) {
      const px = BOARD.x + e.x * BOARD.cellW, py = BOARD.y + e.y * BOARD.cellH;
      ctx.fillStyle = 'rgba(198,59,46,0.20)'; ctx.fillRect(px + 2, py + 2, BOARD.cellW - 4, BOARD.cellH - 4);
      ctx.strokeStyle = e.id === G.previewId ? '#fde047' : '#ef4444'; ctx.lineWidth = e.id === G.previewId ? 5 : 3;
      ctx.strokeRect(px + 3, py + 3, BOARD.cellW - 6, BOARD.cellH - 6);
    }
  }
  if (G.hover && G.screen === 'battle') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
    ctx.strokeRect(BOARD.x + G.hover.x * BOARD.cellW + 1, BOARD.y + G.hover.y * BOARD.cellH + 1, BOARD.cellW - 2, BOARD.cellH - 2);
  }
  ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
  ctx.strokeRect(BOARD.x + G.cursor.x * BOARD.cellW + 5, BOARD.y + G.cursor.y * BOARD.cellH + 5, BOARD.cellW - 10, BOARD.cellH - 10);
  ctx.setLineDash([]);
  // Arca + units, south rows last
  const ax = BOARD.x + G.arca.x * BOARD.cellW + BOARD.cellW / 2;
  const ay = BOARD.y + G.arca.y * BOARD.cellH + BOARD.cellH / 2;
  drawArca(ctx, ax, ay, 86, G.arca.hp, G.arca.maxHp);
  hpBar(ctx, ax - 34, ay + 26, 68, Math.max(0, G.arca.hp), G.arca.maxHp, 'ARCA ' + Math.max(0, G.arca.hp) + '/' + G.arca.maxHp);
  const sorted = G.units.filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const cx = BOARD.x + u.x * BOARD.cellW + BOARD.cellW / 2;
    const cy = BOARD.y + u.y * BOARD.cellH + BOARD.cellH / 2 + 4;
    drawUnit(ctx, u, cx, cy, 62, { active: u.id === G.selectedId, spent: u.side === 'player' && u.acted });
    hpBar(ctx, cx - 32, cy + 25, 64, u.hp, u.maxHp, u.hp + '/' + u.maxHp);
    ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
    const label = u.short + (u.buff ? ' +3' : '');
    ctx.fillStyle = 'rgba(13,24,36,0.85)';
    ctx.fillRect(cx - ctx.measureText(label).width / 2 - 4, cy - 46, ctx.measureText(label).width + 8, 15);
    ctx.fillStyle = u.side === 'player' ? '#bbf7d0' : '#fecaca';
    ctx.fillText(label, cx, cy - 34); ctx.textAlign = 'left';
    if (u.side === 'enemy' && G.screen === 'battle') {
      const intent = enemyIntent(G, u);
      ctx.font = 'bold 10px system-ui'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(124,45,18,0.92)';
      const iy = u.y >= 7 ? cy - 62 : cy + 40;
      ctx.fillRect(cx - ctx.measureText(intent).width / 2 - 4, iy, ctx.measureText(intent).width + 8, 14);
      ctx.fillStyle = '#ffedd5'; ctx.fillText(intent, cx, iy + 11); ctx.textAlign = 'left';
    }
  }
  const now = Date.now();
  G.floaters = G.floaters.filter(f => now - f.t < 1400);
  for (const f of G.floaters) {
    ctx.fillStyle = f.color; ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(f.text, BOARD.x + f.x * BOARD.cellW + 40, BOARD.y + f.y * BOARD.cellH + 18 - (now - f.t) / 40);
    ctx.textAlign = 'left';
  }
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3;
  ctx.strokeRect(BOARD.x - 2, BOARD.y - 2, BOARD.cols * BOARD.cellW + 4, BOARD.rows * BOARD.cellH + 4);
}
function drawPanel() {
  panel(ctx, PANEL.x, PANEL.y, PANEL.width, PANEL.height, 'rgba(16,28,42,0.96)', COLORS.gold);
  const x = PANEL.x + 18; let y = PANEL.y + 30;
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 19px system-ui';
  ctx.fillText('OBJEKTIF', x, y); y += 24;
  ctx.fillStyle = '#f4e8cf'; ctx.font = '17px system-ui';
  y += wrapText(ctx, G.map.objective, x, y, PANEL.width - 36, 21, 3) * 21 + 8;
  const sel = selected();
  const def = G.units.find(u => u.id === G.previewId && u.hp > 0);
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 19px system-ui';
  ctx.fillText(def && sel ? 'PREVIEW SERANGAN' : 'UNIT TERPILIH', x, y); y += 8;
  panel(ctx, x, y, PANEL.width - 36, def && sel ? 168 : 96, 'rgba(244,232,207,0.10)', 'rgba(232,185,62,0.55)');
  y += 30;
  if (sel) {
    drawUnit(ctx, sel, x + 34, y + 12, 58, {});
    ctx.fillStyle = '#fff7ed'; ctx.font = 'bold 21px system-ui';
    ctx.fillText(sel.name + (sel.buff ? '  (+3 gamelan)' : ''), x + 74, y);
    ctx.font = '17px system-ui'; ctx.fillStyle = '#e2e8f0';
    const rng = attackRange(G, sel);
    ctx.fillText('HP ' + sel.hp + '/' + sel.maxHp + ' • gerak ' + sel.move + ' • jarak ' + rng[0] + '-' + rng[1] + ' • dmg ' + sel.dmg, x + 74, y + 26);
    ctx.font = '15px system-ui'; ctx.fillText('Teras T' + elevationAt(G.map, sel.x, sel.y) + ' • ' + sel.note, x + 74, y + 50);
    y += 66;
    if (def && sel.side === 'player') {
      const p = previewDamage(G, sel, def);
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 20px system-ui';
      ctx.fillText(sel.short + ' -> ' + def.name + ': damage ' + p.dmg, x + 12, y);
      ctx.fillStyle = '#f4e8cf'; ctx.font = '17px system-ui';
      ctx.fillText('(' + p.breakdown + ')  •  kena ' + p.hit + '%', x + 12, y + 24);
      ctx.fillText(p.counter ? 'Balasan ' + p.counter + ' dmg bila ia selamat' : 'Balasan 0 (di luar jangkauan)', x + 12, y + 48);
      y += 80;
    } else y += 40;
  } else { ctx.fillStyle = '#e2e8f0'; ctx.font = '17px system-ui'; ctx.fillText('Klik penjaga untuk melihat gerak + jangkauan.', x + 12, y); y += 70; }
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 19px system-ui';
  ctx.fillText('TERRAIN BERANGKA', x, y); y += 25;
  ctx.fillStyle = '#e2e8f0'; ctx.font = '16px system-ui';
  for (const line of TERRAIN_LEGEND) { ctx.fillText('• ' + line, x + 4, y); y += 21; }
  y += 6;
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 19px system-ui';
  ctx.fillText('LOG TEMPUR', x, y); y += 24;
  ctx.fillStyle = '#f4e8cf'; ctx.font = '15px system-ui';
  for (const line of G.log.slice(-3)) y += wrapText(ctx, line, x, y, PANEL.width - 36, 19, 2) * 19 + 3;
}
function drawBottom() {
  panel(ctx, 12, 696, 1256, 92, 'rgba(13,24,36,0.94)', COLORS.gold);
  ctx.fillStyle = '#f4e8cf'; ctx.font = 'bold 18px system-ui';
  ctx.fillText('Klik unit • Klik petak biru = pindah • Klik musuh merah = preview, klik lagi = serang', 28, 728);
  ctx.font = '16px system-ui'; ctx.fillStyle = '#cbd5e1';
  ctx.fillText('Tab unit berikut • Spasi akhiri giliran • G Gamelan (Dalang) • Enter serang • Esc kampanye', 28, 756);
  const sel = selected();
  if (G.screen === 'battle' && G.phase === 'player') {
    if (sel && sel.kind === 'dalang' && !sel.acted)
      button(700, 716, 170, 52, 'GAMELAN +3 [G]', () => useGamelan(sel), '#92400e');
    if (sel && sel.side === 'player' && !sel.acted)
      button(880, 716, 170, 52, 'TUNGGU DI TERAS', () => { addLog([sel.name + ' menunggu di teras tingkat ' + elevationAt(G.map, sel.x, sel.y) + '.']); finishUnit(sel); }, '#334155');
    button(1066, 716, 186, 52, 'AKHIRI GILIRAN', () => enemyPhase(), '#7c2d12');
  }
}
function drawBanner() {
  panel(ctx, 12, 72, 794, 38, 'rgba(120,53,15,0.95)', COLORS.gold);
  ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 21px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(G.banner, 409, 98); ctx.textAlign = 'left';
  panel(ctx, 820, 72, 448, 38, 'rgba(13,24,36,0.94)', COLORS.gold);
  const foes = G.units.filter(u => u.side === 'enemy' && u.hp > 0).length;
  ctx.fillStyle = '#f4e8cf'; ctx.font = 'bold 18px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('PERAMPOK TERSISA ' + foes + '  •  REGU Lv ' + G.campaign.level, 1044, 98);
  ctx.textAlign = 'left';
}
function drawTitle() {
  drawBackground(); G.buttons = [];
  panel(ctx, 24, 20, 1232, 760, 'rgba(13,24,36,0.92)', COLORS.gold);
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 64px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('JAGA TERAS', 640, 92);
  ctx.fillStyle = '#f4e8cf'; ctx.font = 'bold 24px system-ui';
  ctx.font = 'bold 21px system-ui';
  ctx.fillText('Penjaga Terakhir Candi di Atas Awan — rebut teras tertinggi: +2 damage, +1 panah per tingkat', 640, 128);
  ctx.font = '18px system-ui'; ctx.fillStyle = '#cbd5e1';
  ctx.fillText('5 kelas penjaga • 8 peta candi berundak • urutan giliran terlihat • preview damage berangka • Arca Emas dilindungi', 640, 156);
  ctx.textAlign = 'left';
  // campaign map cards
  MAPS.forEach((m, i) => {
    const cx = 48 + (i % 4) * 302, cy = 178 + Math.floor(i / 4) * 150;
    const locked = i + 1 > G.campaign.unlocked;
    panel(ctx, cx, cy, 284, 134, locked ? 'rgba(51,65,85,0.85)' : 'rgba(20,83,45,0.88)', COLORS.gold);
    ctx.fillStyle = '#fde68a'; ctx.font = 'bold 20px system-ui';
    ctx.fillText('PETA ' + (i + 1) + '/8  ' + m.name, cx + 14, cy + 30);
    ctx.fillStyle = '#f4e8cf'; ctx.font = '15px system-ui';
    wrapText(ctx, m.objective, cx + 14, cy + 54, 256, 19, 2);
    ctx.font = 'bold 20px system-ui'; ctx.fillStyle = COLORS.gold;
    ctx.fillText(locked ? 'TERKUNCI' : '★'.repeat(G.campaign.stars[i]) + '☆'.repeat(3 - G.campaign.stars[i]) + '  ' + m.enemies.length + ' perampok', cx + 14, cy + 118);
    if (!locked) G.buttons.push({ x: cx, y: cy, w: 284, h: 134, fn: () => setupMap(i) });
  });
  // class cards with silhouettes
  ctx.fillStyle = COLORS.gold; ctx.font = 'bold 21px system-ui';
  ctx.fillText('REGU PENJAGA (Lv ' + G.campaign.level + ') — klik peta untuk mulai, Spasi lanjut peta terakhir terbuka', 48, 512);
  PLAYER_ORDER.forEach((kind, i) => {
    const cx = 48 + i * 242, cy = 528;
    const c = CLASSES[kind];
    panel(ctx, cx, cy, 226, 150, 'rgba(244,232,207,0.10)', 'rgba(232,185,62,0.6)');
    drawUnit(ctx, { kind, side: 'player', color: c.color }, cx + 46, cy + 68, 64, {});
    ctx.fillStyle = '#fff7ed'; ctx.font = 'bold 17px system-ui';
    wrapText(ctx, c.name, cx + 96, cy + 34, 122, 20, 2);
    ctx.font = '15px system-ui'; ctx.fillStyle = '#e2e8f0';
    ctx.fillText('HP ' + c.hp + ' gerak ' + c.move, cx + 96, cy + 82);
    ctx.fillText('jangkauan ' + c.range.join('-'), cx + 96, cy + 104);
    ctx.fillText('dmg ' + c.dmg + ' spd ' + c.speed, cx + 96, cy + 126);
  });
  ctx.fillStyle = '#f4e8cf'; ctx.font = 'bold 18px system-ui'; ctx.textAlign = 'center';
  ctx.font = 'bold 16px system-ui';
  ctx.fillText('Klik unit → petak biru pindah → musuh merah preview → klik lagi serang. Spasi akhiri giliran!', 640, 724);
  ctx.fillStyle = '#94a3b8'; ctx.font = '15px system-ui';
  ctx.fillText('Seed ' + G.seed + ' • terrain: teras +2 dmg/tingkat • hutan jati -20% kena • kolam suci gerak x2 • tangga titik cekik', 640, 752);
  ctx.textAlign = 'left';
}
function drawEnd() {
  drawBackground(); G.buttons = [];
  drawTopStrip(); drawBanner(); drawBoard(); drawPanel(); drawBottom();
  ctx.fillStyle = 'rgba(10,16,24,0.62)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 290, 190, 700, 400, 'rgba(16,28,42,0.98)', COLORS.gold);
  ctx.textAlign = 'center';
  if (G.screen === 'victory') {
    ctx.fillStyle = COLORS.gold; ctx.font = 'bold 54px system-ui';
    ctx.fillText('TERAS BERTAHAN!', 640, 262);
    ctx.font = 'bold 64px system-ui'; ctx.fillText('★'.repeat(G.stars) + '☆'.repeat(3 - G.stars), 640, 336);
    ctx.fillStyle = '#f4e8cf'; ctx.font = 'bold 22px system-ui';
    ctx.fillText('Peta ' + (G.mapIndex + 1) + '/8 ' + G.map.name + ' bersih di giliran ' + G.turn, 640, 384);
    ctx.font = '19px system-ui';
    ctx.fillText('Arca Emas utuh ' + Math.max(0, G.arca.hp) + '/' + G.arca.maxHp + ' • regu Lv ' + G.campaign.level + ' (+2 HP, +1 dmg per level)', 640, 420);
    ctx.fillText(G.mapIndex < 7 ? 'Peta berikutnya: ' + MAPS[G.mapIndex + 1].name : 'Kampanye tamat — Arca Emas selamat di puncak!', 640, 452);
    if (G.mapIndex < 7) button(430, 486, 200, 56, 'PETA BERIKUTNYA', () => setupMap(G.mapIndex + 1));
    button(660, 486, 190, 56, 'KAMPANYE', () => { G.screen = 'title'; }, '#334155');
  } else {
    ctx.fillStyle = '#f87171'; ctx.font = 'bold 54px system-ui';
    ctx.fillText('ARCA JATUH', 640, 272);
    ctx.fillStyle = '#f4e8cf'; ctx.font = 'bold 22px system-ui';
    ctx.fillText(G.log[G.log.length - 1] || 'Perampok merebut puncak.', 640, 330);
    ctx.font = '19px system-ui';
    ctx.fillText('Rebut teras tertinggi lebih dulu: +2 damage per tingkat, tangga adalah titik cekik.', 640, 372);
    button(430, 440, 200, 56, 'COBA LAGI', () => setupMap(G.mapIndex));
    button(660, 440, 190, 56, 'KAMPANYE', () => { G.screen = 'title'; }, '#334155');
  }
  ctx.textAlign = 'left';
}
function draw() {
  G.buttons = [];
  if (G.screen === 'title') { drawTitle(); return; }
  if (G.screen === 'victory' || G.screen === 'defeat') { drawEnd(); return; }
  drawBackground(); drawTopStrip(); drawBanner(); drawBoard(); drawPanel(); drawBottom();
}
const api = {
  state: G, setupMap,
  place(kind, x, y) { const u = G.units.find(v => v.kind === kind && v.side === 'player'); if (u) { u.x = x; u.y = y; } },
  hurt(kind, dmg) { const u = G.units.find(v => v.kind === kind && v.side === 'player'); if (u) u.hp -= dmg; },
  select(kind) { selectUnit(G.units.find(v => v.kind === kind && v.side === 'player')); },
  gamelan(dalang) { gamelanPerang(G, dalang); },
};
const params = new URLSearchParams(location.search);
if (params.get('seed')) { G.seed = Number(params.get('seed')) || G.seed; }
if (params.get('shot')) stageShot(params.get('shot'), api);
else if (params.get('map')) setupMap(Math.max(0, Math.min(7, Number(params.get('map')) - 1)));
draw();
setInterval(() => { if (G.floaters.length) draw(); }, 120);
document.getElementById('status').textContent =
  'Jaga Teras: turn-based tactics, rebut teras tertinggi, lindungi Arca Emas di 8 peta candi.';
