import { GROUND_Y } from '../config.js';
import { clamp, easeOutCubic, capsule, polygon, seededNoise } from '../core/math.js';

function attackExtension(fighter) {
  const move = fighter.action;
  if (!move || fighter.state !== 'attack') return 0;
  const t = fighter.actionFrame;
  if (t < move.startup) return easeOutCubic(t / Math.max(1, move.startup)) * 0.78;
  if (t < move.startup + move.active) return 1;
  const r = (t - move.startup - move.active) / Math.max(1, move.recovery);
  return clamp(1 - r * 1.7, 0, 1);
}

function poseFor(fighter, frame) {
  const b = fighter.data.body;
  const crouch = fighter.crouching || fighter.state === 'crouch' || fighter.action?.level === 'low' ? 1 : 0;
  const hit = fighter.state === 'hitstun' ? 1 : 0;
  const block = fighter.state === 'blockstun' || fighter.blocking ? 1 : 0;
  const victory = fighter.state === 'victory' ? 1 : 0;
  const airborne = !fighter.grounded ? 1 : 0;
  const move = fighter.action;
  const ext = attackExtension(fighter);
  const walkBob = fighter.state === 'walk' ? Math.sin(frame * 0.25 + fighter.playerIndex) * 3 : Math.sin(frame * 0.075 + fighter.playerIndex) * 1.5;
  const leg = b.leg * (1 - crouch * 0.28) + walkBob * 0.25;
  const torso = b.torso * (1 - crouch * 0.2);
  const stance = b.stance * (1 + crouch * 0.28);
  const pelvis = { x: hit ? -12 : 0, y: -leg };
  let lean = 4 + hit * -18 + block * -5 + airborne * 5;
  if (move?.moveX) lean += ext * 12;
  if (move?.archetype === 'hunched') lean -= 8;
  if (fighter.data.body.silhouette === 'hunched') lean += 8;
  const chest = { x: pelvis.x + lean, y: pelvis.y - torso };
  const neck = { x: chest.x + 4, y: chest.y - 9 };
  const head = { x: neck.x + 2 + hit * -4, y: neck.y - b.head - 4 };
  const shoulderY = chest.y + 14;
  const hipY = pelvis.y + 2;
  const leadShoulder = { x: chest.x + 10, y: shoulderY };
  const rearShoulder = { x: chest.x - 10, y: shoulderY + 2 };
  const leadHip = { x: pelvis.x + 8, y: hipY };
  const rearHip = { x: pelvis.x - 8, y: hipY + 1 };
  const pose = {
    b, crouch, hit, block, victory, airborne, ext, move,
    pelvis, chest, neck, head, leadShoulder, rearShoulder, leadHip, rearHip,
    leadHand: { x: chest.x + 34, y: chest.y + 32 },
    rearHand: { x: chest.x - 4, y: chest.y + 38 },
    leadFoot: { x: stance * 0.55, y: airborne ? -28 : 0 },
    rearFoot: { x: -stance * 0.48, y: airborne ? -15 : 0 },
    leadKnee: { x: stance * 0.25, y: -leg * 0.48 },
    rearKnee: { x: -stance * 0.28, y: -leg * 0.45 },
    leadElbow: { x: chest.x + 25, y: chest.y + 31 },
    rearElbow: { x: chest.x - 22, y: chest.y + 38 }
  };

  if (crouch) {
    pose.leadFoot.x += 13;
    pose.rearFoot.x -= 10;
    pose.leadKnee.x += 18;
    pose.rearKnee.x -= 13;
    pose.leadHand.y += 13;
    pose.rearHand.y += 11;
  }
  if (airborne) {
    pose.leadKnee.x += 18;
    pose.rearKnee.x -= 10;
    pose.leadFoot.y -= 12;
    pose.rearFoot.y -= 4;
    pose.leadHand.y -= 8;
    pose.rearHand.y -= 4;
  }
  if (block) {
    pose.leadHand = { x: chest.x + 25, y: chest.y + 14 };
    pose.rearHand = { x: chest.x + 14, y: chest.y + 32 };
    pose.leadElbow = { x: chest.x + 24, y: chest.y + 34 };
    pose.rearElbow = { x: chest.x - 5, y: chest.y + 43 };
  }
  if (victory) {
    pose.leadHand = { x: chest.x + 28, y: chest.y - 56 };
    pose.rearHand = { x: chest.x - 24, y: chest.y - 42 };
    pose.leadElbow = { x: chest.x + 26, y: chest.y - 14 };
    pose.rearElbow = { x: chest.x - 26, y: chest.y - 8 };
  }
  if (hit) {
    pose.leadHand.x -= 18;
    pose.rearHand.x -= 24;
    pose.leadFoot.x += 8;
    pose.rearFoot.x -= 10;
  }
  applyMovePose(pose, fighter);
  return pose;
}

