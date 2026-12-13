// Five guardian classes with distinct silhouettes, and four raider kinds, all numbered.
export const CLASSES = {
  keris:   { name: 'Pendekar Keris', short: 'KERIS',   hp: 22, move: 5, range: [1, 1], dmg: 7, speed: 9,  color: '#b91c1c', note: 'cepat, keris bergelombang' },
  tombak:  { name: 'Penombak',       short: 'TOMBAK',  hp: 26, move: 4, range: [1, 2], dmg: 6, speed: 6,  color: '#0f766e', note: 'jangkauan 2, anti-kuda +3' },
  pemanah: { name: 'Pemanah',        short: 'PEMANAH', hp: 18, move: 4, range: [2, 4], dmg: 5, speed: 8,  color: '#7c3aed', note: 'panah 2-4, +1 per teras' },
  dalang:  { name: 'Dalang',         short: 'DALANG',  hp: 20, move: 4, range: [1, 2], dmg: 3, speed: 7,  color: '#b45309', note: 'Gamelan Perang +3, sembuh 3' },
  gajah:   { name: 'Gajah Perang',   short: 'GAJAH',   hp: 38, move: 3, range: [1, 1], dmg: 9, speed: 4,  color: '#475569', note: 'HP besar, injak 2x2' },
};
export const ENEMIES = {
  perampok: { name: 'Perampok',        short: 'RAMPOK', hp: 16, move: 4, range: [1, 1], dmg: 5, speed: 6,  color: '#991b1b', note: 'menuju Arca Emas' },
  pemanahR: { name: 'Pemanah Rampok',  short: 'PANAH-R', hp: 13, move: 4, range: [2, 3], dmg: 4, speed: 7,  color: '#9a3412', note: 'menjaga jarak' },
  kuda:     { name: 'Penunggang Kuda', short: 'KUDA',   hp: 20, move: 6, range: [1, 1], dmg: 6, speed: 10, color: '#713f12', note: 'gerak 6, cepat' },
  kepala:   { name: 'Kepala Perampok', short: 'KEPALA', hp: 34, move: 4, range: [1, 2], dmg: 8, speed: 8,  color: '#581c87', note: 'boss puncak' },
};
export const PLAYER_ORDER = ['keris', 'tombak', 'pemanah', 'dalang', 'gajah'];
