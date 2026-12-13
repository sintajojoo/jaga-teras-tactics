// Damage preview before any attack: damage, hit chance, counter, and the bonus breakdown.
import { coverOf, terraceBonus } from './terrain.js';
import { manhattan } from './pathfind.js';
export function attackRange(state, unit) {
  const bonus = unit.kind === 'pemanah' || unit.kind === 'pemanahR'
    ? Math.max(0, state.map.elev[unit.y]) : 0;
  return [unit.range[0], unit.range[1] + (unit.kind === 'pemanah' ? Math.max(0, state.map.elev[unit.y] - 1) : 0)];
}
export function inRange(state, att, def) {
  const [lo, hi] = attackRange(state, att);
  const d = manhattan(att, def);
  // Terrace height extends a guardian archer's reach over lower ground.
  const extra = att.kind === 'pemanah' ? Math.max(0, terraceBonus(state.map, att, def).diff) : 0;
  return d >= lo && d <= hi + extra;
}
export function previewDamage(state, att, def) {
  const tb = terraceBonus(state.map, att, def);
  const cover = coverOf(state.map, def);
  const antiHorse = att.kind === 'tombak' && def.kind === 'kuda' ? 3 : 0;
  const buff = att.buff || 0;
  const dmg = Math.max(1, att.dmg + tb.dmg + antiHorse + buff - cover.def);
  const hit = Math.max(35, Math.min(98, 80 + cover.hit + (tb.diff > 0 ? 5 : 0) - (tb.diff < 0 ? 10 : 0)));
  const counter = def.hp > 0 && inRange(state, def, att)
    ? Math.max(1, def.dmg + terraceBonus(state.map, def, att).dmg - coverOf(state, att).def) : 0;
  const parts = ['dasar ' + att.dmg];
  if (tb.dmg) parts.push('teras +' + tb.dmg);
  if (antiHorse) parts.push('anti-kuda +3');
  if (buff) parts.push('gamelan +' + buff);
  if (cover.def) parts.push('hutan -' + cover.def);
  return { dmg, hit, counter, diff: tb.diff, breakdown: parts.join(' + ').replace('+ -', '- ') + ' = ' + dmg };
}
