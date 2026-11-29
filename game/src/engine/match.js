import { ROUND_SECONDS, ROUNDS_TO_WIN, GROUND_Y } from '../config.js';
import { clamp } from '../core/math.js';
import { resolveCombat } from './combat.js';
import { Fighter } from './fighter.js';

export class Match {
  constructor(fighterDataA, fighterDataB, arena, audio = null) {
    this.arena = arena;
    this.audio = audio;
    this.fighterData = [fighterDataA, fighterDataB];
    this.fighters = [new Fighter(fighterDataA, 0), new Fighter(fighterDataB, 1)];
    this.frame = 0;
    this.roundNumber = 1;
    this.wins = [0, 0];
    this.timer = ROUND_SECONDS * 60;
    this.phase = 'intro';
    this.phaseFrame = 0;
    this.effects = [];
    this.projectiles = [];
    this.techniqueAnnouncements = [];
    this.training = false;
    this.lastDefenderEvent = null;
    this.roundWinner = null;
    this.roundEndReason = '';
    this.matchWinner = null;
    this.shake = 0;
    this.flash = 0;
    this.resetPositions();
  }

  resetPositions() {
    const [a, b] = this.fighters;
    a.x = 354;
    b.x = 926;
    a.y = GROUND_Y;
    b.y = GROUND_Y;
    a.vx = 0;
    b.vx = 0;
    a.vy = 0;
    b.vy = 0;
    a.facing = 1;
    b.facing = -1;
    a.grounded = true;
    b.grounded = true;
  }

  resetRound() {
    for (const fighter of this.fighters) {
      fighter.health = fighter.maxHealth;
      fighter.superMeter = clamp(fighter.superMeter * 0.55, 0, 100);
      fighter.state = 'idle';
      fighter.action = null;
      fighter.hitstop = 0;
      fighter.stunFrames = 0;
      fighter.comboHits = 0;
      fighter.comboDamage = 0;
      fighter.inputBuffer.length = 0;
    }
    this.resetPositions();
    this.timer = ROUND_SECONDS * 60;
    this.phase = 'intro';
    this.phaseFrame = 0;
    this.roundWinner = null;
    this.roundEndReason = '';
    this.projectiles = [];
    this.effects = [];
    this.techniqueAnnouncements = [];
  }

  update(controlList) {
    this.frame++;
    this.phaseFrame++;
    this.updateEffects();

    if (this.phase === 'intro') {
      for (const fighter of this.fighters) fighter.update(null, this.otherFighter(fighter), this);
      if (this.phaseFrame === 28) this.audio?.roundCall();
      if (this.phaseFrame >= 104) {
        this.phase = 'fight';
        this.phaseFrame = 0;
      }
      return;
    }

    if (this.phase === 'fight') {
      const [a, b] = this.fighters;
      a.update(controlList?.[0] ?? null, b, this);
      b.update(controlList?.[1] ?? null, a, this);
      resolveCombat(this);
      if (this.timer > 0) this.timer--;
      if (a.health <= 0 || b.health <= 0) {
        this.finishRound('K.O.');
      } else if (this.timer <= 0) {
        this.finishRound('TIME');
      }
      return;
    }

    if (this.phase === 'roundEnd') {
      for (const fighter of this.fighters) fighter.update(null, this.otherFighter(fighter), this);
      if (this.phaseFrame >= 148) {
        const champion = this.wins.findIndex((count) => count >= ROUNDS_TO_WIN);
        if (champion !== -1) {
          this.matchWinner = champion;
          this.phase = 'matchEnd';
          this.phaseFrame = 0;
          this.fighters[champion].spendRoundWinPose();
          this.fighters[1 - champion].spendDefeatPose();
        } else {
          this.roundNumber++;
          this.resetRound();
        }
      }
      return;
    }

    if (this.phase === 'matchEnd') {
      for (const fighter of this.fighters) fighter.update(null, this.otherFighter(fighter), this);
    }
  }

  otherFighter(fighter) {
    return this.fighters[fighter.playerIndex === 0 ? 1 : 0];
  }

