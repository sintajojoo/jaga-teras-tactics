// The visible turn order: every living unit sorted by speed, active highlighted, spent dimmed.
export function turnOrder(units) {
  return units.filter(u => u.hp > 0).slice().sort((a, b) =>
    b.speed - a.speed || (a.side === b.side ? a.id - b.id : a.side === 'player' ? -1 : 1));
}
export function phaseLabel(phase) {
  return phase === 'player' ? 'GILIRAN PENJAGA' : phase === 'enemy' ? 'GILIRAN PERAMPOK' : 'SELESAI';
}
