// Screenshot scenes staged through the real rules: cover climax, campaign, enemy turn, victory.
export function stageShot(name, api) {
  const G = api.state;
  if (name === 'campaign') {
    G.campaign.unlocked = 6; G.campaign.stars = [3, 3, 2, 3, 2, 0, 0, 0];
    G.campaign.level = 3; G.campaign.xp = 13; G.screen = 'title';
    return;
  }
  if (name === 'enemy') {
    api.setupMap(4);
    G.turn = 5; G.phase = 'enemy';
    api.place('keris', 2, 3); api.place('tombak', 7, 3); api.place('pemanah', 4, 1);
    api.place('dalang', 5, 2); api.place('gajah', 2, 4);
    api.hurt('gajah', 9); api.hurt('keris', 5);
    const dalang = G.units.find(u => u.kind === 'dalang');
    api.gamelan(dalang);
    G.banner = 'GAMELAN PERANG: +3 DAMAGE UNTUK SEKUTU DI SEKITAR DALANG';
    G.log = ['Dalang memainkan Gamelan Perang: +3 dmg, sembuh 3.', 'Gajah Perang menahan tangga barat.', 'Perampok naik menuju Arca Emas.'];
    api.select('dalang');
    return;
  }
  if (name === 'victory') {
    api.setupMap(4);
    G.turn = 8; G.phase = 'done';
    for (const u of G.units) if (u.side === 'enemy') u.hp = 0;
    api.hurt('keris', 4); api.hurt('gajah', 11);
    G.stars = 3; G.screen = 'victory';
    G.campaign.stars[4] = 3; G.campaign.unlocked = 6; G.campaign.level = 3;
    G.log = ['Gelombang bersih di Tangga Kabut.', 'Arca Emas utuh 15/15.', 'Regu naik level: +2 HP, +1 damage.'];
    return;
  }
  // cover: map 5/8 climax, archer on the highest terrace previewing a 9-damage shot downhill
  api.setupMap(4);
  G.turn = 6; G.phase = 'player';
  api.place('keris', 2, 3); api.place('tombak', 7, 3); api.place('pemanah', 4, 1);
  api.place('dalang', 3, 2); api.place('gajah', 6, 2); api.place('pemanah', 5, 1);
  api.hurt('pemanah', 4); api.hurt('keris', 6); api.hurt('gajah', 8); api.hurt('tombak', 3);
  const foes = G.units.filter(u => u.side === 'enemy');
  const spots = [[5, 5], [1, 5], [8, 5], [3, 6], [7, 6], [9, 4]];
  foes.forEach((e, i) => { e.x = spots[i][0]; e.y = spots[i][1]; });
  foes[0].hp = 13; foes[3].hp = 9;
  const keris = G.units.find(u => u.kind === 'keris'); keris.acted = true;
  const tombak = G.units.find(u => u.kind === 'tombak'); tombak.acted = true;
  api.select('pemanah');
  G.previewId = foes[0].id;
  G.banner = 'TERAS TERTINGGI: +4 DAMAGE — REBUT TERASNYA!';
  G.log = ['Meleset — Perampok berlindung di hutan jati (-20% kena).',
           'Pendekar Keris menahan tangga barat: 7 dmg.',
           'Pemanah di teras tingkat 3: panah +2 jangkauan.'];
}
