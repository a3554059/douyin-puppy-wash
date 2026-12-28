// 搓泥小狗 V5 完整宠物SPA版核心引擎：
// 1. 4步亲手洗护循环：挑香氛海绵搓泥 -> 3D花洒冲泡 -> 3D暖风吹干 -> 3D气垫梳顺毛抛光
// 2. 3款沐浴露香氛（樱花奶泡 / 蜜桃甜香 / 海盐薄荷）：气泡颜色 + 专属花瓣/微光粒子 + 通关香氛称号
// 3. 限时极速挑战计时器（首次触碰起表，冲25秒拿SSS极速大师 + 云存档个人最佳秒数）
// 4. 4只3D小狗各自专属互动（泥球 / 苍耳球 / 怕痒肚皮 / SSR隐藏皇冠斑点狗）+ 换装同步对比照 + 摸头杀
import { DESIGN_W, DESIGN_H } from './safe-layout.js';

export const SPRITE_SIZE = 540;
const TRACK_SIZE = 64;
const SCRUB_DONE_RATIO = 0.82;
const RINSE_DONE_RATIO = 0.82;
const DRY_DONE_RATIO = 0.82;

export const SCENTS = [
  {
    id: 'sakura',
    name: '樱花奶泡',
    shortName: '樱花',
    dot: '#ff9ec0',
    bubbleMid: 'rgba(255, 240, 246, 0.88)',
    bubbleRim: 'rgba(255, 192, 218, 0.72)',
    bubbleEdge: 'rgba(242, 165, 196, 0.14)',
    sparkle: '#ffb7d5',
    petal: true,
    adverb: '樱花香香',
  },
  {
    id: 'peach',
    name: '蜜桃甜香',
    shortName: '蜜桃',
    dot: '#ffad73',
    bubbleMid: 'rgba(255, 246, 234, 0.88)',
    bubbleRim: 'rgba(255, 206, 164, 0.74)',
    bubbleEdge: 'rgba(242, 180, 128, 0.14)',
    sparkle: '#ffd384',
    petal: false,
    adverb: '蜜桃甜甜',
  },
  {
    id: 'mint',
    name: '海盐薄荷',
    shortName: '海盐',
    dot: '#73d4e8',
    bubbleMid: 'rgba(240, 252, 255, 0.88)',
    bubbleRim: 'rgba(182, 230, 248, 0.74)',
    bubbleEdge: 'rgba(145, 212, 238, 0.14)',
    sparkle: '#a2ecff',
    petal: false,
    adverb: '海盐清爽',
  },
];

export const PUPPIES = [
  {
    id: 'shiba',
    name: '奶糖',
    breed: '小柴犬',
    story: '刚在公园泥坑打完滚',
    isSSR: false,
    src: 'assets/puppy-shiba.png',
    muddySrc: 'assets/puppy-shiba-muddy.png',
    tag: '泥坑小柴变回小甜豆',
    accent: '#e88b3a',
    furColor: '#d9984e',
    eyes: [{ x: 0.375, y: 0.365, r: 0.068 }, { x: 0.625, y: 0.365, r: 0.068 }],
    headTop: { x: 0.50, y: 0.21 },
    tickleZone: null,
    clumpKind: 'mud',
    clumpPositions: [{ u: 0.33, v: 0.67 }, { u: 0.64, v: 0.72 }],
    hookStroke: [{ u: 0.60, v: 0.50 }, { u: 0.65, v: 0.44 }, { u: 0.56, v: 0.56 }],
    eggs: [
      { id: 'black_ear', x: 0.695, y: 0.165, r: 0.125, title: '发现彩蛋：天生一只黑耳朵' },
      { id: 'heart_chest', x: 0.500, y: 0.655, r: 0.120, title: '发现彩蛋：胸口藏了小白心' },
    ],
  },
  {
    id: 'bichon',
    name: '棉花糖',
    breed: '小比熊',
    story: '偷钻花坛沾满小苍耳',
    isSSR: false,
    src: 'assets/puppy-bichon.png',
    muddySrc: 'assets/puppy-bichon-muddy.png',
    tag: '苍耳泥球变回白棉花糖',
    accent: '#4da892',
    furColor: '#e6dfd4',
    eyes: [{ x: 0.405, y: 0.440, r: 0.065 }, { x: 0.595, y: 0.440, r: 0.065 }],
    headTop: { x: 0.50, y: 0.27 },
    tickleZone: null,
    clumpKind: 'burr',
    clumpPositions: [{ u: 0.26, v: 0.42 }, { u: 0.74, v: 0.45 }, { u: 0.37, v: 0.70 }, { u: 0.62, v: 0.68 }],
    hookStroke: null,
    eggs: [
      { id: 'duck_head', x: 0.515, y: 0.145, r: 0.125, title: '发现彩蛋：头顶藏着小黄鸭' },
      { id: 'pink_paw', x: 0.285, y: 0.815, r: 0.115, title: '发现彩蛋：洗出软糯小肉垫' },
    ],
  },
  {
    id: 'corgi',
    name: '旺财',
    breed: '小柯基',
    story: '踩水坑·肚皮超怕痒',
    isSSR: false,
    src: 'assets/puppy-corgi.png',
    muddySrc: 'assets/puppy-corgi-muddy.png',
    tag: '超怕痒的红领结绅士基',
    accent: '#d96348',
    furColor: '#d98842',
    eyes: [{ x: 0.405, y: 0.402, r: 0.065 }, { x: 0.598, y: 0.402, r: 0.065 }],
    headTop: { x: 0.50, y: 0.23 },
    tickleZone: { x: 0.50, y: 0.78, r: 0.14 },
    clumpKind: 'mud',
    clumpPositions: [{ u: 0.24, v: 0.22 }, { u: 0.74, v: 0.24 }, { u: 0.50, v: 0.77 }],
    hookStroke: null,
    eggs: [
      { id: 'red_bow', x: 0.500, y: 0.635, r: 0.125, title: '发现彩蛋：居然戴着红领结' },
      { id: 'big_ear', x: 0.255, y: 0.215, r: 0.130, title: '发现彩蛋：超大雷达招风耳' },
    ],
  },
  {
    id: 'spotted',
    name: '星宝',
    breed: 'SSR斑点',
    story: '隐藏款·落难皇冠小王子',
    isSSR: true,
    src: 'assets/puppy-spotted.png',
    muddySrc: 'assets/puppy-spotted-muddy.png',
    tag: 'SSR 隐藏款皇冠小王子',
    accent: '#c9932c',
    furColor: '#ded7cd',
    eyes: [{ x: 0.405, y: 0.422, r: 0.065 }, { x: 0.595, y: 0.422, r: 0.065 }],
    headTop: { x: 0.44, y: 0.22 },
    tickleZone: { x: 0.50, y: 0.74, r: 0.12 },
    clumpKind: 'mud',
    clumpPositions: [{ u: 0.25, v: 0.36 }, { u: 0.75, v: 0.38 }, { u: 0.50, v: 0.68 }],
    hookStroke: null,
    eggs: [
      { id: 'star_crown', x: 0.590, y: 0.150, r: 0.125, title: 'SSR彩蛋：金色星星小皇冠' },
      { id: 'natural_spot', x: 0.240, y: 0.380, r: 0.120, title: '天然巧克力斑点不是泥哦' },
    ],
  },
];

export const GACHA_COST = 80;

export const SHOP_RANKS = [
  { level: 1, title: '新手洗狗学徒', minXp: 0 },
  { level: 2, title: '泡泡巧手达人', minXp: 50 },
  { level: 3, title: '萌宠SPA主理人', minXp: 130 },
  { level: 4, title: '网红宠物店长', minXp: 240 },
  { level: 5, title: '皇冠洗护宗师', minXp: 400 },
];

export const ACCESSORIES = [
  { id: 'none', label: '原味', rarity: 'N' },
  { id: 'flower', label: '小红花', rarity: 'N' },
  { id: 'shades', label: '酷墨镜', rarity: 'N' },
  { id: 'cap', label: '粉浴帽', rarity: 'N' },
  { id: 'bowtie', label: '蝴蝶结', rarity: 'R' },
  { id: 'berry', label: '草莓夹', rarity: 'SR' },
  { id: 'halo', label: '天使环', rarity: 'SR' },
  { id: 'crown', label: '金皇冠', rarity: 'SSR' },
];

const PET_LINES = [
  '香喷喷！好舒服~',
  '再摸摸我的头嘛！',
  '汪呜~最喜欢你！',
  '尾巴摇成螺旋桨啦！',
  '梳得像丝绸一样顺滑！',
];

const EYE_LINES = ['呜呜，进眼睛啦！', '轻一点嘛，睁不开眼啦~', '哎呀！别往眼睛上怼！'];
const TICKLE_LINES = ['哈哈哈肚皮好痒呀！', '咯咯咯别挠痒痒！'];
const COMB_WORDS = ['顺滑+1', '好舒服~', '毛发光亮!', '软乎乎~', '丝滑满分!', '超蓬松!'];

export const assets = {
  bg: null,
  bgLoaded: false,
  tools: {
    sponge: { img: null, loaded: false, src: 'assets/tool-sponge.png' },
    shower: { img: null, loaded: false, src: 'assets/tool-shower.png' },
    dryer: { img: null, loaded: false, src: 'assets/tool-dryer.png' },
    comb: { img: null, loaded: false, src: 'assets/tool-comb.png' },
  },
  puppies: PUPPIES.map(() => ({ img: null, loaded: false, muddyImg: null, muddyLoaded: false })),
};

export const state = {
  time: 0,
  puppyIndex: 0,
  // 完整 4 步宠物 SPA 循环：scrub(香氛搓泥+挖宝+FEVER) -> rinse(3D花洒) -> shaking(互动甩水) -> dry(3D吹干) -> comb(3D梳毛) -> celebrate
  phase: 'scrub',
  phaseTime: 0,
  stepPercent: 0,
  overallPercent: 0,
  hasTouched: false,
  // 香味选择
  scentId: 'sakura',
  scentBurstTimer: 0,
  // 极速计时器
  timerRunning: false,
  elapsedSec: 0,
  durationSec: 0,
  bestSec: 0,
  isNewRecord: false,
  muted: false,
  // 上头成瘾循环：金爪币 + 店长段位 + 盲盒扭蛋 + FEVER 超级爆发
  coins: 0,
  runCoins: 0,
  xp: 0,
  ownedAccessories: ['none', 'flower', 'shades', 'cap'],
  feverMeter: 0,
  feverTimer: 0,
  shakeBonusClaimed: false,
  gachaReveal: null,
  showPolaroid: false,
  polaroidPop: 0,
  treatCount: 0,
  // 评级与连击
  eyeHitCount: 0,
  eyeSquintTimer: 0,
  eyeCooldown: 0,
  tickleCooldown: 0,
  comboHeat: 0,
  reactionText: '',
  reactionTimer: 0,
  reactionGood: false,
  gradeRank: 'SSS',
  gradeStars: 3,
  gradeTitle: '极速金牌SPA大师',
  hintSpot: null,
  // 配饰 & 摸头 & 拍照
  accessory: 'none',
  petCount: 0,
  petBubbleText: '',
  petBubbleTimer: 0,
  photoTakenCount: 0,
  cameraFlash: 0,
  // 活体表情 & 互动小黄鸭 & 阶段横幅
  blissEyeTimer: 0,
  sheenSweep: 0,
  duck: { bounce: 0, squeaks: 0 },
  stageBanner: { text: '', sub: '', color: '#2ea279', timer: 0, maxTimer: 1.15 },
  // 物理动画
  squish: 0,
  squishVel: 0,
  windPush: 0,
  happyTimer: 0,
  shakeAngle: 0,
  earWiggle: 0,
  fluffGlow: 0,
  // 指针
  pointerDown: false,
  pointerX: 360,
  pointerY: 780,
  prevSpriteU: null,
  prevSpriteV: null,
  toolTilt: 0,
  lastVibeAt: 0,
  lastProgressCheckAt: 0,
  // 彩蛋 / 障碍 / 泥里盲盒宝物 / 炸毛簇
  foundEggs: {},
  toastText: '',
  toastTimer: 0,
  debris: [],
  clumps: [],
  treasures: [],
  tufts: [],
  // 粒子
  foam: [],
  combTrail: [],
  flyingCoins: [],
  flyingTreats: [],
  slidingBubbles: [],
  waterRipples: [],
  steamPuffs: [],
  confetti: [],
  petals: [],
  ambientBubbles: [],
  droplets: [],
  windStreaks: [],
  sparkles: [],
  hearts: [],
  popTexts: [],
  // 存档进度
  washedCount: 0,
  unlockedIds: [],
  stageRect: { x: 119, y: 592, size: 470 },
};

let mudCanvas = null, mudCtx = null;
let foamCanvas = null, foamCtx = null;
let wetCanvas = null, wetCtx = null;
let sheenCanvas = null, sheenCtx = null;
let mudTrack = null, mudTrackCtx = null;
let foamTrack = null, foamTrackCtx = null;
let wetTrack = null, wetTrackCtx = null;
let cleanSmall = null, cleanSmallCtx = null;
let muddySmall = null, muddySmallCtx = null;
let beforeSnapCanvas = null, beforeSnapCtx = null;

let totalMudPixels = 1;
let totalFoamPixels = 1;
let totalWetPixels = 1;
let mudInitializedFor = -1;
let feedHookAppliedOnce = false;

function ensureOffscreens() {
  if (!mudCanvas) {
    mudCanvas = document.createElement('canvas'); mudCanvas.width = SPRITE_SIZE; mudCanvas.height = SPRITE_SIZE; mudCtx = mudCanvas.getContext('2d');
    foamCanvas = document.createElement('canvas'); foamCanvas.width = SPRITE_SIZE; foamCanvas.height = SPRITE_SIZE; foamCtx = foamCanvas.getContext('2d');
    wetCanvas = document.createElement('canvas'); wetCanvas.width = SPRITE_SIZE; wetCanvas.height = SPRITE_SIZE; wetCtx = wetCanvas.getContext('2d');
    sheenCanvas = document.createElement('canvas'); sheenCanvas.width = SPRITE_SIZE; sheenCanvas.height = SPRITE_SIZE; sheenCtx = sheenCanvas.getContext('2d');

    mudTrack = document.createElement('canvas'); mudTrack.width = TRACK_SIZE; mudTrack.height = TRACK_SIZE; mudTrackCtx = mudTrack.getContext('2d', { willReadFrequently: true });
    foamTrack = document.createElement('canvas'); foamTrack.width = TRACK_SIZE; foamTrack.height = TRACK_SIZE; foamTrackCtx = foamTrack.getContext('2d', { willReadFrequently: true });
    wetTrack = document.createElement('canvas'); wetTrack.width = TRACK_SIZE; wetTrack.height = TRACK_SIZE; wetTrackCtx = wetTrack.getContext('2d', { willReadFrequently: true });

    cleanSmall = document.createElement('canvas'); cleanSmall.width = TRACK_SIZE; cleanSmall.height = TRACK_SIZE; cleanSmallCtx = cleanSmall.getContext('2d', { willReadFrequently: true });
    muddySmall = document.createElement('canvas'); muddySmall.width = TRACK_SIZE; muddySmall.height = TRACK_SIZE; muddySmallCtx = muddySmall.getContext('2d', { willReadFrequently: true });

    beforeSnapCanvas = document.createElement('canvas'); beforeSnapCanvas.width = 180; beforeSnapCanvas.height = 180; beforeSnapCtx = beforeSnapCanvas.getContext('2d');
  }
}

export function getCurrentScent() {
  return SCENTS.find((s) => s.id === state.scentId) || SCENTS[0];
}

