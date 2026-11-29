import { clamp, drawText, polygon } from '../core/math.js';

function alpha(effect) {
  return clamp(effect.life / effect.maxLife, 0, 1);
}

function starburst(ctx, x, y, radius, color, power, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12;
    const inner = radius * 0.18;
    const outer = radius * (0.65 + (i % 3) * 0.18) * power;
    ctx.lineWidth = i % 2 ? 3 : 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff8d7';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawEffect(ctx, effect, frame) {
  const t = alpha(effect);
  ctx.save();
  ctx.globalAlpha = t;
  if (effect.type === 'hitSpark') {
    const grow = 1 + (1 - t) * 0.9;
    starburst(ctx, effect.x, effect.y, 28 * grow, effect.color, effect.power ?? 1, frame * 0.03);
  } else if (effect.type === 'impactRing') {
    ctx.strokeStyle = effect.color;
    ctx.lineWidth = 5 * t;
    ctx.beginPath();
    ctx.ellipse(effect.x, effect.y, (1 - t) * 70 * (effect.power ?? 1) + 18, (1 - t) * 28 * (effect.power ?? 1) + 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (effect.type === 'parryBurst') {
    starburst(ctx, effect.x, effect.y, 34 + (1 - t) * 22, effect.color, 1.1, -frame * 0.04);
    ctx.strokeStyle = '#fff3a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 45 * (1 - t) + 18, 0, Math.PI * 2);
    ctx.stroke();
  } else if (effect.type === 'blockGuard') {
    ctx.strokeStyle = effect.color;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 34, -1.2, 1.2);
    ctx.stroke();
    ctx.strokeStyle = '#d7fff1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 25, -1.2, 1.2);
    ctx.stroke();
  } else if (effect.type === 'parryReady') {
    ctx.strokeStyle = effect.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 22 + (1 - t) * 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (effect.type === 'throwArc') {
    ctx.strokeStyle = effect.color;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(effect.x, effect.y + 18, 62 * (1 - t) + 24, effect.direction === 1 ? Math.PI : 0, effect.direction === 1 ? Math.PI * 1.85 : Math.PI * 0.85, effect.direction !== 1);
    ctx.stroke();
    starburst(ctx, effect.x + effect.direction * 38, effect.y + 16, 24, '#fff0b5', 1, frame * 0.02);
  } else if (effect.type === 'counterFlash') {
    ctx.fillStyle = 'rgba(255,221,105,0.25)';
    ctx.beginPath();
    ctx.arc(effect.x, effect.y, 70 * (1 - t) + 22, 0, Math.PI * 2);
    ctx.fill();
    starburst(ctx, effect.x, effect.y, 42, effect.color, 1.45, frame * 0.02);
  } else if (effect.type === 'muzzleFlash') {
    starburst(ctx, effect.x, effect.y, 20 + (1 - t) * 10, effect.color, 0.8, frame * 0.05);
  } else if (effect.type === 'lightningBolt') {
    const top = effect.y - (effect.length ?? 180);
    const segments = 8;
    ctx.lineCap = 'round';
    for (const pass of [
      { width: 11, color: 'rgba(255,222,84,0.34)' },
      { width: 5, color: effect.color ?? '#ffe16d' },
      { width: 2, color: '#fff9c8' }
    ]) {
      ctx.strokeStyle = pass.color;
      ctx.lineWidth = pass.width;
      ctx.beginPath();
      let x = effect.x + (effect.slant ?? -26);
      let y = top;
      ctx.moveTo(x, y);
      for (let i = 1; i <= segments; i++) {
        const stepY = top + ((effect.y - top) * i) / segments;
        const zig = (i % 2 ? 1 : -1) * (12 + (i % 3) * 8) * (i === segments ? 0 : 1);
        x = effect.x + (effect.slant ?? -26) * (1 - i / segments) + zig;
        y = stepY;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (const branch of [-1, 1]) {
      ctx.strokeStyle = effect.color ?? '#ffe16d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(effect.x - 12 * branch, effect.y - 78);
      ctx.lineTo(effect.x + 34 * branch, effect.y - 42);
      ctx.lineTo(effect.x + 22 * branch, effect.y - 16);
      ctx.stroke();
    }
  } else if (effect.type === 'throwTech' || effect.type === 'evadeText' || effect.type === 'floatingText' || effect.type === 'meterDenied') {
    drawText(ctx, effect.text, effect.x, effect.y, effect.type === 'floatingText' ? 19 : 17, effect.color ?? '#fff0c2', { stroke: '#17110d', strokeWidth: 4 });
  } else if (effect.type === 'damageNumber') {
    drawText(ctx, effect.text, effect.x, effect.y, 22, effect.color ?? '#fff1d2', { stroke: '#17110d', strokeWidth: 5, family: 'Georgia, serif', weight: 900 });
  }
  ctx.restore();
}

export function drawProjectile(ctx, projectile, frame) {
  ctx.save();
  ctx.translate(projectile.x, projectile.y);
  const color = projectile.color;
  if (projectile.type === 'lantern') {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 45);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(255,180,70,0)');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#b73727';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 2, 9, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a130d';
    ctx.lineWidth = 2;
    for (const y of [-11, 0, 11]) {
      ctx.beginPath();
      ctx.moveTo(-13, y);
      ctx.quadraticCurveTo(0, y + 4, 13, y);
      ctx.stroke();
    }
  } else if (projectile.type === 'wickfan') {
    ctx.rotate(projectile.spin);
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      polygon(ctx, [[0, 0], [7, -4], [24, 0], [7, 4]]);
      ctx.fill();
    }
  } else if (projectile.type === 'stoneWave') {
    ctx.fillStyle = '#5a3b28';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    polygon(ctx, [[-22, 14], [-8, -12], [8, -18], [24, 12], [4, 20]]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(199,121,58,0.35)';
    ctx.fillRect(-28, 13, 58, 5);
  } else if (projectile.type === 'net') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, projectile.radius, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 8, -projectile.radius);
      ctx.lineTo(i * 8, projectile.radius);
      ctx.moveTo(-projectile.radius, i * 8);
      ctx.lineTo(projectile.radius, i * 8);
      ctx.stroke();
    }
  } else if (projectile.type === 'petal' || projectile.type === 'petalStorm') {
    ctx.rotate(projectile.spin);
    ctx.fillStyle = color;
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.ellipse(8, 0, projectile.radius, projectile.radius * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#fff5c9';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (projectile.type === 'jamuMist') {
    const mist = ctx.createRadialGradient(0, 0, 2, 0, 0, projectile.radius * 1.6);
    mist.addColorStop(0, color);
    mist.addColorStop(1, 'rgba(130,160,80,0)');
    ctx.fillStyle = mist;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(0, 0, projectile.radius * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#d5efaa';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(Math.sin(frame * 0.04 + i) * 7, Math.cos(frame * 0.05 + i) * 5, projectile.radius * (0.5 + i * 0.18), 0, Math.PI * 1.5);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, projectile.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawEffects(ctx, match, frame) {
  for (const projectile of match.projectiles) drawProjectile(ctx, projectile, frame);
  for (const effect of match.effects) drawEffect(ctx, effect, frame);
}
