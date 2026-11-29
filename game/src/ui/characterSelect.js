import { VIEW_WIDTH, PLAYER_CONTROLS } from '../config.js';
import { FIGHTERS, matchupFor, TECH_INPUT_LABELS } from '../data/fighters.js';
import { ARENAS } from '../data/arenas.js';
import { drawArena } from '../render/stageRenderer.js';
import { drawFighterPortrait } from '../render/fighterRenderer.js';
import { clamp, drawText, seededNoise } from '../core/math.js';

const GRID_X = 54;
const GRID_Y = 122;
const CARD_W = 286;
const CARD_H = 156;
const GAP_X = 18;
const GAP_Y = 18;

export class CharacterSelect {
  constructor() {
    this.cursors = [0, 1];
    this.confirmed = [false, false];
    this.arenaIndex = 0;
    this.phase = 'fighters';
    this.arenaLocked = false;
    this.flash = 0;
  }

  cardRect(index) {
    const col = index % 4;
    const row = Math.floor(index / 4);
    return {
      x: GRID_X + col * (CARD_W + GAP_X),
      y: GRID_Y + row * (CARD_H + GAP_Y),
      w: CARD_W,
      h: CARD_H
    };
  }

  arenaRect(index) {
    return { x: 62 + index * 197, y: 648, w: 181, h: 52 };
  }

  update(controlList, mouse, audio) {
    if (this.phase === 'fighters') {
      this.updateCursor(0, controlList?.[0], audio);
      this.updateCursor(1, controlList?.[1], audio);
      if (this.confirmed[0] && this.confirmed[1]) this.phase = 'arena';
    } else if (this.phase === 'arena') {
      const anyLeft = controlList?.some((c) => c?.leftPressed);
      const anyRight = controlList?.some((c) => c?.rightPressed);
      const anyConfirm = controlList?.some((c) => c?.quickPressed || c?.strongPressed || c?.artPressed);
      if (anyLeft) {
        this.arenaIndex = (this.arenaIndex + ARENAS.length - 1) % ARENAS.length;
        audio?.ui();
      }
      if (anyRight) {
        this.arenaIndex = (this.arenaIndex + 1) % ARENAS.length;
        audio?.ui();
      }
      if (anyConfirm) this.lockArena(audio);
    }

    if (mouse?.clicked) {
      for (let i = 0; i < FIGHTERS.length; i++) {
        const r = this.cardRect(i);
        if (mouse.clickX >= r.x && mouse.clickX <= r.x + r.w && mouse.clickY >= r.y && mouse.clickY <= r.y + r.h) {
          const player = !this.confirmed[0] ? 0 : !this.confirmed[1] ? 1 : 0;
          this.cursors[player] = i;
          this.confirmed[player] = true;
          audio?.confirm();
          if (this.confirmed[0] && this.confirmed[1]) this.phase = 'arena';
        }
      }
      for (let i = 0; i < ARENAS.length; i++) {
        const r = this.arenaRect(i);
        if (mouse.clickX >= r.x && mouse.clickX <= r.x + r.w && mouse.clickY >= r.y && mouse.clickY <= r.y + r.h) {
          this.arenaIndex = i;
          if (this.confirmed[0] && this.confirmed[1]) this.lockArena(audio);
          else audio?.ui();
        }
      }
    }
    this.flash = Math.max(0, this.flash - 1);
  }

  updateCursor(player, controls, audio) {
    if (!controls) return;
    const cursor = this.cursors[player];
    if (!this.confirmed[player]) {
      let next = cursor;
      if (controls.leftPressed) next = (cursor + 3) % 4 + Math.floor(cursor / 4) * 4;
      if (controls.rightPressed) next = (cursor + 1) % 4 + Math.floor(cursor / 4) * 4;
      if (controls.jumpPressed) next = (cursor + 4) % 8;
      if (controls.crouchPressed) next = (cursor + 4) % 8;
      if (next !== cursor) {
        this.cursors[player] = next;
        audio?.ui();
      }
      if (controls.quickPressed || controls.strongPressed || controls.artPressed) {
        this.confirmed[player] = true;
        audio?.confirm();
      }
    } else if (controls.parryPressed) {
      this.confirmed[player] = false;
      this.phase = 'fighters';
      audio?.ui();
    }
  }

