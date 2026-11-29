import { VIEW_WIDTH, PLAYER_CONTROLS } from '../config.js';
import { clamp, drawText, polygon } from '../core/math.js';

function healthBar(ctx, fighter, x, y, w, flip) {
  const ratio = clamp(fighter.health / fighter.maxHealth, 0, 1);
  ctx.save();
  ctx.fillStyle = '#120d0a';
  ctx.strokeStyle = '#070504';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 29, 5);
  ctx.fill();
  ctx.stroke();

  const inner = 4;
  const bw = (w - inner * 2) * ratio;
  const bx = flip ? x + w - inner - bw : x + inner;
  const grad = ctx.createLinearGradient(0, y, 0, y + 29);
  grad.addColorStop(0, ratio > 0.32 ? '#f0cc67' : '#e86f3c');
  grad.addColorStop(0.48, ratio > 0.32 ? '#d89137' : '#b83e2b');
  grad.addColorStop(1, '#7c2e21');
  ctx.fillStyle = grad;
  ctx.fillRect(bx, y + inner, bw, 21);
  ctx.fillStyle = 'rgba(255,244,190,0.35)';
  ctx.fillRect(bx, y + inner + 2, bw, 4);
  ctx.strokeStyle = '#2c1710';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 10; i++) {
    const tx = x + inner + (w - inner * 2) * i / 10;
    ctx.beginPath();
    ctx.moveTo(tx, y + inner);
    ctx.lineTo(tx, y + 25);
    ctx.stroke();
  }

  const meterRatio = clamp(fighter.superMeter / 100, 0, 1);
  const my = y + 35;
  ctx.fillStyle = '#0f0b09';
  ctx.beginPath();
  ctx.roundRect(x, my, w * 0.82, 13, 4);
  ctx.fill();
  const mw = (w * 0.82 - 4) * meterRatio;
  const mx = flip ? x + w * 0.82 - 2 - mw : x + 2;
  const sg = ctx.createLinearGradient(0, my, 0, my + 13);
  sg.addColorStop(0, fighter.superMeter >= 50 ? '#fff08b' : '#c97b35');
  sg.addColorStop(1, fighter.superMeter >= 50 ? '#e4ad2d' : '#7d4726');
  ctx.fillStyle = sg;
  ctx.fillRect(mx, my + 2, mw, 9);
  ctx.strokeStyle = fighter.superMeter >= 50 ? '#ffe58a' : '#5a3924';
  ctx.lineWidth = fighter.superMeter >= 50 ? 2 : 1;
  ctx.strokeRect(x, my, w * 0.82, 13);
  drawText(ctx, 'SUPER', flip ? x + w * 0.87 : x + w * 0.74, my + 7, 10, fighter.superMeter >= 50 ? '#ffe58a' : '#b98a56', { align: flip ? 'left' : 'right', stroke: '#100b08', strokeWidth: 2 });
  ctx.restore();
}

