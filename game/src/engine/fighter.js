import { GROUND_Y, LEFT_WALL, RIGHT_WALL, UNIVERSAL_TECHNIQUES } from '../config.js';
import { clamp, centeredRect } from '../core/math.js';
import { pushBufferedAction, newestUsableAction, consumeAction, rememberInput } from '../core/input.js';

const GRAVITY = 0.72;
const BUFFER_LIFE = 10;

function normalMove(fighter, button, controls) {
  const reach = fighter.data.reach;
  const crouching = controls.crouch && fighter.grounded;
  const airborne = !fighter.grounded;
  if (airborne) {
    return {
      id: `${fighter.data.id}-air-${button}`,
      name: button === 'quick' ? 'Air Taji' : 'Air Hantam',
      input: button,
      archetype: 'airStrike',
      kind: 'strike',
      damage: button === 'quick' ? 42 : 66,
      startup: button === 'quick' ? 6 : 9,
      active: button === 'quick' ? 6 : 7,
      recovery: button === 'quick' ? 10 : 14,
      range: (button === 'quick' ? 66 : 78) * reach,
      width: 48,
      height: 58,
      level: 'mid',
      hitstop: button === 'quick' ? 5 : 7,
      blockstop: 4,
      knockback: button === 'quick' ? 5 : 8,
      meterOnHit: 5,
      meterOnBlock: 2,
      normal: true,
      description: 'A jumping normal strike.'
    };
  }
  if (crouching) {
    const strong = button === 'strong';
    return {
      id: `${fighter.data.id}-crouch-${button}`,
      name: strong ? 'Sapu Rendah' : 'Cocok Rendah',
      input: button,
      archetype: strong ? 'lowKick' : 'palm',
      kind: 'strike',
      damage: strong ? 58 : 34,
      startup: strong ? 11 : 5,
      active: strong ? 4 : 3,
      recovery: strong ? 20 : 11,
      range: (strong ? 86 : 58) * reach,
      width: 45,
      height: strong ? 38 : 42,
      level: 'low',
      hitstop: strong ? 7 : 4,
      blockstop: 4,
      knockback: strong ? 8 : 4,
      knockdown: strong,
      meterOnHit: strong ? 6 : 4,
      meterOnBlock: 2,
      normal: true,
      description: strong ? 'A low sweeping normal.' : 'A fast crouching normal.'
    };
  }
  const strong = button === 'strong';
  return {
    id: `${fighter.data.id}-stand-${button}`,
    name: strong ? 'Hantam Tengah' : 'Taji Ringan',
    input: button,
    archetype: strong ? 'straight' : 'palm',
    kind: 'strike',
    damage: strong ? 68 : 38,
    startup: strong ? 10 : 5,
    active: strong ? 4 : 3,
    recovery: strong ? 18 : 10,
    range: (strong ? 84 : 62) * reach,
    width: 45,
    height: 54,
    level: 'mid',
    hitstop: strong ? 7 : 4,
    blockstop: strong ? 5 : 3,
    knockback: strong ? 9 : 5,
    meterOnHit: strong ? 7 : 4,
    meterOnBlock: 2,
    normal: true,
    description: strong ? 'A long heavy standing normal.' : 'A quick standing normal.'
  };
}

export function universalThrowMove(fighter) {
  return {
    id: 'kunci-banting',
    name: UNIVERSAL_TECHNIQUES[1].name,
    input: 'throw',
    archetype: 'throw',
    kind: 'throw',
    damage: 82,
    startup: 6,
    active: 4,
    recovery: 25,
    range: 58 * fighter.data.reach + fighter.data.bulk * 8,
    width: 52,
    height: 88,
    level: 'throw',
    hitstop: 10,
    knockback: 10,
    meterOnHit: 8,
    knockdown: true,
    description: UNIVERSAL_TECHNIQUES[1].summary
  };
}

export class Fighter {
  constructor(data, playerIndex) {
    this.data = data;
    this.playerIndex = playerIndex;
    this.maxHealth = data.health;
    this.reset(playerIndex === 0 ? 360 : 920, playerIndex === 0 ? 1 : -1);
  }

