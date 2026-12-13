// Tiny WebAudio synth: gamelan gong, keris slash, arrow, elephant — no audio files.
let ctx = null;
export function playSound(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { gong: [196, 294], slash: [880, 440], arrow: [1320, 660], gajah: [98, 73], win: [523, 659, 784], lose: [330, 262, 196], move: [392] };
    (notes[kind] || notes.move).forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = kind === 'gong' || kind === 'gajah' ? 'sine' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.45);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.14); o.stop(ctx.currentTime + i * 0.14 + 0.5);
    });
  } catch (e) { /* audio is decoration */ }
}
