// Distinct silhouettes per class: wavy keris, long spear, bow, dalang with wayang, war elephant.
export function drawUnit(ctx, u, cx, cy, s, opts = {}) {
  ctx.save(); ctx.translate(cx, cy);
  const spent = opts.spent, active = opts.active;
  if (active) { ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.52, s * 0.18, 0, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = spent ? 0.45 : 1;
  // ground shadow + side ring
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, s * 0.44, s * 0.42, s * 0.14, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = u.side === 'player' ? '#22c55e' : '#ef4444'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, s * 0.44, s * 0.44, s * 0.15, 0, 0, 7); ctx.stroke();
  const skin = '#8d5524', cloth = u.color;
  const figure = (robe) => {
    ctx.fillStyle = robe; ctx.beginPath();
    ctx.moveTo(-s * 0.20, s * 0.44); ctx.lineTo(-s * 0.13, -s * 0.08); ctx.lineTo(s * 0.13, -s * 0.08);
    ctx.lineTo(s * 0.20, s * 0.44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4e8cf'; ctx.fillRect(-s * 0.14, s * 0.10, s * 0.28, s * 0.08); // sash
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -s * 0.24, s * 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(0, -s * 0.32, s * 0.15, Math.PI, 0); ctx.fill(); // hair cap
  };
  ctx.lineCap = 'round';
  if (u.kind === 'gajah') {
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 0.02, s * 0.46, s * 0.34, 0, 0, 7); ctx.fill(); // body
    ctx.beginPath(); ctx.arc(s * 0.38, -s * 0.10, s * 0.24, 0, 7); ctx.fill(); // head
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = s * 0.13; // trunk
    ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.02); ctx.quadraticCurveTo(s * 0.68, s * 0.28, s * 0.52, s * 0.44); ctx.stroke();
    ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = s * 0.06; // tusk
    ctx.beginPath(); ctx.moveTo(s * 0.52, s * 0.08); ctx.quadraticCurveTo(s * 0.72, s * 0.16, s * 0.78, s * 0.02); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.ellipse(s * 0.22, -s * 0.12, s * 0.16, s * 0.20, 0, 0, 7); ctx.fill(); // ear
    ctx.fillStyle = '#b91c1c'; ctx.fillRect(-s * 0.30, -s * 0.44, s * 0.44, s * 0.20); // howdah blanket
    ctx.strokeStyle = '#e8b93e'; ctx.lineWidth = 3; ctx.strokeRect(-s * 0.30, -s * 0.44, s * 0.44, s * 0.20);
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(-s * 0.08, -s * 0.54, s * 0.11, 0, 7); ctx.fill(); // rider
    ctx.fillStyle = '#334155';
    for (const lx of [-0.34, -0.12, 0.18, 0.36]) ctx.fillRect(s * lx, s * 0.24, s * 0.13, s * 0.22); // legs
  } else if (u.kind === 'kuda') {
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.ellipse(-s * 0.05, s * 0.12, s * 0.44, s * 0.24, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.28, s * 0.02); ctx.lineTo(s * 0.52, -s * 0.30); ctx.lineTo(s * 0.66, -s * 0.22);
    ctx.lineTo(s * 0.44, s * 0.14); ctx.closePath(); ctx.fill(); // neck+head
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(-s * 0.46, s * 0.02); ctx.quadraticCurveTo(-s * 0.62, s * 0.30, -s * 0.50, s * 0.46); ctx.stroke(); // tail
    ctx.fillStyle = '#78350f';
    for (const lx of [-0.36, -0.16, 0.20, 0.36]) ctx.fillRect(s * lx, s * 0.26, s * 0.10, s * 0.20);
    ctx.translate(0, -s * 0.24); figure(cloth); ctx.translate(0, s * 0.24);
  } else {
    figure(cloth);
    ctx.strokeStyle = skin; ctx.lineWidth = s * 0.09;
    if (u.kind === 'keris') {
      ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.02); ctx.lineTo(s * 0.34, s * 0.10); ctx.stroke(); // arm
      ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = s * 0.07; // wavy keris blade
      ctx.beginPath(); ctx.moveTo(s * 0.34, s * 0.10);
      ctx.quadraticCurveTo(s * 0.48, s * 0.02, s * 0.44, -s * 0.12);
      ctx.quadraticCurveTo(s * 0.40, -s * 0.24, s * 0.54, -s * 0.34); ctx.stroke();
      ctx.fillStyle = '#e8b93e'; ctx.fillRect(-s * 0.16, -s * 0.46, s * 0.32, s * 0.09); // headband
    } else if (u.kind === 'tombak') {
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = s * 0.06; // long spear
      ctx.beginPath(); ctx.moveTo(s * 0.30, s * 0.46); ctx.lineTo(s * 0.30, -s * 0.62); ctx.stroke();
      ctx.fillStyle = '#e5e7eb'; ctx.beginPath();
      ctx.moveTo(s * 0.30, -s * 0.78); ctx.lineTo(s * 0.22, -s * 0.58); ctx.lineTo(s * 0.38, -s * 0.58); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#0f766e'; ctx.beginPath(); ctx.moveTo(s * 0.30, -s * 0.56); ctx.lineTo(s * 0.52, -s * 0.48); ctx.lineTo(s * 0.30, -s * 0.38); ctx.fill(); // pennant
    } else if (u.kind === 'pemanah' || u.kind === 'pemanahR') {
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = s * 0.07; // bow arc
      ctx.beginPath(); ctx.arc(s * 0.30, -s * 0.10, s * 0.38, -1.25, 1.25); ctx.stroke();
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
      const bx = s * 0.30 + Math.cos(1.25) * s * 0.38, by = Math.sin(1.25) * s * 0.38;
      ctx.beginPath(); ctx.moveTo(bx, -s * 0.10 - by); ctx.lineTo(bx, -s * 0.10 + by); ctx.stroke();
      ctx.strokeStyle = '#e8b93e'; ctx.lineWidth = s * 0.05; // arrow
      ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.10); ctx.lineTo(s * 0.58, -s * 0.10); ctx.stroke();
    } else if (u.kind === 'dalang') {
      ctx.fillStyle = '#1f2937'; // wayang puppet silhouette
      ctx.beginPath(); ctx.moveTo(s * 0.34, -s * 0.62); ctx.lineTo(s * 0.46, -s * 0.30); ctx.lineTo(s * 0.58, -s * 0.34);
      ctx.lineTo(s * 0.48, -s * 0.08); ctx.lineTo(s * 0.56, s * 0.18); ctx.lineTo(s * 0.40, s * 0.18);
      ctx.lineTo(s * 0.34, -s * 0.10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e8b93e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.ellipse(-s * 0.34, s * 0.34, s * 0.22, s * 0.12, 0, 0, 7); ctx.fill(); // gamelan gong
      ctx.fillStyle = '#e8b93e'; ctx.beginPath(); ctx.arc(-s * 0.34, s * 0.32, s * 0.07, 0, 7); ctx.fill();
    } else if (u.kind === 'kepala') {
      ctx.fillStyle = '#e8b93e'; // stolen crown
      ctx.beginPath(); ctx.moveTo(-s * 0.18, -s * 0.40); ctx.lineTo(-s * 0.18, -s * 0.58); ctx.lineTo(-s * 0.06, -s * 0.46);
      ctx.lineTo(0, -s * 0.62); ctx.lineTo(s * 0.06, -s * 0.46); ctx.lineTo(s * 0.18, -s * 0.58); ctx.lineTo(s * 0.18, -s * 0.40);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = s * 0.08;
      ctx.beginPath(); ctx.moveTo(s * 0.14, 0); ctx.lineTo(s * 0.52, -s * 0.30); ctx.stroke(); // big blade
      ctx.fillStyle = '#111827'; ctx.fillRect(-s * 0.15, -s * 0.30, s * 0.30, s * 0.10); // mask
    } else { // perampok
      ctx.fillStyle = '#111827'; ctx.fillRect(-s * 0.15, -s * 0.30, s * 0.30, s * 0.11); // mask
      ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = s * 0.07;
      ctx.beginPath(); ctx.moveTo(s * 0.14, s * 0.02); ctx.lineTo(s * 0.46, -s * 0.18); ctx.stroke(); // machete
      ctx.fillStyle = '#a16207'; ctx.beginPath(); ctx.ellipse(-s * 0.30, s * 0.28, s * 0.16, s * 0.20, 0, 0, 7); ctx.fill(); // loot sack
    }
  }
  ctx.restore();
}
export function drawArca(ctx, cx, cy, s, hp, maxHp) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = '#57534e'; ctx.fillRect(-s * 0.34, s * 0.18, s * 0.68, s * 0.26); // plinth
  ctx.fillStyle = '#78716c'; ctx.fillRect(-s * 0.26, s * 0.02, s * 0.52, s * 0.18);
  const grad = ctx.createLinearGradient(0, -s * 0.6, 0, s * 0.1);
  grad.addColorStop(0, '#fde68a'); grad.addColorStop(1, '#b45309');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(-s * 0.20, s * 0.04); ctx.lineTo(-s * 0.12, -s * 0.34); ctx.lineTo(s * 0.12, -s * 0.34);
  ctx.lineTo(s * 0.20, s * 0.04); ctx.closePath(); ctx.fill(); // golden body
  ctx.beginPath(); ctx.arc(0, -s * 0.46, s * 0.15, 0, 7); ctx.fill(); // head
  ctx.beginPath(); ctx.moveTo(-s * 0.10, -s * 0.56); ctx.lineTo(0, -s * 0.82); ctx.lineTo(s * 0.10, -s * 0.56); ctx.closePath(); ctx.fill(); // crown spire
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.26); ctx.lineTo(-s * 0.34, -s * 0.44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.12, -s * 0.26); ctx.lineTo(s * 0.34, -s * 0.44); ctx.stroke(); // raised arms
  ctx.fillStyle = '#fff7ed'; ctx.beginPath(); ctx.arc(0, -s * 0.20, s * 0.07, 0, 7); ctx.fill(); // gem
  ctx.restore();
}
