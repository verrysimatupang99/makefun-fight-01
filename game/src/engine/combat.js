import { rectsOverlap, clamp } from '../core/math.js';

function hitToken(attacker) {
  const move = attacker.action;
  if (!move) return 'none';
  const step = Math.floor(Math.max(0, attacker.actionFrame - move.startup) / 7);
  return `${move.id}:${step}`;
}

function correctGuard(defender, move) {
  if (!defender.blocking) return false;
  if (move.level === 'low') return defender.crouching || defender.lastControls?.crouch;
  if (move.level === 'overhead') return !(defender.crouching || defender.lastControls?.crouch);
  return true;
}

function throwTechAvailable(defender, frame) {
  return defender.inputBuffer.some((entry) => !entry.consumed && entry.action.type === 'throw' && frame - entry.frame <= 10);
}

export function resolveCombat(match) {
  const [a, b] = match.fighters;
  resolveBodyPush(a, b);
  resolveOneSide(match, a, b);
  resolveOneSide(match, b, a);
  updateProjectiles(match);
}

function resolveBodyPush(a, b) {
  if (!a.grounded || !b.grounded) return;
  const pa = a.pushBox();
  const pb = b.pushBox();
  if (!rectsOverlap(pa, pb)) return;
  const overlap = Math.min(pa.x + pa.w - pb.x, pb.x + pb.w - pa.x);
  if (!Number.isFinite(overlap) || overlap <= 0) return;
  const direction = a.x < b.x ? -1 : 1;
  const push = overlap / 2 + 0.2;
  a.x += direction * push * (b.data.weight / (a.data.weight + b.data.weight)) * 2;
  b.x -= direction * push * (a.data.weight / (a.data.weight + b.data.weight)) * 2;
}

function resolveOneSide(match, attacker, defender) {
  const hitbox = attacker.activeHitbox();
  if (!hitbox || !attacker.action) return;
  const move = attacker.action;
  if (move.projectile && !move.super) return;
  if (move.kind === 'counter' && !attacker.counterTriggered) return;

  const token = hitToken(attacker);
  if (attacker.actionHitTokens.has(token)) return;

  if (move.kind === 'throw') {
    resolveThrow(match, attacker, defender, move, token);
    return;
  }

  const hurt = defender.hurtBox();
  if (!rectsOverlap(hitbox, hurt)) return;
  attacker.actionHitTokens.add(token);

  if (defender.isInvulnerable()) {
    match.addEffect({ type: 'evadeText', x: defender.x, y: defender.y - defender.bodyHeight - 24, life: 26, maxLife: 26, text: 'SLIPPED' });
    return;
  }

  if (defender.isCountering()) {
    triggerCounter(match, defender, attacker);
    return;
  }

  if (defender.parryWindow > 0) {
    resolveParry(match, attacker, defender, move, hitbox);
    return;
  }

  if (correctGuard(defender, move)) {
    resolveBlock(match, attacker, defender, move, hitbox);
  } else {
    resolveHit(match, attacker, defender, move, hitbox, false);
  }
}

function impactPoint(attacker, defender, hitbox) {
  const hurt = defender.hurtBox();
  const left = Math.max(hitbox.x, hurt.x);
  const right = Math.min(hitbox.x + hitbox.w, hurt.x + hurt.w);
  const top = Math.max(hitbox.y, hurt.y);
  const bottom = Math.min(hitbox.y + hitbox.h, hurt.y + hurt.h);
  return {
    x: (left + right) / 2 || (attacker.x + defender.x) / 2,
    y: (top + bottom) / 2 || defender.y - defender.bodyHeight * 0.58
  };
}

function resolveParry(match, attacker, defender, move, hitbox) {
  const point = impactPoint(attacker, defender, hitbox);
  defender.parryWindow = 0;
  defender.parryCooldown = 12;
  defender.gainMeter(14);
  attacker.hitstop = Math.max(attacker.hitstop, 10);
  defender.hitstop = Math.max(defender.hitstop, 10);
  attacker.vx = -attacker.facing * 4.5;
  match.audio?.parry();
  match.addEffect({ type: 'parryBurst', x: point.x, y: point.y, life: 24, maxLife: 24, color: '#f6d76e' });
  match.addEffect({ type: 'floatingText', x: point.x, y: point.y - 38, life: 38, maxLife: 38, text: 'TAJI PARRY', color: '#ffe28a' });
  match.registerDefenderEvent(defender, 'parry', move, 0);
}

