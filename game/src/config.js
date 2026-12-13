// JAGA TERAS board geometry and palette: a 10x8 stepped temple grid beside a proof panel.
export const VIEW = { width: 1280, height: 800 };
export const BOARD = { x: 16, y: 118, cols: 10, rows: 8, cellW: 79, cellH: 71 };
export const PANEL = { x: 820, y: 118, width: 444, height: 568 };
export const COLORS = {
  ink: '#17202b', paper: '#f4e8cf', gold: '#e8b93e', goldDark: '#9a6b12',
  stone: ['#8fa3ad', '#a8b6a4', '#c2b490', '#e0cfa0'], stoneEdge: '#4c5a5e',
  forest: '#2e6b46', pond: '#3d7ea6', fog: '#26384a', red: '#c63b2e', blue: '#2e6fd8',
  player: '#14532d', enemy: '#7c2d12', panel: '#1d2b3a', panelLine: '#c9a44a',
};
export const SEED = 14122026;
