'use strict';
(() => {

// ============================================================
//  PLASMOIDE - un ser de otra dimension que explora mundos
//  Pradera -> Noche -> Infierno de Dante -> Hielo -> Cielo
// ============================================================

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let W = 256, H = 224, SCALE = 3;
let WORLD_W = 560, WORLD_H = 560;
let bgCanvas = null;
const cam = { x: 0, y: 0 };

// ---------- Paleta estilo 16-bit ----------
const PAL = {
  o: '#1a1c2c', k: '#333c57', g: '#94a1b2', w: '#f4f4f4',
  s: '#e8b796', b: '#a4693f', d: '#73402c', r: '#b13e53',
  y: '#ffcd75', G: '#38b764', E: '#257179', B: '#3b5dc9',
  L: '#73eff7', p: '#5d275d',
};

// ---------- Fuente pixel 3x5 (M, N y W mas anchas) ----------
const FONT = {
  A:'010101111101101', B:'110101110101110', C:'011100100100011',
  D:'110101101101110', E:'111100110100111', F:'111100110100100',
  G:'011100101101011', H:'101101111101101', I:'111010010010111',
  J:'001001001101010', K:'101101110101101', L:'100100100100111',
  M:'1000111011101011000110001', N:'10011101101110011001', O:'010101101101010',
  P:'110101110100100', Q:'010101101110011', R:'110101110110101',
  S:'011100010001110', T:'111010010010010', U:'101101101101111',
  V:'101101101101010', W:'1000110001101011101110001', X:'101101010101101',
  Y:'101101010010010', Z:'111001010100111',
  '0':'111101101101111','1':'010110010010111','2':'110001010100111',
  '3':'111001011001111','4':'101101111001001','5':'111100110001110',
  '6':'011100111101111','7':'111001010010010','8':'111101111101111',
  '9':'111101111001110',
  '.':'000000000000010', ':':'000010000010000', '!':'010010010000010',
  '-':'000000111000000', '+':'000010111010000', ' ':'000000000000000',
  ',':'000000000010100', '?':'110001010000010',
};
function glyphW(ch) { const g = FONT[ch] || FONT[' ']; return g.length / 5; }
function drawText(text, x, y, color, sc) {
  sc = sc || 1;
  ctx.fillStyle = color;
  let cx = Math.round(x); y = Math.round(y);
  for (let i = 0; i < text.length; i++) {
    const glyph = FONT[text[i]] || FONT[' '];
    const gw = glyph.length / 5;
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < gw; c++)
        if (glyph[r * gw + c] === '1')
          ctx.fillRect(cx + c * sc, y + r * sc, sc, sc);
    cx += (gw + 1) * sc;
  }
}
function textW(text, sc) {
  sc = sc || 1;
  let w = 0;
  for (let i = 0; i < text.length; i++) w += (glyphW(text[i]) + 1) * sc;
  return w - sc;
}
function drawTextC(text, cx, y, color, sc) {
  drawText(text, cx - textW(text, sc) / 2, y, color, sc);
}

// ---------- Sprites ----------
const SPRITES = {
  conejo: [[
    '..ow..wo....','..oww.wwo...','..owwwwwo...','..owkwwwo...',
    '..owwwwwwoo.','.owwwwwwwwo.','.owwwwwwwwo.','..oo.oo.oo..',
  ],[
    '..ow..wo....','..oww.wwo...','..owwwwwo...','..owkwwwo...',
    '..owwwwwwoo.','.owwwwwwwwo.','.owwwwwwwwo.','.oo..oo..oo.',
  ]],
  perro: [[
    '........oo..','.......okbo.','..ooooobbbo.','.obbbbbbbbo.',
    '.obbbbbbbo..','.obbbbbbo...','..obo..obo..','..obo..obo..','...o....o...',
  ],[
    '........oo..','.......okbo.','..ooooobbbo.','.obbbbbbbbo.',
    '.obbbbbbbo..','.obbbbbbo...','.obo....obo.','..obo..obo..','...o....o...',
  ]],
  pajaro: [[
    '....oyo.....','...oyyyo.ro.','..oyyyyyyro.','.oyyyyyyyo..','..oyyyyyo...','...oo.oo....',
  ],[
    '...oo.......','..oyyo...ro.','..oyyyyyyro.','.oyyyyyyyo..','..oyyyyyo...','....oyo.....',
  ]],
  serpiente: [[
    '.oGGo.....oo','oGGGGo...oGo','.oGGGGo.oGro','...oGGGoGGo.','.....oooo...',
  ],[
    '...oGGo...oo','..oGGGGo.oGo','.oGGGGo.oGro','oGGGo...oGGo','.oo...ooo...',
  ]],
  lobo: [[
    '..........oo..','.........okgo.','..ooooooggggo.','.oggggggggggo.',
    '.ogggggggggo..','.oggggggggo...','..ogo...ogo...','..ogo...ogo...','...o.....o....',
  ],[
    '..........oo..','.........okgo.','..ooooooggggo.','.oggggggggggo.',
    '.ogggggggggo..','.oggggggggo...','.ogo.....ogo..','..ogo...ogo...','...o.....o....',
  ]],
  aldeano: [[
    '...oooo...','..obbbbo..','..osssso..','..oskssko.','..osssso..','...osso...',
    '..oBBBBo..','.oBoBBoBo.','.osoBBoso.','..oBBBBo..','..okkkko..','..oko.oko.','..oo...oo.',
  ],[
    '...oooo...','..obbbbo..','..osssso..','..oskssko.','..osssso..','...osso...',
    '..oBBBBo..','.oBoBBoBo.','.osoBBoso.','..oBBBBo..','..okkkko..','.oko..oko.','.oo....oo.',
  ]],
  nino: [[
    '..oooo..','.obbbbo.','.osssso.','.osksko.','.osssso.','.orrrro.',
    '.orrrro.','..okko..','..o..o..','.oo..oo.',
  ],[
    '..oooo..','.obbbbo.','.osssso.','.osksko.','.osssso.','.orrrro.',
    '.orrrro.','..okko..','.o....o.','oo....oo',
  ]],
  cazador: [[
    '..oEEEEo..','.oEEEEEEo.','..osssso..','..oskssko.','..osssso..','...osso...',
    '..oGGGGo..','.oGoGGoGo.','.osoGGoso.','..oGGGGo..','..oddddo..','..odo.odo.','..oo...oo.',
  ],[
    '..oEEEEo..','.oEEEEEEo.','..osssso..','..oskssko.','..osssso..','...osso...',
    '..oGGGGo..','.oGoGGoGo.','.osoGGoso.','..oGGGGo..','..oddddo..','.odo..odo.','.oo....oo.',
  ]],
  caballero: [[
    '...oooo....','..oggggo...','..ogkkgo...','..oggggo...','..oggggo...',
    '.oggggggo..','.ogoggogo..','.ogoggogo..','.oggggggo..','..oggggo...',
    '..okkkko...','..oko.oko..','..ogo.ogo..','..oo...oo..',
  ],[
    '...oooo....','..oggggo...','..ogkkgo...','..oggggo...','..oggggo...',
    '.oggggggo..','.ogoggogo..','.ogoggogo..','.oggggggo..','..oggggo...',
    '..okkkko...','.oko..oko..','.ogo..ogo..','.oo....oo..',
  ]],
  fantasma: [[
    '...oooo....','..owwwwo...','.owwwwwwo..','.owkwwkwo..','.owwwwwwo..',
    '.owwLwwwo..','.owwwwwwo..','.owwwwwwo..','.ow.ww.wo..','.o..oo..o..',
  ],[
    '...oooo....','..owwwwo...','.owwwwwwo..','.owkwwkwo..','.owwwwwwo..',
    '.owwwLwwo..','.owwwwwwo..','.owwwwwwo..','.o.ww.ww.o.','..o..oo..o.',
  ]],
  murcielago: [[
    '..oo....oo..','.okko..okko.','.okkkookkko.','..okkrrkko..','...okkkko...','....o..o....',
  ],[
    '............','...o....o...','..okkookko..','.okkkrrkkko.','.oko.kk.oko.','.....oo.....',
  ]],
  alma: [[
    '...ow...','..owwo..','.owwwwo.','.owkwko.','.owwwwo.','.owwwwo.','..owwo..','...oo...',
  ],[
    '..ow....','..owwo..','.owwwwo.','.owkwko.','.owwwwo.','.owwwwo.','..owwo..','...oo...',
  ]],
  diablillo: [[
    '.o......o.','..o....o..','..orrrro..','.orrrrrro.','.oryrryro.',
    '.orrrrrro.','..orrrro..','..oro.oro.','..o....o..',
  ],[
    '.o......o.','..o....o..','..orrrro..','.orrrrrro.','.oryrryro.',
    '.orrrrrro.','..orrrro..','.oro..oro.','.o......o.',
  ]],
  esqueleto: [[
    '...oooo...','..owwwwo..','..owkwko..','..owwwwo..','...okko...',
    '..owwwwo..','.owowwowo.','..owwwwo..','...owwo...','..owwwwo..',
    '..owo.owo.','..owo.owo.','..oo...oo.',
  ],[
    '...oooo...','..owwwwo..','..owkwko..','..owwwwo..','...okko...',
    '..owwwwo..','.owowwowo.','..owwwwo..','...owwo...','..owwwwo..',
    '.owo..owo.','.owo..owo.','.oo....oo.',
  ]],
  demonio: [[
    '.oo......oo.','..o......o..','..oorrrroo..','..orrrrrro..','..oryrryro..',
    '..orrrrrro..','...orrrro...','..orrrrrro..','.ororrrroro.',
    '.oyorrrroyo.','..orrrrrro..','...oro.oro..','...oro.oro..','...oo...oo..',
  ],[
    '.oo......oo.','..o......o..','..oorrrroo..','..orrrrrro..','..oryrryro..',
    '..orrrrrro..','...orrrro...','..orrrrrro..','.ororrrroro.',
    '.oyorrrroyo.','..orrrrrro..','..oro...oro.','...oro.oro..','...oo...oo..',
  ]],
  sombra: [[
    '....ooo....','..oopppoo..','.opppppppo.','.opyppyppo.','.opppppppo.',
    '.opppppppo.','.opppppppo.','.op.ppp.po.','.o..o.o..o.',
  ],[
    '....ooo....','..oopppoo..','.opppppppo.','.oppyppypo.','.opppppppo.',
    '.opppppppo.','.opppppppo.','.o.ppp.pp.o','..o.o.o..o.',
  ]],
  gelido: [[
    '.oo......oo.','..oLooooLo..','..oBBBBBBo..','..oBLBBLBo..','..oBBBBBBo..',
    '...oBBBBo...','..oBBBBBBo..','.oBoBBBBoBo.','..oBBBBBBo..','..oBBooBBo..',
    '..oBo..oBo..','..oo....oo..',
  ],[
    '.oo......oo.','..oLooooLo..','..oBBBBBBo..','..oBLBBLBo..','..oBBBBBBo..',
    '...oBBBBo...','..oBBBBBBo..','.oBoBBBBoBo.','..oBBBBBBo..','..oBBooBBo..',
    '.oBo....oBo.','.oo......oo.',
  ]],
};

const HEART = ['.oo.oo.','orrorro','orrrrro','.orrro.','..oro..','...o...'];
const STAR = ['...y...','..yyy..','yyywyyy','..yyy..','.y...y.'];
const SHIELD_ICON = [
  '.oooooo.','oLLLLLLo','oLwwwwLo','oLwBBwLo','oLwBBwLo','oLwwwwLo','.oLLLLo.','..oLLo..','...oo...',
];

function drawMap(map, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  for (let r = 0; r < map.length; r++) {
    const row = map[r];
    for (let c = 0; c < row.length; c++) {
      const ch = flip ? row[row.length - 1 - c] : row[c];
      if (ch === '.') continue;
      ctx.fillStyle = PAL[ch] || '#f0f';
      ctx.fillRect(x + c, y + r, 1, 1);
    }
  }
}
function fillCircle(cx, cy, r, color) {
  ctx.fillStyle = color;
  cx = Math.round(cx); cy = Math.round(cy);
  for (let yy = -Math.ceil(r); yy <= Math.ceil(r); yy++) {
    const ww = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy)));
    ctx.fillRect(cx - ww, cy + yy, ww * 2 + 1, 1);
  }
}

