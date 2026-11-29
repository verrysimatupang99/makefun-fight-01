export const TECH_INPUT_LABELS = {
  neutral: 'Jurus',
  forward: '→ + Jurus',
  down: '↓ + Jurus',
  back: '← + Jurus'
};

function technique(id, name, input, archetype, options) {
  return {
    id,
    name,
    input,
    archetype,
    kind: 'strike',
    damage: 70,
    startup: 12,
    active: 5,
    recovery: 22,
    range: 92,
    width: 54,
    height: 52,
    level: 'mid',
    hitstop: 7,
    blockstop: 5,
    knockback: 8,
    pushback: 7,
    lift: 0,
    cost: 0,
    meterOnHit: 10,
    meterOnBlock: 5,
    moveX: 0,
    projectile: null,
    invulnerable: false,
    knockdown: false,
    super: false,
    description: '',
    ...options
  };
}

export const FIGHTERS = [
  {
    id: 'rendra',
    name: 'Rendra Wulung',
    epithet: 'the black-monkey bladehand',
    origin: 'Kabutwulung highland camp',
    style: 'monkey-foot silat, slippery inside angles',
    quote: 'Fast feet first. Brave hands second.',
    victory: 'The mountain heard your guard crack.',
    health: 950,
    walkSpeed: 4.6,
    backSpeed: 3.8,
    dashSpeed: 8.8,
    jumpVelocity: -13.8,
    weight: 0.86,
    reach: 0.9,
    bulk: 0.88,
    palette: {
      skin: '#9b633f', hair: '#16110e', primary: '#27351f', secondary: '#536326', accent: '#e4b23e', trim: '#d8d1a4', outline: '#120f0c', cloth: '#1c2418'
    },
    body: { height: 174, head: 15, torso: 62, leg: 78, shoulder: 38, hip: 29, limb: 12, stance: 48, silhouette: 'wiry', accessory: 'ribbon' },
    techniques: [
      technique('kera-pintar', 'Kera Pintar', 'neutral', 'palm', { damage: 58, startup: 8, active: 5, recovery: 17, range: 84, moveX: 3.2, hitstop: 6, description: 'A darting monkey-check palm that steals inside position.' }),
      technique('taji-bayu', 'Taji Bayu', 'forward', 'elbow', { damage: 78, startup: 12, active: 4, recovery: 21, range: 94, moveX: 6.2, knockback: 11, hitstop: 8, description: 'A wind-spur elbow with a long step and fast whiff punish.' }),
      technique('sapu-lilit', 'Sapu Lilit', 'down', 'lowKick', { damage: 64, startup: 13, active: 5, recovery: 23, range: 106, level: 'low', knockdown: true, hitstop: 7, description: 'A coiling shin sweep that must be guarded low.' }),
      technique('gelombang-wulung', 'Gelombang Wulung', 'back', 'rushSuper', { damage: 142, startup: 15, active: 13, recovery: 32, range: 112, width: 66, moveX: 8.5, cost: 50, hitstop: 13, knockback: 18, knockdown: true, super: true, description: 'A super rushing chain of black-monkey palms.' })
    ]
  },
  {
    id: 'sari',
    name: 'Sari Pelita',
    epithet: 'the lantern-dance striker',
    origin: 'Pelita harbour ward',
    style: 'sleeve whips, flame rhythm, floating steps',
    quote: 'A lamp is small until the night leans close.',
    victory: 'Your shadow went out first.',
    health: 980,
    walkSpeed: 4.1,
    backSpeed: 3.5,
    dashSpeed: 7.7,
    jumpVelocity: -13.1,
    weight: 0.9,
    reach: 1.05,
    bulk: 0.86,
    palette: {
      skin: '#a96e45', hair: '#2a130d', primary: '#8f2f24', secondary: '#e0a33c', accent: '#f4d77c', trim: '#f7ead0', outline: '#150d09', cloth: '#6f1f1d'
    },
    body: { height: 178, head: 15, torso: 64, leg: 80, shoulder: 34, hip: 35, limb: 11, stance: 44, silhouette: 'flowing', accessory: 'sleeves' },
    techniques: [
      technique('pendar-lampion', 'Pendar Lampion', 'neutral', 'cast', { damage: 54, startup: 14, active: 3, recovery: 25, range: 74, projectile: { type: 'lantern', speed: 6.2, damage: 54, radius: 17, life: 118, color: '#f4bb54', hitstop: 6, level: 'mid' }, description: 'A floating paper-flame lantern that drifts across the arena.' }),
      technique('selendang-api', 'Selendang Api', 'forward', 'whip', { damage: 73, startup: 12, active: 6, recovery: 22, range: 138, width: 48, hitstop: 7, description: 'A heated sleeve lash with exceptional horizontal reach.' }),
      technique('tari-obor', 'Tari Obor', 'down', 'rising', { damage: 86, startup: 10, active: 7, recovery: 29, range: 72, width: 62, height: 104, lift: -8.5, knockdown: true, invulnerable: true, hitstop: 9, description: 'A torch-dance rise that catches jump-ins.' }),
      technique('seratus-sumbu', 'Seratus Sumbu', 'back', 'lanternSuper', { damage: 132, startup: 16, active: 8, recovery: 34, range: 96, width: 62, cost: 50, hitstop: 13, knockdown: true, super: true, projectile: { type: 'wickfan', speed: 4.8, damage: 32, radius: 13, life: 95, count: 3, color: '#ffd56f', hitstop: 4, level: 'mid' }, description: 'A super fan of one hundred lamp-wicks.' })
    ]
  },
  {
    id: 'bram',
    name: 'Bram Arga',
    epithet: 'the basalt cliff-breaker',
    origin: 'Arga stone terraces',
    style: 'hard outer frames, shoulders and seismic hands',
    quote: 'Stone does not hurry. Stone arrives.',
    victory: 'Even basalt learns when to fall.',
    health: 1120,
    walkSpeed: 3.25,
    backSpeed: 2.85,
    dashSpeed: 6.2,
    jumpVelocity: -11.8,
    weight: 1.2,
    reach: 1.1,
    bulk: 1.25,
    palette: {
      skin: '#815239', hair: '#201612', primary: '#4a3a2e', secondary: '#8a6e43', accent: '#d77b32', trim: '#c8b07a', outline: '#120e0b', cloth: '#35271e'
    },
    body: { height: 194, head: 16, torso: 74, leg: 82, shoulder: 55, hip: 41, limb: 17, stance: 56, silhouette: 'massive', accessory: 'topknot' },
    techniques: [
      technique('batu-timpa', 'Batu Timpa', 'neutral', 'overhead', { damage: 90, startup: 18, active: 5, recovery: 27, range: 96, width: 62, level: 'overhead', knockdown: true, hitstop: 10, description: 'A dropping stone fist that must be guarded standing.' }),
      technique('lereng-baja', 'Lereng Baja', 'forward', 'shoulder', { damage: 82, startup: 15, active: 8, recovery: 26, range: 82, width: 70, moveX: 8.2, knockback: 15, hitstop: 9, description: 'A steel-slope shoulder charge with heavy pushback.' }),
      technique('guntur-tebing', 'Guntur Tebing', 'down', 'shockwave', { damage: 68, startup: 17, active: 4, recovery: 31, range: 68, projectile: { type: 'stoneWave', speed: 5.4, damage: 68, radius: 20, life: 70, color: '#c8793a', hitstop: 7, level: 'low' }, description: 'A cliff-thunder shockwave crawling low along the floor.' }),
      technique('longsor-arga', 'Longsor Arga', 'back', 'slamSuper', { damage: 158, startup: 18, active: 9, recovery: 38, range: 96, width: 78, moveX: 5.4, cost: 50, hitstop: 15, knockdown: true, knockback: 21, super: true, description: 'A super avalanche slam, slow and enormous.' })
    ]
  },
  {
    id: 'nyi',
    name: 'Nyi Lautan',
    epithet: 'the south-tide spearwoman',
    origin: 'Lautan storm pier',
    style: 'long spear measures, tide timing and snares',
    quote: 'Measure the wave before you curse it.',
    victory: 'The tide keeps what overreaches.',
    health: 1000,
    walkSpeed: 3.9,
    backSpeed: 3.45,
    dashSpeed: 7.1,
    jumpVelocity: -12.6,
    weight: 1.0,
    reach: 1.28,
    bulk: 0.95,
    palette: {
      skin: '#8d5a3f', hair: '#101817', primary: '#165f58', secondary: '#2f8a73', accent: '#e2c15f', trim: '#cfe6d5', outline: '#0f1512', cloth: '#123f43'
    },
    body: { height: 184, head: 15, torso: 66, leg: 84, shoulder: 39, hip: 31, limb: 12, stance: 50, silhouette: 'spear', accessory: 'spear' },
    techniques: [
      technique('tombak-riak', 'Tombak Riak', 'neutral', 'spear', { damage: 72, startup: 13, active: 6, recovery: 25, range: 166, width: 44, hitstop: 8, description: 'The longest clean thrust in the circuit, narrow at the tip.' }),
      technique('jaring-pasang', 'Jaring Pasang', 'forward', 'cast', { damage: 48, startup: 15, active: 3, recovery: 26, range: 70, projectile: { type: 'net', speed: 5.2, damage: 48, radius: 19, life: 95, color: '#77d0b7', hitstop: 5, level: 'mid', snare: 24 }, description: 'A rising tide-net that briefly slows the caught fighter.' }),
      technique('lompatan-karang', 'Lompatan Karang', 'down', 'risingSpear', { damage: 84, startup: 11, active: 7, recovery: 30, range: 92, width: 58, height: 112, lift: -8, knockdown: true, invulnerable: true, hitstop: 9, description: 'A coral-leap spear angle made for anti-air reads.' }),
      technique('badai-selatan', 'Badai Selatan', 'back', 'spearSuper', { damage: 146, startup: 16, active: 12, recovery: 35, range: 174, width: 52, cost: 50, hitstop: 14, knockdown: true, super: true, description: 'A super south-storm drill of spear thrusts.' })
    ]
  },
  {
    id: 'gajah',
    name: 'Gajah Tirto',
    epithet: 'the dam-wall grappler',
    origin: 'Tirto reservoir works',
    style: 'patient grips, belly frames, floodgate power',
    quote: 'The dam does not argue with rain.',
    victory: 'Even rivers stop when the gate closes.',
    health: 1250,
    walkSpeed: 2.8,
    backSpeed: 2.45,
    dashSpeed: 5.3,
    jumpVelocity: -10.7,
    weight: 1.42,
    reach: 1.0,
    bulk: 1.38,
    palette: {
      skin: '#76503b', hair: '#1a1410', primary: '#5d4a2c', secondary: '#a07a37', accent: '#d9b34b', trim: '#eadcae', outline: '#110d0a', cloth: '#46351f'
    },
    body: { height: 190, head: 17, torso: 78, leg: 76, shoulder: 62, hip: 53, limb: 16.5, stance: 62, silhouette: 'immovable', accessory: 'wraps' },
    techniques: [
      technique('gong-dada', 'Gong Dada', 'neutral', 'bodyBurst', { damage: 76, startup: 11, active: 6, recovery: 23, range: 70, width: 88, height: 82, knockback: 14, hitstop: 9, description: 'A chest-gong burst that resets careless close pressure.' }),
      technique('belalai-banting', 'Belalai Banting', 'forward', 'commandThrow', { kind: 'throw', damage: 112, startup: 12, active: 5, recovery: 34, range: 74, width: 58, hitstop: 12, knockdown: true, description: 'A command grappling throw that ignores Napas Baja guard.' }),
      technique('injak-bendungan', 'Injak Bendungan', 'down', 'stomp', { damage: 82, startup: 18, active: 5, recovery: 31, range: 105, width: 96, level: 'low', knockdown: true, hitstop: 10, description: 'A dam-breaking stomp that shakes the whole floor low.' }),
      technique('waduk-runthuh', 'Waduk Runthuh', 'back', 'grabSuper', { kind: 'throw', damage: 168, startup: 15, active: 6, recovery: 42, range: 84, width: 68, cost: 50, hitstop: 16, knockdown: true, super: true, description: 'A super reservoir-crash sequence of grappler slams.' })
    ]
  },
  {
    id: 'kirana',
    name: 'Kirana Puspa',
    epithet: 'the frangipani counter-dancer',
    origin: 'Puspa moon terraces',
    style: 'flower-step evasion, axe kicks and cutting petals',
    quote: 'A petal is soft until the wind sharpens it.',
    victory: 'You chased the blossom and missed the root.',
    health: 920,
    walkSpeed: 4.35,
    backSpeed: 3.95,
    dashSpeed: 8.35,
    jumpVelocity: -14.1,
    weight: 0.84,
    reach: 0.95,
    bulk: 0.84,
    palette: {
      skin: '#ad7249', hair: '#2a1910', primary: '#315f32', secondary: '#8c9a3d', accent: '#f0d889', trim: '#f7efd0', outline: '#11130d', cloth: '#244927'
    },
    body: { height: 176, head: 14, torso: 61, leg: 84, shoulder: 33, hip: 30, limb: 10.5, stance: 47, silhouette: 'longlegs', accessory: 'petals' },
    techniques: [
      technique('kelopak-tajam', 'Kelopak Tajam', 'neutral', 'cast', { damage: 50, startup: 12, active: 3, recovery: 23, range: 72, projectile: { type: 'petal', speed: 7.3, damage: 50, radius: 14, life: 100, color: '#f1d98a', hitstop: 5, level: 'mid' }, description: 'A razor-edged petal tossed along a fast flat line.' }),
      technique('tumit-teratai', 'Tumit Teratai', 'forward', 'axeKick', { damage: 82, startup: 15, active: 5, recovery: 24, range: 112, width: 55, level: 'overhead', knockdown: true, hitstop: 9, description: 'A lotus-heel axe kick that breaks crouching guard.' }),
      technique('putar-kamboja', 'Putar Kamboja', 'down', 'evasiveSpin', { damage: 54, startup: 9, active: 5, recovery: 19, range: 78, moveX: 7.6, invulnerable: true, hitstop: 6, description: 'A frangipani spin that slips through the first touch.' }),
      technique('mekar-seribu', 'Mekar Seribu', 'back', 'petalSuper', { damage: 136, startup: 15, active: 10, recovery: 33, range: 96, width: 68, cost: 50, hitstop: 13, knockdown: true, super: true, projectile: { type: 'petalStorm', speed: 5.7, damage: 25, radius: 11, life: 84, count: 4, color: '#f6e6a4', hitstop: 3, level: 'mid' }, description: 'A super bloom of one thousand cutting petals.' })
    ]
  },
  {
    id: 'bagas',
    name: 'Bagas Kilat',
    epithet: 'the dry-season lightning prince',
    origin: 'Kilat ridge relay towers',
    style: 'straight-line acceleration and thunder feints',
    quote: 'You can hear thunder. You cannot hold it.',
    victory: 'Lightning never asks twice.',
    health: 900,
    walkSpeed: 5.0,
    backSpeed: 4.25,
    dashSpeed: 9.7,
    jumpVelocity: -13.5,
    weight: 0.82,
    reach: 0.92,
    bulk: 0.86,
    palette: {
      skin: '#955f3e', hair: '#18120e', primary: '#71391f', secondary: '#c7662e', accent: '#f5d34c', trim: '#f9edc8', outline: '#130e0a', cloth: '#4a2719'
    },
    body: { height: 180, head: 15, torso: 65, leg: 82, shoulder: 38, hip: 29, limb: 11, stance: 49, silhouette: 'angular', accessory: 'sparkhair' },
    techniques: [
      technique('petir-jari', 'Petir Jari', 'neutral', 'palm', { damage: 55, startup: 6, active: 4, recovery: 15, range: 88, hitstop: 5, description: 'A finger-lightning check, the fastest signature startup.' }),
      technique('halilintar-lurus', 'Halilintar Lurus', 'forward', 'dashPunch', { damage: 84, startup: 13, active: 7, recovery: 25, range: 105, width: 58, moveX: 10.4, knockback: 13, hitstop: 9, description: 'A straight thunderbolt punch crossing a large lane.' }),
      technique('tangkap-guruh', 'Tangkap Guruh', 'down', 'counterStance', { kind: 'counter', damage: 88, startup: 5, active: 18, recovery: 20, range: 90, hitstop: 10, invulnerable: false, description: 'A thunder-catch stance that answers the next strike.' }),
      technique('langit-retak', 'Langit Retak', 'back', 'lightningSuper', { damage: 150, startup: 14, active: 9, recovery: 35, range: 130, width: 70, height: 118, moveX: 5.5, cost: 50, hitstop: 16, lift: -10, knockdown: true, super: true, description: 'A super sky-splitting uppercut wrapped in sheet lightning.' })
    ]
  },
  {
    id: 'mbok',
    name: 'Mbok Rencang',
    epithet: 'the midnight herbalist of counters',
    origin: 'Rencang night market',
    style: 'cane measure, jamu smoke traps and old-cat steps',
    quote: 'Age is a weapon only the patient can lift.',
    victory: 'The remedy was bitter because your footwork was sweet.',
    health: 960,
    walkSpeed: 3.65,
    backSpeed: 3.3,
    dashSpeed: 6.8,
    jumpVelocity: -12.2,
    weight: 0.95,
    reach: 1.12,
    bulk: 0.9,
    palette: {
      skin: '#8a5a43', hair: '#d9d0bd', primary: '#4f2f22', secondary: '#765437', accent: '#b7d08a', trim: '#e8dcc0', outline: '#120d0a', cloth: '#3b251c'
    },
    body: { height: 169, head: 15, torso: 61, leg: 73, shoulder: 42, hip: 36, limb: 12, stance: 43, silhouette: 'hunched', accessory: 'cane' },
    techniques: [
      technique('tongkat-urip', 'Tongkat Urip', 'neutral', 'cane', { damage: 63, startup: 9, active: 5, recovery: 19, range: 126, width: 46, hitstop: 7, description: 'A life-cane poke that controls a narrow middle lane.' }),
      technique('perangkap-jamu', 'Perangkap Jamu', 'forward', 'cast', { damage: 44, startup: 16, active: 3, recovery: 24, range: 70, projectile: { type: 'jamuMist', speed: 4.1, damage: 44, radius: 24, life: 112, color: '#a8c875', hitstop: 5, level: 'mid', snare: 34 }, description: 'A bitter herbal smoke bubble that slows a caught rival.' }),
      technique('lenyepan-wengi', 'Lenyepan Wengi', 'down', 'blink', { damage: 58, startup: 10, active: 5, recovery: 21, range: 90, moveX: 9.2, invulnerable: true, hitstop: 7, description: 'A midnight slip-step that passes through a careless poke.' }),
      technique('peta-leluhur', 'Peta Leluhur', 'back', 'counterSuper', { kind: 'counter', damage: 148, startup: 7, active: 22, recovery: 31, range: 112, width: 64, cost: 50, hitstop: 15, knockdown: true, super: true, description: 'A super ancestor-map counter, punishing the next committed blow.' })
    ]
  }
];

