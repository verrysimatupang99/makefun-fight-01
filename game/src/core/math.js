export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function invLerp(a, b, value) {
  return clamp((value - a) / (b - a), 0, 1);
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

export function easeInOut(t) {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
}

export function pulse01(frame, length) {
  const x = (frame % length) / length;
  return 0.5 - Math.cos(x * Math.PI * 2) * 0.5;
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function centeredRect(cx, cy, w, h) {
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export function seededNoise(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function chooseEvenly(index, list) {
  return list[((index % list.length) + list.length) % list.length];
}

export function formatSigned(value) {
  return value >= 0 ? `+${value}` : `${value}`;
}

export function polygon(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

export function capsule(ctx, x1, y1, x2, y2, width) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  if (length < 0.001) {
    ctx.beginPath();
    ctx.arc(x1, y1, width / 2, 0, Math.PI * 2);
    return;
  }
  const nx = -dy / length;
  const ny = dx / length;
  const r = width / 2;
  ctx.beginPath();
  ctx.moveTo(x1 + nx * r, y1 + ny * r);
  ctx.lineTo(x2 + nx * r, y2 + ny * r);
  ctx.arc(x2, y2, r, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
  ctx.lineTo(x1 - nx * r, y1 - ny * r);
  ctx.arc(x1, y1, r, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
  ctx.closePath();
}

export function drawText(ctx, text, x, y, size, color, options = {}) {
  const family = options.family ?? '"Trebuchet MS", Verdana, sans-serif';
  const weight = options.weight ?? 700;
  const align = options.align ?? 'center';
  const baseline = options.baseline ?? 'middle';
  ctx.save();
  ctx.font = `${options.italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (options.stroke) {
    ctx.lineWidth = options.strokeWidth ?? Math.max(2, size / 9);
    ctx.strokeStyle = options.stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function measureTextWidth(ctx, text, size, weight = 700, family = '"Trebuchet MS", Verdana, sans-serif') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${family}`;
  const width = ctx.measureText(text).width;
  ctx.restore();
  return width;
}