// ---------- Tipos de enemigos ----------
const TYPES = {
  conejo:     { speed: 52, behavior: 'wander', r: 4 },
  perro:      { speed: 38, behavior: 'chase',  r: 5 },
  pajaro:     { speed: 75, behavior: 'fly',    r: 4 },
  serpiente:  { speed: 24, behavior: 'chase',  r: 4 },
  lobo:       { speed: 55, behavior: 'chase',  r: 5 },
  aldeano:    { speed: 34, behavior: 'chase',  r: 5 },
  nino:       { speed: 60, behavior: 'wander', r: 4 },
  cazador:    { speed: 50, behavior: 'dash',   r: 5 },
  caballero:  { speed: 20, behavior: 'chase',  r: 6 },
  fantasma:   { speed: 30, behavior: 'ghost',  r: 5 },
  murcielago: { speed: 88, behavior: 'fly',    r: 4 },
  alma:       { speed: 34, behavior: 'ghost',  r: 4 },
  diablillo:  { speed: 58, behavior: 'chase',  r: 4 },
  esqueleto:  { speed: 40, behavior: 'chase',  r: 5 },
  demonio:    { speed: 52, behavior: 'dash',   r: 6 },
  sombra:     { speed: 36, behavior: 'ghost',  r: 5 },
  gelido:     { speed: 44, behavior: 'chase',  r: 6 },
};

// ---------- Niveles: pradera -> noche -> infierno de Dante -> hielo -> cielo ----------
const LEVELS = [
  { name: 'PRADERA',   bg: 'meadow',   music: 'meadow',  types: ['conejo', 'perro'] },
  { name: 'BOSQUE',    bg: 'forest',   music: 'forest',  types: ['conejo', 'pajaro', 'serpiente'] },
  { name: 'PUEBLO',    bg: 'village',  music: 'village', types: ['aldeano', 'nino', 'perro'] },
  { name: 'DESIERTO',  bg: 'desert',   music: 'desert',  types: ['serpiente', 'cazador', 'lobo'] },
  { name: 'CASTILLO',  bg: 'castle',   music: 'castle',  types: ['caballero', 'cazador', 'aldeano'] },
  { name: 'NOCHE',     bg: 'night',    music: 'night',   types: ['fantasma', 'lobo', 'murcielago'], amb: 'firefly' },
  { name: 'LIMBO',     bg: 'limbo',    music: 'limbo',   types: ['alma', 'fantasma', 'murcielago'], amb: 'mist' },
  { name: 'LUJURIA',   bg: 'lust',     music: 'inferno', types: ['alma', 'murcielago', 'sombra'], amb: 'wind' },
  { name: 'GULA',      bg: 'glut',     music: 'inferno', types: ['diablillo', 'lobo', 'alma'], amb: 'ember' },
  { name: 'AVARICIA',  bg: 'greed',    music: 'inferno', types: ['esqueleto', 'diablillo', 'sombra'], amb: 'ember' },
  { name: 'IRA',       bg: 'wrath',    music: 'inferno', types: ['demonio', 'diablillo', 'alma'], amb: 'ember' },
  { name: 'HEREJIA',   bg: 'heresy',   music: 'inferno', types: ['esqueleto', 'demonio', 'alma'], amb: 'ember' },
  { name: 'VIOLENCIA', bg: 'violence', music: 'inferno', types: ['demonio', 'diablillo', 'esqueleto'], amb: 'ember' },
  { name: 'FRAUDE',    bg: 'fraud',    music: 'inferno', types: ['sombra', 'demonio', 'esqueleto', 'murcielago'], amb: 'ember' },
  { name: 'TRAICION',  bg: 'ice',      music: 'ice',     types: ['gelido', 'sombra', 'esqueleto'], amb: 'snow' },
  { name: 'CIELO',     bg: 'heaven',   music: 'heaven',  types: [], amb: 'sparkle' },
];
const LAST_LEVEL = 15; // al completar TRAICION se asciende al CIELO

function levelDef(n) { return LEVELS[Math.min(n, LEVELS.length) - 1]; }
function levelTime(n) { return Math.min(55, 30 + (n - 1) * 3); }
function poolFor(n) {
  // en el infierno solo aparecen criaturas del infierno
  const start = n >= 7 ? 7 : 1;
  const pool = [];
  for (let i = start - 1; i < Math.min(n, LEVELS.length); i++)
    for (const t of LEVELS[i].types)
      if (!pool.includes(t)) pool.push(t);
  return pool;
}

// ---------- Estado ----------
let state = 'title'; // title | intro | play | levelup | over | win
let player = { x: 0, y: 0, hearts: 3, inv: 0, shield: false, plasmaT: 0, fireT: 0 };
let enemies = [], particles = [], pickups = [], projs = [];
let level = 1, levelT = 0, totalT = 0, score = 0;
let spawnT = 0, pickupT = 0, transT = 0, overT = 0, introT = 0, winT = 0;
let shakeT = 0, flashT = 0, gTime = 0;
let audioOn = true;
let best = parseInt(localStorage.getItem('plasmoide_best') || '0', 10);
let bestLv = parseInt(localStorage.getItem('plasmoide_bestlv') || '1', 10);
let completed = localStorage.getItem('plasmoide_done') === '1';

