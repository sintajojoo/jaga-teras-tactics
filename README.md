# JAGA TERAS — Penjaga Terakhir Candi di Atas Awan

![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)
![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/sintajojoo/jaga-teras-tactics/rank.svg)
![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/sintajojoo/jaga-teras-tactics/reward.svg)

Entry for the make.fun bounty [Make the best turn-based tactics game](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).

**Hold the highest terrace.** Raiders climb a stepped temple in the clouds to
steal the **Golden Arca**. Every terrace level above your target is **+2 damage**
and **+1 bow range**, read straight off the damage preview
("dasar 5 + teras 4 = 9, kena 85%, balasan 0"). Lead **5 guardian classes**
with distinct silhouettes — Pendekar Keris, Penombak (range 2, anti-horse +3),
Pemanah (range 2-4 plus terrace), Dalang (Gamelan Perang: +3 damage and heal 3
for nearby allies), Gajah Perang (huge HP, 2x2 trample) — across **8 named
temple maps** on a **10x8 grid** with numbered terrain: teak forest (-20% to
be hit, +2 defence), sacred pond (movement x2), stairs as choke points. The
**turn order strip** is always visible, enemy **intent** is labelled, every
attack is **previewed** before it lands, and the combat log says **why a shot
missed**. Win stars, level the squad up, keep the Arca standing.

## Play

Static files, no build step, no network: serve `game/` with any static server
(`node serve.ts`, then http://localhost:8080) and open it in desktop Chrome.
Click a guardian (thin move overlay + red attack rings that never hide the
board), click a blue tile to move, click a red enemy for the damage preview,
click again (or Enter) to attack. Tab cycles units, Space ends the turn,
G plays Gamelan Perang, Esc returns to the campaign. Battles are seeded
(SEED in the HUD), so a run replays exactly.

## Structure

`game/src/` splits one job per file: `classes.js` (5 classes + 4 raiders),
`maps.js` (8 maps + terrain), `terrain.js` (terrace/forest/pond numbers),
`pathfind.js` (Dijkstra move ranges), `turn-order.js` (initiative strip),
`preview.js` (damage/hit/counter breakdown), `combat.js` (attacks + miss
reasons), `enemy-ai.js` (intent + movement), `abilities.js` (Gamelan Perang,
trample), `campaign.js` (stars + levels), `render-units.js` (class
silhouettes), `hud.js`, `audio.js`, `shots.js`, `main.js`.
`main.ts` hands the game in with `vendor/makefun-game.ts`.