  reset(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.health = this.maxHealth;
    this.superMeter = 0;
    this.state = 'idle';
    this.stateFrame = 0;
    this.action = null;
    this.actionFrame = 0;
    this.actionHitTokens = new Set();
    this.projectilesSpawned = 0;
    this.hitstop = 0;
    this.stunFrames = 0;
    this.blockstunFrames = 0;
    this.parryWindow = 0;
    this.parryCooldown = 0;
    this.meterDeniedTimer = 0;
    this.snareTimer = 0;
    this.dashFrames = 0;
    this.dashDirection = 0;
    this.grounded = true;
    this.crouching = false;
    this.blocking = false;
    this.inputBuffer = [];
    this.inputHistory = [];
    this.lastTap = { direction: 0, frame: -99 };
    this.comboHits = 0;
    this.comboDamage = 0;
    this.recentDamage = 0;
    this.counterReady = false;
    this.counterTriggered = false;
    this.throwInvulnerable = 0;
    this.trainingNote = '';
    this.lastControls = null;
  }

  get bodyWidth() {
    return 42 * this.data.bulk;
  }

  get bodyHeight() {
    return this.data.body.height;
  }

  hurtBox() {
    let height = this.bodyHeight;
    let width = this.bodyWidth;
    if (this.crouching) height *= 0.66;
    if (this.state === 'knockdown' || this.state === 'thrown') {
      height = 48;
      width = this.bodyHeight * 0.62;
    }
    return centeredRect(this.x, this.y - height / 2, width, height);
  }

  pushBox() {
    const height = this.crouching ? this.bodyHeight * 0.62 : this.bodyHeight * 0.88;
    return centeredRect(this.x, this.y - height / 2, this.bodyWidth * 0.84, height);
  }

  activeHitbox() {
    if (this.state !== 'attack' || !this.action) return null;
    const move = this.action;
    if (this.actionFrame < move.startup || this.actionFrame >= move.startup + move.active) return null;
    const baseY = this.attackHeightFor(move);
    const horizontalStart = this.x + this.facing * (this.bodyWidth * 0.42);
    const length = move.range;
    const x = this.facing === 1 ? horizontalStart : horizontalStart - length;
    return {
      x,
      y: baseY - move.height / 2,
      w: length,
      h: move.height,
      move
    };
  }

  attackHeightFor(move) {
    if (move.level === 'low') return this.y - 28;
    if (move.level === 'overhead') return this.y - this.bodyHeight * 0.73;
    if (move.archetype === 'rising' || move.archetype === 'risingSpear' || move.archetype === 'lightningSuper') return this.y - this.bodyHeight * 0.66;
    return this.y - this.bodyHeight * 0.58;
  }

  actionTotalFrames() {
    if (!this.action) return 0;
    return this.action.startup + this.action.active + this.action.recovery;
  }

  canAct() {
    return ['idle', 'walk', 'crouch', 'dash'].includes(this.state) && this.hitstop <= 0;
  }

  isInvulnerable() {
    if (!this.action || this.state !== 'attack') return false;
    if (!this.action.invulnerable) return false;
    return this.actionFrame < this.action.startup + this.action.active;
  }

  isCountering() {
    return this.state === 'attack' && this.action?.kind === 'counter' && this.actionFrame >= this.action.startup && this.actionFrame < this.action.startup + this.action.active;
  }

  directionToward(opponent) {
    return Math.sign(opponent.x - this.x) || this.facing;
  }

  isHoldingBack(controls) {
    if (!controls) return false;
    const away = this.facing === 1 ? controls.left : controls.right;
    return away && this.grounded && !['attack', 'hitstun', 'thrown', 'knockdown'].includes(this.state);
  }

  recordInputs(controls, frame) {
    const labels = [];
    if (controls.leftPressed) labels.push('←');
    if (controls.rightPressed) labels.push('→');
    if (controls.jumpPressed) labels.push('↑');
    if (controls.crouchPressed) labels.push('↓');
    if (controls.quickPressed) labels.push('quick');
    if (controls.strongPressed) labels.push('strong');
    if (controls.artPressed) labels.push('jurus');
    if (controls.parryPressed) labels.push('parry');
    if (controls.throwPressed) labels.push('throw');
    for (const label of labels) rememberInput(this.inputHistory, label, frame);

    const horizontal = controls.right ? 1 : controls.left ? -1 : 0;
    const direction = controls.crouch ? 'down' : horizontal === this.directionSignToOpponent ? 'forward' : horizontal === -this.directionSignToOpponent ? 'back' : 'neutral';
    if (controls.quickPressed) pushBufferedAction(this.inputBuffer, { type: 'quick' }, direction, frame, BUFFER_LIFE);
    if (controls.strongPressed) pushBufferedAction(this.inputBuffer, { type: 'strong' }, direction, frame, BUFFER_LIFE);
    if (controls.artPressed) pushBufferedAction(this.inputBuffer, { type: 'art' }, direction, frame, BUFFER_LIFE + 2);
    if (controls.throwPressed) pushBufferedAction(this.inputBuffer, { type: 'throw' }, direction, frame, BUFFER_LIFE);
  }