// ---------- Audio: sintetizador + musica chiptune por nivel ----------
let actx = null;
function initAudio() {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      setInterval(musicTick, 60);
    } catch (e) {}
  }
  if (actx && actx.state === 'suspended') actx.resume();
}
function tone(freq, dur, type, vol, when) {
  if (!actx || !audioOn) return;
  const t0 = actx.currentTime + (when || 0);
  const osc = actx.createOscillator(), gain = actx.createGain();
  osc.type = type || 'square';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(actx.destination);
  osc.start(t0); osc.stop(t0 + dur);
}
const sfx = {
  hit:     () => { tone(140, 0.25, 'sawtooth', 0.2); tone(70, 0.3, 'square', 0.15, 0.05); },
  pickup:  () => { tone(660, 0.08, 'square', 0.1); tone(880, 0.1, 'square', 0.1, 0.08); tone(1320, 0.15, 'square', 0.1, 0.16); },
  levelup: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.15, 'square', 0.12, i * 0.1)); },
  over:    () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, i * 0.22)); },
  start:   () => { tone(440, 0.1, 'square', 0.1); tone(880, 0.15, 'square', 0.1, 0.1); },
  shield:  () => { tone(300, 0.12, 'square', 0.12); tone(150, 0.2, 'sawtooth', 0.1, 0.05); },
  pew:     () => { tone(900, 0.05, 'square', 0.05); tone(1300, 0.04, 'square', 0.04, 0.03); },
  win:     () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, i * 0.15)); },
};

// Patrones: 16 pasos, numeros = semitonos desde la raiz, . = silencio
function P(s) { return s.trim().split(/\s+/).map(t => t === '.' ? null : parseInt(t, 10)); }
const MUSIC = {
  title:   { bpm: 92,  wave: 'triangle', root: 220, vol: 0.04,
             mel: P('0 . 3 . 7 . 12 . 10 . 7 . 3 . 2 .'),
             bass: P('0 . . . 0 . . . 5 . . . 7 . . .') },
  meadow:  { bpm: 128, wave: 'square', root: 262, vol: 0.035, drum: 'soft',
             mel: P('0 . 4 . 7 4 9 7 12 . 9 7 4 7 4 2'),
             bass: P('0 . 7 . 0 . 7 . 5 . 9 . 7 . 7 .') },
  forest:  { bpm: 102, wave: 'triangle', root: 220, vol: 0.05,
             mel: P('0 . 3 5 7 . 5 3 0 . 3 5 8 7 5 3'),
             bass: P('0 . . . 5 . . . 3 . . . 7 . . .') },
  village: { bpm: 140, wave: 'square', root: 294, vol: 0.035, drum: 'soft',
             mel: P('0 4 7 4 9 . 7 4 0 4 7 4 12 . 11 7'),
             bass: P('0 . 0 . 7 . 7 . 5 . 5 . 7 . 7 .') },
  desert:  { bpm: 112, wave: 'square', root: 220, vol: 0.035, drum: 'soft',
             mel: P('0 1 . 0 5 . 1 0 8 7 5 1 0 . 1 .'),
             bass: P('0 . . 0 . . 0 . 1 . . 1 . . 0 .') },
  castle:  { bpm: 96,  wave: 'square', root: 294, vol: 0.035,
             mel: P('0 . . 3 . . 7 . 5 . 3 . 2 . 0 .'),
             bass: P('0 . 0 . 10 . 10 . 8 . 8 . 7 . 7 .') },
  night:   { bpm: 78,  wave: 'triangle', root: 233, vol: 0.05,
             mel: P('0 . . . 6 . . . 1 . . . 7 . 6 .'),
             bass: P('0 . . . . . . . 1 . . . . . . .') },
  limbo:   { bpm: 68,  wave: 'triangle', root: 196, vol: 0.05,
             mel: P('0 . . 2 3 . . . 7 . . 3 2 . . .'),
             bass: P('0 . . . . . . . 3 . . . . . . .') },
  inferno: { bpm: 138, wave: 'sawtooth', root: 175, vol: 0.028, drum: 'hard',
             mel: P('0 0 1 0 6 . 0 1 0 0 1 0 8 7 6 1'),
             bass: P('0 0 . 0 0 0 . 0 1 1 . 1 0 0 . 0') },
  ice:     { bpm: 60,  wave: 'sine', root: 523, vol: 0.06,
             mel: P('0 . . . 7 . . . 3 . . . 10 . . .'),
             bass: P('0 . . . . . . . 3 . . . . . . .') },
  heaven:  { bpm: 80,  wave: 'triangle', root: 262, vol: 0.045,
             mel: P('0 4 7 11 12 . 11 7 9 . 7 4 6 . 4 .'),
             bass: P('0 . . . 7 . . . 5 . . . 7 . . .') },
};

const music = { cur: null, step: 0, nextT: 0 };
function setMusic(name) {
  if (!name) { music.cur = null; return; }
  const base = MUSIC[name];
  const cur = Object.assign({}, base);
  if (name === 'inferno') {
    // mas profundo en el infierno: mas rapido y mas grave
    const depth = Math.max(0, level - 8);
    cur.bpm = base.bpm + depth * 6;
    cur.root = base.root * Math.pow(2, -depth / 24);
  }
  music.cur = cur;
  music.step = 0;
  if (actx) music.nextT = actx.currentTime + 0.1;
}
function musicTick() {
  if (!actx || !audioOn || !music.cur || document.hidden) return;
  const m = music.cur;
  const spb = 60 / m.bpm / 4; // semicorchea
  if (music.nextT < actx.currentTime - 0.3) music.nextT = actx.currentTime + 0.05;
  while (music.nextT < actx.currentTime + 0.18) {
    const s = music.step % 16;
    const dt0 = music.nextT - actx.currentTime;
    const mn = m.mel[s];
    if (mn != null) tone(m.root * Math.pow(2, mn / 12), spb * 1.9, m.wave, m.vol, dt0);
    const bn = m.bass[s];
    if (bn != null) tone(m.root / 2 * Math.pow(2, bn / 12), spb * 2.6, 'triangle', m.vol * 1.3, dt0);
    if (m.drum) {
      if (s % 8 === 0) tone(65, 0.09, 'square', 0.13, dt0);
      if (m.drum === 'hard') {
        if (s % 8 === 4) tone(180, 0.05, 'square', 0.06, dt0);
        if (s % 2 === 1) tone(2500, 0.02, 'square', 0.015, dt0);
      }
    }
    music.step++;
    music.nextT += spb;
  }
}