export function setScent(scentId, app) {
  const s = SCENTS.find((x) => x.id === scentId);
  if (!s) return;
  state.scentId = s.id;
  state.scentBurstTimer = 0.72;
  state.toastText = `已换上「${s.name}」沐浴露！`;
  state.toastTimer = 2.0;
  playScentSpritz();
  const rect = state.stageRect;
  const cx = rect.x + rect.size * 0.5, cy = rect.y + rect.size * 0.45;
  spawnSparkleBurst(cx, cy, 12, s.sparkle);
  if (s.id === 'sakura') {
    for (let i = 0; i < 6; i++) spawnPetal(cx + (Math.random() - 0.5) * 140, cy + (Math.random() - 0.5) * 80, '#ffa8c8');
  } else if (s.id === 'peach') {
    spawnHearts(cx, cy, 4, '#ff9e66');
  } else {
    spawnFoamBurst(cx, cy, 8);
  }
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

export function isSSRUnlocked() {
  return state.washedCount >= 2 || state.unlockedIds.includes('spotted') || state.unlockedIds.length >= 2;
}

// ---------- Web Audio 4 种工具专属 ASMR + 小黄鸭嘎嘎 + 快门音效 ----------
let audioCtx = null;
let noiseBuffer = null;
let lastToolAudioAt = 0;

function ensureAudio() {
  if (state.muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { audioCtx = new AC(); } catch (_) { return null; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  if (!noiseBuffer && audioCtx) {
    const len = audioCtx.sampleRate * 1.0;
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  return audioCtx;
}

export function stopAllAudio() {
  if (audioCtx && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
}

export function toggleMute() {
  state.muted = !state.muted;
  if (state.muted) stopAllAudio();
  else ensureAudio();
}

function playFilteredBurst(freq, q, peak, dur, minGap) {
  const now = performance.now();
  if (now - lastToolAudioAt < minGap) return;
  lastToolAudioAt = now;
  const ac = ensureAudio();
  if (!ac || !noiseBuffer) return;
  try {
    const src = ac.createBufferSource(); src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = q;
    const gain = ac.createGain(); const t = ac.currentTime;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
    src.start(t, Math.random() * 0.5, dur + 0.02);
  } catch (_) {}
}

export function playScrubSound(hit) {
  const pitchLift = Math.min(280, state.comboHeat * 200);
  playFilteredBurst((hit ? 700 : 1220) + pitchLift + Math.random() * 260, 1.6, hit ? 0.085 : 0.034, 0.095, 78);
}

export function playWaterSpraySound() {
  playFilteredBurst(1880 + Math.random() * 340, 0.72, 0.072, 0.13, 92);
}

export function playDryerWindSound() {
  playFilteredBurst(350 + Math.random() * 80, 1.15, 0.082, 0.14, 96);
}

export function playCombBrushSound() {
  playFilteredBurst(2400 + Math.random() * 500, 2.2, 0.048, 0.09, 85);
}

export function playScentSpritz() {
  const ac = ensureAudio();
  if (!ac || !noiseBuffer) return;
  try {
    const src = ac.createBufferSource(); src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 2600;
    const gain = ac.createGain(); const t = ac.currentTime;
    gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.065, t + 0.02); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
    src.start(t, 0.1, 0.18);
  } catch (_) {}
  playBubblePop(1.35);
}

export function playDuckSqueak() {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator(); const gain = ac.createGain(); const t = ac.currentTime;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, t);
    osc.frequency.exponentialRampToValueAtTime(1420, t + 0.05);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.14);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.095, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.155);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t); osc.stop(t + 0.165);
  } catch (_) {}
}

export function playShutterSound() {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    if (noiseBuffer) {
      const src = ac.createBufferSource(); src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 3200; filter.Q.value = 1.4;
      const gain = ac.createGain(); const t = ac.currentTime;
      gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.11, t + 0.008); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
      src.start(t, 0.2, 0.08);
    }
    playStepChime([880, 1174.66]);
  } catch (_) {}
}

export function playBubblePop(pitchMul = 1) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator(); const gain = ac.createGain(); const t = ac.currentTime;
    osc.type = 'sine';
    const base = (440 + Math.random() * 240) * pitchMul;
    osc.frequency.setValueAtTime(base, t); osc.frequency.exponentialRampToValueAtTime(base * 1.9, t + 0.055);
    gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.055, t + 0.01); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain); gain.connect(ac.destination); osc.start(t); osc.stop(t + 0.07);
  } catch (_) {}
}

export function playWhimperSound() {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator(); const gain = ac.createGain(); const t = ac.currentTime;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, t); osc.frequency.exponentialRampToValueAtTime(420, t + 0.18);
    gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.07, t + 0.02); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain); gain.connect(ac.destination); osc.start(t); osc.stop(t + 0.22);
  } catch (_) {}
}

export function playHappyYip() {
  const ac = ensureAudio();
  if (!ac) return;
  [0, 0.11].forEach((offset, idx) => {
    try {
      const osc = ac.createOscillator(); const gain = ac.createGain(); const t = ac.currentTime + offset;
      osc.type = 'triangle';
      const f0 = idx === 0 ? 520 : 640, f1 = idx === 0 ? 790 : 960;
      osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(f1, t + 0.045); osc.frequency.exponentialRampToValueAtTime(f0 * 0.88, t + 0.09);
      gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.085, t + 0.015); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(gain); gain.connect(ac.destination); osc.start(t); osc.stop(t + 0.105);
    } catch (_) {}
  });
}

export function playStepChime(notes = [587.3, 784.0, 987.8]) {
  const ac = ensureAudio();
  if (!ac) return;
  notes.forEach((freq, i) => {
    try {
      const osc = ac.createOscillator(); const gain = ac.createGain(); const t = ac.currentTime + i * 0.068;
      osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.082, t + 0.015); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain); gain.connect(ac.destination); osc.start(t); osc.stop(t + 0.28);
    } catch (_) {}
  });
}

export function playCoinChime() {
  const ac = ensureAudio();
  if (!ac) return;
  [987.77, 1318.51].forEach((freq, idx) => {
    try {
      const osc = ac.createOscillator(); const gain = ac.createGain(); const t = ac.currentTime + idx * 0.055;
      osc.type = 'sine'; osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.075, t + 0.01); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
      osc.connect(gain); gain.connect(ac.destination); osc.start(t); osc.stop(t + 0.21);
    } catch (_) {}
  });
}

export function playChompSound() {
  const ac = ensureAudio();
  if (!ac || !noiseBuffer) return;
  [0, 0.11].forEach((offset) => {
    try {
      const src = ac.createBufferSource(); src.buffer = noiseBuffer;
      const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1350; filter.Q.value = 1.8;
      const gain = ac.createGain(); const t = ac.currentTime + offset;
      gain.gain.setValueAtTime(0.001, t); gain.gain.linearRampToValueAtTime(0.095, t + 0.012); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
      src.start(t, Math.random() * 0.4, 0.09);
    } catch (_) {}
  });
  playHappyYip();
}

// ---------- 资产预加载 ----------
export function preloadCoreAssets(onReady) {
  ensureOffscreens();
  if (!assets.bg) {
    const bgImg = new Image();
    bgImg.onload = () => { assets.bg = bgImg; assets.bgLoaded = true; if (onReady) onReady(); };
    bgImg.src = 'assets/bg-bath.jpg';
  }
  Object.values(assets.tools).forEach((t) => {
    if (t.img) return;
    const im = new Image();
    im.onload = () => { t.img = im; t.loaded = true; if (onReady) onReady(); };
    im.src = t.src;
  });
  PUPPIES.forEach((p, idx) => {
    const slot = assets.puppies[idx];
    if (!slot.img) {
      const im = new Image();
      im.onload = () => {
        slot.img = im; slot.loaded = true;
        if (idx === state.puppyIndex && slot.muddyLoaded && mudInitializedFor !== idx) {
          buildMudForPuppy(idx, !feedHookAppliedOnce);
        }
        if (onReady) onReady();
      };
      im.src = p.src;
    }
    if (!slot.muddyImg) {
      const mim = new Image();
      mim.onload = () => {
        slot.muddyImg = mim; slot.muddyLoaded = true;
        if (idx === state.puppyIndex && slot.loaded && mudInitializedFor !== idx) {
          buildMudForPuppy(idx, !feedHookAppliedOnce);
        }
        if (onReady) onReady();
      };
      mim.src = p.muddySrc;
    }
  });

  if (state.ambientBubbles.length === 0) {
    for (let i = 0; i < 14; i++) {
      state.ambientBubbles.push({
        x: 60 + Math.random() * (DESIGN_W - 120),
        y: 180 + Math.random() * (DESIGN_H - 360),
        r: 9 + Math.random() * 17,
        vy: 14 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.26,
      });
    }
  }
}

export function getCurrentPuppy() { return PUPPIES[state.puppyIndex] || PUPPIES[0]; }
export function getBeforeSnapCanvas() { return beforeSnapCanvas; }

function countAlphaPixels(ctx2d, threshold = 48) {
  const d = ctx2d.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  let c = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > threshold) c++;
  return c;
}

function findDensestRemainingSpot(ctx2d, threshold = 42) {
  const d = ctx2d.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  let bestScore = 0, bestX = 0.5, bestY = 0.5;
  for (let gy = 1; gy < 7; gy++) {
    for (let gx = 1; gx < 7; gx++) {
      let score = 0;
      const x0 = gx * 8, y0 = gy * 8;
      for (let y = y0; y < y0 + 8; y++) {
        for (let x = x0; x < x0 + 8; x++) {
          if (d[(y * TRACK_SIZE + x) * 4 + 3] > threshold) score++;
        }
      }
      if (score > bestScore) { bestScore = score; bestX = (x0 + 4) / TRACK_SIZE; bestY = (y0 + 4) / TRACK_SIZE; }
    }
  }
  return bestScore >= 4 ? { u: bestX, v: bestY } : null;
}

// ---------- 香氛定制珍珠 3D 泡泡 ----------
function drawSculptedFoamBubble(ctx2d, cx, cy, r, alpha = 0.92, scentOverride = null) {
  const sc = scentOverride || getCurrentScent();
  ctx2d.save();
  ctx2d.globalAlpha = alpha;
  const g = ctx2d.createRadialGradient(cx - r * 0.30, cy - r * 0.32, r * 0.08, cx, cy, r);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  g.addColorStop(0.56, sc.bubbleMid);
  g.addColorStop(0.84, sc.bubbleRim);
  g.addColorStop(1, sc.bubbleEdge);
  ctx2d.fillStyle = g;
  ctx2d.beginPath(); ctx2d.arc(cx, cy, r, 0, Math.PI * 2); ctx2d.fill();

  ctx2d.strokeStyle = 'rgba(255, 255, 255, 0.68)';
  ctx2d.lineWidth = Math.max(1.2, r * 0.06);
  ctx2d.beginPath(); ctx2d.arc(cx, cy, r * 0.92, 0, Math.PI * 2); ctx2d.stroke();

  ctx2d.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx2d.beginPath(); ctx2d.ellipse(cx - r * 0.34, cy - r * 0.34, r * 0.28, r * 0.14, -0.65, 0, Math.PI * 2); ctx2d.fill();
  ctx2d.restore();
}

function stampLatherOnFoamCanvas(cu, cv, radius, cleanImg) {
  if (!foamCtx || !cleanImg) return;
  foamCtx.save();
  foamCtx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) {
    const ox = (Math.random() - 0.5) * radius * 0.95;
    const oy = (Math.random() - 0.5) * radius * 0.95;
    const r = radius * (0.34 + Math.random() * 0.36);
    drawSculptedFoamBubble(foamCtx, cu + ox, cv + oy, r, 0.84);
  }
  foamCtx.globalCompositeOperation = 'destination-in';
  foamCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
  foamCtx.restore();
}

