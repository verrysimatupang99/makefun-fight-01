import { VIEW_WIDTH, VIEW_HEIGHT, PLAYER_CONTROLS } from './config.js';
import { FIGHTERS, fighterById } from './data/fighters.js';
import { ARENAS, arenaById } from './data/arenas.js';
import { KeyboardInput, MouseInput, readPlayerControls } from './core/input.js';
import { ProceduralAudio } from './core/audio.js';
import { Match } from './engine/match.js';
import { CharacterSelect } from './ui/characterSelect.js';
import { clearFrame, renderFight } from './render/fightRenderer.js';
import { drawText } from './core/math.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
ctx.imageSmoothingEnabled = true;

const keyboard = new KeyboardInput(window);
const mouse = new MouseInput(canvas);
const audio = new ProceduralAudio();
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');

const game = {
  screen: 'select',
  select: new CharacterSelect(),
  match: null,
  frame: 0,
  lastStatus: ''
};

function startMatch(selection) {
  game.match = new Match(selection.fighters[0], selection.fighters[1], selection.arena, audio);
  game.screen = 'fight';
  setStatus(`Round one: ${selection.fighters[0].name} versus ${selection.fighters[1].name} in ${selection.arena.name}`);
}

function restartMatch() {
  if (!game.match) return;
  game.match = new Match(game.match.fighterData[0], game.match.fighterData[1], game.match.arena, audio);
}

function returnToSelect() {
  game.select = new CharacterSelect();
  game.screen = 'select';
  game.match = null;
}

function setStatus(text) {
  if (text !== game.lastStatus) {
    game.lastStatus = text;
    statusLine.textContent = text;
  }
}

function unlockAudio() {
  audio.unlock();
}

window.addEventListener('pointerdown', unlockAudio, { once: false });
window.addEventListener('keydown', unlockAudio, { once: false });

function updateGame() {
  if (shotMode) return;
  const controls = [readPlayerControls(keyboard, 0), readPlayerControls(keyboard, 1)];
  if (game.screen === 'select') {
    game.select.update(controls, mouse, audio);
    if (game.select.arenaLocked) startMatch(game.select.selection());
    return;
  }

  if (!game.match) return;
  if (keyboard.wasPressed('Backquote') || keyboard.wasPressed('Tab')) game.match.toggleTraining();
  if (keyboard.wasPressed('Escape')) {
    returnToSelect();
    return;
  }
  if (game.match.phase === 'matchEnd' && keyboard.wasPressed('Enter')) restartMatch();
  game.match.update(controls);
  if (game.match.phase === 'fight') {
    const a = game.match.fighters[0];
    const b = game.match.fighters[1];
    setStatus(`${a.data.name} ${Math.ceil(a.health)} health, ${b.data.name} ${Math.ceil(b.health)} health, ${game.match.secondsLeft()} seconds`);
  }
}

function renderGame() {
  clearFrame(ctx);
  if (game.screen === 'fight' && game.match) {
    renderFight(ctx, game.match, game.frame);
  } else {
    game.select.render(ctx, game.frame, mouse);
  }
}

function techniqueByInput(fighterData, input) {
  return fighterData.techniques.find((move) => move.input === input) ?? fighterData.techniques[0];
}

function configureCoverShot() {
  const match = new Match(fighterById('rendra'), fighterById('nyi'), arenaById('pendopo'), null);
  const [rendra, nyi] = match.fighters;
  match.phase = 'fight';
  match.phaseFrame = 200;
  match.roundNumber = 2;
  match.wins = [1, 0];
  match.timer = 42 * 60;
  rendra.x = 535;
  nyi.x = 725;
  rendra.health = 690;
  nyi.health = 542;
  rendra.superMeter = 64;
  nyi.superMeter = 82;
  const move = techniqueByInput(nyi.data, 'neutral');
  nyi.beginAction(move, match);
  nyi.actionFrame = move.startup + 2;
  nyi.hitstop = 8;
  rendra.state = 'hitstun';
  rendra.stunFrames = 17;
  rendra.hitstop = 8;
  rendra.comboHits = 2;
  rendra.comboDamage = 118;
  rendra.recentDamage = 80;
  match.shake = 3.5;
  match.lastDefenderEvent = { defender: 0, result: 'hit', moveName: move.name, damage: 72, startup: move.startup, active: move.active, recovery: move.recovery, range: Math.round(move.range), frame: 200 };
  match.addHitSpark(565, 493, move, false);
  match.addEffect({ type: 'damageNumber', x: 565, y: 457, life: 34, maxLife: 34, text: '72', color: '#fff1d2' });
  match.addEffect({ type: 'floatingText', x: 640, y: 420, life: 44, maxLife: 44, text: 'SPEAR RANGE 166px', color: '#f4c96c' });
  game.match = match;
  game.screen = 'fight';
}