  update(controls, opponent, match) {
    const frame = match.frame;
    this.directionSignToOpponent = this.directionToward(opponent);
    this.lastControls = controls;
    this.recentDamage = Math.max(0, this.recentDamage - 1);
    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }
    this.parryWindow = Math.max(0, this.parryWindow - 1);
    this.parryCooldown = Math.max(0, this.parryCooldown - 1);
    this.meterDeniedTimer = Math.max(0, this.meterDeniedTimer - 1);
    this.snareTimer = Math.max(0, this.snareTimer - 1);
    this.throwInvulnerable = Math.max(0, this.throwInvulnerable - 1);
    this.stateFrame++;

    if (controls) this.recordInputs(controls, frame);

    if (['hitstun', 'blockstun', 'thrown', 'knockdown'].includes(this.state)) {
      this.updateStunned(opponent, match);
      return;
    }

    if (this.state === 'attack') {
      this.updateAction(match);
      this.applyPhysics(opponent);
      return;
    }

    if (!controls) {
      this.applyPhysics(opponent);
      return;
    }

    this.updateFacing(opponent);
    this.crouching = controls.crouch && this.grounded;
    this.blocking = this.isHoldingBack(controls);

    if (controls.parryPressed && this.parryCooldown === 0 && this.grounded) {
      this.parryWindow = 8;
      this.parryCooldown = 28;
      match.addEffect({ type: 'parryReady', x: this.x, y: this.y - this.bodyHeight * 0.58, life: 12, maxLife: 12, color: '#f2d06b' });
    }

    this.detectDash(controls, frame);

    const buffered = newestUsableAction(this.inputBuffer, frame);
    if (buffered && this.canAct()) {
      consumeAction(buffered);
      const started = this.startBufferedAction(buffered, controls, match);
      if (started) {
        this.applyPhysics(opponent);
        return;
      }
    }

    if (this.state === 'dash') {
      this.dashFrames--;
      const snareScale = this.snareTimer > 0 ? 0.55 : 1;
      this.x += this.dashDirection * this.data.dashSpeed * snareScale;
      if (this.dashFrames <= 0) this.state = 'idle';
    } else {
      const horizontal = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
      const forward = horizontal === this.directionSignToOpponent;
      const backward = horizontal === -this.directionSignToOpponent;
      const snareScale = this.snareTimer > 0 ? 0.58 : 1;
      if (horizontal !== 0 && !this.crouching) {
        const speed = forward ? this.data.walkSpeed : backward ? this.data.backSpeed : this.data.walkSpeed;
        this.x += horizontal * speed * snareScale * (this.grounded ? 1 : 0.72);
        this.state = this.grounded ? 'walk' : 'jump';
      } else if (this.crouching) {
        this.state = 'crouch';
      } else {
        this.state = this.grounded ? 'idle' : 'jump';
      }

      if (controls.jumpPressed && this.grounded && !this.crouching) {
        this.vy = this.data.jumpVelocity;
        this.grounded = false;
        this.state = 'jump';
        match.audio?.whiff();
      }
    }

