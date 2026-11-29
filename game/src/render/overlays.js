import { VIEW_WIDTH, VIEW_HEIGHT, UNIVERSAL_TECHNIQUES } from '../config.js';
import { clamp, drawText, formatSigned } from '../core/math.js';
import { matchupFor } from '../data/fighters.js';

function panel(ctx, x, y, w, h, alpha = 0.84) {
  ctx.save();
  ctx.fillStyle = `rgba(18,12,9,${alpha})`;
  ctx.strokeStyle = '#8a6338';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawDebugHitboxes(ctx, match) {
  if (!match.training) return;
  ctx.save();
  for (const fighter of match.fighters) {
    const hurt = fighter.hurtBox();
    ctx.fillStyle = fighter.playerIndex === 0 ? 'rgba(242,185,59,0.14)' : 'rgba(88,198,169,0.14)';
    ctx.strokeStyle = fighter.playerIndex === 0 ? '#f2b93b' : '#58c6a9';
    ctx.lineWidth = 2;
    ctx.fillRect(hurt.x, hurt.y, hurt.w, hurt.h);
    ctx.strokeRect(hurt.x, hurt.y, hurt.w, hurt.h);
    const hit = fighter.activeHitbox();
    if (hit) {
      ctx.fillStyle = 'rgba(238,78,48,0.24)';
      ctx.strokeStyle = '#ff7048';
      ctx.fillRect(hit.x, hit.y, hit.w, hit.h);
      ctx.strokeRect(hit.x, hit.y, hit.w, hit.h);
    }
  }
  for (const projectile of match.projectiles) {
    ctx.strokeStyle = '#ffcf61';
    ctx.strokeRect(projectile.x - projectile.radius, projectile.y - projectile.radius, projectile.radius * 2, projectile.radius * 2);
  }
  ctx.restore();
}

export function drawTrainingOverlay(ctx, match) {
  if (!match.training) return;
  const [a, b] = match.fighters;
  panel(ctx, 18, 118, 330, 264, 0.82);
  drawText(ctx, 'TRAINING LAYER · LAB RANTAI', 183, 138, 16, '#f5cf72', { stroke: '#0e0906', strokeWidth: 3, family: 'Georgia, serif', weight: 900 });
  drawText(ctx, 'input buffer 10f · parry window 8f · fixed 60fps', 183, 160, 11, '#cfb183');
  const last = match.lastDefenderEvent;
  if (last) {
    const onBlock = Math.round((last.recovery ?? 0) - (last.active ?? 0) - 8);
    drawText(ctx, `${last.moveName}`, 183, 190, 19, '#fff0c7', { family: 'Georgia, serif', weight: 900, stroke: '#0e0906', strokeWidth: 3 });
    drawText(ctx, `${last.result.toUpperCase()} · ${last.damage} damage`, 183, 215, 13, last.result === 'hit' ? '#ffb16e' : '#9fe0ce');
    drawText(ctx, `${last.startup}f startup · ${last.active}f active · ${last.recovery}f recovery`, 183, 239, 12, '#d8bd90');
    drawText(ctx, `${last.range}px reach · estimated block advantage ${formatSigned(-onBlock)}f`, 183, 261, 12, '#d8bd90');
  } else {
    drawText(ctx, 'Strike, block, parry or throw to populate frame data.', 183, 207, 12, '#d8bd90');
  }
  drawText(ctx, 'P1 INPUT MEMORY', 48, 297, 11, '#f2b93b', { align: 'left' });
  drawText(ctx, a.inputHistory.map((input) => input.label).slice(-9).join('  ') || '—', 48, 319, 13, '#f4e1b8', { align: 'left' });
  drawText(ctx, 'P2 INPUT MEMORY', 48, 347, 11, '#58c6a9', { align: 'left' });
  drawText(ctx, b.inputHistory.map((input) => input.label).slice(-9).join('  ') || '—', 48, 369, 13, '#f4e1b8', { align: 'left' });

  panel(ctx, VIEW_WIDTH - 348, 118, 330, 264, 0.82);
  drawText(ctx, 'MATCH-UP NOTE', VIEW_WIDTH - 183, 138, 16, '#f5cf72', { stroke: '#0e0906', strokeWidth: 3, family: 'Georgia, serif', weight: 900 });
  wrapText(ctx, matchupFor(a.data.id, b.data.id), VIEW_WIDTH - 328, 165, 290, 16, '#ead1a1');
  drawText(ctx, 'UNIVERSAL TECHNIQUES', VIEW_WIDTH - 328, 238, 11, '#c99b58', { align: 'left' });
  UNIVERSAL_TECHNIQUES.forEach((move, index) => {
    drawText(ctx, `${index + 33}. ${move.name}`, VIEW_WIDTH - 328, 260 + index * 25, 13, '#f2dfb8', { align: 'left' });
    drawText(ctx, move.input, VIEW_WIDTH - 328, 274 + index * 25, 9, '#b99b73', { align: 'left' });
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, color) {
  ctx.save();
  ctx.font = '700 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  ctx.restore();
}

export function drawPhaseOverlay(ctx, match) {
  if (match.phase === 'intro') {
    const t = clamp(match.phaseFrame / 104, 0, 1);
    ctx.save();
    ctx.globalAlpha = t < 0.15 ? t / 0.15 : 1;
    ctx.fillStyle = 'rgba(12,8,6,0.34)';
    ctx.fillRect(0, 238, VIEW_WIDTH, 155);
    drawText(ctx, `ROUND ${match.roundNumber}`, VIEW_WIDTH / 2, 286, 55, '#f2c660', { family: 'Georgia, serif', weight: 900, stroke: '#140d08', strokeWidth: 8 });
    drawText(ctx, match.phaseFrame < 70 ? 'SIAP — READY' : 'SERANG — FIGHT', VIEW_WIDTH / 2, 348, 30, match.phaseFrame < 70 ? '#ead3a4' : '#ffdf62', { stroke: '#140d08', strokeWidth: 6 });
    ctx.restore();
  } else if (match.phase === 'roundEnd') {
    const winner = match.roundWinner;
    ctx.save();
    ctx.fillStyle = 'rgba(10,7,5,0.42)';
    ctx.fillRect(0, 210, VIEW_WIDTH, 210);
    drawText(ctx, match.roundEndReason, VIEW_WIDTH / 2, 262, match.roundEndReason === 'K.O.' ? 76 : 58, match.roundEndReason === 'K.O.' ? '#ffcf52' : '#ead3a4', { family: 'Georgia, serif', weight: 900, stroke: '#140d08', strokeWidth: 10 });
    if (winner !== null) {
      const fighter = match.fighters[winner];
      drawText(ctx, `${fighter.data.name.toUpperCase()} TAKES ROUND ${match.roundNumber}`, VIEW_WIDTH / 2, 338, 28, '#fff0c2', { stroke: '#140d08', strokeWidth: 6 });
      drawText(ctx, winner === 0 ? 'P1 corner scores the round pip' : 'P2 corner scores the round pip', VIEW_WIDTH / 2, 377, 15, '#d2ad76', { stroke: '#140d08', strokeWidth: 3 });
    } else {
      drawText(ctx, 'DRAW — THE ROUND IS REPLAYED', VIEW_WIDTH / 2, 338, 28, '#fff0c2', { stroke: '#140d08', strokeWidth: 6 });
    }
    ctx.restore();
  } else if (match.phase === 'matchEnd') {
    const winner = match.matchWinner ?? 0;
    const fighter = match.fighters[winner];
    ctx.save();
    const grad = ctx.createLinearGradient(0, 130, 0, 490);
    grad.addColorStop(0, 'rgba(12,8,5,0)');
    grad.addColorStop(0.32, 'rgba(12,8,5,0.76)');
    grad.addColorStop(0.72, 'rgba(12,8,5,0.76)');
    grad.addColorStop(1, 'rgba(12,8,5,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 130, VIEW_WIDTH, 360);
    drawText(ctx, 'CIRCUIT VICTOR', VIEW_WIDTH / 2, 215, 22, '#d4ae6f', { family: 'Georgia, serif', weight: 900, stroke: '#120c08', strokeWidth: 4 });
    drawText(ctx, fighter.data.name.toUpperCase(), VIEW_WIDTH / 2, 285, 58, fighter.data.palette.accent, { family: 'Georgia, serif', weight: 900, stroke: '#120c08', strokeWidth: 9 });
    drawText(ctx, `“${fighter.data.victory}”`, VIEW_WIDTH / 2, 345, 22, '#f4e0b7', { italic: true, stroke: '#120c08', strokeWidth: 4 });
    drawText(ctx, `${match.wins[0]} — ${match.wins[1]} after ${match.roundNumber} round${match.roundNumber > 1 ? 's' : ''} · Enter rematch · Esc character select`, VIEW_WIDTH / 2, 402, 15, '#caa670', { stroke: '#120c08', strokeWidth: 3 });
    ctx.restore();
  }
}

export function drawScreenFlash(ctx, match) {
  if (match.flash <= 0) return;
  ctx.save();
  ctx.globalAlpha = clamp(match.flash / 12, 0, 0.55);
  ctx.fillStyle = '#ffe8a6';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.restore();
}