// ---------- RNG con semilla ----------
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Escenarios (mundo grande con camara) ----------
function makeBackground() {
  WORLD_W = Math.max(480, Math.round(W * 2.2));
  WORLD_H = Math.max(480, Math.round(H * 2.2));
  bgCanvas = document.createElement('canvas');
  bgCanvas.width = WORLD_W; bgCanvas.height = WORLD_H;
  const b = bgCanvas.getContext('2d');
  const rnd = mulberry32(level * 7919 + 13);
  const def = levelDef(level);
  const WW = WORLD_W, WH = WORLD_H, tile = 16;

  function checker(c1, c2) {
    for (let y = 0; y < WH; y += tile)
      for (let x = 0; x < WW; x += tile) {
        b.fillStyle = ((x / tile + y / tile) % 2 === 0) ? c1 : c2;
        b.fillRect(x, y, tile, tile);
      }
  }
  function speckle(color, n, sz) {
    b.fillStyle = color;
    for (let i = 0; i < n; i++)
      b.fillRect((rnd() * WW) | 0, (rnd() * WH) | 0, sz, sz);
  }
  function scatter(n, fn) {
    for (let i = 0; i < n; i++) fn(12 + rnd() * (WW - 24), 12 + rnd() * (WH - 24));
  }
  function tree(x, y, leaf, trunk) {
    b.fillStyle = trunk || '#73402c'; b.fillRect(x - 1, y, 3, 7);
    b.fillStyle = leaf || '#1a4a30';
    b.fillRect(x - 6, y - 5, 13, 6);
    b.fillRect(x - 4, y - 8, 9, 3);
    b.fillRect(x - 2, y - 10, 5, 2);
  }
  function deadTree(x, y) {
    b.fillStyle = '#4a3b2a';
    b.fillRect(x, y, 2, 11);
    b.fillRect(x - 4, y + 2, 4, 1); b.fillRect(x - 4, y, 1, 3);
    b.fillRect(x + 2, y + 4, 5, 1); b.fillRect(x + 6, y + 1, 1, 4);
  }
  function rock(x, y, c1, c2) {
    b.fillStyle = c2 || '#566073'; b.fillRect(x - 3, y - 1, 8, 5);
    b.fillStyle = c1 || '#94a1b2'; b.fillRect(x - 2, y - 3, 6, 5);
  }
  function tomb(x, y) {
    b.fillStyle = '#94a1b2'; b.fillRect(x, y + 2, 10, 10);
    b.fillRect(x + 1, y, 8, 3);
    b.fillStyle = '#566073';
    b.fillRect(x + 4, y + 3, 2, 6); b.fillRect(x + 2, y + 5, 6, 2);
    b.fillRect(x, y + 11, 10, 1);
  }
  function skull(x, y) {
    b.fillStyle = '#e9eef2'; b.fillRect(x, y, 6, 4); b.fillRect(x + 1, y + 4, 4, 2);
    b.fillStyle = '#1a1c2c'; b.fillRect(x + 1, y + 1, 1, 2); b.fillRect(x + 4, y + 1, 1, 2);
  }
  function bone(x, y) {
    b.fillStyle = '#e9eef2'; b.fillRect(x, y, 5, 1); b.fillRect(x - 1, y - 1, 2, 1); b.fillRect(x + 4, y + 1, 2, 1);
  }
  function flame(x, y) {
    b.fillStyle = '#b13e53'; b.fillRect(x, y - 5, 2, 2);
    b.fillStyle = '#e8743a'; b.fillRect(x - 1, y - 4, 4, 2);
    b.fillStyle = '#ffcd75'; b.fillRect(x, y - 2, 2, 2);
  }
  function pillar(x, y) {
    b.fillStyle = '#7a86a0'; b.fillRect(x, y, 5, 13);
    b.fillStyle = '#94a1b2'; b.fillRect(x - 1, y - 2, 7, 2); b.fillRect(x - 1, y + 13, 7, 2);
    b.fillStyle = '#566073'; b.fillRect(x + 1, y + 2, 1, 9);
  }
  function pool(x, y, c, rx, ry) {
    b.fillStyle = c;
    for (let yy = -ry; yy <= ry; yy++) {
      const w2 = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / (ry * ry))));
      b.fillRect(x - w2, y + yy, w2 * 2, 1);
    }
  }
  function house(x, y) {
    b.fillStyle = '#e8b796'; b.fillRect(x, y + 6, 22, 14);
    b.fillStyle = '#b13e53'; b.fillRect(x - 2, y, 26, 7);
    b.fillStyle = '#73402c'; b.fillRect(x + 9, y + 12, 5, 8);
    b.fillStyle = '#3b5dc9'; b.fillRect(x + 3, y + 9, 4, 4); b.fillRect(x + 16, y + 9, 4, 4);
  }
  function cactus(x, y) {
    b.fillStyle = '#38b764';
    b.fillRect(x, y, 3, 11);
    b.fillRect(x - 3, y + 2, 3, 2); b.fillRect(x - 3, y - 1, 2, 4);
    b.fillRect(x + 3, y + 4, 3, 2); b.fillRect(x + 4, y + 1, 2, 4);
  }
  function torch(x, y) {
    b.fillStyle = '#73402c'; b.fillRect(x, y, 2, 7);
    flame(x, y + 1);
  }
  function eyes(x, y) {
    b.fillStyle = '#ffcd75'; b.fillRect(x, y, 1, 1); b.fillRect(x + 3, y, 1, 1);
  }

  switch (def.bg) {
    case 'meadow':
      checker('#3ca554', '#38b764');
      speckle('#2f8a47', 300, 2);
      scatter(20, (x, y) => {
        b.fillStyle = ['#f4f4f4', '#ffcd75', '#b13e53'][(rnd() * 3) | 0];
        b.fillRect(x - 1, y, 3, 1); b.fillRect(x, y - 1, 1, 3);
      });
      scatter(9, (x, y) => tree(x, y, '#1f7a3d'));
      scatter(6, (x, y) => rock(x, y));
      break;
    case 'forest':
      checker('#257d4a', '#1f6b40');
      speckle('#16523a', 350, 2);
      scatter(30, (x, y) => tree(x, y));
      scatter(8, (x, y) => rock(x, y, '#7a86a0', '#4a5568'));
      scatter(10, (x, y) => { b.fillStyle = '#b13e53'; b.fillRect(x, y, 3, 2); b.fillStyle = '#e8b796'; b.fillRect(x + 1, y + 2, 1, 1); });
      break;
    case 'village':
      checker('#c2a35c', '#b8954e');
      speckle('#a08040', 250, 2);
      b.fillStyle = '#9a7d3e';
      b.fillRect(0, (WH / 2 - 9) | 0, WW, 18);
      b.fillRect((WW / 2 - 9) | 0, 0, 18, WH);
      scatter(10, (x, y) => { if (Math.abs(y - WH / 2) > 28 && Math.abs(x - WW / 2) > 28) house(x, y); });
      scatter(6, (x, y) => tree(x, y, '#2f8a47'));
      break;
    case 'desert':
      checker('#e8c170', '#dfb766');
      speckle('#c79b50', 300, 2);
      scatter(14, cactus);
      scatter(8, (x, y) => rock(x, y, '#c2a35c', '#9a7d3e'));
      scatter(7, skull);
      scatter(8, bone);
      break;
    case 'castle':
      checker('#94a1b2', '#8593a6');
      b.fillStyle = '#6b7a8f';
      for (let y = 0; y < WH; y += 16) b.fillRect(0, y, WW, 1);
      for (let x = 0; x < WW; x += 16) b.fillRect(x, 0, 1, WH);
      scatter(10, pillar);
      scatter(10, torch);
      scatter(5, (x, y) => { b.fillStyle = '#b13e53'; b.fillRect(x, y, 8, 12); b.fillStyle = '#ffcd75'; b.fillRect(x + 3, y + 3, 2, 4); });
      break;
    case 'night':
      checker('#1f2436', '#1a1f30');
      speckle('#141827', 300, 2);
      scatter(14, tomb);
      scatter(12, deadTree);
      scatter(40, (x, y) => { b.fillStyle = rnd() < 0.5 ? '#73eff7' : '#ffcd75'; b.fillRect(x, y, 1, 1); });
      break;
    case 'limbo':
      checker('#4a4f5e', '#434857');
      speckle('#383d4c', 250, 2);
      scatter(16, tomb);
      scatter(8, pillar);
      scatter(12, (x, y) => { b.fillStyle = 'rgba(200,210,225,0.12)'; b.fillRect(x - 10, y - 4, 22, 9); });
      break;
    case 'lust':
      checker('#3a2342', '#331e3a');
      speckle('#2a1830', 250, 2);
      for (let i = 0; i < 60; i++) { // rafagas de viento
        b.fillStyle = 'rgba(150,110,170,0.35)';
        b.fillRect((rnd() * WW) | 0, (rnd() * WH) | 0, 6 + rnd() * 14, 1);
      }
      scatter(8, deadTree);
      break;
    case 'glut':
      checker('#4a3526', '#412e20');
      speckle('#33241a', 280, 2);
      scatter(10, (x, y) => pool(x, y, '#5d7a2f', 8 + rnd() * 7, 4 + rnd() * 3));
      scatter(10, bone);
      scatter(6, skull);
      break;
    case 'greed':
      checker('#4a3b1f', '#42351b');
      speckle('#332a14', 260, 2);
      scatter(12, (x, y) => { // pilas de oro
        b.fillStyle = '#e8a84e'; b.fillRect(x - 4, y, 9, 4);
        b.fillStyle = '#ffcd75'; b.fillRect(x - 2, y - 2, 5, 3); b.fillRect(x - 5, y + 1, 2, 1);
      });
      scatter(8, (x, y) => rock(x, y, '#6b5a3a', '#4a3e26'));
      break;
    case 'wrath':
      checker('#2e3a26', '#28341f');
      speckle('#1e2818', 280, 2);
      scatter(10, (x, y) => pool(x, y, '#16201a', 10 + rnd() * 8, 5 + rnd() * 3));
      scatter(20, (x, y) => { b.fillStyle = '#4a5d3a'; b.fillRect(x, y, 1, 5); b.fillRect(x + 2, y - 2, 1, 6); });
      scatter(7, bone);
      break;
    case 'heresy':
      checker('#3a2430', '#33202b');
      speckle('#281822', 260, 2);
      scatter(16, (x, y) => { tomb(x, y); flame(x + 5, y); });
      scatter(6, skull);
      break;
    case 'violence':
      checker('#5a1a1a', '#511515');
      speckle('#400f0f', 280, 2);
      // rio de sangre
      b.fillStyle = '#8c2230';
      for (let x = 0; x < WW; x += 4) {
        const yc = WH / 2 + Math.sin(x * 0.05) * 14;
        b.fillRect(x, yc - 12, 4, 24);
      }
      b.fillStyle = '#a83244';
      for (let x = 0; x < WW; x += 8) {
        const yc = WH / 2 + Math.sin(x * 0.05) * 14;
        b.fillRect(x, yc - 2, 5, 1);
      }
      scatter(10, skull);
      scatter(8, (x, y) => flame(x, y + 5));
      break;
    case 'fraud':
      checker('#23192e', '#1d1526');
      speckle('#140e1c', 260, 2);
      scatter(10, (x, y) => pool(x, y, '#0d0813', 9 + rnd() * 9, 5 + rnd() * 4));
      scatter(14, eyes);
      scatter(8, skull);
      scatter(6, deadTree);
      break;
    case 'ice':
      checker('#bfe8f5', '#aadcee');
      speckle('#8fc8de', 280, 2);
      for (let i = 0; i < 18; i++) { // grietas
        let x = rnd() * WW, y = rnd() * WH;
        b.fillStyle = '#e8f6fb';
        for (let j = 0; j < 10; j++) { b.fillRect(x | 0, y | 0, 2, 1); x += rnd() * 6 - 2; y += rnd() * 3; }
      }
      scatter(10, (x, y) => rock(x, y, '#7ec8e3', '#56a8c8'));
      scatter(8, (x, y) => { // almas congeladas bajo el hielo
        b.fillStyle = 'rgba(244,244,244,0.5)'; b.fillRect(x, y, 6, 4); b.fillRect(x + 1, y + 4, 4, 2);
        b.fillStyle = 'rgba(26,28,44,0.45)'; b.fillRect(x + 1, y + 1, 1, 2); b.fillRect(x + 4, y + 1, 1, 2);
      });
      break;
    case 'heaven':
      checker('#dff6ff', '#d2efff');
      for (let i = 0; i < 14; i++) { // nubes
        const x = rnd() * WW, y = rnd() * WH;
        b.fillStyle = 'rgba(255,255,255,0.85)';
        b.fillRect(x - 10, y, 22, 5); b.fillRect(x - 6, y - 3, 14, 4); b.fillRect(x - 2, y - 5, 7, 3);
      }
      for (let i = 0; i < 8; i++) { // rayos de luz
        b.fillStyle = 'rgba(255,255,220,0.30)';
        b.fillRect((rnd() * WW) | 0, 0, 5 + rnd() * 9, WH);
      }
      scatter(30, (x, y) => { b.fillStyle = '#ffcd75'; b.fillRect(x, y, 1, 1); });
      break;
  }
}