  lockArena(audio) {
    this.arenaLocked = true;
    this.flash = 18;
    audio?.confirm();
  }

  selection() {
    return {
      fighters: [FIGHTERS[this.cursors[0]], FIGHTERS[this.cursors[1]]],
      arena: ARENAS[this.arenaIndex]
    };
  }

  render(ctx, frame, mouse) {
    const arena = ARENAS[this.arenaIndex];
    drawArena(ctx, arena, frame * 0.35);
    ctx.fillStyle = 'rgba(13,9,7,0.74)';
    ctx.fillRect(0, 0, VIEW_WIDTH, 720);

    drawText(ctx, 'KILAT SILAT CIRCUIT', VIEW_WIDTH / 2, 52, 42, '#f0bd55', { family: 'Georgia, serif', weight: 900, stroke: '#130c08', strokeWidth: 7 });
    drawText(ctx, '8 pendekar · 6 gelanggang · 36 jurus — choose two corners', VIEW_WIDTH / 2, 88, 17, '#e4cda1', { stroke: '#130c08', strokeWidth: 3 });
    drawText(ctx, 'woodcut wayang-noir circuit · no two bodies share reach, weight or speed', VIEW_WIDTH / 2, 109, 12, '#a98a61', { stroke: '#130c08', strokeWidth: 2 });

    for (let i = 0; i < FIGHTERS.length; i++) this.renderCard(ctx, FIGHTERS[i], i, frame);
    this.renderDetailPanel(ctx, frame);
    this.renderArenaStrip(ctx, frame, mouse);
    this.renderControlHelp(ctx);
    if (this.phase === 'arena') {
      drawText(ctx, 'ARENA VOTE — any direction chooses, any strike locks', VIEW_WIDTH / 2, 632, 16, '#ffe08a', { stroke: '#130c08', strokeWidth: 4 });
    }
  }

  renderCard(ctx, fighter, index, frame) {
    const r = this.cardRect(index);
    const p1 = this.cursors[0] === index;
    const p2 = this.cursors[1] === index;
    const locked1 = p1 && this.confirmed[0];
    const locked2 = p2 && this.confirmed[1];
    ctx.save();
    ctx.fillStyle = 'rgba(18,12,9,0.86)';
    ctx.strokeStyle = '#3a281b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    if (p1 || p2) {
      ctx.strokeStyle = p1 && p2 ? '#fff0aa' : p1 ? PLAYER_CONTROLS[0].color : PLAYER_CONTROLS[1].color;
      ctx.lineWidth = locked1 || locked2 ? 6 : 3;
      ctx.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
    }

