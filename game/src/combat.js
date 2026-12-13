// Attack resolution with a combat log that always says why a shot missed.
import { previewDamage } from './preview.js';
import { coverOf } from './terrain.js';
import { rollPercent } from './random.js';
export function resolveAttack(state, att, def) {
  const p = previewDamage(state, att, def);
  const lines = [];
  if (rollPercent(state.rng, p.hit)) {
    def.hp -= p.dmg;
    lines.push(att.name + ' -> ' + def.name + ': ' + p.dmg + ' dmg (' + p.breakdown + ')');
    if (def.hp <= 0) { def.hp = 0; lines.push(def.name + ' tumbang.'); return lines; }
  } else {
    const cover = coverOf(state.map, def);
    lines.push('Meleset — ' + def.name + (cover.label ? ' berlindung di ' + cover.label + ' (-20% kena)' : ' menghindar') + '.');
    return lines;
  }
  if (p.counter > 0 && rollPercent(state.rng, 80)) {
    att.hp -= p.counter;
    lines.push('Balasan ' + def.name + ': ' + p.counter + ' dmg ke ' + att.name + '.');
    if (att.hp <= 0) { att.hp = 0; lines.push(att.name + ' tumbang.'); }
  } else if (p.counter > 0) lines.push('Balasan ' + def.name + ' meleset.');
  else lines.push('Tanpa balasan — di luar jangkauan.');
  return lines;
}