// ---------- Tamano / escala ----------
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  SCALE = Math.max(2, Math.round(Math.min(vw, vh) / 200));
  W = Math.ceil(vw / SCALE);
  H = Math.ceil(vh / SCALE);
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;
  makeBackground();
  player.x = Math.max(8, Math.min(WORLD_W - 8, player.x || WORLD_W / 2));
  player.y = Math.max(8, Math.min(WORLD_H - 8, player.y || WORLD_H / 2));
}
window.addEventListener('resize', resize);

// ---------- Entrada ----------
const joy = { active: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 };
const keys = {};

function toInternal(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / rect.width * W,
    y: (e.clientY - rect.top) / rect.height * H,
  };
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  initAudio();
  if (state === 'title') { state = 'intro'; introT = 0; setMusic('title'); return; }
  if (state === 'intro') { if (introT > 0.6) startGame(); return; }
  if (state === 'over') { if (overT > 0.8) resetToTitle(); return; }
  if (state === 'win') { if (winT > 9) resetToTitle(); return; }
  if (state === 'play' || state === 'levelup') {
    const p = toInternal(e);
    // boton de sonido (esquina superior derecha)
    if (p.x > W - 14 && p.y > 11 && p.y < 23) { toggleAudio(); return; }
    joy.active = true; joy.id = e.pointerId;
    joy.ox = p.x; joy.oy = p.y; joy.dx = 0; joy.dy = 0;
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (!joy.active || e.pointerId !== joy.id) return;
  const p = toInternal(e);
  let dx = p.x - joy.ox, dy = p.y - joy.oy;
  const len = Math.hypot(dx, dy), max = 18;
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  joy.dx = dx; joy.dy = dy;
});
function endPointer(e) {
  if (e.pointerId === joy.id) { joy.active = false; joy.dx = 0; joy.dy = 0; }
}
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', endPointer);

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === 'm' || e.key === 'M') toggleAudio();
  if (e.key === ' ' || e.key === 'Enter') {
    initAudio();
    if (state === 'title') { state = 'intro'; introT = 0; setMusic('title'); }
    else if (state === 'intro' && introT > 0.6) startGame();
    else if (state === 'over' && overT > 0.8) resetToTitle();
    else if (state === 'win' && winT > 9) resetToTitle();
  }
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

function toggleAudio() { audioOn = !audioOn; }

function inputDir() {
  let dx = 0, dy = 0;
  if (keys['arrowleft'] || keys['a']) dx -= 1;
  if (keys['arrowright'] || keys['d']) dx += 1;
  if (keys['arrowup'] || keys['w']) dy -= 1;
  if (keys['arrowdown'] || keys['s']) dy += 1;
  if (dx || dy) {
    const len = Math.hypot(dx, dy);
    return { x: dx / len, y: dy / len };
  }
  if (joy.active) {
    const len = Math.hypot(joy.dx, joy.dy);
    if (len < 2) return { x: 0, y: 0 };
    const mag = Math.min(1, len / 14);
    return { x: joy.dx / len * mag, y: joy.dy / len * mag };
  }
  return { x: 0, y: 0 };
}

// ---------- Enemigos ----------
function speedMul() { return 1 + 0.05 * (level - 1); }

function spawnPos() {
  for (let i = 0; i < 6; i++) {
    const side = (Math.random() * 4) | 0;
    let x, y;
    if (side === 0) { x = cam.x - 16; y = cam.y + Math.random() * H; }
    else if (side === 1) { x = cam.x + W + 16; y = cam.y + Math.random() * H; }
    else if (side === 2) { x = cam.x + Math.random() * W; y = cam.y - 16; }
    else { x = cam.x + Math.random() * W; y = cam.y + H + 16; }
    x = Math.max(4, Math.min(WORLD_W - 4, x));
    y = Math.max(4, Math.min(WORLD_H - 4, y));
    if (x < cam.x - 4 || x > cam.x + W + 4 || y < cam.y - 4 || y > cam.y + H + 4)
      return { x, y };
  }
  return { x: Math.random() * WORLD_W, y: Math.random() * WORLD_H };
}

function spawnEnemy() {
  const def = levelDef(level);
  if (!def.types.length) return;
  const pool = poolFor(level);
  const typeName = (Math.random() < 0.55 || !pool.length)
    ? def.types[(Math.random() * def.types.length) | 0]
    : pool[(Math.random() * pool.length) | 0];
  const t = TYPES[typeName];
  const e = {
    type: typeName, cfg: t, t: Math.random() * 10,
    x: 0, y: 0, vx: 0, vy: 0, kvx: 0, kvy: 0,
    wanderT: 0, phase: 'aim', phaseT: 0.5 + Math.random(), dirX: 0, dirY: 0,
    baseY: 0, dead: false, lastProj: -1,
  };
  if (t.behavior === 'fly') {
    const fromLeft = Math.random() < 0.5;
    e.x = Math.max(4, Math.min(WORLD_W - 4, fromLeft ? cam.x - 14 : cam.x + W + 14));
    e.baseY = cam.y + 20 + Math.random() * Math.max(20, H - 40);
    e.y = e.baseY;
    e.vx = (fromLeft ? 1 : -1) * t.speed * speedMul();
  } else {
    const p = spawnPos();
    e.x = p.x; e.y = p.y;
    const ang = Math.atan2(player.y - e.y, player.x - e.x);
    e.vx = Math.cos(ang) * t.speed; e.vy = Math.sin(ang) * t.speed;
  }
  enemies.push(e);
}

