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

export const ACCESSORIES = [
  { id: 'none', label: '原味' },
  { id: 'flower', label: '小红花' },
  { id: 'shades', label: '酷墨镜' },
  { id: 'cap', label: '粉浴帽' },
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
const COMB_WORDS = ['顺滑+1', '好舒服~', '毛发光亮!', '软乎乎~'];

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
  // 完整 4 步宠物 SPA 循环：scrub(香氛搓泥) -> rinse(3D花洒) -> shaking(甩水珠) -> dry(3D吹干) -> comb(3D梳毛) -> celebrate
  phase: 'scrub',
  phaseTime: 0,
  stepPercent: 0,
  overallPercent: 0,
  hasTouched: false,
  // 香味选择
  scentId: 'sakura',
  // 极速计时器（首次触碰起表，绝不判负！）
  timerRunning: false,
  elapsedSec: 0,
  durationSec: 0,
  bestSec: 0, // 云存档个人最快纪录（0 表示尚无纪录）
  isNewRecord: false,
  muted: false,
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
  // 配饰 & 摸头
  accessory: 'none',
  petCount: 0,
  petBubbleText: '',
  petBubbleTimer: 0,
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
  // 彩蛋 / 障碍 / 第4步炸毛簇
  foundEggs: {},
  toastText: '',
  toastTimer: 0,
  debris: [],
  clumps: [],
  tufts: [], // 吹干后的 6 处可爱炸毛小呆毛（用3D梳子梳顺！）
  // 粒子
  foam: [],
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
  state.toastText = `已换上「${s.name}」沐浴露！`;
  state.toastTimer = 2.0;
  playBubblePop(1.3);
  const rect = state.stageRect;
  spawnSparkleBurst(rect.x + rect.size * 0.5, rect.y + rect.size * 0.45, 10, s.sparkle);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

export function isSSRUnlocked() {
  return state.washedCount >= 2 || state.unlockedIds.includes('spotted') || state.unlockedIds.length >= 2;
}

// ---------- Web Audio 4 种工具专属 ASMR 音效 ----------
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
  const pitchLift = Math.min(260, state.comboHeat * 180);
  playFilteredBurst((hit ? 700 : 1220) + pitchLift + Math.random() * 260, 1.6, hit ? 0.085 : 0.034, 0.095, 78);
}

export function playWaterSpraySound() {
  playFilteredBurst(1880 + Math.random() * 340, 0.72, 0.072, 0.13, 92);
}

export function playDryerWindSound() {
  playFilteredBurst(350 + Math.random() * 80, 1.15, 0.082, 0.14, 96);
}