// ---------- 初始化小狗（第 1 步） ----------
export function buildMudForPuppy(idx, withFeedPreviewHook = false) {
  ensureOffscreens();
  const slot = assets.puppies[idx];
  const cfg = PUPPIES[idx];
  if (!slot || !slot.loaded || !slot.img || !slot.muddyLoaded || !slot.muddyImg) return false;

  mudInitializedFor = idx;
  mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  mudCtx.globalCompositeOperation = 'source-over';
  mudCtx.drawImage(slot.muddyImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);

  foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  wetCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  foamTrackCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
  wetTrackCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);

  cleanSmallCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
  cleanSmallCtx.drawImage(slot.img, 0, 0, TRACK_SIZE, TRACK_SIZE);
  muddySmallCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
  muddySmallCtx.drawImage(slot.muddyImg, 0, 0, TRACK_SIZE, TRACK_SIZE);

  const cData = cleanSmallCtx.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  const mData = muddySmallCtx.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  const tImg = mudTrackCtx.createImageData(TRACK_SIZE, TRACK_SIZE);
  const td = tImg.data;
  let mudCount = 0;
  for (let i = 0; i < cData.length; i += 4) {
    if (cData[i + 3] > 100 && mData[i + 3] > 100) {
      const diff = Math.abs(cData[i] - mData[i]) + Math.abs(cData[i + 1] - mData[i + 1]) + Math.abs(cData[i + 2] - mData[i + 2]);
      if (diff > 58) { td[i] = 120; td[i + 1] = 72; td[i + 2] = 36; td[i + 3] = 255; mudCount++; }
    }
  }
  mudTrackCtx.putImageData(tImg, 0, 0);
  totalMudPixels = Math.max(1, mudCount);

  beforeSnapCtx.clearRect(0, 0, 180, 180);
  beforeSnapCtx.fillStyle = '#fae7d2';
  beforeSnapCtx.fillRect(0, 0, 180, 180);
  beforeSnapCtx.drawImage(slot.muddyImg, 8, 8, 164, 164);

  state.debris = [
    { u: 0.30, v: 0.25, rot: -0.45, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
    { u: 0.67, v: 0.58, rot: 0.55, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
  ];
  state.clumps = (cfg.clumpPositions || []).map((pos) => ({
    u: pos.u, v: pos.v, kind: cfg.clumpKind || 'mud',
    hp: cfg.clumpKind === 'burr' ? 2 : 3, maxHp: cfg.clumpKind === 'burr' ? 2 : 3,
    r: cfg.clumpKind === 'burr' ? 17 : 19, popped: false, wobble: 0,
  }));
  // 每只脏狗泥里随机埋 3 件盲盒宝物（避开眼睛，搓到直接叮当挖出飞金币！）
  const treasurePool = [
    { name: '金骨头', coins: 25 },
    { name: '幸运星扣', coins: 20 },
    { name: '四叶草徽章', coins: 25 },
    { name: '迷你金贝壳', coins: 20 },
    { name: '小钻石扣', coins: 30 },
  ];
  const treasureSpots = [
    { u: 0.28 + Math.random() * 0.08, v: 0.54 + Math.random() * 0.08 },
    { u: 0.64 + Math.random() * 0.08, v: 0.56 + Math.random() * 0.08 },
    { u: 0.44 + Math.random() * 0.12, v: 0.74 + Math.random() * 0.06 },
  ];
  state.treasures = treasureSpots.map((sp, i) => {
    const pick = treasurePool[(idx * 2 + i + Math.floor(Math.random() * 2)) % treasurePool.length];
    return { u: sp.u, v: sp.v, name: pick.name, coins: pick.coins, found: false };
  });
  state.tufts = [];

  if (withFeedPreviewHook && cfg.hookStroke && cfg.hookStroke.length > 0) {
    feedHookAppliedOnce = true;
    mudCtx.save();
    mudCtx.globalCompositeOperation = 'destination-out';
    for (const pt of cfg.hookStroke) {
      const cu = pt.u * SPRITE_SIZE, cv = pt.v * SPRITE_SIZE, r = 44;
      const g = mudCtx.createRadialGradient(cu, cv, r * 0.3, cu, cv, r);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.75, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      mudCtx.fillStyle = g; mudCtx.beginPath(); mudCtx.arc(cu, cv, r, 0, Math.PI * 2); mudCtx.fill();
      stampLatherOnFoamCanvas(cu + 8, cv + 6, 30, slot.img);
    }
    mudCtx.restore();
    mudTrackCtx.save();
    mudTrackCtx.globalCompositeOperation = 'destination-out';
    for (const pt of cfg.hookStroke) {
      mudTrackCtx.fillStyle = 'rgba(0,0,0,1)';
      mudTrackCtx.beginPath(); mudTrackCtx.arc(pt.u * TRACK_SIZE, pt.v * TRACK_SIZE, (38 / SPRITE_SIZE) * TRACK_SIZE, 0, Math.PI * 2); mudTrackCtx.fill();
    }
    mudTrackCtx.restore();
    totalMudPixels = Math.max(1, countAlphaPixels(mudTrackCtx));
  }

  state.phase = 'scrub';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 0;
  state.timerRunning = false;
  state.elapsedSec = 0;
  state.isNewRecord = false;
  state.runCoins = 0;
  state.feverMeter = 0;
  state.feverTimer = 0;
  state.shakeBonusClaimed = false;
  state.showPolaroid = false;
  state.polaroidPop = 0;
  state.gachaReveal = null;
  state.duck.squeaks = 0;
  state.eyeHitCount = 0;
  state.eyeSquintTimer = 0;
  state.eyeCooldown = 0;
  state.tickleCooldown = 0;
  state.comboHeat = 0;
  state.hintSpot = null;
  state.reactionText = '';
  state.reactionTimer = 0;
  state.accessory = 'none';
  state.foundEggs = {};
  state.toastText = cfg.story ? `${cfg.name}：${cfg.story}` : '';
  state.toastTimer = withFeedPreviewHook ? 0 : 2.2;
  state.petBubbleText = '';
  state.petBubbleTimer = 0;
  state.blissEyeTimer = 0;
  state.sheenSweep = 0;
  state.cameraFlash = 0;
  state.stageBanner.timer = 0;
  state.fluffGlow = 0;
  state.windPush = 0;
  state.foam = [];
  state.combTrail = [];
  state.flyingCoins = [];
  state.flyingTreats = [];
  state.slidingBubbles = [];
  state.waterRipples = [];
  state.steamPuffs = [];
  state.confetti = [];
  state.petals = [];
  state.droplets = [];
  state.windStreaks = [];
  state.sparkles = [];
  state.hearts = [];
  state.popTexts = [];
  return true;
}

// ---------- 第 2 步：对应香味色的立体珍珠泡泡 ----------
export function enterRinseStage(app) {
  if (state.phase !== 'scrub') return;
  const slot = assets.puppies[state.puppyIndex];
  const cleanImg = slot && slot.img;

  mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  if (cleanImg) {
    for (let i = 0; i < 86; i++) {
      const fx = 82 + Math.random() * (SPRITE_SIZE - 164);
      const fy = 78 + Math.random() * (SPRITE_SIZE - 148);
      const fr = 15 + Math.random() * 25;
      drawSculptedFoamBubble(foamCtx, fx, fy, fr, 0.88);
    }
    foamCtx.save();
    foamCtx.globalCompositeOperation = 'destination-in';
    foamCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
    const cfg = getCurrentPuppy();
    foamCtx.globalCompositeOperation = 'destination-out';
    for (const eye of cfg.eyes) {
      foamCtx.beginPath(); foamCtx.arc(eye.x * SPRITE_SIZE, eye.y * SPRITE_SIZE, eye.r * SPRITE_SIZE * 1.18, 0, Math.PI * 2); foamCtx.fill();
    }
    foamCtx.beginPath(); foamCtx.arc(0.50 * SPRITE_SIZE, (cfg.eyes[0].y + 0.085) * SPRITE_SIZE, 36, 0, Math.PI * 2); foamCtx.fill();
    foamCtx.restore();

    foamTrackCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
    foamTrackCtx.drawImage(foamCanvas, 0, 0, TRACK_SIZE, TRACK_SIZE);
    totalFoamPixels = Math.max(1, countAlphaPixels(foamTrackCtx, 38));
  }

  state.phase = 'rinse';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 28;
  state.hintSpot = null;
  resetPointerState();
  triggerStageBanner('搓泥完成！', `拿花洒冲走${getCurrentScent().shortName}泡泡`, '#2d96d6', 1.25);
  const r = state.stageRect;
  spawnConfettiBurst(r.x + r.size * 0.5, r.y + r.size * 0.25, 14);
  playStepChime([523.25, 659.25, 783.99]);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

function triggerShakeToDry(app) {
  if (state.phase !== 'rinse') return;
  foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.phase = 'shaking';
  state.phaseTime = 0;
  state.stepPercent = 100;
  state.overallPercent = 56;
  state.hintSpot = null;
  resetPointerState();
  triggerStageBanner('冲泡干净！', '哗啦啦甩干水珠啦', '#2b95d6', 0.95);
  playHappyYip();
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

// ---------- 第 3 步：吹风机暖风吹干 ----------
function enterDryStage(app) {
  const slot = assets.puppies[state.puppyIndex];
  const cleanImg = slot && slot.img;

  wetCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  if (cleanImg) {
    wetCtx.save();
    wetCtx.fillStyle = 'rgba(130, 198, 232, 0.20)';
    wetCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    for (let i = 0; i < 72; i++) {
      const wx = 82 + Math.random() * (SPRITE_SIZE - 164);
      const wy = 75 + Math.random() * (SPRITE_SIZE - 140);
      const wr = 5.5 + Math.random() * 7.5;
      const g = wetCtx.createRadialGradient(wx - wr * 0.25, wy - wr * 0.28, 1, wx, wy, wr);
      g.addColorStop(0, 'rgba(255,255,255,0.98)'); g.addColorStop(0.55, 'rgba(164,228,255,0.80)'); g.addColorStop(1, 'rgba(90,175,226,0.28)');
      wetCtx.fillStyle = g;
      wetCtx.beginPath(); wetCtx.ellipse(wx, wy, wr * 0.78, wr * 1.15, 0, 0, Math.PI * 2); wetCtx.fill();
    }
    wetCtx.globalCompositeOperation = 'destination-in';
    wetCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
    wetCtx.restore();

    wetTrackCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
    wetTrackCtx.drawImage(wetCanvas, 0, 0, TRACK_SIZE, TRACK_SIZE);
    totalWetPixels = Math.max(1, countAlphaPixels(wetTrackCtx, 22));
  }

  state.phase = 'dry';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 56;
  state.hintSpot = null;
  triggerStageBanner('暖风吹干！', '吹走水珠，吹出云朵蓬松毛', '#e67a42', 1.2);
  playStepChime([587.3, 740.0, 880.0]);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

// ---------- 第 4 步：3D 焦糖木柄气垫梳·把炸毛小呆毛梳顺抛光 ----------
function enterCombStage(app) {
  wetCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.phase = 'comb';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 82;
  state.windPush = 0;
  state.hintSpot = null;
  resetPointerState();

  state.tufts = [
    { u: 0.48, v: 0.23, angle: -0.2, smooth: 0, done: false },
    { u: 0.27, v: 0.44, angle: -1.1, smooth: 0, done: false },
    { u: 0.73, v: 0.44, angle: 1.1, smooth: 0, done: false },
    { u: 0.50, v: 0.61, angle: 0.1, smooth: 0, done: false },
    { u: 0.34, v: 0.76, angle: -0.7, smooth: 0, done: false },
    { u: 0.66, v: 0.76, angle: 0.7, smooth: 0, done: false },
  ];

  triggerStageBanner('吹得超蓬松！', '用气垫梳把炸毛一梳到底', '#c97e2c', 1.25);
  const r = state.stageRect;
  spawnConfettiBurst(r.x + r.size * 0.5, r.y + r.size * 0.25, 14);
  playStepChime([659.25, 783.99, 987.77]);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

// ---------- 完成全部 4 步 SPA + 结算悬赏金爪币、店长经验与极速纪录 ----------
function finishAllWash(app) {
  wetCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.tufts = [];
  state.phase = 'celebrate';
  state.phaseTime = 0;
  state.stepPercent = 100;
  state.overallPercent = 100;
  state.timerRunning = false;
  state.durationSec = Math.max(3.0, Math.round(state.elapsedSec * 10) / 10);
  state.fluffGlow = 1;
  state.sheenSweep = 1.0;
  state.blissEyeTimer = 1.8;
  state.feverTimer = 0;
  state.feverMeter = 0;
  state.windPush = 0;
  state.hintSpot = null;
  state.foam = [];
  state.windStreaks = [];
  state.showPolaroid = false;
  state.gachaReveal = null;
  resetPointerState();

  if (state.bestSec <= 0 || state.durationSec < state.bestSec) {
    state.bestSec = state.durationSec;
    state.isNewRecord = true;
  } else {
    state.isNewRecord = false;
  }

  const wasSSRUnlocked = isSSRUnlocked();
  const prevRank = getShopRankInfo().rank.title;
  const curPuppy = getCurrentPuppy();
  state.washedCount += 1;
  if (!state.unlockedIds.includes(curPuppy.id)) state.unlockedIds.push(curPuppy.id);

  let gradeBonus = 70;
  if (state.eyeHitCount === 0 && state.durationSec <= 25) {
    state.gradeRank = 'SSS'; state.gradeStars = 3; state.gradeTitle = '极速金牌SPA大师'; gradeBonus = 110;
  } else if (state.eyeHitCount === 0) {
    state.gradeRank = 'SS'; state.gradeStars = 3; state.gradeTitle = '细心温柔宠狗天使'; gradeBonus = 95;
  } else if (state.durationSec <= 25) {
    state.gradeRank = 'S+'; state.gradeStars = 2; state.gradeTitle = '闪电手速洗狗侠'; gradeBonus = 85;
  } else if (state.eyeHitCount <= 2) {
    state.gradeRank = 'S'; state.gradeStars = 2; state.gradeTitle = '治愈系泡泡洗护师'; gradeBonus = 75;
  } else {
    state.gradeRank = 'A+'; state.gradeStars = 2; state.gradeTitle = '暴力冲眼搓澡战神'; gradeBonus = 65;
  }

  const totalBounty = curPuppy.isSSR ? gradeBonus * 2 : gradeBonus;
  const rect = state.stageRect;
  awardCoins(rect.x + rect.size * 0.5, rect.y + rect.size * 0.38, totalBounty, `完工赏金 +${totalBounty}币!`);

  // 店长经验值成长：每次结算逼近下一级，触发“再洗一只就升级”的上头感！
  state.xp += state.gradeStars === 3 ? 55 : 45;
  const newRank = getShopRankInfo().rank.title;

  if (!wasSSRUnlocked && isSSRUnlocked()) {
    state.petBubbleText = '已解锁隐藏SSR·皇冠星宝！';
    state.petBubbleTimer = 4.2;
  } else if (newRank !== prevRank) {
    state.petBubbleText = `恭喜晋升「${newRank}」！`;
    state.petBubbleTimer = 4.0;
  }

  playStepChime([523.25, 659.25, 783.99, 1046.5]);
  spawnSparkleBurst(rect.x + rect.size * 0.5, rect.y + rect.size * 0.35, 32, getCurrentScent().sparkle);
  spawnConfettiBurst(rect.x + rect.size * 0.5, rect.y + rect.size * 0.25, 28);
  spawnHearts(rect.x + rect.size * 0.5, rect.y + rect.size * 0.26, 8);
  if (app && app.cloud && typeof app.cloud.scheduleSave === 'function') app.cloud.scheduleSave();
}

export function selectPuppy(idx, preserveHasTouched = false) {
  stopAllAudio();
  let nextIdx = ((idx % PUPPIES.length) + PUPPIES.length) % PUPPIES.length;
  if (PUPPIES[nextIdx].isSSR && !isSSRUnlocked()) nextIdx = 0;
  state.puppyIndex = nextIdx;
  mudInitializedFor = -1;
  if (!preserveHasTouched) state.hasTouched = false;
  resetPointerState();
  buildMudForPuppy(state.puppyIndex, false);
}

export function nextPuppy() {
  let target = (state.puppyIndex + 1) % PUPPIES.length;
  if (PUPPIES[target].isSSR && !isSSRUnlocked()) {
    state.toastText = `再洗净 ${Math.max(1, 2 - state.washedCount)} 只即可解锁隐藏SSR星宝！`;
    state.toastTimer = 2.5;
    target = 0;
  }
  selectPuppy(target, true);
}

export function setAccessory(accId) { state.accessory = accId; state.squishVel = 2.0; state.sheenSweep = 1.0; playBubblePop(1.2); }

export function resetPointerState() {
  state.pointerDown = false;
  state.prevSpriteU = null;
  state.prevSpriteV = null;
  state.toolTilt = 0;
}

function checkEyeSplash(u, v) {
  if (state.eyeCooldown > 0) return;
  const cfg = getCurrentPuppy();
  for (const eye of cfg.eyes) {
    const dx = u - eye.x * SPRITE_SIZE, dy = v - eye.y * SPRITE_SIZE;
    const rr = eye.r * SPRITE_SIZE * 0.88;
    if (dx * dx + dy * dy <= rr * rr) {
      state.eyeHitCount += 1;
      state.eyeSquintTimer = 1.05;
      state.eyeCooldown = 2.6;
      state.earWiggle = 1.0;
      state.reactionText = EYE_LINES[(state.eyeHitCount - 1) % EYE_LINES.length];
      state.reactionTimer = 1.75;
      state.reactionGood = false;
      playWhimperSound();
      break;
    }
  }
}

function checkTickleBelly(u, v, px, py) {
  const cfg = getCurrentPuppy();
  if (!cfg.tickleZone || state.tickleCooldown > 0) return;
  const tz = cfg.tickleZone;
  if (Math.hypot(u - tz.x * SPRITE_SIZE, v - tz.y * SPRITE_SIZE) <= tz.r * SPRITE_SIZE) {
    state.tickleCooldown = 3.2;
    state.squishVel = 2.6; state.earWiggle = 1.0; state.happyTimer = 1.2;
    state.reactionText = TICKLE_LINES[Math.floor(Math.random() * TICKLE_LINES.length)];
    state.reactionTimer = 1.65; state.reactionGood = true;
    playHappyYip();
    spawnHearts(px, py - 24, 5);
  }
}

function checkEasterEggs() {
  const cfg = getCurrentPuppy();
  if (!cfg || !cfg.eggs) return;
  const imgData = mudTrackCtx.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  for (const egg of cfg.eggs) {
    if (state.foundEggs[egg.id]) continue;
    const cx = egg.x * TRACK_SIZE, cy = egg.y * TRACK_SIZE, r = egg.r * TRACK_SIZE;
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(TRACK_SIZE - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(TRACK_SIZE - 1, Math.ceil(cy + r));
    let remaining = 0, total = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) {
          total++; if (imgData[(y * TRACK_SIZE + x) * 4 + 3] > 48) remaining++;
        }
      }
    }
    if (total > 0 && remaining / total < 0.28) {
      state.foundEggs[egg.id] = true;
      state.toastText = egg.title; state.toastTimer = 2.6;
      state.earWiggle = 1.0; state.happyTimer = Math.max(state.happyTimer, 1.0);
      playStepChime([587.3, 784.0, 987.8, 1174.7]);
      const rect = state.stageRect;
      spawnSparkleBurst(rect.x + egg.x * rect.size, rect.y + egg.y * rect.size, 14, '#ffd859');
      spawnHearts(rect.x + egg.x * rect.size, rect.y + egg.y * rect.size - 20, 3);
    }
  }
}

export function petCleanPuppy(px, py, app) {
  if (state.phase !== 'celebrate') return false;
  const r = state.stageRect;
  if (px < r.x + 35 || px > r.x + r.size - 35 || py < r.y + 15 || py > r.y + r.size) return false;
  state.petCount += 1;
  state.squishVel = 2.6; state.earWiggle = 1.0; state.happyTimer = 1.3; state.blissEyeTimer = 1.1; state.sheenSweep = 1.0;
  state.petBubbleText = PET_LINES[(state.petCount - 1) % PET_LINES.length];
  state.petBubbleTimer = 2.2;
  playHappyYip();
  spawnHearts(px, py - 24, 6);
  spawnSparkleBurst(px, py - 10, 10, getCurrentScent().sparkle);
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

export function tapRubberDuck(px, py, app) {
  if (state.phase === 'celebrate') return false;
  const pos = getDuckPosition();
  if (Math.hypot(px - pos.x, py - pos.y) > 48) return false;
  if (state.duck.bounce > 0.35) return true;
  state.duck.bounce = 1.0;
  state.duck.squeaks += 1;
  playDuckSqueak();
  spawnFoamBurst(pos.x - 10, pos.y - 14, 7);
  spawnSparkleBurst(pos.x, pos.y - 18, 6, '#ffe169');
  if (state.duck.squeaks <= 3) {
    awardCoins(pos.x, pos.y - 16, 5, '嘎嘎! +5币');
  } else {
    spawnPopText(pos.x - 8, pos.y - 34, state.duck.squeaks % 3 === 0 ? '嘎嘎超开心!' : '嘎嘎!', '#d97a16');
  }
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

export function tapShakeBoost(px, py, app) {
  if (state.phase !== 'shaking') return false;
  state.phaseTime = Math.min(0.75, state.phaseTime + 0.16);
  state.squishVel = 3.0;
  playHappyYip();
  const r = state.stageRect;
  const cx = r.x + r.size * 0.5, cy = r.y + r.size * 0.45;
  const rainbow = ['#ff9ec0', '#ffd23f', '#62c8f5', '#7be3b5', '#c68eff'];
  for (let i = 0; i < 12; i++) {
    const ang = Math.random() * Math.PI * 2, spd = 240 + Math.random() * 240;
    state.droplets.push({
      x: cx + Math.cos(ang) * 70, y: cy + Math.sin(ang) * 70,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 110,
      r: 5 + Math.random() * 4, color: rainbow[i % rainbow.length],
      life: 0, maxLife: 0.65, gravity: 480,
    });
  }
  if (!state.shakeBonusClaimed) {
    state.shakeBonusClaimed = true;
    awardCoins(cx, cy - 30, 15, '彩虹甩水! +15币');
  }
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

export function takeCelebratePhoto(app) {
  if (state.phase !== 'celebrate') return false;
  state.photoTakenCount += 1;
  state.cameraFlash = 1.0;
  state.showPolaroid = true;
  state.polaroidPop = 0;
  state.squishVel = 3.1;
  state.earWiggle = 1.0;
  state.happyTimer = 1.8;
  state.blissEyeTimer = 1.7;
  state.sheenSweep = 1.0;
  const lines = ['咔嚓！拍立得大片出炉！', '哇！这张萌化啦！', '美颜暴击，已定格！'];
  state.petBubbleText = lines[(state.photoTakenCount - 1) % lines.length];
  state.petBubbleTimer = 2.6;
  playShutterSound();
  const r = state.stageRect;
  const cx = r.x + r.size * 0.5, cy = r.y + r.size * 0.42;
  spawnSparkleBurst(cx, cy, 18, '#ffe169');
  spawnConfettiBurst(cx, cy - 30, 18);
  spawnHearts(cx, cy - 20, 6);
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

export function closePolaroid() {
  state.showPolaroid = false;
}

export function feedPuppyTreat(app) {
  if (state.phase !== 'celebrate') return false;
  if (state.flyingTreats.length >= 3) return false;
  const r = state.stageRect;
  const tx = r.x + r.size * 0.5, ty = r.y + r.size * 0.49;
  state.flyingTreats.push({
    x0: 84, y0: 736, tx, ty, rot: -0.4, life: 0, maxLife: 0.42,
  });
  playBubblePop(1.2);
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

export function openGachaCapsule(app) {
  if (state.coins < GACHA_COST) return false;
  state.coins -= GACHA_COST;
  const locked = ACCESSORIES.filter((a) => a.id !== 'none' && !state.ownedAccessories.includes(a.id));
  let picked = null;
  let isDup = false;
  let bonusCoins = 0;
  if (locked.length > 0) {
    picked = locked[Math.floor(Math.random() * locked.length)];
    state.ownedAccessories.push(picked.id);
    state.accessory = picked.id;
  } else {
    const pool = ACCESSORIES.filter((a) => a.id !== 'none');
    picked = pool[Math.floor(Math.random() * pool.length)];
    isDup = true;
    bonusCoins = 50;
    state.coins += bonusCoins;
    state.accessory = picked.id;
  }
  state.gachaReveal = { acc: picked, isDup, bonusCoins, timer: 0 };
  state.squishVel = 2.8;
  state.blissEyeTimer = 1.6;
  state.sheenSweep = 1.0;
  playStepChime([523.25, 659.25, 783.99, 1046.5, 1318.5]);
  spawnConfettiBurst(DESIGN_W * 0.5, DESIGN_H * 0.44, 34);
  spawnSparkleBurst(DESIGN_W * 0.5, DESIGN_H * 0.44, 24, '#ffe169');
  if (app && typeof app.vibrate === 'function') app.vibrate();
  if (app && app.cloud && typeof app.cloud.scheduleSave === 'function') app.cloud.scheduleSave();
  return true;
}

export function closeGachaReveal() {
  state.gachaReveal = null;
}

export function getShopRankInfo() {
  let rank = SHOP_RANKS[0];
  let nextRank = SHOP_RANKS[1];
  for (let i = 0; i < SHOP_RANKS.length; i++) {
    if (state.xp >= SHOP_RANKS[i].minXp) {
      rank = SHOP_RANKS[i];
      nextRank = SHOP_RANKS[i + 1] || null;
    }
  }
  const progress = nextRank
    ? Math.max(0, Math.min(1, (state.xp - rank.minXp) / Math.max(1, nextRank.minXp - rank.minXp)))
    : 1;
  const needDogs = nextRank ? Math.max(1, Math.ceil((nextRank.minXp - state.xp) / 45)) : 0;
  return { rank, nextRank, progress, needDogs };
}

export function getNextCustomerInfo() {
  let target = (state.puppyIndex + 1) % PUPPIES.length;
  const ssrOpen = isSSRUnlocked();
  if (PUPPIES[target].isSSR && !ssrOpen) target = 0;
  const p = PUPPIES[target];
  const bounty = p.isSSR ? 160 : (p.clumpKind === 'burr' ? 110 : 90);
  return {
    idx: target,
    puppy: p,
    bounty,
    teaser: p.isSSR
      ? `下位排队：SSR皇冠${p.name}（双倍悬赏 ${bounty}币！）`
      : `下位排队：${p.name}·${p.story}（悬赏 ${bounty}币）`,
  };
}

function awardCoins(x, y, amount, popLabel) {
  state.coins += amount;
  state.runCoins += amount;
  const count = Math.min(7, Math.max(2, Math.ceil(amount / 12)));
  for (let i = 0; i < count; i++) {
    if (state.flyingCoins.length > 36) state.flyingCoins.shift();
    state.flyingCoins.push({
      x0: x + (Math.random() - 0.5) * 34,
      y0: y + (Math.random() - 0.5) * 24,
      tx: 620,
      ty: 270,
      arcX: (Math.random() - 0.5) * 90,
      life: -i * 0.045,
      maxLife: 0.56 + Math.random() * 0.14,
    });
  }
  if (popLabel) spawnPopText(x, y - 16, popLabel, '#c96f1e');
  playCoinChime();
}

// ---------- 统一交互入口（4 步完整 SPA + FEVER 爆发 + 泥里挖宝！） ----------
export function interactAtDesignPoint(px, py, isTapBurst, app, allowAutoAdvance = true) {
  if (state.phase === 'shaking') {
    if (isTapBurst) return tapShakeBoost(px, py, app);
    return false;
  }
  if (state.phase !== 'scrub' && state.phase !== 'rinse' && state.phase !== 'dry' && state.phase !== 'comb') return false;
  if (mudInitializedFor !== state.puppyIndex) {
    if (!buildMudForPuppy(state.puppyIndex, false)) return false;
  }

  const duckPos = getDuckPosition();
  if (Math.hypot(px - duckPos.x, py - duckPos.y) <= (isTapBurst ? 48 : 34)) {
    if (state.duck.bounce <= 0.15) {
      tapRubberDuck(px, py, app);
      if (isTapBurst) return true;
    }
  }

  const rect = state.stageRect;
  const u = ((px - rect.x) / rect.size) * SPRITE_SIZE;
  const v = ((py - rect.y) / rect.size) * SPRITE_SIZE;
  if (u < -44 || u > SPRITE_SIZE + 44 || v < -44 || v > SPRITE_SIZE + 44) {
    state.prevSpriteU = null;
    state.prevSpriteV = null;
    return false;
  }

  state.hasTouched = true;
  if (allowAutoAdvance && !state.timerRunning) state.timerRunning = true;
  state.pointerX = px;
  state.pointerY = py;

  const fromU = state.prevSpriteU !== null ? state.prevSpriteU : u;
  const fromV = state.prevSpriteV !== null ? state.prevSpriteV : v;
  const dx = u - fromU, dy = v - fromV;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 16));

  if (dist > 1) {
    const targetTilt = Math.max(-0.42, Math.min(0.42, dx * 0.014));
    state.toolTilt += (targetTilt - state.toolTilt) * 0.35;
    state.comboHeat = Math.min(1, state.comboHeat + 0.05);
  }

  // ===== 第 1 步：香氛海绵搓泥 + 挖宝 + FEVER 超级泡泡大爆发 =====
  if (state.phase === 'scrub') {
    const isFever = state.feverTimer > 0;
    const baseR = isTapBurst ? 72 : (state.comboHeat > 0.6 ? 55 : 51);
    const brushR = isFever ? Math.round(baseR * 1.56) : baseR;
    const hitMud = sampleTrackHasAlpha(mudTrackCtx, u, v, 4, 48);
    const cleanImg = assets.puppies[state.puppyIndex] && assets.puppies[state.puppyIndex].img;
    const scent = getCurrentScent();

    eraseStroke(mudCtx, mudTrackCtx, fromU, fromV, dx, dy, steps, brushR, 0.90, (cu, cv, s) => {
      if (hitMud && cleanImg && (s === steps || s % 2 === 0)) {
        stampLatherOnFoamCanvas(cu, cv, brushR * 0.72, cleanImg);
      }
    });

    // 连击蓄力 FEVER：连续搓泥攒满即触发 2.8 秒「超级泡泡大爆发」！
    if (hitMud && !isFever && allowAutoAdvance) {
      state.feverMeter = Math.min(1, state.feverMeter + (isTapBurst ? 0.09 : Math.min(0.085, dist * 0.0022)));
      if (state.feverMeter >= 1) {
        state.feverMeter = 0;
        state.feverTimer = 2.8;
        state.squishVel = 2.8;
        state.blissEyeTimer = 1.2;
        triggerStageBanner('超级泡泡大爆发！', '黄金大海绵 1.6x 爽搓全场！', '#e88224', 1.45);
        playStepChime([523.25, 659.25, 783.99, 1046.5, 1318.5]);
        spawnConfettiBurst(px, py - 24, 18);
        spawnSparkleBurst(px, py, 16, '#ffe169');
        if (app && typeof app.vibrate === 'function') app.vibrate();
      }
    }

    // 泥里盲盒挖宝：搓到藏金点直接挖出稀有小宝物 + 飞金爪币！
    for (const tr of state.treasures) {
      if (!tr.found && Math.hypot(tr.u * SPRITE_SIZE - u, tr.v * SPRITE_SIZE - v) < brushR + 18) {
        tr.found = true;
        const tx = rect.x + tr.u * rect.size, ty = rect.y + tr.v * rect.size;
        state.squishVel = 2.3;
        state.earWiggle = 1.0;
        spawnSparkleBurst(tx, ty, 16, '#ffe169');
        spawnConfettiBurst(tx, ty - 10, 10);
        awardCoins(tx, ty, tr.coins, `挖到${tr.name}! +${tr.coins}币`);
        vibrateThrottled(app, 60);
      }
    }

    for (const d of state.debris) {
      if (!d.detached && Math.hypot(d.u * SPRITE_SIZE - u, d.v * SPRITE_SIZE - v) < brushR + 28) {
        d.detached = true; d.vx = (Math.random() - 0.5) * 240; d.vy = -130 - Math.random() * 100; d.vr = (Math.random() - 0.5) * 9;
        playBubblePop(1.25);
      }
    }
    for (const c of state.clumps) {
      if (!c.popped && Math.hypot(c.u * SPRITE_SIZE - u, c.v * SPRITE_SIZE - v) < brushR + c.r + 6) {
        if (isTapBurst || dist > 14 || isFever) {
          c.hp -= isFever ? 2 : 1; c.wobble = 1.0;
          if (c.hp <= 0) {
            c.popped = true;
            state.squishVel = 2.6;
            const cx = rect.x + c.u * rect.size, cy = rect.y + c.v * rect.size;
            spawnSparkleBurst(cx, cy, 14, scent.sparkle);
            spawnMudFlecks(cx, cy, 12);
            awardCoins(cx, cy, 10, c.kind === 'burr' ? '啵！苍耳+10币' : '泥球爆! +10币');
            playStepChime([680, 1020]);
          }
        }
      }
    }

    checkEyeSplash(u, v);
    checkTickleBelly(u, v, px, py);
    state.squishVel = Math.max(state.squishVel, hitMud ? 1.85 : 0.95);
    state.happyTimer = Math.max(state.happyTimer, 0.55);
    playScrubSound(hitMud);

    if (hitMud) {
      const feverExtra = isFever ? 5 : (state.comboHeat > 0.65 ? 2 : 0);
      spawnFoamBurst(px, py, (isTapBurst ? 11 : 4) + feverExtra);
      spawnMudFlecks(px, py, isTapBurst ? 6 : 2);
      if (isFever) spawnSparkleBurst(px, py, 3, '#ffe169');
      else if (scent.id === 'sakura' && Math.random() < 0.38) spawnPetal(px, py, '#ffa8c8');
      else if (scent.id === 'peach' && Math.random() < 0.28) spawnHearts(px, py - 10, 1, '#ff9e66');
      else if (Math.random() < 0.28) spawnSparkleBurst(px, py, 2, scent.sparkle);
      if (Math.random() < 0.25 || isTapBurst || isFever) playBubblePop((isFever ? 1.35 : 1) + state.comboHeat * 0.42);
      vibrateThrottled(app, isFever ? 75 : 110);
    } else if (Math.random() < 0.4 || isTapBurst) {
      spawnFoamBurst(px, py, isTapBurst ? 4 : 1);
    }

    const now = performance.now();
    if (hitMud && (isTapBurst || now - state.lastProgressCheckAt > 90)) {
      state.lastProgressCheckAt = now;
      const cleanRatio = Math.min(1, 1 - countAlphaPixels(mudTrackCtx, 48) / totalMudPixels);
      state.stepPercent = Math.min(99, Math.round((cleanRatio / SCRUB_DONE_RATIO) * 100));
      state.overallPercent = Math.min(28, Math.round((state.stepPercent / 100) * 28));
      state.hintSpot = state.stepPercent >= 70 ? findDensestRemainingSpot(mudTrackCtx, 48) : null;
      checkEasterEggs();
      if (allowAutoAdvance && cleanRatio >= SCRUB_DONE_RATIO) enterRinseStage(app);
    }
  }
  // ===== 第 2 步：手控 3D 花洒冲泡 =====
  else if (state.phase === 'rinse') {
    const brushR = isTapBurst ? 86 : 68;
    const hitFoam = sampleTrackHasAlpha(foamTrackCtx, u, v, 5, 38);
    eraseStroke(foamCtx, foamTrackCtx, fromU, fromV, dx, dy, steps, brushR, 0.92);

    checkEyeSplash(u, v);
    state.squishVel = Math.max(state.squishVel, 1.3);
    state.happyTimer = Math.max(state.happyTimer, 0.5);
    playWaterSpraySound();

    if (isTapBurst || Math.random() < 0.45) {
      spawnWaterRipple(px + (Math.random() - 0.5) * 28, py + (Math.random() - 0.5) * 22);
    }
    for (let i = 0; i < (isTapBurst ? 10 : 5); i++) {
      state.droplets.push({
        x: px + (Math.random() - 0.5) * 48, y: py + (Math.random() - 0.5) * 34,
        vx: (Math.random() - 0.5) * 165, vy: -35 + Math.random() * 190,
        r: 3.5 + Math.random() * 4, color: i % 2 === 0 ? 'rgba(205, 245, 255, 0.92)' : 'rgba(135, 214, 252, 0.85)',
        life: 0, maxLife: 0.48, gravity: 540,
      });
    }
    if (hitFoam) {
      spawnSlidingBubbles(px, py, isTapBurst ? 5 : 2);
      vibrateThrottled(app, 120);
    }

    const now = performance.now();
    if (hitFoam && (isTapBurst || now - state.lastProgressCheckAt > 90)) {
      state.lastProgressCheckAt = now;
      const rinseRatio = Math.min(1, 1 - countAlphaPixels(foamTrackCtx, 38) / totalFoamPixels);
      state.stepPercent = Math.min(99, Math.round((rinseRatio / RINSE_DONE_RATIO) * 100));
      state.overallPercent = Math.min(56, 28 + Math.round((state.stepPercent / 100) * 28));
      state.hintSpot = state.stepPercent >= 68 ? findDensestRemainingSpot(foamTrackCtx, 38) : null;
      if (rinseRatio >= RINSE_DONE_RATIO) triggerShakeToDry(app);
    }
  }
  // ===== 第 3 步：3D 吹风机暖风吹干 =====
  else if (state.phase === 'dry') {
    const brushR = isTapBurst ? 90 : 72;
    const hitWet = sampleTrackHasAlpha(wetTrackCtx, u, v, 5, 22);
    eraseStroke(wetCtx, wetTrackCtx, fromU, fromV, dx, dy, steps, brushR, 0.94);

    const sideDir = px >= rect.x + rect.size * 0.5 ? -1 : 1;
    state.windPush = Math.max(-0.088, Math.min(0.088, state.windPush + sideDir * 0.032));
    state.squishVel = Math.max(state.squishVel, 1.15);
    state.happyTimer = Math.max(state.happyTimer, 0.55);
    playDryerWindSound();

    for (let i = 0; i < 4; i++) {
      state.windStreaks.push({
        x: px + 24 + (Math.random() - 0.5) * 18, y: py + (Math.random() - 0.5) * 44,
        vx: -290 - Math.random() * 160, vy: (Math.random() - 0.5) * 55,
        len: 30 + Math.random() * 26, life: 0, maxLife: 0.26,
      });
    }
    if (hitWet) {
      state.droplets.push({
        x: px, y: py + (Math.random() - 0.5) * 26,
        vx: -210 - Math.random() * 140, vy: -45 - Math.random() * 60,
        r: 3.5 + Math.random() * 3, color: 'rgba(218, 248, 255, 0.90)',
        life: 0, maxLife: 0.42, gravity: 240,
      });
      if (Math.random() < 0.55) spawnSteamPuff(px + (Math.random() - 0.5) * 26, py - 10);
      if (Math.random() < 0.45) spawnSparkleBurst(px, py, 2, '#ffe88a');
      vibrateThrottled(app, 130);
    }

    const now = performance.now();
    if (hitWet && (isTapBurst || now - state.lastProgressCheckAt > 90)) {
      state.lastProgressCheckAt = now;
      const dryRatio = Math.min(1, 1 - countAlphaPixels(wetTrackCtx, 22) / totalWetPixels);
      state.stepPercent = Math.min(99, Math.round((dryRatio / DRY_DONE_RATIO) * 100));
      state.overallPercent = Math.min(82, 56 + Math.round((state.stepPercent / 100) * 26));
      state.fluffGlow = dryRatio * 0.72;
      state.hintSpot = state.stepPercent >= 68 ? findDensestRemainingSpot(wetTrackCtx, 22) : null;
      if (dryRatio >= DRY_DONE_RATIO) enterCombStage(app);
    }
  }
  // ===== 第 4 步：3D 焦糖木柄气垫梳·五声音阶顺毛抛光 + 流光拖尾！ =====
  else if (state.phase === 'comb') {
    playCombBrushSound();
    state.squishVel = Math.max(state.squishVel, 1.35);
    state.happyTimer = Math.max(state.happyTimer, 0.75);

    if (state.combTrail.length > 18) state.combTrail.shift();
    state.combTrail.push({ x: px, y: py, life: 0, maxLife: 0.34 });

    const scent = getCurrentScent();
    if (Math.random() < 0.48 || isTapBurst) {
      spawnSparkleBurst(px, py, 2, scent.sparkle);
    }

    const COMB_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    let doneCount = 0;
    let firstRemaining = null;
    for (const tf of state.tufts) {
      if (tf.done) { doneCount++; continue; }
      const d = Math.hypot(tf.u * SPRITE_SIZE - u, tf.v * SPRITE_SIZE - v);
      if (d < 86) {
        tf.smooth += isTapBurst ? 0.56 : Math.max(0.30, dist * 0.019);
        if (tf.smooth >= 1) {
          tf.done = true;
          doneCount++;
          state.blissEyeTimer = Math.max(state.blissEyeTimer, 0.85);
          state.sheenSweep = 1.0;
          const tx = rect.x + tf.u * rect.size, ty = rect.y + tf.v * rect.size;
          spawnSparkleBurst(tx, ty, 14, '#ffe169');
          spawnHearts(tx, ty - 16, 2);
          spawnPopText(tx, ty - 18, COMB_WORDS[(doneCount - 1) % COMB_WORDS.length], '#c96f1e');
          const note = COMB_SCALE[Math.min(COMB_SCALE.length - 1, doneCount - 1)];
          playStepChime([note, note * 1.25]);
          vibrateThrottled(app, 90);
        }
      }
      if (!tf.done && !firstRemaining) firstRemaining = { u: tf.u, v: tf.v };
    }

    const total = Math.max(1, state.tufts.length);
    state.stepPercent = Math.round((doneCount / total) * 100);
    state.overallPercent = Math.min(99, 82 + Math.round((doneCount / total) * 18));
    state.fluffGlow = 0.72 + (doneCount / total) * 0.28;
    state.hintSpot = doneCount >= total - 2 ? firstRemaining : null;

    if (doneCount >= total) {
      finishAllWash(app);
    }
  }

  state.prevSpriteU = u;
  state.prevSpriteV = v;
  return true;
}

function sampleTrackHasAlpha(tCtx, u, v, boxR, alphaThresh) {
  const tu = Math.max(0, Math.min(TRACK_SIZE - 1, Math.round((u / SPRITE_SIZE) * TRACK_SIZE)));
  const tv = Math.max(0, Math.min(TRACK_SIZE - 1, Math.round((v / SPRITE_SIZE) * TRACK_SIZE)));
  try {
    const sx = Math.max(0, tu - boxR), sy = Math.max(0, tv - boxR);
    const sw = Math.min(TRACK_SIZE - sx, boxR * 2 + 1), sh = Math.min(TRACK_SIZE - sy, boxR * 2 + 1);
    const sample = tCtx.getImageData(sx, sy, sw, sh).data;
    for (let i = 3; i < sample.length; i += 4) if (sample[i] > alphaThresh) return true;
  } catch (_) {}
  return false;
}

function eraseStroke(targetCtx, tCtx, fromU, fromV, dx, dy, steps, brushR, trackRatio, onStep) {
  targetCtx.save(); targetCtx.globalCompositeOperation = 'destination-out';
  tCtx.save(); tCtx.globalCompositeOperation = 'destination-out';
  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 1 : s / steps;
    const cu = fromU + dx * t, cv = fromV + dy * t;
    const grad = targetCtx.createRadialGradient(cu, cv, brushR * 0.36, cu, cv, brushR);
    grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(0.72, 'rgba(0,0,0,0.88)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    targetCtx.fillStyle = grad; targetCtx.beginPath(); targetCtx.arc(cu, cv, brushR, 0, Math.PI * 2); targetCtx.fill();

    tCtx.fillStyle = 'rgba(0,0,0,1)';
    tCtx.beginPath();
    tCtx.arc((cu / SPRITE_SIZE) * TRACK_SIZE, (cv / SPRITE_SIZE) * TRACK_SIZE, (brushR * trackRatio / SPRITE_SIZE) * TRACK_SIZE, 0, Math.PI * 2);
    tCtx.fill();
    if (onStep) onStep(cu, cv, s);
  }
  targetCtx.restore(); tCtx.restore();
}

function vibrateThrottled(app, gapMs) {
  const now = performance.now();
  if (app && typeof app.vibrate === 'function' && now - state.lastVibeAt > gapMs) {
    state.lastVibeAt = now; app.vibrate();
  }
}

function spawnFoamBurst(x, y, count) {
  const sc = getCurrentScent();
  for (let i = 0; i < count; i++) {
    if (state.foam.length > 90) state.foam.shift();
    const ang = Math.random() * Math.PI * 2, spd = 16 + Math.random() * 54;
    state.foam.push({
      x: x + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 34,
      r: 10 + Math.random() * 17, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 14,
      scent: sc, life: 0, maxLife: 1.25 + Math.random() * 0.9,
    });
  }
}

function spawnSlidingBubbles(x, y, count) {
  const sc = getCurrentScent();
  for (let i = 0; i < count; i++) {
    if (state.slidingBubbles.length > 42) state.slidingBubbles.shift();
    state.slidingBubbles.push({
      x: x + (Math.random() - 0.5) * 44, y: y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 28, vy: 95 + Math.random() * 110,
      r: 8 + Math.random() * 12, scent: sc, life: 0, maxLife: 0.72 + Math.random() * 0.3,
    });
  }
}

function spawnWaterRipple(x, y) {
  if (state.waterRipples.length > 18) state.waterRipples.shift();
  state.waterRipples.push({ x, y, r: 22 + Math.random() * 16, life: 0, maxLife: 0.38 });
}

function spawnSteamPuff(x, y) {
  if (state.steamPuffs.length > 26) state.steamPuffs.shift();
  state.steamPuffs.push({
    x, y, vx: (Math.random() - 0.5) * 24, vy: -48 - Math.random() * 38,
    r: 18 + Math.random() * 14, life: 0, maxLife: 0.85 + Math.random() * 0.35,
  });
}

function spawnConfettiBurst(x, y, count) {
  const palette = ['#ff7fa1', '#ffd23f', '#5ad2a6', '#62c8f5', '#ff9e5e', '#c68eff'];
  for (let i = 0; i < count; i++) {
    if (state.confetti.length > 72) state.confetti.shift();
    const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.2;
    const spd = 120 + Math.random() * 220;
    state.confetti.push({
      x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 20,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 60,
      w: 8 + Math.random() * 6, h: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 12,
      color: palette[i % palette.length], life: 0, maxLife: 1.2 + Math.random() * 0.6,
    });
  }
}

function spawnPetal(x, y, color = '#ffa8c8') {
  if (state.petals.length > 36) state.petals.shift();
  state.petals.push({
    x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 20,
    vx: (Math.random() - 0.5) * 65, vy: -35 - Math.random() * 45,
    rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 5,
    color, size: 8 + Math.random() * 5, life: 0, maxLife: 1.5,
  });
}

function spawnMudFlecks(x, y, count) {
  for (let i = 0; i < count; i++) {
    if (state.droplets.length > 95) state.droplets.shift();
    const ang = Math.random() * Math.PI * 2, spd = 70 + Math.random() * 130;
    state.droplets.push({
      x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 60,
      r: 3 + Math.random() * 4.5, color: Math.random() > 0.4 ? '#6e4322' : '#4f2d14',
      life: 0, maxLife: 0.48 + Math.random() * 0.28, gravity: 560,
    });
  }
}

function spawnSparkleBurst(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3, spd = 50 + Math.random() * 165;
    state.sparkles.push({
      x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 40,
      size: 8 + Math.random() * 12, color: i % 3 === 0 ? '#ffffff' : color,
      life: 0, maxLife: 0.72 + Math.random() * 0.48,
    });
  }
}

function spawnHearts(x, y, count, color = '#ff6f8c') {
  for (let i = 0; i < count; i++) {
    state.hearts.push({
      x: x + (Math.random() - 0.5) * 120, y: y + (Math.random() - 0.5) * 40,
      vy: -60 - Math.random() * 48, vx: (Math.random() - 0.5) * 38,
      color, size: 14 + Math.random() * 10, life: 0, maxLife: 1.0 + Math.random() * 0.5,
    });
  }
}

function spawnPopText(x, y, text, color) {
  state.popTexts.push({ x, y, text, color, life: 0, maxLife: 1.05 });
}

function triggerStageBanner(text, sub, color = '#2ea279', dur = 1.15) {
  state.stageBanner.text = text;
  state.stageBanner.sub = sub;
  state.stageBanner.color = color;
  state.stageBanner.timer = dur;
  state.stageBanner.maxTimer = dur;
}

// ---------- 每帧物理与计时更新 ----------
export function stepCommonVisuals(dt, appRef) {
  state.time += dt;
  if (state.timerRunning && state.phase !== 'celebrate') {
    state.elapsedSec += dt;
  }

  state.squishVel += (-120 * state.squish - 14 * state.squishVel) * dt;
  state.squish += state.squishVel * dt;
  if (Math.abs(state.squish) < 0.001 && Math.abs(state.squishVel) < 0.001) { state.squish = 0; state.squishVel = 0; }

  state.windPush += (0 - state.windPush) * Math.min(1, dt * 8);
  state.comboHeat = Math.max(0, state.comboHeat - dt * 0.35);
  if (state.feverTimer > 0) state.feverTimer = Math.max(0, state.feverTimer - dt);
  else state.feverMeter = Math.max(0, state.feverMeter - dt * 0.08);

  if (state.duck.bounce > 0) state.duck.bounce = Math.max(0, state.duck.bounce - dt * 2.2);
  if (state.stageBanner.timer > 0) state.stageBanner.timer = Math.max(0, state.stageBanner.timer - dt);
  if (state.blissEyeTimer > 0) state.blissEyeTimer = Math.max(0, state.blissEyeTimer - dt);
  if (state.sheenSweep > 0) state.sheenSweep = Math.max(0, state.sheenSweep - dt * 1.45);
  if (state.cameraFlash > 0) state.cameraFlash = Math.max(0, state.cameraFlash - dt * 2.6);
  if (state.scentBurstTimer > 0) state.scentBurstTimer = Math.max(0, state.scentBurstTimer - dt);
  if (state.showPolaroid) state.polaroidPop = Math.min(1, state.polaroidPop + dt * 5.2);
  if (state.gachaReveal) state.gachaReveal.timer += dt;

  if (state.happyTimer > 0) state.happyTimer = Math.max(0, state.happyTimer - dt);
  if (state.earWiggle > 0) state.earWiggle = Math.max(0, state.earWiggle - dt * 1.4);
  if (state.toastTimer > 0) state.toastTimer = Math.max(0, state.toastTimer - dt);
  if (state.petBubbleTimer > 0) state.petBubbleTimer = Math.max(0, state.petBubbleTimer - dt);
  if (state.eyeSquintTimer > 0) state.eyeSquintTimer = Math.max(0, state.eyeSquintTimer - dt);
  if (state.eyeCooldown > 0) state.eyeCooldown = Math.max(0, state.eyeCooldown - dt);
  if (state.tickleCooldown > 0) state.tickleCooldown = Math.max(0, state.tickleCooldown - dt);
  if (state.reactionTimer > 0) state.reactionTimer = Math.max(0, state.reactionTimer - dt);

  for (const c of state.clumps) if (c.wobble > 0) c.wobble = Math.max(0, c.wobble - dt * 4);
  for (const b of state.ambientBubbles) {
    b.y -= b.vy * dt; b.x += Math.sin(state.time * 1.4 + b.phase) * 10 * dt;
    if (b.y < 110) { b.y = DESIGN_H - 120; b.x = 60 + Math.random() * (DESIGN_W - 120); }
  }
  for (const d of state.debris) {
    if (d.detached && d.alpha > 0) {
      d.vy += 680 * dt; d.u += (d.vx * dt) / SPRITE_SIZE; d.v += (d.vy * dt) / SPRITE_SIZE;
      d.rot += d.vr * dt; d.alpha = Math.max(0, d.alpha - dt * 1.3);
    }
  }
  for (let i = state.combTrail.length - 1; i >= 0; i--) {
    const ct = state.combTrail[i]; ct.life += dt;
    if (ct.life >= ct.maxLife) state.combTrail.splice(i, 1);
  }
  for (let i = state.flyingCoins.length - 1; i >= 0; i--) {
    const fc = state.flyingCoins[i]; fc.life += dt;
    if (fc.life >= fc.maxLife) state.flyingCoins.splice(i, 1);
  }
  for (let i = state.flyingTreats.length - 1; i >= 0; i--) {
    const tr = state.flyingTreats[i]; tr.life += dt;
    if (tr.life >= tr.maxLife) {
      state.flyingTreats.splice(i, 1);
      state.treatCount += 1;
      state.squishVel = 2.9;
      state.blissEyeTimer = 1.4;
      state.happyTimer = 1.6;
      state.sheenSweep = 1.0;
      const lines = ['咔嚓真香！最爱吃小骨头！', '汪呜~再来一块嘛！', '幸福到尾巴转圈圈！'];
      state.petBubbleText = lines[(state.treatCount - 1) % lines.length];
      state.petBubbleTimer = 2.4;
      playChompSound();
      spawnHearts(tr.tx, tr.ty - 20, 6);
      spawnSparkleBurst(tr.tx, tr.ty, 10, '#ffe169');
      spawnPopText(tr.tx, tr.ty - 32, '咔嚓真香!', '#d9701e');
    }
  }
  for (let i = state.slidingBubbles.length - 1; i >= 0; i--) {
    const sb = state.slidingBubbles[i]; sb.life += dt; sb.vy += 260 * dt; sb.x += sb.vx * dt; sb.y += sb.vy * dt;
    if (sb.life >= sb.maxLife) state.slidingBubbles.splice(i, 1);
  }
  for (let i = state.waterRipples.length - 1; i >= 0; i--) {
    const wr = state.waterRipples[i]; wr.life += dt;
    if (wr.life >= wr.maxLife) state.waterRipples.splice(i, 1);
  }
  for (let i = state.steamPuffs.length - 1; i >= 0; i--) {
    const st = state.steamPuffs[i]; st.life += dt; st.x += st.vx * dt + Math.sin(state.time * 3 + i) * 14 * dt; st.y += st.vy * dt;
    if (st.life >= st.maxLife) state.steamPuffs.splice(i, 1);
  }
  for (let i = state.confetti.length - 1; i >= 0; i--) {
    const cf = state.confetti[i]; cf.life += dt; cf.vy += 380 * dt; cf.vx *= 0.985; cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.rot += cf.vr * dt;
    if (cf.life >= cf.maxLife) state.confetti.splice(i, 1);
  }
  for (let i = state.foam.length - 1; i >= 0; i--) {
    const f = state.foam[i]; f.life += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94;
    if (f.life >= f.maxLife) state.foam.splice(i, 1);
  }
  for (let i = state.petals.length - 1; i >= 0; i--) {
    const p = state.petals[i]; p.life += dt; p.vy += 80 * dt; p.x += p.vx * dt + Math.sin(state.time * 4 + i) * 18 * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.life >= p.maxLife) state.petals.splice(i, 1);
  }
  for (let i = state.droplets.length - 1; i >= 0; i--) {
    const p = state.droplets[i]; p.life += dt; p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.life >= p.maxLife) state.droplets.splice(i, 1);
  }
  for (let i = state.windStreaks.length - 1; i >= 0; i--) {
    const w = state.windStreaks[i]; w.life += dt; w.x += w.vx * dt; w.y += w.vy * dt;
    if (w.life >= w.maxLife) state.windStreaks.splice(i, 1);
  }
  for (let i = state.sparkles.length - 1; i >= 0; i--) {
    const s = state.sparkles[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.95; s.vy *= 0.95;
    if (s.life >= s.maxLife) state.sparkles.splice(i, 1);
  }
  for (let i = state.hearts.length - 1; i >= 0; i--) {
    const h = state.hearts[i]; h.life += dt; h.x += h.vx * dt; h.y += h.vy * dt;
    if (h.life >= h.maxLife) state.hearts.splice(i, 1);
  }
  for (let i = state.popTexts.length - 1; i >= 0; i--) {
    const pt = state.popTexts[i]; pt.life += dt; pt.y -= 48 * dt;
    if (pt.life >= pt.maxLife) state.popTexts.splice(i, 1);
  }

  if (state.phase === 'shaking') {
    state.phaseTime += dt;
    state.shakeAngle = Math.sin(state.phaseTime * 42) * 0.14 * (1 - state.phaseTime / 0.85);
    const rect = state.stageRect;
    const cx = rect.x + rect.size * 0.5, cy = rect.y + rect.size * 0.48;
    for (let i = 0; i < 3; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 220 + Math.random() * 200;
      state.droplets.push({
        x: cx + Math.cos(ang) * 90, y: cy + Math.sin(ang) * 90,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 90,
        r: 4.5 + Math.random() * 4, color: 'rgba(215, 246, 255, 0.92)',
        life: 0, maxLife: 0.62, gravity: 520,
      });
    }
    if (state.phaseTime >= 0.85) { state.shakeAngle = 0; enterDryStage(appRef); }
  } else if (state.phase === 'celebrate') {
    state.phaseTime += dt;
  }
}

// ---------- 共享舞台渲染（V6 活体表情 + 浴缸小黄鸭 + 丝滑扫光 + 暖蒸汽 + 过场横幅） ----------
export function drawBathroomStage(ctx, app, options = {}) {
  const { showGuideSponge = false, isCelebrate = false } = options;

  if (assets.bgLoaded && assets.bg) ctx.drawImage(assets.bg, 0, 0, DESIGN_W, DESIGN_H);
  else {
    const g = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
    g.addColorStop(0, '#fae5cc'); g.addColorStop(1, '#ecc7a1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  }

  // 右侧窗户洒下的电影级动态暖阳光柱（轻微流动呼吸感）
  drawWindowSunbeams(ctx);

  // 香氛微光 / FEVER 黄金狂热氛围底染
  const curScent = getCurrentScent();
  if (state.feverTimer > 0) {
    ctx.save();
    ctx.globalAlpha = 0.22 + Math.sin(state.time * 12) * 0.06;
    const fg = ctx.createRadialGradient(DESIGN_W * 0.5, DESIGN_H * 0.52, 60, DESIGN_W * 0.5, DESIGN_H * 0.52, 470);
    fg.addColorStop(0, '#ffe875');
    fg.addColorStop(0.55, '#ff9ec0');
    fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
    ctx.restore();
  } else if (state.scentBurstTimer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.28, state.scentBurstTimer * 0.4);
    const sg = ctx.createRadialGradient(DESIGN_W * 0.5, DESIGN_H * 0.52, 40, DESIGN_W * 0.5, DESIGN_H * 0.52, 420);
    sg.addColorStop(0, curScent.sparkle);
    sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
    ctx.restore();
  }

  for (const b of state.ambientBubbles) drawIridescentBubble(ctx, b.x, b.y, b.r, b.alpha, curScent);

  const size = isCelebrate ? 396 : 470;
  const rx = (DESIGN_W - size) * 0.5 - (isCelebrate ? 0 : 6);
  const ry = isCelebrate ? 346 : 592;
  state.stageRect = { x: rx, y: ry, size };

  const anchorX = rx + size * 0.5, anchorY = ry + size * 0.84;

  if (isCelebrate) {
    drawCelebrateHalo(ctx, anchorX, ry + size * 0.50, size * 0.58);
  } else {
    ctx.save();
    ctx.fillStyle = 'rgba(130, 88, 56, 0.14)';
    ctx.beginPath(); ctx.ellipse(anchorX, ry + size * 0.90, size * 0.34, 22, 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  const slot = assets.puppies[state.puppyIndex];
  const cfg = getCurrentPuppy();
  const breath = Math.sin(state.time * 2.8) * 0.014;
  const fluffBoost = state.fluffGlow * 0.035;
  const sx = 1 + fluffBoost + state.squish * 0.085 - breath * 0.5;
  const sy = 1 + fluffBoost - state.squish * 0.075 + breath;

  const wetShiver = state.phase === 'dry' && state.stepPercent < 55
    ? Math.sin(state.time * 46) * 0.012 * (1 - state.stepPercent / 55)
    : 0;
  const wobble = state.phase === 'shaking'
    ? state.shakeAngle
    : state.windPush + wetShiver + (state.happyTimer > 0 ? Math.sin(state.time * 18) * 0.025 : 0) + Math.sin(state.time * 10) * state.earWiggle * 0.045;

  if (!isCelebrate && state.phase === 'scrub' && state.stepPercent < 42) {
    const stinkAlpha = Math.max(0, (1 - state.stepPercent / 42) * 0.55);
    drawMudWispLines(ctx, anchorX, ry + size * 0.08, stinkAlpha);
  }

  if (slot && slot.loaded && slot.img) {
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(wobble);
    ctx.scale(sx, sy);
    ctx.translate(-anchorX, -anchorY);

    ctx.drawImage(slot.img, rx, ry, size, size);
    if (mudCanvas && state.phase === 'scrub') ctx.drawImage(mudCanvas, rx, ry, size, size);
    if (foamCanvas && (state.phase === 'scrub' || state.phase === 'rinse')) ctx.drawImage(foamCanvas, rx, ry, size, size);
    if (wetCanvas && state.phase === 'dry') ctx.drawImage(wetCanvas, rx, ry, size, size);

    if (state.sheenSweep > 0 && sheenCanvas) {
      drawPuppySheenSweep(ctx, slot.img, rx, ry, size, state.sheenSweep);
    }

    if (cfg.eyes && cfg.eyes.length === 2 && state.eyeSquintTimer <= 0 && (state.happyTimer > 0 || isCelebrate)) {
      const blushAlpha = isCelebrate ? 0.34 : Math.min(0.42, state.happyTimer * 0.55);
      ctx.save();
      for (const eye of cfg.eyes) {
        const bx = rx + (eye.x + (eye.x < 0.5 ? -0.055 : 0.055)) * size;
        const by = ry + (eye.y + 0.095) * size;
        const br = size * 0.068;
        const bg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
        bg.addColorStop(0, `rgba(255, 128, 152, ${blushAlpha})`);
        bg.addColorStop(1, 'rgba(255, 128, 152, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(bx, by, br * 1.15, br * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    if (state.blissEyeTimer > 0 && state.eyeSquintTimer <= 0 && cfg.eyes) {
      const ba = Math.min(1, state.blissEyeTimer * 2.8);
      ctx.save();
      ctx.globalAlpha = ba;
      for (const eye of cfg.eyes) {
        const ex = rx + eye.x * size, ey = ry + eye.y * size, er = eye.r * size * 0.96;
        const g = ctx.createRadialGradient(ex, ey, er * 0.25, ex, ey, er);
        g.addColorStop(0, 'rgba(246, 214, 178, 0.90)');
        g.addColorStop(0.7, 'rgba(238, 200, 160, 0.76)');
        g.addColorStop(1, 'rgba(238, 200, 160, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#5c3114';
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, ey + er * 0.14, er * 0.44, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 第 1 步障碍物 + 泥里埋藏的盲盒宝物微光！
    if (state.phase === 'scrub') {
      for (const tr of state.treasures) {
        if (tr.found) continue;
        const tx = rx + tr.u * size, ty = ry + tr.v * size;
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 5.6 + tr.u * 12);
        ctx.save();
        // 藏在泥里的神秘金光闪点，勾着人想把它挖出来！
        const tg = ctx.createRadialGradient(tx, ty, 2, tx, ty, 18 + pulse * 8);
        tg.addColorStop(0, `rgba(255, 240, 130, ${0.55 + pulse * 0.35})`);
        tg.addColorStop(1, 'rgba(255, 215, 70, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath(); ctx.arc(tx, ty, 18 + pulse * 8, 0, Math.PI * 2); ctx.fill();
        drawFourPointStar(ctx, tx, ty, 8 + pulse * 5, '#fff6b0', 0.8 + pulse * 0.2);
        ctx.restore();
      }
      for (const c of state.clumps) {
        if (c.popped) continue;
        const cx = rx + c.u * size, cy = ry + c.v * size;
        const sc = 0.78 + (c.hp / c.maxHp) * 0.28 + Math.sin(state.time * 28) * c.wobble * 0.16;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
        if (c.kind === 'burr') {
          ctx.fillStyle = '#4c7c32';
          for (let k = 0; k < 10; k++) {
            const ang = (k * Math.PI * 2) / 10;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * (c.r * 0.6), Math.sin(ang) * (c.r * 0.6));
            ctx.lineTo(Math.cos(ang + 0.18) * (c.r * 1.25), Math.sin(ang + 0.18) * (c.r * 1.25));
            ctx.lineTo(Math.cos(ang + 0.36) * (c.r * 0.6), Math.sin(ang + 0.36) * (c.r * 0.6));
            ctx.fill();
          }
          const bg = ctx.createRadialGradient(-4, -5, 2, 0, 0, c.r);
          bg.addColorStop(0, '#96cf5f'); bg.addColorStop(1, '#3e6625');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, c.r * 0.85, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.arc(-4, -4, 3.5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(42, 22, 8, 0.35)';
          ctx.beginPath(); ctx.ellipse(2, 5, c.r * 1.08, c.r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
          const mg = ctx.createRadialGradient(-6, -7, 2, 0, 0, c.r * 1.15);
          mg.addColorStop(0, '#9a6337'); mg.addColorStop(0.55, '#5c3518'); mg.addColorStop(1, '#381e0b');
          ctx.fillStyle = mg;
          ctx.beginPath(); ctx.arc(0, 0, c.r * 0.9, 0, Math.PI * 2); ctx.arc(-9, 5, c.r * 0.56, 0, Math.PI * 2); ctx.arc(10, 4, c.r * 0.52, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 232, 200, 0.45)';
          ctx.beginPath(); ctx.ellipse(-5, -6, 6, 3.2, -0.45, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      for (const d of state.debris) {
        if (d.alpha <= 0.02) continue;
        const dx = rx + d.u * size, dy = ry + d.v * size;
        ctx.save(); ctx.globalAlpha = d.alpha; ctx.translate(dx, dy); ctx.rotate(d.rot);
        ctx.fillStyle = '#5c943e'; ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3b6624'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(9, 0); ctx.stroke();
        ctx.restore();
      }
    }

    // 第 4 步：立体毛绒炸毛呆毛
    if (state.phase === 'comb') {
      for (const tf of state.tufts) {
        if (tf.done) continue;
        const tx = rx + tf.u * size, ty = ry + tf.v * size;
        const shrink = Math.max(0.22, 1 - tf.smooth * 0.78);
        const sway = Math.sin(state.time * 5.2 + tf.u * 10) * 0.14;
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 6 + tf.v * 9);
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(tf.angle + sway);
        ctx.scale(shrink, shrink);

        const hg = ctx.createRadialGradient(0, -8, 4, 0, -8, 28);
        hg.addColorStop(0, `rgba(255, 245, 198, ${0.42 + pulse * 0.25})`);
        hg.addColorStop(1, 'rgba(255, 245, 198, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(0, -8, 28, 0, Math.PI * 2); ctx.fill();

        const furCol = cfg.furColor || '#d9984e';
        for (const [ox, cy1, tx1, ty1, w] of [[-10, -14, -18, -26, 9], [0, -18, 4, -34, 11], [10, -12, 20, -24, 9]]) {
          ctx.fillStyle = 'rgba(92, 52, 20, 0.22)';
          ctx.beginPath();
          ctx.moveTo(ox - w * 0.5, 8);
          ctx.quadraticCurveTo(ox * 1.45 - 3, cy1 + 2, tx1 + 2, ty1 + 2);
          ctx.quadraticCurveTo(ox * 0.5 + w * 0.55, cy1 + 5, ox + w * 0.5, 8);
          ctx.closePath(); ctx.fill();

          ctx.fillStyle = furCol;
          ctx.beginPath();
          ctx.moveTo(ox - w * 0.5, 6);
          ctx.quadraticCurveTo(ox * 1.45 - 3, cy1, tx1, ty1);
          ctx.quadraticCurveTo(ox * 0.5 + w * 0.55, cy1 + 4, ox + w * 0.5, 6);
          ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255, 252, 242, 0.9)';
        ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-1, 3); ctx.quadraticCurveTo(-1, -15, 3, -29); ctx.stroke();

        drawFourPointStar(ctx, 18, -26, 6 + pulse * 3, '#fff5b8', 0.92);
        ctx.restore();
      }
    }

    if (state.eyeSquintTimer > 0 && cfg.eyes) {
      const ea = Math.min(1, state.eyeSquintTimer * 3);
      ctx.save(); ctx.globalAlpha = ea;
      for (const eye of cfg.eyes) {
        const ex = rx + eye.x * size, ey = ry + eye.y * size, er = eye.r * size * 0.92;
        const g = ctx.createRadialGradient(ex, ey, er * 0.2, ex, ey, er);
        g.addColorStop(0, 'rgba(242, 206, 168, 0.92)'); g.addColorStop(0.7, 'rgba(235, 194, 152, 0.78)'); g.addColorStop(1, 'rgba(235, 194, 152, 0.0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#593216'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
        ctx.beginPath();
        if (eye.x < 0.5) { ctx.moveTo(ex - er * 0.45, ey - er * 0.25); ctx.quadraticCurveTo(ex + er * 0.25, ey, ex - er * 0.45, ey + er * 0.25); }
        else { ctx.moveTo(ex + er * 0.45, ey - er * 0.25); ctx.quadraticCurveTo(ex - er * 0.25, ey, ex + er * 0.45, ey + er * 0.25); }
        ctx.stroke();
      }
      const sx2 = rx + 0.76 * size, sy2 = ry + 0.30 * size;
      ctx.fillStyle = '#8ad8ff'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx2, sy2 - 14); ctx.quadraticCurveTo(sx2 + 10, sy2 + 4, sx2, sy2 + 10);
      ctx.quadraticCurveTo(sx2 - 10, sy2 + 4, sx2, sy2 - 14); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    if (isCelebrate && state.accessory !== 'none') drawPuppyAccessory(ctx, rx, ry, size, cfg, state.accessory);
    ctx.restore();
  }

  if (!isCelebrate && state.hintSpot && (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry' || state.phase === 'comb')) {
    const hx = rx + state.hintSpot.u * size, hy = ry + state.hintSpot.v * size;
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 6.5);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 224, 96, ${0.45 + 0.45 * pulse})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(hx, hy, 28 + pulse * 10, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    drawFourPointStar(ctx, hx + 22, hy - 22, 10 * (0.7 + 0.3 * pulse), '#fff4b0', 0.95);
    ctx.restore();
  }

  if (!isCelebrate) {
    drawForegroundTubFoam(ctx, anchorX - 6, ry + size * 0.91);
    const duckPos = getDuckPosition();
    drawRubberDuck(ctx, duckPos.x, duckPos.y);
  }

  // 第 4 步丝滑流光梳毛拖尾
  if (state.combTrail.length > 1) {
    ctx.save();
    for (let i = 1; i < state.combTrail.length; i++) {
      const prev = state.combTrail[i - 1], cur = state.combTrail[i];
      const a = Math.max(0, 1 - cur.life / cur.maxLife);
      ctx.strokeStyle = `rgba(255, 240, 168, ${a * 0.72})`;
      ctx.lineWidth = 10 * a;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(cur.x, cur.y); ctx.stroke();
    }
    ctx.restore();
  }

  for (const sb of state.slidingBubbles) {
    const a = Math.max(0, 1 - sb.life / sb.maxLife);
    drawSculptedFoamBubble(ctx, sb.x, sb.y, sb.r * (0.65 + 0.35 * a), a * 0.85, sb.scent);
  }
  for (const wr of state.waterRipples) {
    const p = wr.life / wr.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - p) * 0.72);
    ctx.strokeStyle = '#d6f6ff';
    ctx.lineWidth = Math.max(1.5, 4 * (1 - p));
    ctx.beginPath(); ctx.ellipse(wr.x, wr.y, wr.r * (0.45 + p * 1.1), wr.r * (0.32 + p * 0.78), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  for (const st of state.steamPuffs) {
    const p = st.life / st.maxLife;
    const a = Math.sin(p * Math.PI) * 0.42;
    const rad = st.r * (0.75 + p * 0.85);
    ctx.save();
    ctx.globalAlpha = a;
    const sg = ctx.createRadialGradient(st.x, st.y, 2, st.x, st.y, rad);
    sg.addColorStop(0, 'rgba(255, 252, 245, 0.95)');
    sg.addColorStop(1, 'rgba(255, 252, 245, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(st.x, st.y, rad, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  for (const f of state.foam) drawSculptedFoamBubble(ctx, f.x, f.y, f.r, Math.min(1, (1 - f.life / f.maxLife) * 1.5) * 0.88, f.scent);
  for (const pt of state.petals) {
    const a = Math.max(0, 1 - pt.life / pt.maxLife);
    ctx.save(); ctx.globalAlpha = a * 0.9; ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
    ctx.fillStyle = pt.color || '#ffa8c8';
    ctx.beginPath(); ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const p of state.droplets) {
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  for (const w of state.windStreaks) {
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - w.life / w.maxLife) * 0.80;
    ctx.strokeStyle = '#fff5cc'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + w.len, w.y); ctx.stroke(); ctx.restore();
  }
  for (const cf of state.confetti) {
    const a = Math.max(0, 1 - cf.life / cf.maxLife);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(cf.x, cf.y); ctx.rotate(cf.rot);
    ctx.fillStyle = cf.color;
    ctx.fillRect(-cf.w * 0.5, -cf.h * 0.5, cf.w, cf.h);
    ctx.restore();
  }

  // 抛物线投喂小骨头饼干！
  for (const tr of state.flyingTreats) {
    const p = tr.life / tr.maxLife;
    const bx = tr.x0 + (tr.tx - tr.x0) * p;
    const by = tr.y0 + (tr.ty - tr.y0) * p - Math.sin(p * Math.PI) * 145;
    drawBiscuitBone(ctx, bx, by, tr.rot + p * 8, 1 - p * 0.25);
  }

  // 磁吸飞向右上角金库的金爪币！
  for (const fc of state.flyingCoins) {
    const p = fc.life / fc.maxLife;
    const ep = p * p * (3 - 2 * p);
    const cx = fc.x0 + (fc.tx - fc.x0) * ep + Math.sin(p * Math.PI) * fc.arcX;
    const cy = fc.y0 + (fc.ty - fc.y0) * ep - Math.sin(p * Math.PI) * 85;
    drawPawCoinIcon(ctx, cx, cy, 13 * (1 - p * 0.22));
  }

  for (const s of state.sparkles) drawFourPointStar(ctx, s.x, s.y, s.size * (0.6 + 0.4 * Math.max(0, 1 - s.life / s.maxLife)), s.color, Math.max(0, 1 - s.life / s.maxLife));
  for (const h of state.hearts) drawHeart(ctx, h.x, h.y, h.size, h.color || '#ff6f8c', Math.max(0, 1 - h.life / h.maxLife));
  for (const pt of state.popTexts) {
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
    ctx.font = `800 22px ${app.font}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255, 252, 245, 0.94)';
    ctx.strokeText(pt.text, pt.x, pt.y);
    ctx.fillStyle = pt.color;
    ctx.fillText(pt.text, pt.x, pt.y);
    ctx.restore();
  }

  // 4 把 3D 粘土工具跟手绘制！（含 FEVER 黄金蓄力环与 1.48x 超级海绵大爆发！）
  if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry' || state.phase === 'comb') {
    if (state.pointerDown) {
      if (state.phase === 'scrub') {
        if (state.feverTimer > 0) {
          ctx.save();
          const pulse = 1 + Math.sin(state.time * 18) * 0.08;
          const hg = ctx.createRadialGradient(state.pointerX, state.pointerY, 14, state.pointerX, state.pointerY, 108 * pulse);
          hg.addColorStop(0, 'rgba(255, 244, 150, 0.72)');
          hg.addColorStop(0.55, 'rgba(255, 168, 214, 0.36)');
          hg.addColorStop(1, 'rgba(255, 244, 184, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath(); ctx.arc(state.pointerX, state.pointerY, 108 * pulse, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          draw3DSponge(ctx, state.pointerX + 20, state.pointerY - 14, state.toolTilt, 1.44);
        } else {
          if (state.feverMeter > 0.14) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 248, 224, 0.65)';
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(state.pointerX, state.pointerY, 64, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = state.feverMeter > 0.75 ? '#ff7b29' : '#ffd23f';
            ctx.lineWidth = 6; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(state.pointerX, state.pointerY, 64, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * state.feverMeter); ctx.stroke();
            ctx.restore();
          }
          draw3DSponge(ctx, state.pointerX + 20, state.pointerY - 14, state.toolTilt, 1.0);
        }
      } else if (state.phase === 'rinse') draw3DShower(ctx, state.pointerX + 58, state.pointerY - 56, state.toolTilt, true);
      else if (state.phase === 'dry') draw3DDryer(ctx, state.pointerX + 82, state.pointerY - 10, state.toolTilt, true);
      else if (state.phase === 'comb') draw3DComb(ctx, state.pointerX + 26, state.pointerY - 16, state.toolTilt, true);
    } else if (showGuideSponge) {
      const gx = rx + size * 0.65 + Math.sin(state.time * 3.2) * 24;
      const gy = ry + size * 0.52 + Math.cos(state.time * 3.2) * 12;
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
      ctx.save(); ctx.strokeStyle = `rgba(255, 250, 232, ${0.48 + 0.4 * pulse})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(gx - 18, gy + 10, 30 + pulse * 13, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      if (state.phase === 'scrub' && !state.hasTouched) draw3DSponge(ctx, gx, gy, -0.14 + Math.sin(state.time * 3.2) * 0.12, 0.92);
      else if (state.phase === 'rinse') draw3DShower(ctx, gx + 42, gy - 44, -0.08, false);
      else if (state.phase === 'dry') draw3DDryer(ctx, gx + 68, gy, -0.06, false);
      else if (state.phase === 'comb') draw3DComb(ctx, gx + 18, gy - 12, -0.1, false);
    }
  }

  // 情绪气泡 / 彩蛋提示 / 阶段达成横幅（非阻塞高光！）
  if (!isCelebrate && state.stageBanner.timer > 0 && state.stageBanner.text) {
    const p = 1 - state.stageBanner.timer / state.stageBanner.maxTimer;
    const easeIn = Math.min(1, p * 6.5);
    const fadeOut = Math.min(1, state.stageBanner.timer * 3.5);
    const sc = 0.82 + 0.18 * easeIn;
    const by = ry - 38;
    ctx.save();
    ctx.globalAlpha = fadeOut;
    ctx.translate(DESIGN_W * 0.5, by);
    ctx.scale(sc, sc);
    drawRoundedPill(ctx, 0, 0, 440, 64, state.stageBanner.color, '#fffdf5', 3.5, true);
    drawFourPointStar(ctx, -184, -4, 12, '#ffe882', 1);
    drawFourPointStar(ctx, 184, -4, 12, '#ffe882', 1);
    app.drawFittedText(ctx, state.stageBanner.text, 0, -9, 340, 26, { weight: '900', color: '#fffdf7', maxSize: 23, minSize: 16 });
    if (state.stageBanner.sub) {
      app.drawFittedText(ctx, state.stageBanner.sub, 0, 16, 350, 18, { weight: '700', color: 'rgba(255, 250, 232, 0.95)', maxSize: 15, minSize: 12 });
    }
    ctx.restore();
  } else if (!isCelebrate && state.reactionTimer > 0 && state.reactionText) {
    const a = Math.min(1, state.reactionTimer * 2.5), ty = ry - 26;
    ctx.save(); ctx.globalAlpha = a;
    drawRoundedPill(ctx, DESIGN_W * 0.5, ty, 376, 52, state.reactionGood ? '#fff0f5' : '#fff0ec', state.reactionGood ? '#eb6b8c' : '#d95b4b', 3, true);
    app.drawFittedText(ctx, state.reactionText, DESIGN_W * 0.5, ty, 340, 34, { weight: '700', color: state.reactionGood ? '#b52f55' : '#a83324', maxSize: 23, minSize: 15 });
    ctx.restore();
  } else if (!isCelebrate && state.toastTimer > 0 && state.toastText) {
    const a = Math.min(1, state.toastTimer * 2.5), ty = ry - 26 - (1 - a) * 10;
    ctx.save(); ctx.globalAlpha = a;
    drawRoundedPill(ctx, DESIGN_W * 0.5, ty, 476, 56, '#fff3c4', '#9a5a24', 3, true);
    drawFourPointStar(ctx, DESIGN_W * 0.5 - 208, ty, 12, '#f5a623', 1);
    drawFourPointStar(ctx, DESIGN_W * 0.5 + 208, ty, 12, '#f5a623', 1);
    app.drawFittedText(ctx, state.toastText, DESIGN_W * 0.5, ty, 386, 36, { weight: '700', color: '#6e3a12', maxSize: 22, minSize: 14 });
    ctx.restore();
  }

  if (isCelebrate) {
    const bubbleText = state.petBubbleTimer > 0 && state.petBubbleText ? state.petBubbleText : '点我摸头、喂小骨头、拍立得大片！';
    const by = ry - 12;
    ctx.save();
    drawRoundedPill(ctx, DESIGN_W * 0.5, by, 424, 48, 'rgba(255, 251, 240, 0.96)', '#c27b3c', 2.5, true);
    app.drawFittedText(ctx, bubbleText, DESIGN_W * 0.5, by, 388, 30, { weight: '700', color: '#7a3f15', maxSize: 20, minSize: 14 });
    ctx.restore();
  }

  if (state.cameraFlash > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 253, 246, ${Math.min(0.85, state.cameraFlash * 0.85)})`;
    ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
    ctx.restore();
  }
}

function drawWindowSunbeams(ctx) {
  const sway = Math.sin(state.time * 0.65) * 18;
  ctx.save();
  for (const [y0, w0, a] of [[240, 170, 0.09], [490, 210, 0.07]]) {
    const g = ctx.createLinearGradient(DESIGN_W, y0, 120, y0 + 520);
    g.addColorStop(0, `rgba(255, 250, 224, ${a})`);
    g.addColorStop(0.65, `rgba(255, 246, 210, ${a * 0.45})`);
    g.addColorStop(1, 'rgba(255, 246, 210, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(DESIGN_W, y0 + sway);
    ctx.lineTo(DESIGN_W, y0 + w0 + sway);
    ctx.lineTo(100, y0 + w0 + 490 + sway);
    ctx.lineTo(100, y0 + 420 + sway);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawBiscuitBone(ctx, x, y, rot, sc = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(104, 54, 18, 0.28)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#f2b866'; ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-20, -7, 40, 14, 6); ctx.fill();
  for (const [cx, cy] of [[-20, -7], [-20, 7], [20, -7], [20, 7]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#f8cc82';
  ctx.beginPath(); ctx.roundRect(-20, -6, 40, 12, 5); ctx.fill();
  ctx.restore();
}

function drawMudWispLines(ctx, cx, topY, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#8b6240';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (const ox of [-58, 52]) {
    const t = state.time * 2.4 + (ox > 0 ? 1.5 : 0);
    const driftY = (t % 1.4) * 26;
    ctx.beginPath();
    ctx.moveTo(cx + ox, topY + 22 - driftY);
    ctx.bezierCurveTo(
      cx + ox - 12, topY + 8 - driftY,
      cx + ox + 12, topY - 8 - driftY,
      cx + ox - 4, topY - 24 - driftY
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawPuppySheenSweep(ctx, cleanImg, rx, ry, size, progressLeft) {
  if (!sheenCtx || !cleanImg) return;
  const p = 1 - progressLeft; // 0 -> 1
  sheenCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  sheenCtx.save();
  sheenCtx.globalCompositeOperation = 'source-over';
  const sx = -180 + p * (SPRITE_SIZE + 360);
  const g = sheenCtx.createLinearGradient(sx - 75, 0, sx + 75, 160);
  g.addColorStop(0, 'rgba(255, 250, 224, 0)');
  g.addColorStop(0.5, 'rgba(255, 252, 232, 0.72)');
  g.addColorStop(1, 'rgba(255, 250, 224, 0)');
  sheenCtx.fillStyle = g;
  sheenCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  sheenCtx.globalCompositeOperation = 'destination-in';
  sheenCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
  sheenCtx.restore();
  ctx.drawImage(sheenCanvas, rx, ry, size, size);
}

export function getDuckPosition() {
  // 直接绑定在 bg-bath.jpg 浴缸右缘已有的 3D 皮克斯小黄鸭位置，零画风割裂！
  return { x: 534, y: 978 };
}

function drawRubberDuck(ctx, x, y) {
  // 平时在 3D 小黄鸭头顶闪一颗极轻的小星光提示可点；戳中时爆出清脆涟漪圈 + 音符！
  const glint = 0.5 + 0.5 * Math.sin(state.time * 3.4);
  drawFourPointStar(ctx, x + 22, y - 42, 6 + glint * 3.5, '#fff6b8', 0.35 + glint * 0.45);

  if (state.duck.bounce > 0.02) {
    const p = 1 - state.duck.bounce; // 0 -> 1
    ctx.save();
    ctx.globalAlpha = Math.max(0, state.duck.bounce * 0.9);
    ctx.strokeStyle = '#fff5b8';
    ctx.lineWidth = 4 * state.duck.bounce;
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 34 + p * 44, 18 + p * 24, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 可爱跳跃小音符
    const ny = y - 46 - p * 34;
    const nx = x + 16 + Math.sin(p * Math.PI * 2) * 8;
    ctx.fillStyle = '#ff9b38';
    ctx.strokeStyle = '#fffdf7';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(nx, ny, 7, 5.2, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nx + 5, ny - 2); ctx.lineTo(nx + 5, ny - 22); ctx.lineTo(nx + 16, ny - 18); ctx.stroke();
    ctx.restore();
  }
}

// ---------- 4 把 3D 粘土工具绘制 ----------
function draw3DSponge(ctx, x, y, tilt, scaleVal = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(scaleVal, scaleVal);
  if (assets.tools.sponge.loaded && assets.tools.sponge.img) {
    ctx.shadowColor = 'rgba(100, 56, 24, 0.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8;
    ctx.drawImage(assets.tools.sponge.img, -68, -68, 136, 136);
  }
  ctx.restore();
}

function draw3DShower(ctx, x, y, tilt, spraying) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * 0.45);
  if (spraying) {
    ctx.save();
    const cone = ctx.createLinearGradient(-16, 4, -95, 118);
    cone.addColorStop(0, 'rgba(195, 244, 255, 0.62)'); cone.addColorStop(0.65, 'rgba(145, 224, 255, 0.34)'); cone.addColorStop(1, 'rgba(145, 224, 255, 0.0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.moveTo(-42, -14); ctx.lineTo(-8, 22); ctx.lineTo(-60, 132); ctx.lineTo(-125, 92); ctx.closePath(); ctx.fill();
    for (let i = -3; i <= 3; i++) {
      ctx.strokeStyle = 'rgba(225, 250, 255, 0.85)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.setLineDash([16, 12]); ctx.lineDashOffset = -state.time * 540 + i * 9;
      ctx.beginPath(); ctx.moveTo(-26 + i * 5.5, 2 + i * 4.5); ctx.lineTo(-92 + i * 11, 108 + i * 7); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.restore();
  }
  if (assets.tools.shower.loaded && assets.tools.shower.img) {
    ctx.shadowColor = 'rgba(80, 56, 36, 0.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8;
    ctx.drawImage(assets.tools.shower.img, -74, -74, 148, 148);
  }
  ctx.restore();
}

function draw3DDryer(ctx, x, y, tilt, blowing) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * 0.35);
  if (blowing) {
    ctx.save();
    const wg = ctx.createLinearGradient(-56, -8, -170, -8);
    wg.addColorStop(0, 'rgba(255, 242, 188, 0.56)'); wg.addColorStop(0.65, 'rgba(255, 228, 145, 0.24)'); wg.addColorStop(1, 'rgba(255, 228, 145, 0.0)');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.moveTo(-58, -24); ctx.lineTo(-58, 8); ctx.lineTo(-175, 38); ctx.lineTo(-175, -54); ctx.closePath(); ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = 'rgba(255, 248, 212, 0.86)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.setLineDash([18, 14]); ctx.lineDashOffset = state.time * 580 + i * 8;
      ctx.beginPath(); ctx.moveTo(-60, -8 + i * 8); ctx.lineTo(-168, -8 + i * 19); ctx.stroke();
    }
    ctx.setLineDash([]); ctx.restore();
  }
  if (assets.tools.dryer.loaded && assets.tools.dryer.img) {
    ctx.shadowColor = 'rgba(100, 56, 36, 0.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8;
    ctx.drawImage(assets.tools.dryer.img, -72, -72, 144, 144);
  }
  ctx.restore();
}

function draw3DComb(ctx, x, y, tilt, brushing) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.22 + tilt * 0.6);
  if (brushing) {
    const g = ctx.createRadialGradient(-20, 10, 6, -20, 10, 56);
    g.addColorStop(0, 'rgba(255, 246, 195, 0.70)'); g.addColorStop(1, 'rgba(255, 246, 195, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-20, 10, 56, 0, Math.PI * 2); ctx.fill();
  }
  if (assets.tools.comb.loaded && assets.tools.comb.img) {
    ctx.shadowColor = 'rgba(100, 56, 24, 0.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 8;
    ctx.drawImage(assets.tools.comb.img, -72, -72, 144, 144);
  }
  ctx.restore();
}

export function drawPuppyAccessory(ctx, rx, ry, size, cfg, accId) {
  ctx.save();
  if (accId === 'flower') {
    const fx = rx + (cfg.headTop.x - 0.14) * size, fy = ry + (cfg.headTop.y + 0.04) * size, sc = size / 420;
    ctx.translate(fx, fy); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(120, 42, 54, 0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#5bb85d';
    ctx.beginPath(); ctx.ellipse(-18, 12, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5;
      const px = Math.cos(ang) * 14, py = Math.sin(ang) * 14;
      const pg = ctx.createRadialGradient(px - 3, py - 3, 2, px, py, 13);
      pg.addColorStop(0, '#ff9cb0'); pg.addColorStop(1, '#f25573');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(px, py, 12.5, 0, Math.PI * 2); ctx.fill();
    }
    const cg = ctx.createRadialGradient(-3, -3, 2, 0, 0, 11);
    cg.addColorStop(0, '#fff4a3'); cg.addColorStop(1, '#f5b82e');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, Math.PI * 2); ctx.fill();
  } else if (accId === 'shades' && cfg.eyes && cfg.eyes.length === 2) {
    const e0 = cfg.eyes[0], e1 = cfg.eyes[1];
    const lx = rx + e0.x * size, ly = ry + e0.y * size, rx2 = rx + e1.x * size, ry2 = ry + e1.y * size;
    const lensW = (rx2 - lx) * 0.46, lensH = lensW * 0.72, lw = Math.max(2, (size / 420) * 4.2);
    ctx.shadowColor = 'rgba(20, 18, 28, 0.30)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    const lg = ctx.createLinearGradient(0, ly - lensH * 0.5, 0, ly + lensH * 0.5);
    lg.addColorStop(0, '#343b4a'); lg.addColorStop(1, '#14171f');
    ctx.fillStyle = lg; ctx.strokeStyle = '#ffd859'; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.roundRect(lx - lensW * 0.52, ly - lensH * 0.5, lensW, lensH, lensH * 0.36); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(rx2 - lensW * 0.48, ry2 - lensH * 0.5, lensW, lensH, lensH * 0.36); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx + lensW * 0.48, ly - lw); ctx.lineTo(rx2 - lensW * 0.48, ry2 - lw); ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.52)'; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx - lensW * 0.28, ly - lensH * 0.24); ctx.lineTo(lx + lensW * 0.05, ly + lensH * 0.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx2 - lensW * 0.24, ry2 - lensH * 0.24); ctx.lineTo(rx2 + lensW * 0.08, ry2 + lensH * 0.18); ctx.stroke();
  } else if (accId === 'cap') {
    const cx = rx + cfg.headTop.x * size, cy = ry + cfg.headTop.y * size, sc = size / 420;
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(130, 54, 78, 0.22)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    const g = ctx.createLinearGradient(0, -56, 0, 20); g.addColorStop(0, '#ffd0de'); g.addColorStop(0.55, '#ffa1ba'); g.addColorStop(1, '#eb7192');
    ctx.fillStyle = g; ctx.strokeStyle = '#c84d6c'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, -14, 72, 42, 0, Math.PI, Math.PI * 2); ctx.quadraticCurveTo(78, 12, 0, 14); ctx.quadraticCurveTo(-78, 12, -72, -14); ctx.fill(); ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    for (const [px, py] of [[-36, -24], [0, -34], [36, -22], [-18, -12], [20, -10]]) { ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff5f8';
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath(); ctx.arc(i * 12.5, 9 + Math.cos(i * 0.28) * 5, 7.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (accId === 'bowtie') {
    const cx = rx + 0.50 * size, cy = ry + 0.63 * size, sc = size / 420;
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(110, 28, 36, 0.28)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    const bg = ctx.createLinearGradient(-34, -18, 34, 18);
    bg.addColorStop(0, '#ff647f'); bg.addColorStop(1, '#d63352');
    ctx.fillStyle = bg; ctx.strokeStyle = '#8c1d34'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-36, -24, -36, 0); ctx.quadraticCurveTo(-36, 24, -4, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(36, -24, 36, 0); ctx.quadraticCurveTo(36, 24, 4, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd859';
    ctx.beginPath(); ctx.roundRect(-10, -10, 20, 20, 7); ctx.fill(); ctx.stroke();
  } else if (accId === 'berry') {
    // SR 草莓发卡
    const fx = rx + (cfg.headTop.x + 0.14) * size, fy = ry + (cfg.headTop.y + 0.03) * size, sc = size / 420;
    ctx.translate(fx, fy); ctx.rotate(0.28); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(130, 24, 44, 0.26)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    const sg = ctx.createRadialGradient(-6, -6, 3, 0, 2, 24);
    sg.addColorStop(0, '#ff7a92'); sg.addColorStop(0.65, '#e83354'); sg.addColorStop(1, '#b51835');
    ctx.fillStyle = sg; ctx.strokeStyle = '#8c152b'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.bezierCurveTo(-22, 10, -22, -16, 0, -14); ctx.bezierCurveTo(22, -16, 22, 10, 0, 22); ctx.fill(); ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#ffe994';
    for (const [sx, sy] of [[-7, -3], [6, -2], [-4, 7], [5, 8], [0, 2]]) { ctx.beginPath(); ctx.ellipse(sx, sy, 1.8, 2.8, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#4fb854';
    ctx.beginPath(); ctx.ellipse(-7, -14, 9, 4.5, -0.35, 0, Math.PI * 2); ctx.ellipse(7, -14, 9, 4.5, 0.35, 0, Math.PI * 2); ctx.fill();
  } else if (accId === 'halo') {
    // SR 悬浮天使光环
    const cx = rx + cfg.headTop.x * size, cy = ry + (cfg.headTop.y - 0.08) * size + Math.sin(state.time * 4) * 4, sc = size / 420;
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(255, 224, 96, 0.85)'; ctx.shadowBlur = 18;
    ctx.strokeStyle = '#fff5b8'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 16, 0, 0, Math.PI * 2); ctx.stroke();
    drawFourPointStar(ctx, -48, -10, 9, '#ffffff', 0.95);
    drawFourPointStar(ctx, 50, 4, 8, '#fff7c2', 0.95);
  } else if (accId === 'crown') {
    // SSR 金色宝石小皇冠
    const cx = rx + cfg.headTop.x * size, cy = ry + (cfg.headTop.y - 0.02) * size, sc = size / 420;
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(146, 86, 12, 0.32)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    const cg = ctx.createLinearGradient(0, -44, 0, 14);
    cg.addColorStop(0, '#fff5a6'); cg.addColorStop(0.5, '#ffd03b'); cg.addColorStop(1, '#d98b16');
    ctx.fillStyle = cg; ctx.strokeStyle = '#9c5a0c'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-42, 10); ctx.lineTo(-48, -28); ctx.lineTo(-20, -10); ctx.lineTo(0, -38);
    ctx.lineTo(20, -10); ctx.lineTo(48, -28); ctx.lineTo(42, 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.shadowColor = 'transparent';
    // 皇冠顶珠 + 中心红宝石
    for (const [bx, by] of [[-48, -30], [0, -41], [48, -30]]) {
      ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(0, -4, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4ad295'; ctx.beginPath(); ctx.arc(-22, 0, 5, 0, Math.PI * 2); ctx.arc(22, 0, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawPawCoinIcon(ctx, cx, cy, r = 13) {
  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#fff5a8'); g.addColorStop(0.55, '#ffd03b'); g.addColorStop(1, '#d98916');
  ctx.fillStyle = g; ctx.strokeStyle = '#9c5a0c'; ctx.lineWidth = Math.max(1.5, r * 0.16);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // 中心小肉垫
  ctx.fillStyle = '#9c5a0c';
  ctx.beginPath(); ctx.ellipse(0, r * 0.18, r * 0.32, r * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  for (const [ox, oy] of [[-0.32, -0.18], [0, -0.32], [0.32, -0.18]]) {
    ctx.beginPath(); ctx.arc(ox * r, oy * r, r * 0.14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawCelebrateHalo(ctx, cx, cy, r) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
  glow.addColorStop(0, 'rgba(255, 250, 224, 0.92)'); glow.addColorStop(0.55, 'rgba(255, 232, 168, 0.50)'); glow.addColorStop(1, 'rgba(255, 232, 168, 0.0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.translate(cx, cy); ctx.rotate(state.time * 0.25); ctx.fillStyle = 'rgba(255, 248, 212, 0.26)';
  for (let i = 0; i < 10; i++) { ctx.rotate((Math.PI * 2) / 10); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -r * 0.92); ctx.lineTo(18, -r * 0.92); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  for (const [ox, oy, sz, ph] of [[-r * 0.72, -r * 0.42, 12, 0], [r * 0.76, -r * 0.35, 14, 1.5], [-r * 0.68, r * 0.34, 10, 3.1], [r * 0.70, r * 0.30, 11, 4.4]]) {
    drawFourPointStar(ctx, cx + ox, cy + oy, sz * (0.55 + 0.45 * Math.sin(state.time * 4.0 + ph)), '#fff4b8', 0.9);
  }
}

function drawForegroundTubFoam(ctx, cx, baseY) {
  const puffs = [
    [-142, -8, 22, 0.72], [-116, -2, 28, 0.84], [-82, 4, 25, 0.88],
    [-46, 8, 30, 0.90], [-10, 12, 26, 0.92], [26, 11, 29, 0.90],
    [64, 8, 25, 0.88], [98, 4, 27, 0.84], [126, 0, 21, 0.74],
    [-104, 14, 20, 0.65], [-60, 18, 24, 0.72], [-18, 22, 25, 0.74],
    [22, 21, 24, 0.72], [68, 17, 22, 0.68], [108, 13, 18, 0.60],
  ];
  ctx.save();
  for (const [ox, oy, r, a] of puffs) drawSculptedFoamBubble(ctx, cx + ox, baseY + oy + Math.sin(state.time * 2.0 + ox * 0.04) * 2.0, r, a * 0.86);
  ctx.restore();
}

function drawIridescentBubble(ctx, x, y, r, alpha, scent) {
  ctx.save(); ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.68)');
  g.addColorStop(0.65, scent ? scent.bubbleEdge : 'rgba(255,235,245,0.18)');
  g.addColorStop(0.88, scent ? scent.bubbleRim : 'rgba(180,235,255,0.38)');
  g.addColorStop(1, 'rgba(255,255,255,0.75)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.32, r * 0.24, r * 0.14, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFourPointStar(ctx, x, y, r, color, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4, rad = i % 2 === 0 ? r : r * 0.32;
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

export function drawFivePointStar(ctx, cx, cy, r, fill, stroke) {
  ctx.save(); ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 === 0 ? r : r * 0.45;
    const x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}

export function drawHeart(ctx, x, y, size, color, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.6, -size * 0.2, -size * 0.5, -size * 0.75, 0, -size * 0.3);
  ctx.bezierCurveTo(size * 0.5, -size * 0.75, size * 0.6, -size * 0.2, 0, size * 0.35);
  ctx.fill(); ctx.restore();
}

export function drawSpeakerIcon(ctx, cx, cy, muted) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = '#6e3f1c'; ctx.strokeStyle = '#6e3f1c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(-5, -5); ctx.lineTo(2, -11); ctx.lineTo(2, 11); ctx.lineTo(-5, 5); ctx.lineTo(-11, 5); ctx.closePath(); ctx.fill();
  if (muted) {
    ctx.strokeStyle = '#d4503f';
    ctx.beginPath(); ctx.moveTo(6, -5); ctx.lineTo(14, 5); ctx.moveTo(14, -5); ctx.lineTo(6, 5); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(4, 0, 6, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(4, 0, 11, -0.7, 0.7); ctx.stroke();
  }
  ctx.restore();
}

export function drawRoundedPill(ctx, cx, cy, w, h, fill, stroke, lineW = 3, withShadow = false) {
  const x = cx - w * 0.5, y = cy - h * 0.5, r = h * 0.5;
  ctx.save();
  if (withShadow) { ctx.fillStyle = 'rgba(104, 54, 24, 0.20)'; ctx.beginPath(); ctx.roundRect(x, y + 6, w, h, r); ctx.fill(); }
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineW; ctx.stroke(); }
  ctx.restore();
}

export function drawGlossyButton(ctx, app, box, label, bgColor = '#2fa37a', borderColor = '#fffaf0') {
  const { x, y, w, h } = box, r = h * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(90, 44, 18, 0.28)'; ctx.beginPath(); ctx.roundRect(x, y + 7, w, h, r); ctx.fill();
  ctx.fillStyle = bgColor; ctx.strokeStyle = borderColor; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath(); ctx.roundRect(x + 14, y + 6, w - 28, h * 0.42, r * 0.6); ctx.fill();
  app.drawFittedText(ctx, label, x + w * 0.5, y + h * 0.5, w - 44, h - 18, {
    weight: '700', color: '#fffdf7', maxSize: 30, minSize: 18,
  });
  ctx.restore();
}

export function drawChunkyTitle(ctx, font, text, cx, cy, size = 76) {
  ctx.save(); ctx.font = `900 ${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(104, 52, 24, 0.30)'; ctx.strokeText(text, cx, cy + 7);
  ctx.strokeStyle = '#743c1c'; ctx.strokeText(text, cx, cy);
  ctx.fillStyle = '#fffbf0'; ctx.fillText(text, cx, cy); ctx.restore();
}

export function getArchiveSnapshot() {
  return {
    v: 5,
    washedCount: state.washedCount,
    unlockedIds: state.unlockedIds.slice(),
    puppyIndex: state.puppyIndex,
    bestSec: state.bestSec,
    scentId: state.scentId,
    coins: state.coins,
    xp: state.xp,
    ownedAccessories: state.ownedAccessories.slice(),
  };
}

export function mergeArchiveRestore(saved) {
  if (!saved || typeof saved !== 'object') return;
  if (typeof saved.washedCount === 'number' && saved.washedCount > state.washedCount) state.washedCount = saved.washedCount;
  if (Array.isArray(saved.unlockedIds)) state.unlockedIds = Array.from(new Set([...state.unlockedIds, ...saved.unlockedIds]));
  if (typeof saved.bestSec === 'number' && saved.bestSec > 0) {
    if (state.bestSec <= 0 || saved.bestSec < state.bestSec) state.bestSec = saved.bestSec;
  }
  if (typeof saved.scentId === 'string' && SCENTS.some((s) => s.id === saved.scentId)) state.scentId = saved.scentId;
  if (typeof saved.coins === 'number' && saved.coins > state.coins) state.coins = saved.coins;
  if (typeof saved.xp === 'number' && saved.xp > state.xp) state.xp = saved.xp;
  if (Array.isArray(saved.ownedAccessories)) {
    state.ownedAccessories = Array.from(new Set([...state.ownedAccessories, ...saved.ownedAccessories]));
  }
}