function updateEnemy(e, dt) {
  const sp = e.cfg.speed * speedMul();
  e.t += dt;
  switch (e.cfg.behavior) {
    case 'chase': {
      const ang = Math.atan2(player.y - e.y, player.x - e.x);
      e.vx += (Math.cos(ang) * sp - e.vx) * Math.min(1, dt * 4);
      e.vy += (Math.sin(ang) * sp - e.vy) * Math.min(1, dt * 4);
      break;
    }
    case 'wander': {
      e.wanderT -= dt;
      if (e.wanderT <= 0) {
        e.wanderT = 0.6 + Math.random() * 1.4;
        const ang = Math.random() * Math.PI * 2;
        e.vx = Math.cos(ang) * sp; e.vy = Math.sin(ang) * sp;
      }
      if (e.x < 8 && e.vx < 0) e.vx = -e.vx;
      if (e.x > WORLD_W - 8 && e.vx > 0) e.vx = -e.vx;
      if (e.y < 8 && e.vy < 0) e.vy = -e.vy;
      if (e.y > WORLD_H - 8 && e.vy > 0) e.vy = -e.vy;
      break;
    }
    case 'fly': {
      e.y = e.baseY + Math.sin(e.t * 4) * 12;
      if ((e.vx > 0 && e.x > cam.x + W + 40) || (e.vx < 0 && e.x < cam.x - 40)) e.dead = true;
      break;
    }
    case 'dash': {
      e.phaseT -= dt;
      if (e.phase === 'aim') {
        e.vx *= 0.9; e.vy *= 0.9;
        if (e.phaseT <= 0) {
          const ang = Math.atan2(player.y - e.y, player.x - e.x);
          e.dirX = Math.cos(ang); e.dirY = Math.sin(ang);
          e.phase = 'dash'; e.phaseT = 0.55;
        }
      } else {
        e.vx = e.dirX * sp * 2.3; e.vy = e.dirY * sp * 2.3;
        if (e.phaseT <= 0) { e.phase = 'aim'; e.phaseT = 0.8; }
      }
      break;
    }
    case 'ghost': {
      const ang = Math.atan2(player.y - e.y, player.x - e.x);
      e.vx = Math.cos(ang) * sp; e.vy = Math.sin(ang) * sp;
      break;
    }
  }
  e.x += (e.vx + e.kvx) * dt;
  e.y += (e.vy + e.kvy) * dt;
  const dec = Math.exp(-5 * dt);
  e.kvx *= dec; e.kvy *= dec;
  if (e.cfg.behavior === 'ghost') {
    if (e.x < -10) e.x = WORLD_W + 10; if (e.x > WORLD_W + 10) e.x = -10;
    if (e.y < -10) e.y = WORLD_H + 10; if (e.y > WORLD_H + 10) e.y = -10;
  } else if (e.cfg.behavior !== 'fly') {
    e.x = Math.max(-14, Math.min(WORLD_W + 14, e.x));
    e.y = Math.max(-14, Math.min(WORLD_H + 14, e.y));
  }
}

function drawEnemy(e) {
  if (e.x < cam.x - 24 || e.x > cam.x + W + 24 || e.y < cam.y - 24 || e.y > cam.y + H + 24) return;
  const frames = SPRITES[e.type];
  const map = frames[((e.t * 6) | 0) % 2];
  const w = map[0].length, h = map.length;
  const bob = e.cfg.behavior === 'ghost' ? Math.sin(e.t * 3) * 2 : 0;
  if (e.cfg.behavior === 'ghost') ctx.globalAlpha = 0.6 + 0.3 * Math.sin(e.t * 3);
  drawMap(map, e.x - w / 2, e.y - h / 2 + bob, e.vx < 0);
  ctx.globalAlpha = 1;
}

// ---------- Particulas ----------
function addParticle(x, y, vx, vy, life, color) {
  if (particles.length > 200) particles.shift();
  particles.push({ x, y, vx, vy, life, maxLife: life, color });
}
function burst(x, y, n, colors) {
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2, sp = 20 + Math.random() * 50;
    addParticle(x, y, Math.cos(ang) * sp, Math.sin(ang) * sp,
      0.4 + Math.random() * 0.4, colors[(Math.random() * colors.length) | 0]);
  }
}
function ambient(dt) {
  const amb = levelDef(level).amb;
  if (!amb || Math.random() > dt * 14) return;
  const x = cam.x + Math.random() * W, y = cam.y + Math.random() * H;
  if (amb === 'ember') addParticle(x, cam.y + H + 2, (Math.random() - 0.5) * 8, -14 - Math.random() * 18, 2, Math.random() < 0.5 ? '#e8743a' : '#ffcd75');
  else if (amb === 'snow') addParticle(x, cam.y - 2, (Math.random() - 0.5) * 6, 10 + Math.random() * 10, 3, '#f4f4f4');
  else if (amb === 'firefly') addParticle(x, y, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, 1.5, '#73eff7');
  else if (amb === 'mist') addParticle(cam.x - 2, y, 8 + Math.random() * 8, 0, 3, 'rgba(200,210,225,0.5)');
  else if (amb === 'wind') addParticle(cam.x - 2, y, 40 + Math.random() * 40, (Math.random() - 0.5) * 6, 1.5, '#966eaa');
  else if (amb === 'sparkle') addParticle(x, y, 0, -6, 1.5, Math.random() < 0.5 ? '#ffcd75' : '#f4f4f4');
}

// ---------- Power-ups ----------
function spawnPickup() {
  const roll = Math.random();
  const kind = roll < 0.42 ? 'chispa' : roll < 0.72 ? 'escudo' : 'plasma';
  pickups.push({
    x: cam.x + 16 + Math.random() * (W - 32),
    y: cam.y + 24 + Math.random() * (H - 44),
    t: 0, life: 9, kind,
  });
}
function takePickup(pk) {
  if (pk.kind === 'chispa') {
    if (player.hearts < 3) player.hearts++;
    else score += 250;
    burst(pk.x, pk.y, 10, ['#ffcd75', '#f4f4f4']);
  } else if (pk.kind === 'escudo') {
    if (player.shield) score += 300;
    player.shield = true;
    burst(pk.x, pk.y, 10, ['#73eff7', '#f4f4f4']);
    sfx.shield();
    return;
  } else {
    player.plasmaT = Math.min(20, player.plasmaT + 10);
    burst(pk.x, pk.y, 10, ['#73eff7', '#3b5dc9']);
  }
  sfx.pickup();
}

// ---------- Mini-plasmoides (empujan, no hieren) ----------
let projSeq = 0;
function fireProj() {
  let near = null, nd = 170;
  for (const e of enemies) {
    const d = Math.hypot(e.x - player.x, e.y - player.y);
    if (d < nd) { nd = d; near = e; }
  }
  if (!near) return;
  const ang = Math.atan2(near.y - player.y, near.x - player.x);
  projs.push({
    id: projSeq++,
    x: player.x, y: player.y,
    vx: Math.cos(ang) * 150, vy: Math.sin(ang) * 150,
    life: 1.2,
  });
  sfx.pew();
}
function updateProjs(dt) {
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.life -= dt;
    addParticle(p.x, p.y, 0, 0, 0.25, '#73eff7');
    if (p.life <= 0) { projs.splice(i, 1); continue; }
    for (const e of enemies) {
      if (e.lastProj === p.id) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.cfg.r + 4) {
        e.lastProj = p.id;
        const ang = Math.atan2(e.y - p.y, e.x - p.x);
        e.kvx += Math.cos(ang) * 220;
        e.kvy += Math.sin(ang) * 220;
        burst(e.x, e.y, 5, ['#73eff7', '#f4f4f4']);
      }
    }
  }
}

// ---------- Flujo del juego ----------
function startGame() {
  level = 1; levelT = 0; totalT = 0; score = 0;
  makeBackground();
  player = { x: WORLD_W / 2, y: WORLD_H / 2, hearts: 3, inv: 0, shield: false, plasmaT: 0, fireT: 0 };
  enemies = []; particles = []; pickups = []; projs = [];
  spawnT = 0; pickupT = 6;
  state = 'play';
  setMusic(levelDef(1).music);
  sfx.start();
}

function nextLevel() {
  level++; levelT = 0; transT = 0;
  enemies = []; pickups = []; projs = [];
  score += 500;
  state = 'levelup';
  makeBackground();
  player.x = Math.max(8, Math.min(WORLD_W - 8, player.x));
  player.y = Math.max(8, Math.min(WORLD_H - 8, player.y));
  setMusic(levelDef(level).music);
  sfx.levelup();
  burst(player.x, player.y, 24, ['#73eff7', '#f4f4f4', '#ffcd75']);
}

