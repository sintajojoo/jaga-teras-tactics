// Seeded random stream so a battle replays exactly from the seed shown in the HUD.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function rollPercent(rng, chance) { return rng() * 100 < chance; }
