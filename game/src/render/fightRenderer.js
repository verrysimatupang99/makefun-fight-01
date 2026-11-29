import { VIEW_WIDTH, VIEW_HEIGHT } from '../config.js';
import { drawArena } from './stageRenderer.js';
import { drawFighter, drawRangeCue } from './fighterRenderer.js';
import { drawEffects } from './effectsRenderer.js';
import { drawHud } from './hud.js';
import { drawDebugHitboxes, drawTrainingOverlay, drawPhaseOverlay, drawScreenFlash } from './overlays.js';

export function renderFight(ctx, match, frame) {
  ctx.save();
  const shakeX = match.shake > 0 ? Math.sin(frame * 1.7) * match.shake : 0;
  const shakeY = match.shake > 0 ? Math.cos(frame * 2.1) * match.shake * 0.55 : 0;
  ctx.translate(shakeX, shakeY);
  drawArena(ctx, match.arena, frame);

  if (match.fighters.some((fighter) => fighter.action?.super && fighter.hitstop > 0)) {
    ctx.fillStyle = 'rgba(19,10,5,0.28)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }

  for (const fighter of match.fighters) drawRangeCue(ctx, fighter);
  const ordered = match.fighters.slice().sort((a, b) => a.y - b.y);
  for (const fighter of ordered) drawFighter(ctx, fighter, frame);
  drawEffects(ctx, match, frame);
  drawDebugHitboxes(ctx, match);
  ctx.restore();

  drawHud(ctx, match);
  drawPhaseOverlay(ctx, match);
  drawTrainingOverlay(ctx, match);
  drawScreenFlash(ctx, match);
}

export function clearFrame(ctx) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#130f0b';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}