    drawFighterPortrait(ctx, fighter, r.x + 8, r.y + 10, 98, r.h - 20, frame, null);
    const nameSize = fighter.name.length > 13 ? 13.5 : fighter.name.length > 10 ? 15 : 17;
    drawText(ctx, fighter.name.toUpperCase(), r.x + 116, r.y + 24, nameSize, '#f4dfb3', { align: 'left', family: 'Georgia, serif', weight: 900, stroke: '#100b08', strokeWidth: 3 });
    const epithet = fighter.epithet.length > 34 ? `${fighter.epithet.slice(0, 31)}…` : fighter.epithet;
    drawText(ctx, epithet, r.x + 116, r.y + 45, 10, '#c99f69', { align: 'left', italic: true });
    this.statBar(ctx, r.x + 116, r.y + 67, 142, 'speed', fighter.walkSpeed / 5);
    this.statBar(ctx, r.x + 116, r.y + 90, 142, 'reach', fighter.reach / 1.3);
    this.statBar(ctx, r.x + 116, r.y + 113, 142, 'weight', fighter.weight / 1.45);
    drawText(ctx, fighter.techniques[0].name, r.x + 116, r.y + 140, 11, fighter.palette.accent, { align: 'left', stroke: '#100b08', strokeWidth: 2 });
    if (p1) drawText(ctx, locked1 ? 'P1 LOCKED' : 'P1', r.x + 18, r.y + 18, 12, PLAYER_CONTROLS[0].color, { align: 'left', stroke: '#100b08', strokeWidth: 3 });
    if (p2) drawText(ctx, locked2 ? 'P2 LOCKED' : 'P2', r.x + 18, r.y + 35, 12, PLAYER_CONTROLS[1].color, { align: 'left', stroke: '#100b08', strokeWidth: 3 });
    ctx.restore();
  }

  statBar(ctx, x, y, width, label, ratio) {
    drawText(ctx, label.toUpperCase(), x, y, 9, '#a98a61', { align: 'left' });
    ctx.fillStyle = '#110c09';
    ctx.fillRect(x + 45, y - 5, width - 45, 7);
    ctx.fillStyle = '#c58a43';
    ctx.fillRect(x + 45, y - 5, (width - 45) * clamp(ratio, 0, 1), 7);
  }

  renderDetailPanel(ctx, frame) {
    const [a, b] = this.selection().fighters;
    ctx.save();
    ctx.fillStyle = 'rgba(15,10,8,0.88)';
    ctx.strokeStyle = '#6f4d2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(54, 474, 1198, 144, 8);
    ctx.fill();
    ctx.stroke();
    drawText(ctx, `${a.name}  ×  ${b.name}`, 82, 499, 21, '#f3d37c', { align: 'left', family: 'Georgia, serif', weight: 900, stroke: '#100b08', strokeWidth: 3 });
    drawText(ctx, matchupFor(a.id, b.id), 82, 526, 13, '#e0c392', { align: 'left' });
    drawText(ctx, a.style, 82, 552, 11, '#a98a61', { align: 'left', italic: true });
    drawText(ctx, b.style, 82, 573, 11, '#a98a61', { align: 'left', italic: true });

    this.moveList(ctx, a, 690, 496, PLAYER_CONTROLS[0].color);
    this.moveList(ctx, b, 974, 496, PLAYER_CONTROLS[1].color);
    drawText(ctx, '4 signature jurus each + Taji Parry, Kunci Banting, Napas Baja, Langkah Kilat = 36 named techniques', 640, 607, 11, '#c7a36c', { stroke: '#100b08', strokeWidth: 2 });
    ctx.restore();
  }

  moveList(ctx, fighter, x, y, color) {
    drawText(ctx, fighter.name.toUpperCase(), x, y, 12, color, { align: 'left', stroke: '#100b08', strokeWidth: 2 });
    fighter.techniques.forEach((move, index) => {
      drawText(ctx, `${TECH_INPUT_LABELS[move.input]}  ${move.name}`, x, y + 22 + index * 22, 11, '#ead4a7', { align: 'left' });
    });
  }

  renderArenaStrip(ctx, frame, mouse) {
    for (let i = 0; i < ARENAS.length; i++) {
      const arena = ARENAS[i];
      const r = this.arenaRect(i);
      const active = i === this.arenaIndex;
      ctx.save();
      ctx.fillStyle = active ? 'rgba(63,39,20,0.92)' : 'rgba(14,10,8,0.82)';
      ctx.strokeStyle = active ? '#f0bd55' : '#49301f';
      ctx.lineWidth = active ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      ctx.stroke();
      const grad = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
      grad.addColorStop(0, arena.palette.far);
      grad.addColorStop(1, arena.palette.floor);
      ctx.fillStyle = grad;
      ctx.fillRect(r.x + 6, r.y + 6, 50, r.h - 12);
      ctx.fillStyle = arena.palette.light;
      for (let k = 0; k < 5; k++) ctx.fillRect(r.x + 12 + k * 8, r.y + 12 + seededNoise(i * 9 + k) * 22, 3, 3);
      drawText(ctx, arena.name, r.x + 64, r.y + 20, 12, active ? '#ffe08a' : '#d6b582', { align: 'left', stroke: '#100b08', strokeWidth: 2 });
      drawText(ctx, arena.weather, r.x + 64, r.y + 38, 9, '#a98a61', { align: 'left' });
      ctx.restore();
    }
  }

  renderControlHelp(ctx) {
    drawText(ctx, PLAYER_CONTROLS[0].hint, 24, 12, 9.5, PLAYER_CONTROLS[0].color, { align: 'left', stroke: '#100b08', strokeWidth: 2 });
    drawText(ctx, PLAYER_CONTROLS[1].hint, VIEW_WIDTH - 24, 12, 9.5, PLAYER_CONTROLS[1].color, { align: 'right', stroke: '#100b08', strokeWidth: 2 });
  }
}
