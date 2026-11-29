export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 594;
export const LEFT_WALL = 86;
export const RIGHT_WALL = 1194;
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const FPS = 60;

export const PLAYER_CONTROLS = [
  {
    label: 'P1',
    color: '#f2b93b',
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    crouch: 'KeyS',
    quick: 'KeyF',
    strong: 'KeyG',
    art: 'KeyH',
    parry: 'KeyR',
    throw: 'KeyT',
    hint: 'A/D move · W jump · S crouch · F/G strike · H jurus · R parry · T throw'
  },
  {
    label: 'P2',
    color: '#58c6a9',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    crouch: 'ArrowDown',
    quick: 'KeyJ',
    strong: 'KeyK',
    art: 'KeyL',
    parry: 'KeyU',
    throw: 'KeyI',
    hint: '←/→ move · ↑ jump · ↓ crouch · J/K strike · L jurus · U parry · I throw'
  }
];

export const UNIVERSAL_TECHNIQUES = [
  {
    id: 'taji-parry',
    name: 'Taji Parry',
    input: 'parry just before impact',
    summary: 'Eight-frame deflect, no chip, meter gain and a visible gold ring.'
  },
  {
    id: 'kunci-banting',
    name: 'Kunci Banting',
    input: 'throw near a grounded rival',
    summary: 'A close hip throw that beats blocking and can be teched by a counter-throw.'
  },
  {
    id: 'napas-baja',
    name: 'Napas Baja',
    input: 'hold away while guarding',
    summary: 'High, mid and low guard logic with chip damage and pushback.'
  },
  {
    id: 'langkah-kilat',
    name: 'Langkah Kilat',
    input: 'double tap forward or back',
    summary: 'A short grounded burst for whiff punishment and throw escapes.'
  }
];

export const INPUT_GLOSSARY = [
  ['quick', 'fast short strike'],
  ['strong', 'longer heavier strike'],
  ['jurus', 'signature art modified by direction'],
  ['parry', 'precise deflect window'],
  ['throw', 'close unblockable']
];