function configureFreezeShot() {
  const match = new Match(fighterById('bagas'), fighterById('gajah'), arenaById('sawah'), null);
  const [bagas, gajah] = match.fighters;
  match.phase = 'fight';
  match.phaseFrame = 520;
  match.roundNumber = 3;
  match.wins = [1, 1];
  match.timer = 31 * 60;
  match.training = true;
  bagas.x = 520;
  gajah.x = 700;
  bagas.health = 414;
  gajah.health = 780;
  bagas.superMeter = 0;
  gajah.superMeter = 44;
  const move = techniqueByInput(bagas.data, 'back');
  bagas.beginAction(move, match);
  bagas.actionFrame = move.startup + 3;
  bagas.hitstop = 16;
  bagas.vx = 0;
  gajah.state = 'hitstun';
  gajah.stunFrames = 28;
  gajah.hitstop = 16;
  gajah.y = 566;
  gajah.grounded = false;
  gajah.comboHits = 4;
  gajah.comboDamage = 236;
  match.shake = 8;
  match.flash = 2;
  match.lastDefenderEvent = { defender: 1, result: 'hit', moveName: move.name, damage: 150, startup: move.startup, active: move.active, recovery: move.recovery, range: Math.round(move.range), frame: 520 };
  match.addHitSpark(675, 465, move, true);
  match.addEffect({ type: 'lightningBolt', x: 675, y: 484, life: 34, maxLife: 34, color: '#ffe16d', length: 245, slant: -36 });
  match.addEffect({ type: 'lightningBolt', x: 650, y: 505, life: 30, maxLife: 30, color: '#ffd34d', length: 180, slant: 28 });
  match.addEffect({ type: 'damageNumber', x: 675, y: 426, life: 34, maxLife: 34, text: '150', color: '#ffdf63' });
  match.addEffect({ type: 'floatingText', x: 674, y: 386, life: 44, maxLife: 44, text: 'HITSTOP 16F', color: '#ffeaa0' });
  for (let i = 0; i < 6; i++) {
    match.projectiles.push({ ownerIndex: 0, moveId: 'spark-afterimage', name: 'Langit Retak', type: 'wickfan', x: 585 + i * 16, y: 500 - i * 18, vx: 0, vy: 0, radius: 7 + i % 2, damage: 0, life: 999, color: '#ffe16d', hitstop: 0, level: 'mid', spin: i });
  }
  match.flash = 0;
  game.match = match;
  game.screen = 'fight';
}

function configureVictoryShot() {
  const match = new Match(fighterById('sari'), fighterById('mbok'), arenaById('candi'), null);
  const [sari, mbok] = match.fighters;
  match.phase = 'roundEnd';
  match.phaseFrame = 55;
  match.roundNumber = 3;
  match.wins = [2, 1];
  match.roundWinner = 0;
  match.roundEndReason = 'K.O.';
  match.timer = 17 * 60;
  sari.x = 520;
  mbok.x = 755;
  sari.health = 288;
  mbok.health = 0;
  sari.superMeter = 76;
  mbok.superMeter = 31;
  sari.spendRoundWinPose();
  mbok.spendDefeatPose();
  mbok.y = 594;
  match.shake = 1.5;
  match.addEffect({ type: 'throwArc', x: 654, y: 500, life: 34, maxLife: 34, color: '#f0bb5c', direction: 1 });
  match.addEffect({ type: 'floatingText', x: 640, y: 455, life: 44, maxLife: 44, text: '“Your shadow went out first.”', color: '#ffe2a0' });
  game.match = match;
  game.screen = 'fight';
}

function configureShotMode() {
  if (shotMode === 'cover') configureCoverShot();
  else if (shotMode === 'freeze') configureFreezeShot();
  else if (shotMode === 'victory') configureVictoryShot();
  else if (shotMode === 'select') {
    game.select.cursors = [0, 3];
    game.select.confirmed = [false, false];
    game.select.arenaIndex = 1;
    game.screen = 'select';
  }
}

configureShotMode();

let previousTime = 0;
let accumulator = 0;
const STEP = 1000 / 60;

function loop(time) {
  if (!previousTime) previousTime = time;
  const elapsed = Math.min(100, time - previousTime);
  previousTime = time;
  accumulator += elapsed;
  keyboard.beginFrame();
  while (accumulator >= STEP) {
    updateGame();
    game.frame++;
    accumulator -= STEP;
  }
  renderGame();
  keyboard.endFrame();
  mouse.endFrame();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

window.__kilatSilatCircuit = {
  game,
  fighters: FIGHTERS,
  arenas: ARENAS,
  controls: PLAYER_CONTROLS
};
