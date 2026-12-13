// Terrain rules with numbers: terrace height, teak cover, sacred-pond movement cost.
export function terrainAt(map, x, y) {
  if (x < 0 || y < 0 || x > 9 || y > 7) return '#';
  return map.rows[y][x];
}
export function elevationAt(map, x, y) { return map.elev[Math.max(0, Math.min(7, y))]; }
export function terraceBonus(map, att, def) {
  const diff = elevationAt(map, att.x, att.y) - elevationAt(map, def.x, def.y);
  return { diff, dmg: Math.max(0, diff) * 2, range: Math.max(0, diff) };
}
export function coverOf(map, unit) {
  return terrainAt(map, unit.x, unit.y) === 'F' ? { hit: -20, def: 2, label: 'hutan jati' } : { hit: 0, def: 0, label: '' };
}
export function moveCost(map, x, y) {
  const t = terrainAt(map, x, y);
  if (t === '#' || t === 'A') return Infinity;
  if (t === '~') return 2;
  return 1;
}
export const TERRAIN_LEGEND = [
  'Teras +2 dmg / tingkat', 'Panah +1 jangkauan / tingkat',
  'Hutan jati -20% kena, +2 def', 'Kolam suci gerak x2', 'Tangga = titik cekik',
];