export function playCombBrushSound() {
  // 丝滑温柔的梳毛沙沙声
  playFilteredBurst(2400 + Math.random() * 500, 2.2, 0.048, 0.09, 85);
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
  state.fluffGlow = 0;
  state.windPush = 0;
  state.foam = [];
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
  state.toastText = `泥搓净啦！拖动花洒冲走${getCurrentScent().shortName}泡`;
  state.toastTimer = 2.4;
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
  state.toastText = '拿吹风机吹干水珠，吹出炸毛小团子！';
  state.toastTimer = 2.4;
  playStepChime([587.3, 740.0, 880.0]);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

// ---------- 第 4 步（全新！）：3D 焦糖木柄气垫梳·把炸毛小呆毛梳顺抛光 ----------
function enterCombStage(app) {
  wetCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.phase = 'comb';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 82;
  state.windPush = 0;
  state.hintSpot = null;
  resetPointerState();

  // 吹干后在头顶/双颊/胸口/爪爪冒出 6 处可爱蓬松炸毛，梳顺即发光通关！
  state.tufts = [
    { u: 0.48, v: 0.23, angle: -0.2, smooth: 0, done: false },
    { u: 0.27, v: 0.44, angle: -1.1, smooth: 0, done: false },
    { u: 0.73, v: 0.44, angle: 1.1, smooth: 0, done: false },
    { u: 0.50, v: 0.61, angle: 0.1, smooth: 0, done: false },
    { u: 0.34, v: 0.76, angle: -0.7, smooth: 0, done: false },
    { u: 0.66, v: 0.76, angle: 0.7, smooth: 0, done: false },
  ];

  state.toastText = '吹成炸毛啦！用气垫梳顺毛抛光';
  state.toastTimer = 2.4;
  playStepChime([659.25, 783.99, 987.77]);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

// ---------- 完成全部 4 步 SPA + 计算极速纪录与段位 ----------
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
  state.windPush = 0;
  state.hintSpot = null;
  state.foam = [];
  state.windStreaks = [];
  resetPointerState();

  // 刷新个人极速纪录！
  if (state.bestSec <= 0 || state.durationSec < state.bestSec) {
    state.bestSec = state.durationSec;
    state.isNewRecord = true;
  } else {
    state.isNewRecord = false;
  }

  const wasSSRUnlocked = isSSRUnlocked();
  state.washedCount += 1;
  const id = getCurrentPuppy().id;
  if (!state.unlockedIds.includes(id)) state.unlockedIds.push(id);

  if (state.eyeHitCount === 0 && state.durationSec <= 25) {
    state.gradeRank = 'SSS'; state.gradeStars = 3; state.gradeTitle = '极速金牌SPA大师';
  } else if (state.eyeHitCount === 0) {
    state.gradeRank = 'SS'; state.gradeStars = 3; state.gradeTitle = '细心温柔宠狗天使';
  } else if (state.durationSec <= 25) {
    state.gradeRank = 'S+'; state.gradeStars = 2; state.gradeTitle = '闪电手速洗狗侠';
  } else if (state.eyeHitCount <= 2) {
    state.gradeRank = 'S'; state.gradeStars = 2; state.gradeTitle = '治愈系泡泡洗护师';
  } else {
    state.gradeRank = 'A+'; state.gradeStars = 2; state.gradeTitle = '暴力冲眼搓澡战神';
  }

  if (!wasSSRUnlocked && isSSRUnlocked()) {
    state.petBubbleText = '已解锁隐藏SSR·皇冠星宝！';
    state.petBubbleTimer = 4.0;
  }

  playStepChime([523.25, 659.25, 783.99, 1046.5]);
  const rect = state.stageRect;
  spawnSparkleBurst(rect.x + rect.size * 0.5, rect.y + rect.size * 0.35, 30, getCurrentScent().sparkle);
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

export function setAccessory(accId) { state.accessory = accId; state.squishVel = 2.0; playBubblePop(1.2); }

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
  state.squishVel = 2.5; state.earWiggle = 1.0; state.happyTimer = 1.1;
  state.petBubbleText = PET_LINES[(state.petCount - 1) % PET_LINES.length];
  state.petBubbleTimer = 2.1;
  playHappyYip();
  spawnHearts(px, py - 24, 5);
  spawnSparkleBurst(px, py - 10, 9, getCurrentScent().sparkle);
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

// ---------- 统一交互入口（4 步完整 SPA！） ----------
export function interactAtDesignPoint(px, py, isTapBurst, app, allowAutoAdvance = true) {
  if (state.phase !== 'scrub' && state.phase !== 'rinse' && state.phase !== 'dry' && state.phase !== 'comb') return false;
  if (mudInitializedFor !== state.puppyIndex) {
    if (!buildMudForPuppy(state.puppyIndex, false)) return false;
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
  // 首次在全屏详情动手指即开始极速计时！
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
    state.comboHeat = Math.min(1, state.comboHeat + 0.045);
  }

  // ===== 第 1 步：香氛海绵搓泥 =====
  if (state.phase === 'scrub') {
    const brushR = isTapBurst ? 70 : 50;
    const hitMud = sampleTrackHasAlpha(mudTrackCtx, u, v, 4, 48);
    const cleanImg = assets.puppies[state.puppyIndex] && assets.puppies[state.puppyIndex].img;
    const scent = getCurrentScent();

    eraseStroke(mudCtx, mudTrackCtx, fromU, fromV, dx, dy, steps, brushR, 0.90, (cu, cv, s) => {
      if (hitMud && cleanImg && (s === steps || s % 2 === 0)) {
        stampLatherOnFoamCanvas(cu, cv, brushR * 0.72, cleanImg);
      }
    });

    for (const d of state.debris) {
      if (!d.detached && Math.hypot(d.u * SPRITE_SIZE - u, d.v * SPRITE_SIZE - v) < brushR + 28) {
        d.detached = true; d.vx = (Math.random() - 0.5) * 240; d.vy = -130 - Math.random() * 100; d.vr = (Math.random() - 0.5) * 9;
        playBubblePop(1.25);
      }
    }
    for (const c of state.clumps) {
      if (!c.popped && Math.hypot(c.u * SPRITE_SIZE - u, c.v * SPRITE_SIZE - v) < brushR + c.r + 6) {
        if (isTapBurst || dist > 14) {
          c.hp -= 1; c.wobble = 1.0;
          if (c.hp <= 0) {
            c.popped = true;
            const cx = rect.x + c.u * rect.size, cy = rect.y + c.v * rect.size;
            spawnSparkleBurst(cx, cy, 12, scent.sparkle);
            spawnMudFlecks(cx, cy, 10);
            spawnPopText(cx, cy - 16, c.kind === 'burr' ? '啵！苍耳掉啦' : '泥球搓爆啦！', '#d96628');
            playStepChime([680, 1020]);
          }
        }
      }
    }

    checkEyeSplash(u, v);
    checkTickleBelly(u, v, px, py);
    state.squishVel = Math.max(state.squishVel, hitMud ? 1.85 : 0.95);
    state.happyTimer = Math.max(state.happyTimer, 0.45);
    playScrubSound(hitMud);

    if (hitMud) {
      spawnFoamBurst(px, py, isTapBurst ? 11 : 4);
      spawnMudFlecks(px, py, isTapBurst ? 6 : 2);
      if (scent.petal && Math.random() < 0.35) spawnPetal(px, py);
      else if (Math.random() < 0.22) spawnSparkleBurst(px, py, 2, scent.sparkle);
      if (Math.random() < 0.25 || isTapBurst) playBubblePop(1 + state.comboHeat * 0.35);
      vibrateThrottled(app, 110);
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
    state.happyTimer = Math.max(state.happyTimer, 0.45);
    playWaterSpraySound();

    for (let i = 0; i < (isTapBurst ? 10 : 5); i++) {
      state.droplets.push({
        x: px + (Math.random() - 0.5) * 48, y: py + (Math.random() - 0.5) * 34,
        vx: (Math.random() - 0.5) * 165, vy: -35 + Math.random() * 190,
        r: 3.5 + Math.random() * 4, color: i % 2 === 0 ? 'rgba(205, 245, 255, 0.92)' : 'rgba(135, 214, 252, 0.85)',
        life: 0, maxLife: 0.48, gravity: 540,
      });
    }
    if (hitFoam) vibrateThrottled(app, 120);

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

    state.windPush = Math.max(-0.085, state.windPush - 0.032);
    state.squishVel = Math.max(state.squishVel, 1.15);
    state.happyTimer = Math.max(state.happyTimer, 0.5);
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
  // ===== 第 4 步：3D 焦糖木柄气垫梳·顺毛抛光！ =====
  else if (state.phase === 'comb') {
    playCombBrushSound();
    state.squishVel = Math.max(state.squishVel, 1.35);
    state.happyTimer = Math.max(state.happyTimer, 0.65);

    const scent = getCurrentScent();
    if (Math.random() < 0.45 || isTapBurst) {
      spawnSparkleBurst(px, py, 2, scent.sparkle);
    }

    let doneCount = 0;
    let firstRemaining = null;
    for (const tf of state.tufts) {
      if (tf.done) { doneCount++; continue; }
      const d = Math.hypot(tf.u * SPRITE_SIZE - u, tf.v * SPRITE_SIZE - v);
      if (d < 84) {
        tf.smooth += isTapBurst ? 0.55 : Math.max(0.28, dist * 0.018);
        if (tf.smooth >= 1) {
          tf.done = true;
          doneCount++;
          const tx = rect.x + tf.u * rect.size, ty = rect.y + tf.v * rect.size;
          spawnSparkleBurst(tx, ty, 12, '#ffe169');
          spawnHearts(tx, ty - 16, 2);
          spawnPopText(tx, ty - 18, COMB_WORDS[doneCount % COMB_WORDS.length], '#c96f1e');
          playStepChime([659.25 + doneCount * 55, 987.77 + doneCount * 60]);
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

function spawnPetal(x, y) {
  if (state.petals.length > 36) state.petals.shift();
  state.petals.push({
    x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 20,
    vx: (Math.random() - 0.5) * 65, vy: -35 - Math.random() * 45,
    rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 5,
    size: 8 + Math.random() * 5, life: 0, maxLife: 1.5,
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

function spawnHearts(x, y, count) {
  for (let i = 0; i < count; i++) {
    state.hearts.push({
      x: x + (Math.random() - 0.5) * 120, y: y + (Math.random() - 0.5) * 40,
      vy: -60 - Math.random() * 48, vx: (Math.random() - 0.5) * 38,
      size: 14 + Math.random() * 10, life: 0, maxLife: 1.0 + Math.random() * 0.5,
    });
  }
}

function spawnPopText(x, y, text, color) {
  state.popTexts.push({ x, y, text, color, life: 0, maxLife: 1.05 });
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
    state.shakeAngle = Math.sin(state.phaseTime * 42) * 0.14 * (1 - state.phaseTime / 0.8);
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
    if (state.phaseTime >= 0.8) { state.shakeAngle = 0; enterDryStage(appRef); }
  } else if (state.phase === 'celebrate') {
    state.phaseTime += dt;
  }
}

// ---------- 共享舞台渲染 ----------
export function drawBathroomStage(ctx, app, options = {}) {
  const { showGuideSponge = false, isCelebrate = false } = options;

  if (assets.bgLoaded && assets.bg) ctx.drawImage(assets.bg, 0, 0, DESIGN_W, DESIGN_H);
  else {
    const g = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
    g.addColorStop(0, '#fae5cc'); g.addColorStop(1, '#ecc7a1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  }

  for (const b of state.ambientBubbles) drawIridescentBubble(ctx, b.x, b.y, b.r, b.alpha);

  const size = isCelebrate ? 416 : 470;
  const rx = (DESIGN_W - size) * 0.5 - (isCelebrate ? 0 : 6);
  const ry = isCelebrate ? 366 : 592;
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
  const fluffBoost = state.fluffGlow * 0.03;
  const sx = 1 + fluffBoost + state.squish * 0.08 - breath * 0.5;
  const sy = 1 + fluffBoost - state.squish * 0.07 + breath;
  const wobble = state.phase === 'shaking'
    ? state.shakeAngle
    : state.windPush + (state.happyTimer > 0 ? Math.sin(state.time * 18) * 0.025 : 0) + Math.sin(state.time * 10) * state.earWiggle * 0.045;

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

    // 第 1 步障碍物
    if (state.phase === 'scrub') {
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
          bg.addColorStop(0, '#8cc256'); bg.addColorStop(1, '#3e6625');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, c.r * 0.85, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(42, 22, 8, 0.35)';
          ctx.beginPath(); ctx.ellipse(2, 5, c.r * 1.08, c.r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
          const mg = ctx.createRadialGradient(-6, -7, 2, 0, 0, c.r * 1.15);
          mg.addColorStop(0, '#8f5a30'); mg.addColorStop(0.55, '#593317'); mg.addColorStop(1, '#381e0b');
          ctx.fillStyle = mg;
          ctx.beginPath(); ctx.arc(0, 0, c.r * 0.9, 0, Math.PI * 2); ctx.arc(-9, 5, c.r * 0.56, 0, Math.PI * 2); ctx.arc(10, 4, c.r * 0.52, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255, 232, 200, 0.42)';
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

    // 第 4 步：吹干后的可爱“炸毛小呆毛”（翘起来的卷卷毛簇，梳顺即消失发光！）
    if (state.phase === 'comb') {
      for (const tf of state.tufts) {
        if (tf.done) continue;
        const tx = rx + tf.u * size, ty = ry + tf.v * size;
        const shrink = Math.max(0.2, 1 - tf.smooth * 0.8);
        const sway = Math.sin(state.time * 5 + tf.u * 10) * 0.14;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(tf.angle + sway);
        ctx.scale(shrink, shrink);
        // 翘起的 3 根可爱蓬松卷毛线条 + 柔光定位圈
        ctx.strokeStyle = 'rgba(255, 240, 185, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();

        ctx.strokeStyle = cfg.furColor || '#d9984e';
        ctx.lineWidth = 5.5; ctx.lineCap = 'round';
        for (const [ox, cy1, tx1, ty1] of [[-8, -12, -16, -24], [0, -16, 4, -30], [8, -11, 18, -22]]) {
          ctx.beginPath();
          ctx.moveTo(ox, 6);
          ctx.quadraticCurveTo(ox * 1.4, cy1, tx1, ty1);
          ctx.stroke();
        }
        // 高光毛丝
        ctx.strokeStyle = 'rgba(255, 250, 236, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(0, -14, 4, -27); ctx.stroke();
        ctx.restore();
      }
    }

    // 柔边委屈闭眼 + 小汗滴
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

  // 智能残点黄光圈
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

  if (!isCelebrate) drawForegroundTubFoam(ctx, anchorX - 6, ry + size * 0.91);

  for (const f of state.foam) drawSculptedFoamBubble(ctx, f.x, f.y, f.r, Math.min(1, (1 - f.life / f.maxLife) * 1.5) * 0.88, f.scent);
  for (const pt of state.petals) {
    const a = Math.max(0, 1 - pt.life / pt.maxLife);
    ctx.save(); ctx.globalAlpha = a * 0.9; ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
    ctx.fillStyle = '#ffa8c8';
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
  for (const s of state.sparkles) drawFourPointStar(ctx, s.x, s.y, s.size * (0.6 + 0.4 * Math.max(0, 1 - s.life / s.maxLife)), s.color, Math.max(0, 1 - s.life / s.maxLife));
  for (const h of state.hearts) drawHeart(ctx, h.x, h.y, h.size, '#ff6f8c', Math.max(0, 1 - h.life / h.maxLife));
  for (const pt of state.popTexts) {
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
    app.drawFittedText(ctx, pt.text, pt.x, pt.y, 200, 30, { weight: '800', color: pt.color, maxSize: 22, minSize: 15 });
    ctx.restore();
  }

  // 4 把 3D 粘土工具跟手绘制！
  if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry' || state.phase === 'comb') {
    if (state.pointerDown) {
      if (state.phase === 'scrub') draw3DSponge(ctx, state.pointerX + 20, state.pointerY - 14, state.toolTilt, 1.0);
      else if (state.phase === 'rinse') draw3DShower(ctx, state.pointerX + 58, state.pointerY - 56, state.toolTilt, true);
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

  // 情绪气泡 / 彩蛋提示
  if (!isCelebrate && state.reactionTimer > 0 && state.reactionText) {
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
    const bubbleText = state.petBubbleTimer > 0 && state.petBubbleText ? state.petBubbleText : '点我摸摸头，还能换小配饰哦！';
    const by = ry - 12;
    ctx.save();
    drawRoundedPill(ctx, DESIGN_W * 0.5, by, 388, 48, 'rgba(255, 251, 240, 0.96)', '#c27b3c', 2.5, true);
    app.drawFittedText(ctx, bubbleText, DESIGN_W * 0.5, by, 352, 30, { weight: '700', color: '#7a3f15', maxSize: 21, minSize: 14 });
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
    // 梳毛柔顺金光拖尾
    const g = ctx.createRadialGradient(-20, 10, 6, -20, 10, 52);
    g.addColorStop(0, 'rgba(255, 246, 195, 0.65)'); g.addColorStop(1, 'rgba(255, 246, 195, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-20, 10, 52, 0, Math.PI * 2); ctx.fill();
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
    for (let i = 0; i < 5; i++) { const ang = (i * Math.PI * 2) / 5; ctx.fillStyle = '#ff6b81'; ctx.beginPath(); ctx.arc(Math.cos(ang) * 14, Math.sin(ang) * 14, 12, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffe169'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  } else if (accId === 'shades' && cfg.eyes && cfg.eyes.length === 2) {
    const e0 = cfg.eyes[0], e1 = cfg.eyes[1];
    const lx = rx + e0.x * size, ly = ry + e0.y * size, rx2 = rx + e1.x * size, ry2 = ry + e1.y * size;
    const lensW = (rx2 - lx) * 0.44, lensH = lensW * 0.72, lw = Math.max(2, (size / 420) * 4);
    ctx.fillStyle = '#1f232b'; ctx.strokeStyle = '#ffd859'; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.roundRect(lx - lensW * 0.52, ly - lensH * 0.5, lensW, lensH, lensH * 0.36); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(rx2 - lensW * 0.48, ry2 - lensH * 0.5, lensW, lensH, lensH * 0.36); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx + lensW * 0.48, ly - lw); ctx.lineTo(rx2 - lensW * 0.48, ry2 - lw); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx - lensW * 0.28, ly - lensH * 0.24); ctx.lineTo(lx + lensW * 0.05, ly + lensH * 0.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx2 - lensW * 0.24, ry2 - lensH * 0.24); ctx.lineTo(rx2 + lensW * 0.08, ry2 + lensH * 0.18); ctx.stroke();
  } else if (accId === 'cap') {
    const cx = rx + cfg.headTop.x * size, cy = ry + cfg.headTop.y * size, sc = size / 420;
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    const g = ctx.createLinearGradient(0, -54, 0, 20); g.addColorStop(0, '#ffbdd0'); g.addColorStop(1, '#ff8fab');
    ctx.fillStyle = g; ctx.strokeStyle = '#d45a78'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(0, -14, 72, 42, 0, Math.PI, Math.PI * 2); ctx.quadraticCurveTo(78, 12, 0, 14); ctx.quadraticCurveTo(-78, 12, -72, -14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [px, py] of [[-36, -24], [0, -34], [36, -22], [-18, -12], [20, -10]]) { ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#fff5f8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-66, 6); ctx.quadraticCurveTo(0, 18, 66, 6); ctx.stroke();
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

function drawIridescentBubble(ctx, x, y, r, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.65)'); g.addColorStop(0.65, 'rgba(255,235,245,0.18)');
  g.addColorStop(0.88, 'rgba(180,235,255,0.38)'); g.addColorStop(1, 'rgba(255,255,255,0.75)');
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
    v: 4,
    washedCount: state.washedCount,
    unlockedIds: state.unlockedIds.slice(),
    puppyIndex: state.puppyIndex,
    bestSec: state.bestSec,
    scentId: state.scentId,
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
}
