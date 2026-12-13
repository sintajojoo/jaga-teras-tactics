// Dalang's Gamelan Perang: allies near the dalang gain +3 damage and heal 3 — abilities combine.
import { manhattan } from './pathfind.js';
export function gamelanPerang(state, dalang) {
  const affected = state.units.filter(u => u.side === 'player' && u.hp > 0 && manhattan(u, dalang) <= 2);
  for (const u of affected) { u.buff = 3; u.hp = Math.min(u.maxHp, u.hp + 3); }
  return affected;
}
export function elephantTrample(state, gajah) {
  const hit = state.units.filter(u => u.side === 'enemy' && u.hp > 0 &&
    Math.abs(u.x - gajah.x) <= 1 && Math.abs(u.y - gajah.y) <= 1);
  for (const u of hit) u.hp = Math.max(0, u.hp - 3);
  return hit;
}
