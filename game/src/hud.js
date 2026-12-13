// HUD drawing helpers: panels, wrapped text, numbered HP bars.
export function panel(ctx, x, y, w, h, fill, line) {
  ctx.fillStyle = fill; ctx.strokeStyle = line; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
}
export function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = String(text).split(' '); let line = '', lines = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH); lines++; line = word;
      if (lines >= maxLines) return lines;
    } else line = test;
  }
  if (line && lines < maxLines) { ctx.fillText(line, x, y + lines * lineH); lines++; }
  return lines;
}
export function hpBar(ctx, x, y, w, hp, maxHp, label) {
  ctx.fillStyle = 'rgba(10,15,20,0.82)'; ctx.fillRect(x - 1, y - 1, w + 2, 13);
  ctx.fillStyle = hp / maxHp > 0.5 ? '#4ade80' : hp / maxHp > 0.25 ? '#facc15' : '#f87171';
  ctx.fillRect(x, y, w * Math.max(0, hp / maxHp), 11);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 10); ctx.textAlign = 'left';
}