function startWin() {
  level = 16; winT = 0;
  enemies = []; pickups = []; projs = [];
  score += 2000;
  state = 'win';
  makeBackground();
  player.x = WORLD_W / 2;
  player.y = WORLD_H - 40;
  setMusic('heaven');
  sfx.win();
  saveRecord();
}

function gameOver() {
  state = 'over'; overT = 0;
  setMusic(null);
  sfx.over();
  burst(player.x, player.y, 40, ['#73eff7', '#3b5dc9', '#f4f4f4']);
  saveRecord();
}

function saveRecord() {
  if (score > best) {
    best = Math.floor(score); bestLv = level;
    localStorage.setItem('plasmoide_best', String(best));
    localStorage.setItem('plasmoide_bestlv', String(bestLv));
  }
}

function resetToTitle() {
  state = 'title';
  level = 1;
  makeBackground();
  setMusic('title');
}

function hitPlayer() {
  if (player.shield) {
    player.shield = false;
    player.inv = 1.0;
    sfx.shield();
    burst(player.x, player.y, 20, ['#73eff7', '#f4f4f4']);
    for (const e of enemies) { // onda expansiva: empuja a todos los cercanos
      const d = Math.hypot(e.x - player.x, e.y - player.y);
      if (d < 60 && d > 0.1) {
        const ang = Math.atan2(e.y - player.y, e.x - player.x);
        e.kvx += Math.cos(ang) * 300;
        e.kvy += Math.sin(ang) * 300;
      }
    }
    return;
  }
  player.hearts--;
  player.inv = 1.8;
  shakeT = 0.35; flashT = 0.25;
  sfx.hit();
  burst(player.x, player.y, 16, ['#b13e53', '#f4f4f4', '#73eff7']);
  if (player.hearts <= 0) gameOver();
}

// ---------- Actualizacion ----------
function update(dt) {
  gTime += dt;
  if (shakeT > 0) shakeT -= dt;
  if (flashT > 0) flashT -= dt;

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.97; p.vy *= 0.97;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (state === 'title') { updateCam(); return; }
  if (state === 'intro') { introT += dt; return; }
  if (state === 'over') { overT += dt; updateCam(); return; }

  if (state === 'win') {
    winT += dt;
    player.y -= 8 * dt; // asciende
    player.x += Math.sin(winT * 1.5) * 6 * dt;
    if (player.y < 30) player.y = 30;
    trail();
    ambient(dt);
    updateCam();
    return;
  }

  if (state === 'levelup') {
    transT += dt;
    movePlayer(dt);
    trail();
    ambient(dt);
    updateCam();
    if (transT > 2.2) state = 'play';
    return;
  }

  // --- jugando ---
  totalT += dt; levelT += dt;
  score += dt * 10;

  movePlayer(dt);
  trail();
  ambient(dt);
  updateCam();

  if (levelT >= levelTime(level)) {
    if (level >= LAST_LEVEL) startWin();
    else nextLevel();
    return;
  }

  // dificultad creciente: mas enemigos, mas seguido
  spawnT -= dt;
  const maxEnemies = Math.min(60, 6 + level * 2 + Math.floor(levelT / 6) * 2);
  const interval = Math.max(0.35, 2.0 - level * 0.09 - levelT * 0.02);
  if (spawnT <= 0 && enemies.length < maxEnemies) {
    spawnEnemy();
    spawnT = interval;
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    updateEnemy(e, dt);
    if (e.dead) { enemies.splice(i, 1); continue; }
    if (player.inv <= 0) {
      const d = Math.hypot(e.x - player.x, e.y - player.y);
      if (d < 4 + e.cfg.r) hitPlayer();
    }
  }

  // mini-plasmoides automaticos
  if (player.plasmaT > 0) {
    player.plasmaT -= dt;
    player.fireT -= dt;
    if (player.fireT <= 0) { fireProj(); player.fireT = 0.5; }
  }
  updateProjs(dt);

  // power-ups
  pickupT -= dt;
  if (pickupT <= 0) {
    pickupT = 7.5 + Math.random() * 4;
    spawnPickup();
  }
  for (let i = pickups.length - 1; i >= 0; i--) {
    const pk = pickups[i];
    pk.t += dt; pk.life -= dt;
    if (pk.life <= 0) { pickups.splice(i, 1); continue; }
    if (Math.hypot(pk.x - player.x, pk.y - player.y) < 8) {
      takePickup(pk);
      pickups.splice(i, 1);
    }
  }
}

function movePlayer(dt) {
  if (player.inv > 0) player.inv -= dt;
  const dir = inputDir();
  const speed = 80;
  player.x += dir.x * speed * dt;
  player.y += dir.y * speed * dt;
  player.x = Math.max(6, Math.min(WORLD_W - 6, player.x));
  player.y = Math.max(6, Math.min(WORLD_H - 6, player.y));
}

function trail() {
  if (Math.random() < 0.8) {
    addParticle(
      player.x + (Math.random() * 6 - 3), player.y + (Math.random() * 6 - 3),
      Math.random() * 10 - 5, Math.random() * 10 - 5,
      0.3 + Math.random() * 0.3,
      Math.random() < 0.5 ? '#73eff7' : '#3b5dc9'
    );
  }
}

function updateCam() {
  cam.x = Math.max(0, Math.min(WORLD_W - W, player.x - W / 2));
  cam.y = Math.max(0, Math.min(WORLD_H - H, player.y - H / 2));
  if (WORLD_W <= W) cam.x = (WORLD_W - W) / 2;
  if (WORLD_H <= H) cam.y = (WORLD_H - H) / 2;
}

// ---------- Dibujo ----------
function drawPlasmoid(x, y, big) {
  const pulse = 1 + 0.18 * Math.sin(gTime * 7);
  const r = big ? 8 : 5;
  if (player.inv > 0 && state === 'play' && ((gTime * 12) | 0) % 2 === 0) return;
  ctx.globalAlpha = 0.25;
  fillCircle(x, y, (r + 3) * pulse, '#3b5dc9');
  ctx.globalAlpha = 0.6;
  fillCircle(x, y, r * pulse, '#3b5dc9');
  ctx.globalAlpha = 1;
  fillCircle(x, y, r * 0.7, '#73eff7');
  fillCircle(x, y, r * 0.38, '#f4f4f4');
  for (let i = 0; i < 3; i++) {
    const a = gTime * 3 + i * (Math.PI * 2 / 3);
    ctx.fillStyle = '#73eff7';
    ctx.fillRect(Math.round(x + Math.cos(a) * (r + 2)), Math.round(y + Math.sin(a) * (r + 2) * 0.7), 1, 1);
  }
  if (player.shield && (state === 'play' || state === 'levelup')) {
    ctx.fillStyle = '#73eff7';
    const sr = r + 5 + Math.sin(gTime * 5);
    for (let a = 0; a < Math.PI * 2; a += 0.35) {
      ctx.fillRect(Math.round(x + Math.cos(a + gTime) * sr), Math.round(y + Math.sin(a + gTime) * sr), 1, 1);
    }
  }
}

function drawPickup(pk) {
  if (pk.life < 3 && ((pk.t * 8) | 0) % 2 === 0) return;
  const bob = Math.sin(pk.t * 5) * 2;
  if (pk.kind === 'chispa') drawMap(STAR, pk.x - 3, pk.y - 2 + bob);
  else if (pk.kind === 'escudo') drawMap(SHIELD_ICON, pk.x - 4, pk.y - 4 + bob);
  else {
    ctx.globalAlpha = 0.5;
    fillCircle(pk.x, pk.y + bob, 4, '#3b5dc9');
    ctx.globalAlpha = 1;
    fillCircle(pk.x, pk.y + bob, 2.5, '#73eff7');
    fillCircle(pk.x, pk.y + bob, 1, '#f4f4f4');
  }
}

function drawHUD() {
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = i < player.hearts ? 1 : 0.25;
    drawMap(HEART, 4 + i * 9, 4);
  }
  ctx.globalAlpha = 1;
  if (player.shield) drawMap(SHIELD_ICON, 4, 12);
  if (player.plasmaT > 0) {
    fillCircle(17, 16, 2.5, '#73eff7');
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(22, 14, 22, 4);
    ctx.fillStyle = '#73eff7'; ctx.fillRect(23, 15, Math.round(20 * Math.min(1, player.plasmaT / 10)), 2);
  }
  const pts = 'PTS ' + String(Math.floor(score)).padStart(5, '0');
  drawText(pts, W - textW(pts) - 4, 4, '#f4f4f4');
  // altavoz
  ctx.fillStyle = audioOn ? '#94a1b2' : '#566073';
  ctx.fillRect(W - 11, 15, 2, 4);
  ctx.fillRect(W - 9, 13, 2, 8);
  if (!audioOn) {
    ctx.fillStyle = '#b13e53';
    ctx.fillRect(W - 6, 14, 1, 1); ctx.fillRect(W - 5, 15, 1, 1); ctx.fillRect(W - 4, 16, 1, 1);
    ctx.fillRect(W - 4, 14, 1, 1); ctx.fillRect(W - 6, 16, 1, 1);
  }
  const lvTxt = 'NIVEL ' + level + ' - ' + levelDef(level).name;
  drawTextC(lvTxt, W / 2, 4, '#ffcd75');
  const bw = 60;
  ctx.fillStyle = '#1a1c2c';
  ctx.fillRect(W / 2 - bw / 2 - 1, 11, bw + 2, 5);
  ctx.fillStyle = '#73eff7';
  ctx.fillRect(W / 2 - bw / 2, 12, Math.floor(bw * Math.min(1, levelT / levelTime(level))), 3);
}

