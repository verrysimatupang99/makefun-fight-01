import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y } from '../config.js';
import { clamp, polygon, seededNoise, drawText } from '../core/math.js';

function skyGradient(ctx, top, bottom, horizon = 520) {
  const gradient = ctx.createLinearGradient(0, 0, 0, horizon);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, horizon + 20);
}

function floorGradient(ctx, top, bottom) {
  const gradient = ctx.createLinearGradient(0, 470, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 470, VIEW_WIDTH, VIEW_HEIGHT - 470);
}

function inkStroke(ctx, color = '#17110d', width = 4) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function mistBand(ctx, x, y, w, alpha, drift) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#d8c6a5';
  for (let i = 0; i < 5; i++) {
    const xx = x + i * w * 0.18 + Math.sin(drift * 0.012 + i) * 16;
    ctx.beginPath();
    ctx.ellipse(xx, y + Math.sin(i * 2) * 5, w * 0.22, 13 + i * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hangingLamp(ctx, x, y, scale, color, frame, phase = 0) {
  const sway = Math.sin(frame * 0.024 + phase) * 5 * scale;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.strokeStyle = '#1a100b';
  ctx.lineWidth = 2 * scale;
  ctx.beginPath();
  ctx.moveTo(-sway, -48 * scale);
  ctx.lineTo(0, -8 * scale);
  ctx.stroke();
  const glow = ctx.createRadialGradient(0, 8 * scale, 2, 0, 8 * scale, 44 * scale);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 8 * scale, 44 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#3a1f12';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 8 * scale, 9 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff2aa';
  ctx.beginPath();
  ctx.ellipse(0, 8 * scale, 4 * scale, 8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function floorBoards(ctx, color, lineColor, perspective = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 505, VIEW_WIDTH, 215);
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = i * 92 - 40;
    ctx.beginPath();
    ctx.moveTo(640 + (x - 640) * 0.42 * perspective, 505);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  for (let y = 525; y < 720; y += 34) {
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(640, y + 8 * perspective, VIEW_WIDTH, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function addGrain(ctx, seed, amount, color, alpha, y0 = 0, y1 = VIEW_HEIGHT) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < amount; i++) {
    const x = seededNoise(seed + i * 2.1) * VIEW_WIDTH;
    const y = y0 + seededNoise(seed + i * 3.7) * (y1 - y0);
    const w = 1 + seededNoise(seed + i) * 2.2;
    ctx.fillRect(x, y, w, 1);
  }
  ctx.restore();
}

function drawArenaSign(ctx, text, x, y, w, color) {
  ctx.save();
  ctx.fillStyle = '#21150f';
  ctx.strokeStyle = '#130d09';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 17, w, 34, 5);
  ctx.fill();
  ctx.stroke();
  drawText(ctx, text, x, y + 1, 15, color, { family: 'Georgia, serif', weight: 700, stroke: '#130d09', strokeWidth: 2 });
  ctx.restore();
}

export function drawPendopoKabut(ctx, frame) {
  skyGradient(ctx, '#251812', '#884525');
  ctx.fillStyle = '#31231f';
  polygon(ctx, [[0, 380], [170, 260], [315, 332], [470, 235], [650, 368], [1280, 355], [1280, 530], [0, 530]]);
  ctx.fill();
  ctx.fillStyle = '#4e2d22';
  polygon(ctx, [[0, 430], [245, 310], [400, 372], [610, 292], [820, 430], [1280, 405], [1280, 535], [0, 535]]);
  ctx.fill();
  ctx.fillStyle = '#dd7b39';
  ctx.globalAlpha = 0.42;
  ctx.beginPath();
  ctx.ellipse(528, 292, 38, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  mistBand(ctx, 160, 388, 520, 0.12, frame);
  mistBand(ctx, 620, 424, 620, 0.1, frame + 80);

  ctx.fillStyle = '#26130d';
  polygon(ctx, [[190, 196], [1090, 196], [1010, 256], [270, 256]]);
  ctx.fill();
  ctx.fillStyle = '#4a2617';
  polygon(ctx, [[238, 250], [1042, 250], [1004, 278], [276, 278]]);
  ctx.fill();
  ctx.fillStyle = '#21100b';
  for (const x of [232, 392, 888, 1048]) {
    ctx.fillRect(x - 17, 245, 34, 274);
    ctx.fillStyle = '#3c1f14';
    ctx.fillRect(x - 11, 252, 9, 258);
    ctx.fillStyle = '#21100b';
  }
  for (const x of [232, 392, 888, 1048]) {
    ctx.strokeStyle = '#8d5c2f';
    ctx.lineWidth = 2;
    for (let y = 282; y < 490; y += 42) {
      ctx.beginPath();
      ctx.moveTo(x - 15, y);
      ctx.lineTo(x + 15, y + 15);
      ctx.stroke();
    }
  }
  hangingLamp(ctx, 520, 282, 0.9, '#f2b24f', frame, 0.2);
  hangingLamp(ctx, 640, 288, 1.05, '#ffc45d', frame, 1.3);
  hangingLamp(ctx, 760, 282, 0.9, '#f2b24f', frame, 2.1);
  drawArenaSign(ctx, 'PENDOPO KABUT', 640, 224, 210, '#f4c873');

  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.fillStyle = '#160e0a';
  for (let i = 0; i < 14; i++) {
    const x = 445 + i * 30;
    const h = 18 + (i % 3) * 5;
    ctx.beginPath();
    ctx.arc(x, 470 - h, 8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 8, 470 - h, 16, h + 10);
  }
  ctx.restore();
  ctx.fillStyle = '#1b100b';
  ctx.fillRect(64, 428, 176, 17);
  ctx.fillRect(80, 445, 12, 66);
  ctx.fillRect(214, 445, 12, 66);
  ctx.strokeStyle = '#0f0907';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, 445);
  ctx.lineTo(220, 445);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const gx = 100 + i * 34;
    const gy = 462 + (i % 2) * 7;
    ctx.fillStyle = '#24130c';
    ctx.beginPath();
    ctx.arc(gx, gy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b97832';
    ctx.beginPath();
    ctx.arc(gx, gy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0a852';
    ctx.beginPath();
    ctx.arc(gx - 3, gy - 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#21130d';
  ctx.fillRect(1060, 410, 120, 88);
  ctx.strokeStyle = '#8f5b2e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(1060 + i * 18, 410);
    ctx.lineTo(1060 + i * 18, 498);
    ctx.moveTo(1060, 410 + i * 14);
    ctx.lineTo(1180, 410 + i * 14);
    ctx.stroke();
  }
  for (const x of [430, 850]) {
    ctx.fillStyle = '#4b1f16';
    polygon(ctx, [[x, 278], [x + 36, 278], [x + 31, 386], [x + 18, 404], [x + 5, 386]]);
    ctx.fill();
    ctx.fillStyle = '#d7a449';
    for (let k = 0; k < 4; k++) {
      polygon(ctx, [[x + 8, 294 + k * 22], [x + 18, 286 + k * 22], [x + 28, 294 + k * 22], [x + 18, 302 + k * 22]]);
      ctx.fill();
    }
  }

  floorBoards(ctx, '#3b2418', '#24150f', 1.1);
  ctx.fillStyle = 'rgba(238,174,77,0.12)';
  for (let i = 0; i < 12; i++) ctx.fillRect(90 + i * 95, 548 + (i % 3) * 21, 54, 3);
  addGrain(ctx, 11, 130, '#e0a353', 0.08, 500, 720);
}

export function drawPasarPetromaks(ctx, frame) {
  skyGradient(ctx, '#101819', '#55361f');
  ctx.fillStyle = '#17241f';
  for (let i = 0; i < 9; i++) {
    const x = i * 158 - 30;
    const h = 155 + seededNoise(i + 7) * 70;
    ctx.fillRect(x, 370 - h, 128, h + 120);
    ctx.fillStyle = i % 2 ? '#1e2b25' : '#17241f';
  }
  ctx.strokeStyle = '#0e1512';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 155 + i * 22);
    ctx.bezierCurveTo(320, 190 + i * 4, 840, 118 + i * 19, 1280, 165 + i * 17);
    ctx.stroke();
  }
  for (let i = 0; i < 13; i++) hangingLamp(ctx, 70 + i * 96, 180 + (i % 3) * 25, 0.55 + (i % 2) * 0.15, '#ffc35e', frame, i);

  ctx.fillStyle = '#3c2015';
  for (const stand of [115, 390, 890, 1135]) {
    polygon(ctx, [[stand - 90, 362], [stand + 90, 362], [stand + 66, 405], [stand - 66, 405]]);
    ctx.fill();
    ctx.fillStyle = '#74402a';
    ctx.fillRect(stand - 76, 404, 152, 92);
    ctx.fillStyle = '#3c2015';
  }
  ctx.fillStyle = '#bb6d35';
  for (const x of [80, 360, 852, 1100]) ctx.fillRect(x, 440, 98, 10);
  ctx.fillStyle = '#15100d';
  for (const x of [126, 438, 944, 1180]) {
    ctx.fillRect(x - 5, 405, 10, 112);
  }
  ctx.fillStyle = '#e0a33e';
  for (let i = 0; i < 30; i++) {
    const x = 50 + seededNoise(500 + i) * 1180;
    const y = 430 + seededNoise(700 + i) * 58;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  drawArenaSign(ctx, 'PASAR PETROMAKS', 640, 326, 244, '#ffd06b');
  floorBoards(ctx, '#34251a', '#201711', 0.9);
  ctx.fillStyle = 'rgba(255,192,88,0.09)';
  ctx.beginPath();
  ctx.ellipse(640, 610, 460, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  addGrain(ctx, 33, 150, '#f2b95b', 0.07, 495, 720);
}

export function drawDermagaBadai(ctx, frame) {
  skyGradient(ctx, '#102320', '#3c6759');
  ctx.fillStyle = '#142c29';
  polygon(ctx, [[0, 350], [170, 325], [320, 357], [520, 326], [730, 362], [960, 320], [1280, 355], [1280, 520], [0, 520]]);
  ctx.fill();
  ctx.fillStyle = '#0e2222';
  polygon(ctx, [[112, 355], [185, 230], [255, 355]]);
  ctx.fill();
  ctx.fillStyle = '#0a1717';
  polygon(ctx, [[820, 355], [940, 205], [1065, 355]]);
  ctx.fill();
  ctx.strokeStyle = '#091312';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(940, 205);
  ctx.lineTo(940, 356);
  ctx.moveTo(874, 284);
  ctx.lineTo(1012, 284);
  ctx.stroke();
  ctx.fillStyle = '#1b3f3c';
  for (let i = 0; i < 12; i++) {
    const y = 420 + i * 8;
    ctx.globalAlpha = 0.22 + i * 0.025;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 1280; x += 80) ctx.quadraticCurveTo(x + 35, y + Math.sin(frame * 0.03 + i + x) * 7, x + 80, y);
    ctx.strokeStyle = '#7fb6a0';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#2c2016';
  polygon(ctx, [[0, 470], [1280, 470], [1280, 720], [0, 720]]);
  ctx.fill();
  floorBoards(ctx, '#332419', '#1b1410', 1.25);
  ctx.fillStyle = '#20150e';
  for (const x of [80, 260, 1040, 1200]) {
    ctx.fillRect(x - 13, 470, 26, 150);
    ctx.fillStyle = '#3b2818';
    ctx.fillRect(x - 7, 470, 7, 150);
    ctx.fillStyle = '#20150e';
  }
  ctx.strokeStyle = 'rgba(210,236,210,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 80; i++) {
    const x = (seededNoise(900 + i) * 1400 + frame * 4) % 1400 - 60;
    const y = seededNoise(901 + i) * 620;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 11, y + 28);
    ctx.stroke();
  }
  drawArenaSign(ctx, 'DERMAGA BADAI', 640, 404, 224, '#d7e7c7');
  addGrain(ctx, 55, 120, '#b9d7bb', 0.06, 480, 720);
}

export function drawCandiPangkalan(ctx, frame) {
  skyGradient(ctx, '#372219', '#b56f36');
  ctx.fillStyle = '#50382c';
  for (let level = 0; level < 5; level++) {
    const w = 620 - level * 92;
    const h = 42;
    const x = 640 - w / 2;
    const y = 270 + level * 45;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = level % 2 ? '#5b4030' : '#50382c';
  }
  ctx.fillStyle = '#3d2b23';
  polygon(ctx, [[565, 270], [640, 168], [715, 270]]);
  ctx.fill();
  ctx.fillStyle = '#2f211c';
  for (const x of [170, 1110]) {
    ctx.fillRect(x - 36, 300, 72, 178);
    polygon(ctx, [[x - 52, 300], [x, 220], [x + 52, 300]]);
    ctx.fill();
    ctx.fillStyle = '#2f211c';
  }
  ctx.strokeStyle = '#7d5837';
  ctx.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(255 + i * 82, 315);
    ctx.lineTo(235 + i * 82, 470);
    ctx.stroke();
  }
  ctx.fillStyle = '#65452e';
  for (const x of [95, 1185]) {
    ctx.beginPath();
    ctx.arc(x, 413, 42, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 42, 413, 84, 75);
  }
  ctx.fillStyle = 'rgba(244,190,94,0.16)';
  polygon(ctx, [[890, 0], [1055, 0], [610, 505], [480, 505]]);
  ctx.fill();
  drawArenaSign(ctx, 'CANDI PANGKALAN', 640, 358, 238, '#f0bc62');
  floorBoards(ctx, '#514130', '#33281f', 0.82);
  ctx.fillStyle = 'rgba(31,25,19,0.34)';
  for (let x = 0; x < 1280; x += 96) ctx.fillRect(x + (x % 2) * 5, 536, 3, 184);
  addGrain(ctx, 77, 170, '#e0a65b', 0.08, 490, 720);
}

export function drawSawahPurnama(ctx, frame) {
  skyGradient(ctx, '#0e2020', '#385f4c');
  ctx.fillStyle = '#e9e2b1';
  ctx.beginPath();
  ctx.arc(1010, 116, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(233,226,177,0.12)';
  ctx.beginPath();
  ctx.arc(1010, 116, 94, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#152f2b';
  polygon(ctx, [[0, 310], [190, 238], [390, 302], [580, 232], [790, 315], [1280, 270], [1280, 500], [0, 500]]);
  ctx.fill();
  for (let terrace = 0; terrace < 6; terrace++) {
    const y = 350 + terrace * 34;
    ctx.fillStyle = terrace % 2 ? '#254a3c' : '#2d5944';
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 1280; x += 128) ctx.quadraticCurveTo(x + 64, y + 16 * Math.sin(terrace + x * 0.01), x + 128, y);
    ctx.lineTo(1280, y + 34);
    ctx.lineTo(0, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,231,174,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y + 4);
    for (let x = 0; x <= 1280; x += 128) ctx.quadraticCurveTo(x + 64, y + 4 + 16 * Math.sin(terrace + x * 0.01), x + 128, y + 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#172a22';
  ctx.fillRect(0, 505, 1280, 215);
  floorBoards(ctx, '#263a27', '#17251a', 0.72);
  for (let i = 0; i < 42; i++) {
    const x = seededNoise(1200 + i) * 1280;
    const y = 300 + seededNoise(1300 + i) * 270;
    const pulse = 0.35 + Math.sin(frame * 0.06 + i) * 0.25;
    ctx.fillStyle = `rgba(238,230,145,${clamp(pulse, 0.1, 0.65)})`;
    ctx.beginPath();
    ctx.arc(x + Math.sin(frame * 0.015 + i) * 15, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  drawArenaSign(ctx, 'SAWAH PURNAMA', 640, 332, 224, '#e9e2b1');
  addGrain(ctx, 99, 130, '#cfe4a2', 0.06, 500, 720);
}

export function drawPabrikGula(ctx, frame) {
  skyGradient(ctx, '#211912', '#743f22');
  ctx.fillStyle = '#28231e';
  ctx.fillRect(0, 150, 1280, 360);
  ctx.fillStyle = '#1b1714';
  for (let x = 0; x < 1280; x += 148) ctx.fillRect(x, 150, 16, 360);
  ctx.strokeStyle = '#473427';
  ctx.lineWidth = 10;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 190 + i * 52);
    ctx.lineTo(1280, 158 + i * 52);
    ctx.stroke();
  }
  for (const fanX of [250, 1030]) {
    ctx.save();
    ctx.translate(fanX, 285);
    ctx.fillStyle = '#17120f';
    ctx.beginPath();
    ctx.arc(0, 0, 75, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(frame * 0.035);
    ctx.fillStyle = '#6f4a2e';
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      polygon(ctx, [[0, 0], [18, -12], [64, -5], [20, 12]]);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#0f0c0a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(fanX, 285, 76, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c3421';
  ctx.fillRect(430, 310, 420, 96);
  ctx.fillStyle = '#271811';
  ctx.fillRect(455, 330, 370, 52);
  ctx.fillStyle = '#9a6336';
  for (let x = 468; x < 810; x += 42) ctx.fillRect(x, 344, 24, 20);
  ctx.fillStyle = '#35261c';
  ctx.fillRect(80, 410, 190, 80);
  ctx.fillRect(1015, 410, 185, 80);
  for (let i = 0; i < 34; i++) {
    const x = 60 + seededNoise(1500 + i) * 1160;
    const y = 200 + seededNoise(1600 + i) * 260;
    const alpha = 0.18 + Math.sin(frame * 0.05 + i) * 0.13;
    ctx.fillStyle = `rgba(239,137,53,${alpha})`;
    ctx.fillRect(x, y + (frame * (0.4 + seededNoise(i) * 0.4)) % 40, 2, 8);
  }
  drawArenaSign(ctx, 'PABRIK GULA', 640, 266, 196, '#eda15a');
  floorBoards(ctx, '#3e2b20', '#241a14', 0.95);
  ctx.fillStyle = 'rgba(232,137,53,0.1)';
  ctx.fillRect(0, 566, 1280, 8);
  addGrain(ctx, 121, 180, '#e88935', 0.08, 500, 720);
}

export function drawArena(ctx, arena, frame) {
  if (arena.id === 'pasar') drawPasarPetromaks(ctx, frame);
  else if (arena.id === 'dermaga') drawDermagaBadai(ctx, frame);
  else if (arena.id === 'candi') drawCandiPangkalan(ctx, frame);
  else if (arena.id === 'sawah') drawSawahPurnama(ctx, frame);
  else if (arena.id === 'pabrik') drawPabrikGula(ctx, frame);
  else drawPendopoKabut(ctx, frame);

  ctx.save();
  const vignette = ctx.createRadialGradient(640, 355, 220, 640, 355, 780);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.75, 'rgba(0,0,0,0.12)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.fillRect(0, GROUND_Y + 7, VIEW_WIDTH, 5);
  ctx.restore();
}