function resolveBlock(match, attacker, defender, move, hitbox) {
  const point = impactPoint(attacker, defender, hitbox);
  const chip = Math.max(1, Math.round(move.damage * 0.11));
  defender.health = clamp(defender.health - chip, 0, defender.maxHealth);
  defender.state = 'blockstun';
  defender.stunFrames = move.blockstop + 8 + Math.floor(move.damage / 18);
  defender.vx = attacker.facing * (move.pushback ?? move.knockback ?? 6) / defender.data.weight;
  defender.gainMeter(move.meterOnBlock ?? 4);
  attacker.gainMeter(3);
  attacker.hitstop = Math.max(attacker.hitstop, move.blockstop ?? 5);
  defender.hitstop = Math.max(defender.hitstop, move.blockstop ?? 5);
  match.audio?.block();
  match.addEffect({ type: 'blockGuard', x: point.x, y: point.y, life: 18, maxLife: 18, color: '#7bc7b2' });
  match.addEffect({ type: 'damageNumber', x: point.x, y: point.y - 28, life: 30, maxLife: 30, text: `${chip} CHIP`, color: '#9fe0ce' });
  match.registerDefenderEvent(defender, 'block', move, chip);
}

function resolveHit(match, attacker, defender, move, hitbox, ignoreComboScaling) {
  const point = impactPoint(attacker, defender, hitbox);
  const counterhit = defender.state === 'attack' && defender.actionFrame < defender.action.startup + defender.action.active;
  const scaling = ignoreComboScaling ? 1 : clamp(1 - defender.comboHits * 0.075, 0.55, 1);
  const damage = Math.max(1, Math.round(move.damage * scaling * (counterhit ? 1.2 : 1)));
  defender.health = clamp(defender.health - damage, 0, defender.maxHealth);
  defender.comboHits++;
  defender.comboDamage += damage;
  defender.recentDamage = 80;
  defender.state = 'hitstun';
  defender.stunFrames = Math.max(12, move.hitstop + 10 + Math.floor(move.damage / 7));
  defender.crouching = false;
  defender.blocking = false;
  defender.action = null;
  defender.vx = attacker.facing * (move.knockback ?? 8) / defender.data.weight;
  if (move.lift || (counterhit && defender.grounded)) {
    defender.vy = move.lift || -5.4;
    defender.grounded = false;
  }
  if (move.knockdown) {
    defender.stunFrames += 12;
  }
  if (move.snare) defender.takeSnare(move.snare);
  attacker.gainMeter(move.meterOnHit ?? 8);
  defender.gainMeter(4);
  attacker.hitstop = Math.max(attacker.hitstop, move.hitstop ?? 7);
  defender.hitstop = Math.max(defender.hitstop, move.hitstop ?? 7);
  match.shake = Math.max(match.shake, move.super ? 11 : move.damage > 85 ? 7 : 4);
  match.audio?.impact(move.damage / 80);
  if (move.super) match.audio?.superFlash();
  match.addHitSpark(point.x, point.y, move, counterhit);
  match.addEffect({ type: 'damageNumber', x: point.x, y: point.y - 34, life: 34, maxLife: 34, text: `${damage}`, color: counterhit ? '#ffdf63' : '#fff1d2' });
  if (counterhit) match.addEffect({ type: 'floatingText', x: point.x, y: point.y - 62, life: 34, maxLife: 34, text: 'COUNTER HIT', color: '#ffcf4e' });
  match.registerDefenderEvent(defender, 'hit', move, damage);
}