    this.applyPhysics(opponent);
  }

  updateFacing(opponent) {
    if (!this.grounded || this.state === 'attack') return;
    const direction = this.directionToward(opponent);
    if (direction !== 0) this.facing = direction;
  }

  detectDash(controls, frame) {
    const horizontalPressed = controls.rightPressed ? 1 : controls.leftPressed ? -1 : 0;
    if (!horizontalPressed || !this.grounded || this.crouching) return;
    if (this.lastTap.direction === horizontalPressed && frame - this.lastTap.frame <= 17 && this.canAct()) {
      this.state = 'dash';
      this.dashFrames = 12;
      this.dashDirection = horizontalPressed;
      this.lastTap.frame = -99;
    } else {
      this.lastTap.direction = horizontalPressed;
      this.lastTap.frame = frame;
    }
  }

  startBufferedAction(buffered, controls, match) {
    if (buffered.action.type === 'throw') {
      this.beginAction(universalThrowMove(this), match);
      return true;
    }
    if (buffered.action.type === 'art') {
      const direction = buffered.direction;
      const move = this.data.techniques.find((item) => item.input === direction) ?? this.data.techniques[0];
      if ((move.cost ?? 0) > this.superMeter) {
        this.meterDeniedTimer = 30;
        match.addEffect({ type: 'meterDenied', x: this.x, y: this.y - this.bodyHeight - 28, life: 28, maxLife: 28, text: 'NEED 50 SUPER' });
        return false;
      }
      if ((move.cost ?? 0) > 0) this.superMeter -= move.cost;
      this.beginAction({ ...move }, match);
      return true;
    }
    if (buffered.action.type === 'quick' || buffered.action.type === 'strong') {
      this.beginAction(normalMove(this, buffered.action.type, controls), match);
      return true;
    }
    return false;
  }

  beginAction(move, match) {
    this.state = 'attack';
    this.stateFrame = 0;
    this.action = move;
    this.actionFrame = 0;
    this.actionHitTokens.clear();
    this.projectilesSpawned = 0;
    this.counterTriggered = false;
    this.crouching = move.level === 'low' || move.archetype === 'lowKick';
    this.blocking = false;
    match.announceTechnique(this, move);
    match.audio?.whiff();
  }

  updateAction(match) {
    const move = this.action;
    if (!move) {
      this.state = 'idle';
      return;
    }
    this.actionFrame++;
    this.stateFrame++;

    if (move.projectile && this.actionFrame === move.startup && this.projectilesSpawned === 0) {
      match.spawnProjectiles(this, move);
      this.projectilesSpawned++;
    }

    if (move.moveX && this.actionFrame >= Math.max(1, move.startup - 2) && this.actionFrame < move.startup + move.active + 4) {
      const snareScale = this.snareTimer > 0 ? 0.62 : 1;
      this.x += this.facing * move.moveX * snareScale;
    }

    if (move.kind === 'counter' && this.counterTriggered && this.actionFrame > move.startup + move.active) {
      this.actionFrame = Math.max(this.actionFrame, move.startup + move.active + Math.floor(move.recovery * 0.45));
    }

    if (this.actionFrame >= this.actionTotalFrames()) {
      this.action = null;
      this.state = this.grounded ? 'idle' : 'jump';
      this.stateFrame = 0;
      this.crouching = false;
    }
  }

  updateStunned(opponent, match) {
    this.crouching = false;
    this.blocking = false;
    if (this.state === 'hitstun' || this.state === 'blockstun') {
      this.stunFrames--;
      if (this.stunFrames <= 0 && this.grounded) {
        this.state = 'idle';
        this.comboHits = 0;
        this.comboDamage = 0;
      }
    } else if (this.state === 'thrown') {
      this.stunFrames--;
      if (this.stunFrames <= 0) {
        this.state = 'knockdown';
        this.stunFrames = 28;
      }
    } else if (this.state === 'knockdown') {
      this.stunFrames--;
      if (this.stunFrames <= 0) {
        this.state = 'idle';
        this.comboHits = 0;
        this.comboDamage = 0;
        this.throwInvulnerable = 12;
      }
    }
    this.applyPhysics(opponent);
  }

  applyPhysics(opponent) {
    if (!this.grounded) {
      this.vy += GRAVITY;
      this.y += this.vy;
      this.x += this.vx;
      this.vx *= 0.985;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.vx = 0;
        this.grounded = true;
        if (this.state === 'hitstun') {
          this.state = 'knockdown';
          this.stunFrames = Math.max(this.stunFrames, 24);
        } else if (this.state === 'jump') {
          this.state = 'idle';
        }
      }
    } else {
      this.x += this.vx;
      this.vx *= 0.72;
      if (Math.abs(this.vx) < 0.05) this.vx = 0;
    }
    this.x = clamp(this.x, LEFT_WALL + this.bodyWidth / 2, RIGHT_WALL - this.bodyWidth / 2);

    if (this.x < opponent.x) this.x = Math.min(this.x, RIGHT_WALL - this.bodyWidth / 2);
  }

  takeSnare(frames) {
    this.snareTimer = Math.max(this.snareTimer, frames);
  }

  gainMeter(amount) {
    this.superMeter = clamp(this.superMeter + amount, 0, 100);
  }

  spendRoundWinPose() {
    this.state = 'victory';
    this.action = null;
    this.vx = 0;
    this.vy = 0;
  }

  spendDefeatPose() {
    this.state = this.grounded ? 'knockdown' : 'thrown';
    this.stunFrames = 170;
    this.action = null;
  }
}