function applyMovePose(pose, fighter) {
  const move = pose.move;
  if (!move || fighter.state !== 'attack') return;
  const ext = pose.ext;
  const range = move.range;
  const chest = pose.chest;
  const type = move.archetype;

  if (['palm', 'straight', 'dashPunch', 'rushSuper'].includes(type)) {
    pose.leadHand = { x: chest.x + 26 + range * 0.68 * ext, y: chest.y + 30 - ext * 8 };
    pose.leadElbow = { x: chest.x + 24 + range * 0.35 * ext, y: chest.y + 25 + ext * 5 };
    pose.rearHand.x -= 10 * ext;
    pose.pelvis.x += ext * 5;
  } else if (type === 'lightningSuper') {
    pose.leadHand = { x: chest.x + 48 + range * 0.24 * ext, y: chest.y + 16 - 88 * ext };
    pose.leadElbow = { x: chest.x + 34 + range * 0.18 * ext, y: chest.y + 2 - 42 * ext };
    pose.rearHand = { x: chest.x - 12, y: chest.y + 48 };
    pose.pelvis.x += ext * 6;
    pose.leadFoot.x += ext * 8;
  } else if (type === 'elbow') {
    pose.leadHand = { x: chest.x + 35 + range * 0.38 * ext, y: chest.y + 27 };
    pose.leadElbow = { x: chest.x + 30 + range * 0.58 * ext, y: chest.y + 20 };
    pose.pelvis.x += ext * 9;
  } else if (['lowKick', 'axeKick', 'rising', 'risingSpear', 'stomp'].includes(type)) {
    const lift = type === 'lowKick' || type === 'stomp' ? -9 : type === 'axeKick' ? -70 * ext : -88 * ext;
    pose.leadFoot = { x: stanceValue(pose) * 0.45 + range * 0.72 * ext, y: lift };
    pose.leadKnee = { x: pose.leadFoot.x * 0.48, y: -pose.b.leg * 0.5 + lift * 0.32 };
    pose.crouch = type === 'lowKick' || type === 'stomp' ? 1 : pose.crouch;
    pose.leadHand.x -= 12 * ext;
    pose.rearHand.x += 12 * ext;
  } else if (['whip', 'spear', 'cane'].includes(type)) {
    pose.leadHand = { x: chest.x + 30 + range * 0.45 * ext, y: chest.y + 30 - ext * 5 };
    pose.rearHand = { x: chest.x + 3 + range * 0.22 * ext, y: chest.y + 42 };
    pose.leadElbow = { x: chest.x + 28 + range * 0.22 * ext, y: chest.y + 29 };
  } else if (['cast', 'lanternSuper', 'petalSuper'].includes(type)) {
    pose.leadHand = { x: chest.x + 54 + ext * 22, y: chest.y + 22 - ext * 8 };
    pose.rearHand = { x: chest.x - 24, y: chest.y + 18 };
    pose.leadElbow = { x: chest.x + 30, y: chest.y + 16 };
  } else if (['overhead', 'slamSuper'].includes(type)) {
    pose.leadHand = { x: chest.x + 30 + range * 0.5 * ext, y: chest.y - 52 + ext * 72 };
    pose.leadElbow = { x: chest.x + 20 + range * 0.22 * ext, y: chest.y - 40 + ext * 32 };
    pose.rearHand.x -= 10;
    pose.pelvis.x += ext * 6;
  } else if (['shoulder', 'bodyBurst'].includes(type)) {
    pose.leadHand = { x: chest.x + 8, y: chest.y + 48 };
    pose.rearHand = { x: chest.x - 20, y: chest.y + 48 };
    pose.pelvis.x += ext * 18;
    pose.chest.x += ext * 10;
  } else if (['throw', 'commandThrow', 'grabSuper'].includes(type)) {
    pose.leadHand = { x: chest.x + 48 + range * 0.32 * ext, y: chest.y + 28 };
    pose.rearHand = { x: chest.x + 39 + range * 0.28 * ext, y: chest.y + 48 };
    pose.leadElbow = { x: chest.x + 27, y: chest.y + 30 };
    pose.rearElbow = { x: chest.x + 12, y: chest.y + 50 };
  } else if (['evasiveSpin', 'blink'].includes(type)) {
    pose.leadHand = { x: chest.x + 26, y: chest.y + 18 };
    pose.rearHand = { x: chest.x - 32, y: chest.y + 22 };
    pose.pelvis.x += ext * 15;
    pose.leadFoot.x += ext * 25;
  } else if (['counterStance', 'counterSuper'].includes(type)) {
    pose.leadHand = { x: chest.x + 35, y: chest.y + 20 };
    pose.rearHand = { x: chest.x + 19, y: chest.y + 46 };
    pose.leadElbow = { x: chest.x + 24, y: chest.y + 34 };
  } else if (type === 'shockwave') {
    pose.leadHand = { x: chest.x + 30 + ext * 18, y: chest.y + 58 };
    pose.rearHand = { x: chest.x + 4 + ext * 14, y: chest.y + 60 };
    pose.crouch = 1;
  } else if (type === 'airStrike') {
    pose.leadHand = { x: chest.x + 25 + range * 0.48 * ext, y: chest.y + 34 };
    pose.leadFoot.x += range * 0.25 * ext;
  }
}