function drawJoystick() {
  if (!joy.active) return;
  ctx.globalAlpha = 0.35;
  fillCircle(joy.ox, joy.oy, 16, '#f4f4f4');
  ctx.globalAlpha = 0.6;
  fillCircle(joy.ox + joy.dx, joy.oy + joy.dy, 7, '#73eff7');
  ctx.globalAlpha = 1;
}

function scanlines() {
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
}

const INTRO_LINES = [
  'EL PLASMOIDE ES UN SER DE OTRA DIMENSION',
  'SU UNICA MISION: EXPLORAR TODOS LOS MUNDOS',
  'PERO NADIE DEBE TOCARLO...',
  'SOBREVIVE Y DESCIENDE HASTA EL FINAL',
];

function drawWorld() {
  ctx.save();
  let sx = 0, sy = 0;
  if (shakeT > 0) { sx = (Math.random() * 4 - 2) | 0; sy = (Math.random() * 4 - 2) | 0; }
  ctx.translate(-Math.round(cam.x) + sx, -Math.round(cam.y) + sy);
  if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0);
  for (const pk of pickups) drawPickup(pk);
  enemies.slice().sort((a, b) => a.y - b.y).forEach(drawEnemy);
  for (const p of projs) {
    ctx.globalAlpha = 0.6;
    fillCircle(p.x, p.y, 3, '#3b5dc9');
    ctx.globalAlpha = 1;
    fillCircle(p.x, p.y, 1.5, '#73eff7');
  }
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
  }
  ctx.globalAlpha = 1;
  if (state !== 'over') drawPlasmoid(player.x, player.y, false);
  ctx.restore();
}

function draw() {
  ctx.fillStyle = '#1a1c2c';
  ctx.fillRect(0, 0, W, H);

  if (state === 'title') {
    if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0);
    ctx.fillStyle = 'rgba(26,28,44,0.75)';
    ctx.fillRect(0, 0, W, H);
    const py = H / 2 - 36 + Math.sin(gTime * 2) * 4;
    const sv = player.inv; player.inv = 0;
    drawPlasmoid(W / 2, py, true);
    player.inv = sv;
    drawTextC('PLASMOIDE', W / 2, H / 2 - 8, '#73eff7', 3);
    drawTextC('UN VIAJERO ENTRE DIMENSIONES', W / 2, H / 2 + 14, '#f4f4f4');
    if (((gTime * 2) | 0) % 2 === 0)
      drawTextC('TOCA PARA EMPEZAR', W / 2, H / 2 + 30, '#ffcd75', 2);
    drawTextC('DESLIZA EL DEDO PARA MOVERTE', W / 2, H / 2 + 50, '#94a1b2');
    if (completed)
      drawTextC('+ JUEGO COMPLETADO +', W / 2, H - 24, '#ffcd75');
    if (best > 0)
      drawTextC('RECORD: ' + best + ' PTS - NIVEL ' + bestLv, W / 2, H - 14, '#73eff7');
  } else if (state === 'intro') {
    const shown = Math.min(INTRO_LINES.length, 1 + Math.floor(introT / 1.6));
    for (let i = 0; i < shown; i++) {
      const a = Math.min(1, (introT - i * 1.6) / 0.8);
      ctx.globalAlpha = a;
      drawTextC(INTRO_LINES[i], W / 2, H / 2 - 30 + i * 14, i === 2 ? '#b13e53' : '#f4f4f4');
    }
    ctx.globalAlpha = 1;
    if (introT > 0.6 && ((gTime * 2) | 0) % 2 === 0)
      drawTextC('TOCA PARA COMENZAR', W / 2, H - 24, '#ffcd75');
  } else {
    drawWorld();

    if (state === 'play' || state === 'levelup') {
      drawHUD();
      drawJoystick();
    }

    if (flashT > 0) {
      ctx.fillStyle = 'rgba(177,62,83,' + (flashT * 1.4) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    if (state === 'levelup') {
      ctx.fillStyle = 'rgba(26,28,44,0.65)';
      ctx.fillRect(0, H / 2 - 24, W, 48);
      const def = levelDef(level);
      drawTextC('NIVEL ' + level, W / 2, H / 2 - 16, '#ffcd75', 2);
      drawTextC(def.name, W / 2, H / 2, '#73eff7', 2);
      if (level === 7) drawTextC('COMIENZA EL DESCENSO...', W / 2, H / 2 + 16, '#b13e53');
      if (level === 15) drawTextC('EL FONDO DEL ABISMO', W / 2, H / 2 + 16, '#73eff7');
    }

    if (state === 'win') {
      const msgs = [
        [1.5, 'EL PLASMOIDE CRUZO EL INFIERNO Y EL HIELO'],
        [3.5, 'Y AL FIN ENCONTRO LA LUZ'],
        [5.5, 'SU VIAJE ENTRE DIMENSIONES CONTINUA...'],
      ];
      for (const [tt, msg] of msgs) {
        if (winT > tt) {
          ctx.globalAlpha = Math.min(1, (winT - tt) / 0.8);
          drawTextC(msg, W / 2, 24 + msgs.findIndex(m => m[1] === msg) * 14, '#29366f');
        }
      }
      ctx.globalAlpha = 1;
      if (winT > 8) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(0, H / 2 - 26, W, 62);
        drawTextC('FIN', W / 2, H / 2 - 18, '#29366f', 3);
        drawTextC('PUNTOS: ' + Math.floor(score), W / 2, H / 2 + 4, '#29366f');
        drawTextC('RECORD: ' + best, W / 2, H / 2 + 16, '#3b5dc9');
        if (winT > 9 && ((gTime * 2) | 0) % 2 === 0)
          drawTextC('TOCA PARA VOLVER', W / 2, H / 2 + 28, '#b13e53');
      }
    }

    if (state === 'over') {
      ctx.fillStyle = 'rgba(26,28,44,0.8)';
      ctx.fillRect(0, 0, W, H);
      drawTextC('FIN DEL VIAJE', W / 2, H / 2 - 34, '#b13e53', 2);
      drawTextC('NIVEL ' + level + ' - ' + levelDef(level).name, W / 2, H / 2 - 14, '#f4f4f4');
      drawTextC('PUNTOS: ' + Math.floor(score), W / 2, H / 2 - 2, '#ffcd75');
      drawTextC('TIEMPO: ' + Math.floor(totalT) + ' SEG', W / 2, H / 2 + 10, '#94a1b2');
      drawTextC('RECORD: ' + best, W / 2, H / 2 + 22, '#73eff7');
      if (overT > 0.8 && ((gTime * 2) | 0) % 2 === 0)
        drawTextC('TOCA PARA CONTINUAR', W / 2, H / 2 + 40, '#f4f4f4');
    }
  }

  scanlines();
}

// ---------- Bucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

document.addEventListener('visibilitychange', () => {
  last = performance.now();
  if (actx) { document.hidden ? actx.suspend() : (audioOn && actx.resume()); }
});

// guardar "juego completado" al volver del cielo
const _origReset = resetToTitle;
resetToTitle = function () {
  if (state === 'win') { completed = true; localStorage.setItem('plasmoide_done', '1'); }
  _origReset();
};

// utilidades de depuracion (no afectan el juego normal)
window.__plasmoide = {
  jump: (n) => { level = Math.max(1, Math.min(16, n)) - 1; if (level >= 15) startWin(); else nextLevel(); },
  get: () => ({ state, level, hearts: player.hearts, x: player.x | 0, y: player.y | 0,
    cam: [cam.x | 0, cam.y | 0], enemies: enemies.length, joy: joy.active, shield: player.shield }),
};

resize();
player.x = WORLD_W / 2; player.y = WORLD_H / 2;
updateCam();
requestAnimationFrame(loop);

})();
