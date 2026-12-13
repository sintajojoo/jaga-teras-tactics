// Dijkstra move ranges over terrace terrain; occupied tiles and walls block.
import { moveCost } from './terrain.js';
export function moveRange(state, unit) {
  const key = (x, y) => x + ',' + y;
  const occupied = new Set(state.units.filter(u => u.hp > 0 && u !== unit).map(u => key(u.x, u.y)));
  const dist = new Map([[key(unit.x, unit.y), 0]]);
  const prev = new Map();
  const queue = [[0, unit.x, unit.y]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, x, y] = queue.shift();
    if (d > dist.get(key(x, y))) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx > 9 || ny > 7 || occupied.has(key(nx, ny))) continue;
      const c = moveCost(state.map, nx, ny);
      if (!isFinite(c)) continue;
      const nd = d + c;
      if (nd <= unit.move && nd < (dist.get(key(nx, ny)) ?? Infinity)) {
        dist.set(key(nx, ny), nd); prev.set(key(nx, ny), key(x, y)); queue.push([nd, nx, ny]);
      }
    }
  }
  return { dist, prev, key };
}
export function pathTo(range, unit, x, y) {
  const path = []; let k = range.key(x, y);
  if (!range.dist.has(k)) return path;
  while (k && k !== range.key(unit.x, unit.y)) {
    const [px, py] = k.split(',').map(Number); path.unshift([px, py]); k = range.prev.get(k);
  }
  return path;
}
export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