function stanceValue(pose) {
  return pose.b.stance;
}

function limb(ctx, a, joint, b, width, color, outline) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const upperWidth = width * 1.16;
  const lowerWidth = width * 0.9;
  for (const pass of [
    { width: upperWidth + 3.6, color: outline },
    { width: upperWidth, color },
    { width: Math.max(2, upperWidth * 0.32), color: 'rgba(255,238,190,0.2)' }
  ]) {
    ctx.strokeStyle = pass.color;
    ctx.lineWidth = pass.width;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo((a.x + joint.x) / 2, (a.y + joint.y) / 2 - 2, joint.x, joint.y);
    ctx.stroke();
  }
  for (const pass of [
    { width: lowerWidth + 3.4, color: outline },
    { width: lowerWidth, color },
    { width: Math.max(1.7, lowerWidth * 0.3), color: 'rgba(255,238,190,0.18)' }
  ]) {
    ctx.strokeStyle = pass.color;
    ctx.lineWidth = pass.width;
    ctx.beginPath();
    ctx.moveTo(joint.x, joint.y);
    ctx.quadraticCurveTo((joint.x + b.x) / 2, (joint.y + b.y) / 2 + 2, b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();
}

function fillStroke(ctx, fill, stroke, width = 3) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawTorso(ctx, pose, palette) {
  const shoulder = pose.b.shoulder;
  const hip = pose.b.hip;
  const cx = pose.chest.x;
  const cy = pose.chest.y + 12;
  const px = pose.pelvis.x;
  const py = pose.pelvis.y + 4;
  ctx.beginPath();
  ctx.moveTo(cx - shoulder / 2, cy);
  ctx.quadraticCurveTo(cx, cy - 10, cx + shoulder / 2, cy);
  ctx.lineTo(px + hip / 2, py);
  ctx.quadraticCurveTo(px, py + 12, px - hip / 2, py);
  ctx.closePath();
  fillStroke(ctx, palette.primary, palette.outline, 3.5);

  ctx.save();
  ctx.globalAlpha = 0.78;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - shoulder * 0.34, cy + 15);
  ctx.lineTo(px + hip * 0.28, py - 3);
  ctx.moveTo(cx + shoulder * 0.34, cy + 13);
  ctx.lineTo(px - hip * 0.18, py - 1);
  ctx.stroke();
  ctx.fillStyle = palette.trim;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(cx - 8 + i * 6, cy + 24 + i * 6, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(px - hip / 2 - 3, py - 2);
  ctx.lineTo(px + hip / 2 + 3, py - 2);
  ctx.lineTo(px + hip / 2 - 2, py + 10);
  ctx.lineTo(px - hip / 2 + 2, py + 10);
  ctx.closePath();
  fillStroke(ctx, palette.secondary, palette.outline, 2.5);
}

function drawHead(ctx, pose, palette, fighter) {
  const h = pose.b.head;
  const { x, y } = pose.head;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(pose.neck.x, pose.neck.y - 2);
  ctx.lineTo(x, y + h * 0.58);
  ctx.stroke();
  ctx.strokeStyle = palette.skin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(pose.neck.x, pose.neck.y - 2);
  ctx.lineTo(x, y + h * 0.58);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.ellipse(x - 2, y - 2, h * 1.04, h * 1.12, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, h * 0.9, h, 0.05, 0, Math.PI * 2);
  fillStroke(ctx, palette.skin, palette.outline, 3);

  ctx.fillStyle = palette.outline;
  ctx.beginPath();
  ctx.arc(x + h * 0.38, y - h * 0.12, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + h * 0.28, y + h * 0.36);
  ctx.quadraticCurveTo(x + h * 0.48, y + h * 0.48, x + h * 0.68, y + h * 0.34);
  ctx.stroke();

  const accessory = fighter.data.body.accessory;
  if (accessory === 'ribbon') {
    ctx.fillStyle = palette.accent;
    ctx.fillRect(x - h * 0.85, y - h * 0.62, h * 1.6, 4);
    ctx.beginPath();
    ctx.moveTo(x - h * 0.78, y - h * 0.58);
    ctx.quadraticCurveTo(x - h * 1.8, y + Math.sin(fighter.stateFrame * 0.2) * 6, x - h * 2.25, y + 18);
    ctx.lineTo(x - h * 1.2, y + 13);
    ctx.closePath();
    ctx.fill();
  } else if (accessory === 'topknot') {
    ctx.fillStyle = palette.hair;
    ctx.beginPath();
    ctx.ellipse(x - 1, y - h - 5, 7, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessory === 'sparkhair') {
    ctx.fillStyle = palette.hair;
    polygon(ctx, [[x - h, y - h * 0.3], [x - h * 0.4, y - h * 1.55], [x, y - h * 0.55], [x + h * 0.5, y - h * 1.35], [x + h * 0.55, y - h * 0.25]]);
    ctx.fill();
  } else if (accessory === 'petals') {
    ctx.fillStyle = palette.accent;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(x - 4 + i * 4, y - h - 2 - (i % 2) * 3, 4, 7, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (accessory === 'cane') {
    ctx.fillStyle = palette.hair;
    ctx.beginPath();
    ctx.ellipse(x - 2, y - h * 0.74, h * 1.05, h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHandsFeet(ctx, pose, palette) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 4;
  for (const [joint, hand] of [[pose.leadElbow, pose.leadHand], [pose.rearElbow, pose.rearHand]]) {
    const x1 = joint.x + (hand.x - joint.x) * 0.66;
    const y1 = joint.y + (hand.y - joint.y) * 0.66;
    const x2 = joint.x + (hand.x - joint.x) * 0.83;
    const y2 = joint.y + (hand.y - joint.y) * 0.83;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.strokeStyle = palette.trim;
  ctx.lineWidth = 2;
  for (const [knee, foot] of [[pose.leadKnee, pose.leadFoot], [pose.rearKnee, pose.rearFoot]]) {
    const x1 = knee.x + (foot.x - knee.x) * 0.62;
    const y1 = knee.y + (foot.y - knee.y) * 0.62;
    const x2 = knee.x + (foot.x - knee.x) * 0.82;
    const y2 = knee.y + (foot.y - knee.y) * 0.82;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = palette.skin;
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 2.5;
  for (const hand of [pose.leadHand, pose.rearHand]) {
    ctx.beginPath();
    ctx.arc(hand.x, hand.y, Math.min(8.5, pose.b.limb * 0.48 + 1.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = palette.secondary;
  for (const foot of [pose.leadFoot, pose.rearFoot]) {
    ctx.beginPath();
    ctx.ellipse(foot.x + 4, foot.y - 2, pose.b.limb * 0.9 + 4, 5, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawSarongAndSilhouette(ctx, pose, palette, fighter) {
  const silhouette = fighter.data.body.silhouette;
  const px = pose.pelvis.x;
  const py = pose.pelvis.y + 8;
  const width = pose.b.hip * (silhouette === 'immovable' ? 1.18 : 1);
  ctx.beginPath();
  ctx.moveTo(px - width / 2, py);
  ctx.lineTo(px + width / 2, py);
  ctx.lineTo(px + width * 0.34, py + pose.b.leg * (silhouette === 'flowing' || silhouette === 'spear' ? 0.62 : 0.36));
  ctx.lineTo(px - width * 0.34, py + pose.b.leg * (silhouette === 'flowing' || silhouette === 'spear' ? 0.62 : 0.36));
  ctx.closePath();
  fillStroke(ctx, palette.cloth, palette.outline, 3);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(px + i * 7, py + 6);
    ctx.lineTo(px + i * 5, py + 30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawIdentityArmor(ctx, pose, palette, fighter, frame) {
  const accessory = fighter.data.body.accessory;
  const cx = pose.chest.x;
  const cy = pose.chest.y + 14;
  const shoulder = pose.b.shoulder;
  ctx.save();
  if (accessory === 'ribbon') {
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(cx - shoulder * 0.35, cy + 2);
    ctx.quadraticCurveTo(cx - shoulder * 1.15, cy + 30 + Math.sin(frame * 0.11) * 5, cx - shoulder * 1.45, cy + 70);
    ctx.lineTo(cx - shoulder * 0.9, cy + 68);
    ctx.quadraticCurveTo(cx - shoulder * 0.75, cy + 32, cx - shoulder * 0.1, cy + 12);
    ctx.closePath();
    fillStroke(ctx, palette.accent, palette.outline, 2.4);
    ctx.fillStyle = palette.trim;
    ctx.fillRect(cx - shoulder * 0.45, cy + 2, shoulder * 0.82, 5);
  } else if (accessory === 'sleeves') {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * shoulder * 0.28, cy - 2);
      ctx.quadraticCurveTo(cx + side * shoulder * 0.72, cy + 10, cx + side * shoulder * 0.58, cy + 45);
      ctx.lineTo(cx + side * shoulder * 0.22, cy + 36);
      ctx.closePath();
      fillStroke(ctx, palette.secondary, palette.outline, 2.4);
    }
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - shoulder * 0.35, cy + 10);
    ctx.quadraticCurveTo(cx, cy + 24, cx + shoulder * 0.36, cy + 8);
    ctx.stroke();
  } else if (accessory === 'topknot') {
    for (const side of [-1, 1]) {
      polygon(ctx, [
        [cx + side * shoulder * 0.12, cy - 4],
        [cx + side * shoulder * 0.68, cy + 2],
        [cx + side * shoulder * 0.58, cy + 25],
        [cx + side * shoulder * 0.1, cy + 18]
      ]);
      fillStroke(ctx, palette.secondary, palette.outline, 3);
    }
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - shoulder * 0.38, cy + 17);
    ctx.lineTo(cx + shoulder * 0.34, cy + 48);
    ctx.stroke();
  } else if (accessory === 'spear') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - shoulder * 0.34, cy + 4);
    ctx.lineTo(cx + shoulder * 0.34, cy + 52);
    ctx.stroke();
    ctx.fillStyle = palette.trim;
    ctx.beginPath();
    ctx.ellipse(cx - shoulder * 0.12, cy + 22, 5, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessory === 'wraps') {
    ctx.fillStyle = palette.secondary;
    ctx.strokeStyle = palette.outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 37, shoulder * 0.48, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 10, cy + 17);
      ctx.lineTo(cx + i * 7, cy + 56);
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      polygon(ctx, [
        [cx + side * shoulder * 0.2, cy - 1],
        [cx + side * shoulder * 0.66, cy + 3],
        [cx + side * shoulder * 0.58, cy + 18],
        [cx + side * shoulder * 0.16, cy + 14]
      ]);
      fillStroke(ctx, palette.primary, palette.outline, 2.5);
    }
  } else if (accessory === 'petals') {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(cx + side * (shoulder * 0.36 + i * 6), cy + 6 + i * 5, 8, 15, side * (0.55 + i * 0.18), 0, Math.PI * 2);
        fillStroke(ctx, i % 2 ? palette.secondary : palette.accent, palette.outline, 1.7);
      }
    }
  } else if (accessory === 'sparkhair') {
    polygon(ctx, [
      [cx - shoulder * 0.42, cy + 2],
      [cx - shoulder * 0.12, cy + 16],
      [cx - shoulder * 0.28, cy + 54],
      [cx - shoulder * 0.5, cy + 42]
    ]);
    fillStroke(ctx, palette.secondary, palette.outline, 2.2);
    polygon(ctx, [
      [cx + shoulder * 0.38, cy + 0],
      [cx + shoulder * 0.08, cy + 19],
      [cx + shoulder * 0.28, cy + 55],
      [cx + shoulder * 0.5, cy + 40]
    ]);
    fillStroke(ctx, palette.secondary, palette.outline, 2.2);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy + 7);
    ctx.lineTo(cx + 9, cy + 23);
    ctx.lineTo(cx - 1, cy + 25);
    ctx.lineTo(cx + 13, cy + 47);
    ctx.stroke();
  } else if (accessory === 'cane') {
    ctx.beginPath();
    ctx.moveTo(cx - shoulder * 0.55, cy - 2);
    ctx.quadraticCurveTo(cx, cy - 14, cx + shoulder * 0.52, cy + 0);
    ctx.lineTo(cx + shoulder * 0.38, cy + 44);
    ctx.quadraticCurveTo(cx, cy + 58, cx - shoulder * 0.48, cy + 43);
    ctx.closePath();
    fillStroke(ctx, palette.cloth, palette.outline, 3);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - shoulder * 0.38 + i * 12, cy + 8);
      ctx.lineTo(cx - shoulder * 0.18 + i * 12, cy + 42);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawAccessories(ctx, pose, palette, fighter, frame) {
  const accessory = fighter.data.body.accessory;
  if (accessory === 'sleeves') {
    ctx.save();
    ctx.globalAlpha = 0.86;
    for (const hand of [pose.leadHand, pose.rearHand]) {
      ctx.beginPath();
      ctx.moveTo(hand.x - 8, hand.y - 9);
      ctx.quadraticCurveTo(hand.x - 22, hand.y + 18 + Math.sin(frame * 0.1) * 3, hand.x - 10, hand.y + 34);
      ctx.lineTo(hand.x + 11, hand.y + 24);
      ctx.quadraticCurveTo(hand.x + 8, hand.y + 5, hand.x + 8, hand.y - 8);
      ctx.closePath();
      fillStroke(ctx, palette.secondary, palette.outline, 2);
    }
    ctx.restore();
  }
  if (accessory === 'spear') {
    const tipX = pose.leadHand.x + 72 + pose.ext * 46;
    const tailX = pose.rearHand.x - 62;
    const y = pose.leadHand.y + 2;
    ctx.strokeStyle = palette.outline;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(tailX, y + 12);
    ctx.lineTo(tipX, y - 5);
    ctx.stroke();
    ctx.strokeStyle = '#8a5b31';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tailX, y + 12);
    ctx.lineTo(tipX, y - 5);
    ctx.stroke();
    polygon(ctx, [[tipX, y - 5], [tipX + 24, y - 10], [tipX + 8, y + 8]]);
    fillStroke(ctx, palette.trim, palette.outline, 2);
  }
  if (accessory === 'cane') {
    const tipX = pose.leadHand.x + 60 + pose.ext * 42;
    const y = pose.leadHand.y + 4;
    ctx.strokeStyle = palette.outline;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(pose.rearHand.x - 12, pose.rearHand.y + 16);
    ctx.quadraticCurveTo(pose.leadHand.x + 20, y + 8, tipX, y + 4);
    ctx.stroke();
    ctx.strokeStyle = '#6a3d22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pose.rearHand.x - 12, pose.rearHand.y + 16);
    ctx.quadraticCurveTo(pose.leadHand.x + 20, y + 8, tipX, y + 4);
    ctx.stroke();
  }
  if (accessory === 'wraps') {
    ctx.strokeStyle = palette.trim;
    ctx.lineWidth = 3;
    for (const hand of [pose.leadHand, pose.rearHand]) {
      ctx.beginPath();
      ctx.moveTo(hand.x - 8, hand.y - 5);
      ctx.lineTo(hand.x + 8, hand.y + 5);
      ctx.moveTo(hand.x - 8, hand.y + 4);
      ctx.lineTo(hand.x + 8, hand.y - 5);
      ctx.stroke();
    }
  }
  if (accessory === 'petals') {
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = palette.accent;
    for (let i = 0; i < 4; i++) {
      const angle = frame * 0.025 + i * Math.PI * 0.5;
      ctx.beginPath();
      ctx.ellipse(pose.chest.x + Math.cos(angle) * 38, pose.chest.y + 25 + Math.sin(angle) * 18, 3, 6, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawRangeCue(ctx, fighter) {
  const hitbox = fighter.activeHitbox();
  if (!hitbox || !fighter.action) return;
  const move = fighter.action;
  const superMove = move.super;
  ctx.save();
  ctx.globalAlpha = superMove ? 0.27 : 0.18;
  ctx.fillStyle = superMove ? '#ffd84c' : '#f3b24e';
  ctx.strokeStyle = superMove ? '#fff0a0' : '#f6d08a';
  ctx.lineWidth = superMove ? 3 : 2;
  ctx.beginPath();
  ctx.roundRect(hitbox.x, hitbox.y, hitbox.w, hitbox.h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = superMove ? 0.5 : 0.32;
  ctx.strokeStyle = '#fff1bd';
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const x = fighter.facing === 1 ? hitbox.x + hitbox.w * t : hitbox.x + hitbox.w * (1 - t);
    ctx.beginPath();
    ctx.moveTo(x, hitbox.y + hitbox.h * 0.18);
    ctx.lineTo(x + fighter.facing * 13, hitbox.y + hitbox.h * 0.5);
    ctx.lineTo(x, hitbox.y + hitbox.h * 0.82);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFighter(ctx, fighter, frame, options = {}) {
  const palette = fighter.data.palette;
  const b = fighter.data.body;
  const scale = fighter.data.body.height / 180 * 1.13 * (options.scale ?? 1);
  const facing = fighter.facing;

  ctx.save();
  ctx.globalAlpha = options.alpha ?? 1;
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(fighter.x, GROUND_Y + 10, b.stance * scale * 0.8, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(facing * scale, scale);
  if (fighter.state === 'knockdown' || fighter.state === 'thrown') {
    ctx.translate(0, -7);
    ctx.rotate(-1.02);
    ctx.translate(10, 16);
  } else if (fighter.state === 'hitstun') {
    ctx.rotate(-0.08);
  } else if (fighter.state === 'dash') {
    ctx.rotate(0.06);
  }
  const pose = poseFor(fighter, frame + fighter.playerIndex * 17);

  if (fighter.state === 'dash') {
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = palette.accent;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(pose.chest.x - i * 18, pose.chest.y + 42, b.shoulder * 0.45, b.torso * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  limb(ctx, pose.rearHip, pose.rearKnee, pose.rearFoot, b.limb + 1.5, palette.cloth, palette.outline);
  limb(ctx, pose.rearShoulder, pose.rearElbow, pose.rearHand, b.limb, palette.skin, palette.outline);
  drawSarongAndSilhouette(ctx, pose, palette, fighter);
  limb(ctx, pose.leadHip, pose.leadKnee, pose.leadFoot, b.limb + 1.5, palette.cloth, palette.outline);
  drawTorso(ctx, pose, palette);
  drawIdentityArmor(ctx, pose, palette, fighter, frame);
  limb(ctx, pose.leadShoulder, pose.leadElbow, pose.leadHand, b.limb, palette.skin, palette.outline);
  drawAccessories(ctx, pose, palette, fighter, frame);
  drawHead(ctx, pose, palette, fighter);
  drawHandsFeet(ctx, pose, palette);

  if (fighter.parryWindow > 0 || fighter.state === 'blockstun') {
    ctx.save();
    ctx.globalAlpha = fighter.parryWindow > 0 ? 0.52 : 0.28;
    ctx.strokeStyle = fighter.parryWindow > 0 ? '#ffe083' : '#7bc7b2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pose.chest.x + 16, pose.chest.y + 32, 34 + Math.sin(frame * 0.4) * 3, -1.25, 1.25);
    ctx.stroke();
    ctx.restore();
  }

  if (fighter.snareTimer > 0) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#9ed784';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(pose.pelvis.x, pose.pelvis.y + 20, 35, 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  if (fighter.meterDeniedTimer > 0) {
    ctx.save();
    ctx.globalAlpha = fighter.meterDeniedTimer / 30;
    ctx.fillStyle = '#f3d06a';
    ctx.beginPath();
    ctx.arc(fighter.x, fighter.y - fighter.bodyHeight - 22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawFighterPortrait(ctx, fighterData, x, y, w, h, frame, selectedColor = null) {
  const dummy = {
    data: fighterData,
    playerIndex: 0,
    x: x + w * 0.52,
    y: y + h * 0.9,
    facing: 1,
    grounded: true,
    state: 'idle',
    stateFrame: frame,
    crouching: false,
    blocking: false,
    action: null,
    actionFrame: 0,
    hitstop: 0,
    parryWindow: 0,
    snareTimer: 0,
    meterDeniedTimer: 0,
    bodyWidth: 42 * fighterData.bulk,
    bodyHeight: fighterData.body.height
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  gradient.addColorStop(0, fighterData.palette.secondary);
  gradient.addColorStop(1, '#17110d');
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = fighterData.palette.accent;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(x + seededNoise(i + fighterData.health) * w, y + seededNoise(i * 3 + fighterData.health) * h, 2 + i % 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const originalGround = GROUND_Y;
  void originalGround;
  ctx.translate(0, 0);
  drawFighter(ctx, dummy, frame, { scale: h / 285 });
  if (selectedColor) {
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = 5;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  }
  ctx.restore();
}
