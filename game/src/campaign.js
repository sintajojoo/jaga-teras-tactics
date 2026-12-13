// Campaign progress: 8 maps, 1-3 stars each, guardians level up between maps.
export function freshCampaign() {
  return { unlocked: 1, stars: Array(8).fill(0), level: 1, xp: 0 };
}
export function starsFor(state) {
  const alive = state.units.filter(u => u.side === 'player' && u.hp > 0).length;
  if (state.arca.hp >= state.arca.maxHp && alive >= 4) return 3;
  if (state.arca.hp > state.arca.maxHp / 2) return 2;
  return 1;
}
export function applyVictory(campaign, mapIndex, stars) {
  campaign.stars[mapIndex] = Math.max(campaign.stars[mapIndex], stars);
  campaign.unlocked = Math.max(campaign.unlocked, Math.min(8, mapIndex + 2));
  campaign.xp += stars;
  campaign.level = 1 + Math.floor(campaign.xp / 4);
}
