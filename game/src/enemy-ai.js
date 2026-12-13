// Raider AI that visibly moves: climb toward the Arca or nearest guardian, archers keep distance.
import { moveRange, manhattan } from './pathfind.js';
import { inRange } from './preview.js';
export function enemyIntent(state, e) {
  const arca = state.arca;
  if (manhattan(e, arca) <= 1) return 'SERANG ARCA!';
  const near = state.units.filter(u => u.side === 'player' && u.hp > 0)
    .sort((a, b) => manhattan(e, a) - manhattan(e, b))[0];
  if (near && inRange(state, e, near)) return 'SERANG!';
  return e.kind === 'pemanahR' ? 'JAGA JARAK' : 'KE ARCA';
}
export function chooseEnemyMove(state, e) {
  const range = moveRange(state, e);
  const targets = state.units.filter(u => u.side === 'player' && u.hp > 0);
  let best = [e.x, e.y], bestScore = Infinity;
  for (const k of range.dist.keys()) {
    const [x, y] = k.split(',').map(Number);
    const probe = { ...e, x, y };
    const toArca = manhattan(probe, state.arca);
    const toUnit = Math.min(...targets.map(t => manhattan(probe, t)), 99);
    let score = Math.min(toArca * 1.15, toUnit) - state.map.elev[y] * 0.35;
    if (e.kind === 'pemanahR') score = Math.abs(toUnit - 3) + toArca * 0.25 - state.map.elev[y] * 0.3;
    if (targets.some(t => inRange(state, probe, t))) score -= 2.2;
    if (score < bestScore) { bestScore = score; best = [x, y]; }
  }
  return best;
}
export function enemyTarget(state, e) {
  if (manhattan(e, state.arca) <= 1) return 'arca';
  const inR = state.units.filter(u => u.side === 'player' && u.hp > 0 && inRange(state, e, u));
  inR.sort((a, b) => a.hp - b.hp);
  return inR[0] || null;
}