function resolveThrow(match, attacker, defender, move, token) {
  if (!defender.grounded || defender.throwInvulnerable > 0 || defender.state === 'knockdown') return;
  const distance = Math.abs(defender.x - attacker.x);
  const vertical = Math.abs(defender.y - attacker.y);
  if (distance > move.range + defender.bodyWidth * 0.4 || vertical > 80) return;
  attacker.actionHitTokens.add(token);

  if (move.id === 'kunci-banting' && throwTechAvailable(defender, match.frame)) {
    attacker.hitstop = 9;
    defender.hitstop = 9;
    attacker.vx = -attacker.facing * 6;
    defender.vx = attacker.facing * 6;
    match.audio?.parry();
    match.addEffect({ type: 'throwTech', x: (attacker.x + defender.x) / 2, y: attacker.y - 92, life: 30, maxLife: 30, text: 'THROW TECH' });
    return;
  }

  const damage = Math.round(move.damage);
  defender.health = clamp(defender.health - damage, 0, defender.maxHealth);
  defender.comboHits = 1;
  defender.comboDamage = damage;
  defender.state = 'thrown';
  defender.stunFrames = move.super ? 48 : 38;
  defender.x = attacker.x + attacker.facing * Math.min(82, distance + 24);
  defender.vx = attacker.facing * (move.super ? 9 : 6.5);
  defender.vy = move.super ? -8.5 : -5.6;
  defender.grounded = false;
  defender.action = null;
  attacker.hitstop = Math.max(attacker.hitstop, move.hitstop ?? 10);
  defender.hitstop = Math.max(defender.hitstop, move.hitstop ?? 10);
  attacker.gainMeter(move.meterOnHit ?? 8);
  match.shake = Math.max(match.shake, move.super ? 12 : 8);
  match.audio?.throwHit();
  const x = (attacker.x + defender.x) / 2;
  const y = attacker.y - attacker.bodyHeight * 0.52;
  match.addEffect({ type: 'throwArc', x, y, life: 34, maxLife: 34, color: '#f0bb5c', direction: attacker.facing });
  match.addEffect({ type: 'damageNumber', x, y: y - 35, life: 36, maxLife: 36, text: `${damage}`, color: '#ffe5ad' });
  match.addEffect({ type: 'floatingText', x, y: y - 66, life: 42, maxLife: 42, text: move.name.toUpperCase(), color: '#f5c761' });
  match.registerDefenderEvent(defender, 'throw', move, damage);
}

function triggerCounter(match, defender, attacker) {
  const move = defender.action;
  defender.counterTriggered = true;
  attacker.actionHitTokens.add(hitToken(attacker));
  const damage = Math.round(move.damage);
  attacker.health = clamp(attacker.health - damage, 0, attacker.maxHealth);
  attacker.state = 'hitstun';
  attacker.stunFrames = 30;
  attacker.vx = defender.facing * 10 / attacker.data.weight;
  attacker.vy = move.super ? -7 : -4.5;
  attacker.grounded = false;
  attacker.hitstop = Math.max(attacker.hitstop, move.hitstop ?? 12);
  defender.hitstop = Math.max(defender.hitstop, move.hitstop ?? 12);
  defender.gainMeter(12);
  match.shake = Math.max(match.shake, 10);
  match.audio?.parry();
  match.audio?.impact(1.2);
  const x = (attacker.x + defender.x) / 2;
  const y = defender.y - defender.bodyHeight * 0.62;
  match.addEffect({ type: 'counterFlash', x, y, life: 34, maxLife: 34, color: '#f3d66d', direction: defender.facing });
  match.addEffect({ type: 'floatingText', x, y: y - 58, life: 44, maxLife: 44, text: move.name.toUpperCase(), color: '#ffdd69' });
  match.addEffect({ type: 'damageNumber', x, y: y - 24, life: 36, maxLife: 36, text: `${damage}`, color: '#fff1c8' });
  match.registerDefenderEvent(attacker, 'countered', move, damage);
}

function updateProjectiles(match) {
  for (const projectile of match.projectiles) {
    if (projectile.dead) continue;
    projectile.x += projectile.vx;
    projectile.y += projectile.vy ?? 0;
    projectile.life--;
    projectile.spin = (projectile.spin ?? 0) + 0.12;
    if (projectile.life <= 0 || projectile.x < -80 || projectile.x > 1360) projectile.dead = true;

    const target = match.fighters[projectile.ownerIndex === 0 ? 1 : 0];
    const box = { x: projectile.x - projectile.radius, y: projectile.y - projectile.radius, w: projectile.radius * 2, h: projectile.radius * 2 };
    if (!projectile.dead && rectsOverlap(box, target.hurtBox())) {
      projectile.dead = true;
      const virtualMove = {
        id: projectile.moveId,
        name: projectile.name,
        damage: projectile.damage,
        hitstop: projectile.hitstop,
        blockstop: 5,
        knockback: 6,
        pushback: 6,
        meterOnHit: 7,
        meterOnBlock: 4,
        level: projectile.level,
        snare: projectile.snare,
        super: projectile.super
      };
      const owner = match.fighters[projectile.ownerIndex];
      if (target.isInvulnerable()) {
        match.addEffect({ type: 'evadeText', x: target.x, y: target.y - target.bodyHeight - 22, life: 24, maxLife: 24, text: 'SLIPPED' });
      } else if (target.parryWindow > 0) {
        resolveParry(match, owner, target, virtualMove, box);
      } else if (correctGuard(target, virtualMove)) {
        resolveBlock(match, owner, target, virtualMove, box);
      } else {
        resolveHit(match, owner, target, virtualMove, box, false);
      }
    }
  }
  match.projectiles = match.projectiles.filter((projectile) => !projectile.dead);
}