  finishRound(reason) {
    const [a, b] = this.fighters;
    let winner = null;
    if (reason === 'K.O.') {
      if (a.health > 0 && b.health <= 0) winner = 0;
      else if (b.health > 0 && a.health <= 0) winner = 1;
      else winner = a.health >= b.health ? 0 : 1;
    } else {
      winner = a.health === b.health ? null : a.health > b.health ? 0 : 1;
    }
    this.roundWinner = winner;
    this.roundEndReason = reason;
    if (winner !== null) {
      this.wins[winner]++;
      this.fighters[winner].spendRoundWinPose();
      this.fighters[1 - winner].spendDefeatPose();
    }
    this.phase = 'roundEnd';
    this.phaseFrame = 0;
    this.flash = Math.max(this.flash, reason === 'K.O.' ? 12 : 5);
    this.shake = Math.max(this.shake, reason === 'K.O.' ? 8 : 2);
    this.audio?.roundCall();
  }

  toggleTraining() {
    this.training = !this.training;
  }

  announceTechnique(fighter, move) {
    this.techniqueAnnouncements.push({
      fighter: fighter.playerIndex,
      name: move.name,
      damage: move.damage,
      startup: move.startup,
      range: Math.round(move.range),
      level: move.level,
      frame: this.frame,
      life: 82,
      super: Boolean(move.super)
    });
    if (this.techniqueAnnouncements.length > 4) this.techniqueAnnouncements.shift();
  }

  spawnProjectiles(fighter, move) {
    const spec = move.projectile;
    if (!spec) return;
    const count = spec.count ?? 1;
    for (let i = 0; i < count; i++) {
      const spread = count === 1 ? 0 : (i - (count - 1) / 2) * 22;
      const speedScale = count === 1 ? 1 : 1 - Math.abs(i - (count - 1) / 2) * 0.08;
      this.projectiles.push({
        ownerIndex: fighter.playerIndex,
        moveId: move.id,
        name: move.name,
        type: spec.type,
        x: fighter.x + fighter.facing * (fighter.bodyWidth * 0.52 + 16),
        y: fighter.y - fighter.bodyHeight * 0.58 + spread,
        vx: fighter.facing * spec.speed * speedScale,
        vy: spec.type === 'lantern' ? -0.12 : spec.type === 'stoneWave' ? 0.35 : 0,
        radius: spec.radius,
        damage: spec.damage,
        life: spec.life,
        color: spec.color,
        hitstop: spec.hitstop,
        level: spec.level,
        snare: spec.snare,
        super: move.super,
        spin: i * 0.8
      });
    }
    this.addEffect({ type: 'muzzleFlash', x: fighter.x + fighter.facing * 42, y: fighter.y - fighter.bodyHeight * 0.58, life: 16, maxLife: 16, color: spec.color, direction: fighter.facing });
  }

  addEffect(effect) {
    this.effects.push(effect);
    if (this.effects.length > 90) this.effects.splice(0, this.effects.length - 90);
  }

  addHitSpark(x, y, move, counterhit) {
    const color = move.super ? '#ffe06b' : counterhit ? '#ffcf4e' : '#fff0c2';
    this.addEffect({ type: 'hitSpark', x, y, life: move.super ? 28 : 18, maxLife: move.super ? 28 : 18, color, power: move.super ? 1.6 : move.damage / 70, direction: -1 });
    this.addEffect({ type: 'impactRing', x, y, life: move.super ? 30 : 20, maxLife: move.super ? 30 : 20, color, power: move.super ? 1.45 : 1 });
    if (move.super) this.flash = Math.max(this.flash, 10);
  }

  updateEffects() {
    for (const effect of this.effects) {
      effect.life--;
      if (effect.type === 'damageNumber' || effect.type === 'floatingText' || effect.type === 'evadeText') effect.y -= 0.55;
    }
    this.effects = this.effects.filter((effect) => effect.life > 0);
    for (const announcement of this.techniqueAnnouncements) announcement.life--;
    this.techniqueAnnouncements = this.techniqueAnnouncements.filter((announcement) => announcement.life > 0);
    this.shake = Math.max(0, this.shake - 0.55);
    this.flash = Math.max(0, this.flash - 1);
  }

  registerDefenderEvent(defender, result, move, damage) {
    this.lastDefenderEvent = {
      defender: defender.playerIndex,
      result,
      moveName: move.name,
      damage,
      startup: move.startup ?? 0,
      active: move.active ?? 0,
      recovery: move.recovery ?? 0,
      range: Math.round(move.range ?? 0),
      frame: this.frame
    };
  }

  secondsLeft() {
    return Math.ceil(this.timer / 60);
  }
}