export const MATCHUP_NOTES = [
  { pair: ['rendra', 'nyi'], note: 'Rendra must enter under Tombak Riak; Nyi wins while the spear tip stays visible.' },
  { pair: ['bagas', 'gajah'], note: 'Bagas owns the first step, but one Belalai Banting can erase a whole lightning round.' },
  { pair: ['sari', 'bram'], note: 'Sari lanterns make Bram walk; Bram wants one clean Batu Timpa read.' },
  { pair: ['kirana', 'mbok'], note: 'Kirana petals test old-cat patience; Mbok answers only after the second petal.' },
  { pair: ['nyi', 'gajah'], note: 'Nyi can measure the dam wall, but Tirto’s stomp punishes predictable spear recovery.' },
  { pair: ['rendra', 'bagas'], note: 'Both are fast: the winner is the one who buffers after a whiff instead of mashing.' },
  { pair: ['sari', 'kirana'], note: 'Petal against lantern is a spacing duel; crouch guard changes every exchange.' },
  { pair: ['bram', 'gajah'], note: 'The heavyweight mirror is about pushback: whoever touches the wall first loses the grip game.' },
  { pair: ['mbok', 'nyi'], note: 'Mbok’s cane is shorter than Nyi’s spear, so Lenyepan Wengi is the key entrance.' },
  { pair: ['rendra', 'bram'], note: 'Rendra should sweep after blocked shoulders; Bram should never chase the monkey step.' },
  { pair: ['bagas', 'sari'], note: 'Lightning wants the lane before lanterns bloom; Sari wants the sky guarded.' },
  { pair: ['kirana', 'gajah'], note: 'Kirana can bloom safely outside grab range, yet one wall bounce reverses the match.' }
];

export function fighterById(id) {
  return FIGHTERS.find((fighter) => fighter.id === id) ?? FIGHTERS[0];
}

export function allNamedTechniques() {
  return FIGHTERS.flatMap((fighter) => fighter.techniques.map((move) => ({ fighter, move })));
}

export function matchupFor(a, b) {
  const key = [a, b].sort().join('|');
  const found = MATCHUP_NOTES.find((item) => item.pair.slice().sort().join('|') === key);
  return found?.note ?? 'No written house note: both corners must invent the first correct answer.';
}