function roundPips(ctx, wins, x, y, flip) {
  for (let i = 0; i < 2; i++) {
    const px = flip ? x - i * 28 : x + i * 28;
    ctx.fillStyle = i < wins ? '#f2b93b' : '#1d1510';
    ctx.strokeStyle = '#0b0806';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (i < wins) {
      ctx.fillStyle = '#fff2b7';
      ctx.beginPath();
      ctx.arc(px - 2, y - 3, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function timerSeal(ctx, seconds, phase) {
  ctx.save();
  ctx.fillStyle = '#15100c';
  ctx.strokeStyle = '#c58a43';
  ctx.lineWidth = 4;
  polygon(ctx, [[640, 9], [690, 34], [690, 78], [640, 101], [590, 78], [590, 34]]);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#3f2818';
  ctx.lineWidth = 2;
  polygon(ctx, [[640, 17], [681, 38], [681, 74], [640, 92], [599, 74], [599, 38]]);
  ctx.stroke();
  drawText(ctx, String(seconds).padStart(2, '0'), 640, 54, 34, seconds <= 10 ? '#ff8b55' : '#f4dfb2', { family: 'Georgia, serif', weight: 900, stroke: '#080605', strokeWidth: 4 });
  drawText(ctx, phase === 'fight' ? 'ROUND CLOCK' : 'CIRCUIT', 640, 81, 10, '#b98d55', { weight: 800 });
  ctx.restore();
}

function techniqueChip(ctx, announcement, index) {
  const left = announcement.fighter === 0;
  const x = left ? 28 : VIEW_WIDTH - 28;
  const y = 126 + index * 48;
  const align = left ? 'left' : 'right';
  const width = 300;
  const bx = left ? x : x - width;
  ctx.save();
  ctx.globalAlpha = clamp(announcement.life / 20, 0, 1);
  ctx.fillStyle = announcement.super ? 'rgba(72,43,14,0.88)' : 'rgba(20,14,10,0.78)';
  ctx.strokeStyle = announcement.super ? '#ffd75d' : '#8a6338';
  ctx.lineWidth = announcement.super ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(bx, y - 17, width, 41, 7);
  ctx.fill();
  ctx.stroke();
  drawText(ctx, announcement.name.toUpperCase(), left ? bx + 13 : bx + width - 13, y - 2, 16, announcement.super ? '#ffe381' : '#f5dfb3', { align, stroke: '#100b08', strokeWidth: 3 });
  drawText(ctx, `${announcement.damage} dmg · ${announcement.startup}f start · ${announcement.range}px range · ${announcement.level}`, left ? bx + 13 : bx + width - 13, y + 16, 10, '#c9a878', { align });
  ctx.restore();
}

export function drawHud(ctx, match) {
  const [a, b] = match.fighters;
  ctx.save();
  const topShade = ctx.createLinearGradient(0, 0, 0, 118);
  topShade.addColorStop(0, 'rgba(8,5,4,0.84)');
  topShade.addColorStop(1, 'rgba(8,5,4,0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, VIEW_WIDTH, 118);

  healthBar(ctx, a, 28, 19, 480, false);
  healthBar(ctx, b, VIEW_WIDTH - 508, 19, 480, true);
  drawText(ctx, a.data.name.toUpperCase(), 31, 77, 18, '#f5dfb3', { align: 'left', stroke: '#100b08', strokeWidth: 4, family: 'Georgia, serif', weight: 900 });
  drawText(ctx, b.data.name.toUpperCase(), VIEW_WIDTH - 31, 77, 18, '#f5dfb3', { align: 'right', stroke: '#100b08', strokeWidth: 4, family: 'Georgia, serif', weight: 900 });
  drawText(ctx, 'P1', 31, 100, 12, PLAYER_CONTROLS[0].color, { align: 'left', stroke: '#100b08', strokeWidth: 3 });
  drawText(ctx, 'P2', VIEW_WIDTH - 31, 100, 12, PLAYER_CONTROLS[1].color, { align: 'right', stroke: '#100b08', strokeWidth: 3 });
  roundPips(ctx, match.wins[0], 82, 99, false);
  roundPips(ctx, match.wins[1], VIEW_WIDTH - 82, 99, true);
  timerSeal(ctx, match.secondsLeft(), match.phase);

  if (a.comboHits >= 2) drawText(ctx, `${a.comboHits} HIT ${a.comboDamage}`, 182, 132, 21, '#ffe18a', { stroke: '#160d08', strokeWidth: 5, family: 'Georgia, serif', weight: 900 });
  if (b.comboHits >= 2) drawText(ctx, `${b.comboHits} HIT ${b.comboDamage}`, VIEW_WIDTH - 182, 132, 21, '#ffe18a', { stroke: '#160d08', strokeWidth: 5, family: 'Georgia, serif', weight: 900 });

  match.techniqueAnnouncements.forEach((announcement, index) => techniqueChip(ctx, announcement, index));

  drawText(ctx, `${match.arena.name} · ${match.arena.floorLabel}`, VIEW_WIDTH / 2, 704, 12, 'rgba(239,210,157,0.66)', { stroke: '#0d0907', strokeWidth: 3 });
  drawText(ctx, '` training overlay · hold away = Napas Baja guard', 28, 704, 11, 'rgba(239,210,157,0.58)', { align: 'left', stroke: '#0d0907', strokeWidth: 3 });
  ctx.restore();
}
