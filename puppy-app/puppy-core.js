// 搓泥小狗 V3 玩法精修引擎：
// 1. 完整 3 步亲手洗护循环：海绵搓泥起泡 -> 亲手拿花洒冲泡泡 -> 暖风吹风机吹干蓬松
// 2. 活人情绪反应：冲到/搓到眼睛会眯眼躲闪吐槽「进眼睛啦！」，舒服时弹跳冒爱心
// 3. 顽固泥团点搓爆星 + 4 只小狗隐藏彩蛋
// 4. 搓澡师趣味评级（温柔搓澡师 / 暴力冲眼战神等）+ 洗后免费换装配饰 + 摸头杀
import { DESIGN_W, DESIGN_H } from './safe-layout.js';

export const SPRITE_SIZE = 540;
const TRACK_SIZE = 64;
const SCRUB_DONE_RATIO = 0.86;
const RINSE_DONE_RATIO = 0.85;
const DRY_DONE_RATIO = 0.86;

export const PUPPIES = [
  {
    id: 'shiba',
    name: '奶糖',
    breed: '小柴犬',
    src: 'assets/puppy-shiba.png',
    muddySrc: 'assets/puppy-shiba-muddy.png',
    tag: '泥坑小柴变回小甜豆',
    accent: '#e88b3a',
    eyes: [{ x: 0.375, y: 0.365, r: 0.068 }, { x: 0.625, y: 0.365, r: 0.068 }],
    headTop: { x: 0.50, y: 0.21 },
    hookStroke: [
      { u: 0.60, v: 0.50 },
      { u: 0.65, v: 0.44 },
      { u: 0.56, v: 0.56 },
    ],
    eggs: [
      { id: 'black_ear', x: 0.695, y: 0.165, r: 0.125, title: '发现彩蛋：天生一只黑耳朵' },
      { id: 'heart_chest', x: 0.500, y: 0.655, r: 0.120, title: '发现彩蛋：胸口藏了小白心' },
    ],
  },
  {
    id: 'bichon',
    name: '棉花糖',
    breed: '小比熊',
    src: 'assets/puppy-bichon.png',
    muddySrc: 'assets/puppy-bichon-muddy.png',
    tag: '黑泥团子洗出白棉花糖',
    accent: '#4da892',
    eyes: [{ x: 0.405, y: 0.440, r: 0.065 }, { x: 0.595, y: 0.440, r: 0.065 }],
    headTop: { x: 0.50, y: 0.27 },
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
    src: 'assets/puppy-corgi.png',
    muddySrc: 'assets/puppy-corgi-muddy.png',
    tag: '满身泥巴的领结绅士基',
    accent: '#d96348',
    eyes: [{ x: 0.405, y: 0.402, r: 0.065 }, { x: 0.598, y: 0.402, r: 0.065 }],
    headTop: { x: 0.50, y: 0.23 },
    hookStroke: null,
    eggs: [
      { id: 'red_bow', x: 0.500, y: 0.635, r: 0.125, title: '发现彩蛋：居然戴着红领结' },
      { id: 'big_ear', x: 0.255, y: 0.215, r: 0.130, title: '发现彩蛋：超大雷达招风耳' },
    ],
  },
  {
    id: 'spotted',
    name: '星宝',
    breed: '小斑点',
    src: 'assets/puppy-spotted.png',
    muddySrc: 'assets/puppy-spotted-muddy.png',
    tag: '隐藏款小皇冠斑点狗',
    accent: '#c9932c',
    eyes: [{ x: 0.405, y: 0.422, r: 0.065 }, { x: 0.595, y: 0.422, r: 0.065 }],
    headTop: { x: 0.44, y: 0.22 },
    hookStroke: null,
    eggs: [
      { id: 'star_crown', x: 0.590, y: 0.150, r: 0.125, title: '发现彩蛋：隐藏款星星皇冠' },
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
  '吹得像棉花糖一样软！',
];

const EYE_LINES = [
  '呜呜，进眼睛啦！',
  '轻一点嘛，眼睛睁不开啦~',
  '哎呀！别往眼睛上怼！',
];

export const assets = {
  bg: null,
  bgLoaded: false,
  puppies: PUPPIES.map(() => ({ img: null, loaded: false, muddyImg: null, muddyLoaded: false })),
};

export const state = {
  time: 0,
  puppyIndex: 0,
  // 完整三步互动流程：'scrub'(海绵搓泥) -> 'rinse'(亲手花洒冲泡) -> 'shaking'(甩水珠) -> 'dry'(暖风吹干) -> 'celebrate'(评级+换装+摸头)
  phase: 'scrub',
  phaseTime: 0,
  stepPercent: 0,    // 当前步骤百分比 0..100
  overallPercent: 0, // 总洗护进度 0..100（三步平滑衔接）
  hasTouched: false,
  startTime: 0,
  durationSec: 0,
  muted: false,
  // 评级统计
  eyeHitCount: 0,
  eyeSquintTimer: 0,
  eyeCooldown: 0,
  reactionText: '',
  reactionTimer: 0,
  gradeRank: 'S',
  gradeTitle: '金牌温柔搓澡师',
  // 配饰 & 摸头
  accessory: 'none',
  petCount: 0,
  petBubbleText: '',
  petBubbleTimer: 0,
  // 互动动画
  squish: 0,
  squishVel: 0,
  happyTimer: 0,
  shakeAngle: 0,
  earWiggle: 0,
  fluffGlow: 0,
  // 工具指针位置（设计坐标）
  pointerDown: false,
  pointerX: 360,
  pointerY: 780,
  prevSpriteU: null,
  prevSpriteV: null,
  toolTilt: 0,
  lastVibeAt: 0,
  lastProgressCheckAt: 0,
  // 彩蛋 & 顽固泥团
  foundEggs: {},
  toastText: '',
  toastTimer: 0,
  debris: [],
  clumps: [], // 顽固泥团（多搓几下爆星弹飞）
  // 粒子
  foam: [],
  ambientBubbles: [],
  droplets: [],
  windStreaks: [],
  sparkles: [],
  hearts: [],
  // 存档进度
  washedCount: 0,
  unlockedIds: [],
  stageRect: { x: 119, y: 592, size: 470 },
};

// 离屏画布：3D泥层、奶油泡层、湿漉漉水珠层 + 对应 64x64 精准像素追踪层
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

// ---------- Web Audio 三种工具专属 ASMR 拟真音效 ----------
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
  if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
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
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ac.createGain();
    const t = ac.currentTime;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t, Math.random() * 0.5, dur + 0.02);
  } catch (_) {}
}

export function playScrubSound(hit) {
  playFilteredBurst(hit ? 720 + Math.random() * 320 : 1260, 1.6, hit ? 0.085 : 0.035, 0.095, 80);
}

export function playWaterSpraySound() {
  playFilteredBurst(1850 + Math.random() * 350, 0.75, 0.072, 0.13, 95);
}

export function playDryerWindSound() {
  playFilteredBurst(360 + Math.random() * 90, 1.2, 0.082, 0.14, 100);
}

export function playBubblePop() {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;
    osc.type = 'sine';
    const base = 440 + Math.random() * 260;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.9, t + 0.055);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  } catch (_) {}
}

export function playWhimperSound() {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.18);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.07, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  } catch (_) {}
}

export function playHappyYip() {
  const ac = ensureAudio();
  if (!ac) return;
  [0, 0.11].forEach((offset, idx) => {
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t = ac.currentTime + offset;
      osc.type = 'triangle';
      const f0 = idx === 0 ? 520 : 620;
      const f1 = idx === 0 ? 780 : 940;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + 0.045);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.88, t + 0.09);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.085, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.105);
    } catch (_) {}
  });
}

export function playStepChime(notes = [587.3, 784.0, 987.8]) {
  const ac = ensureAudio();
  if (!ac) return;
  notes.forEach((freq, i) => {
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t = ac.currentTime + i * 0.068;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.082, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.28);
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

// ---------- 初始化小狗（第 1 步：搓泥起泡） ----------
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

  // 计算真泥像素差分遮罩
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
      if (diff > 58) {
        td[i] = 120; td[i + 1] = 72; td[i + 2] = 36; td[i + 3] = 255;
        mudCount++;
      }
    }
  }
  mudTrackCtx.putImageData(tImg, 0, 0);
  totalMudPixels = Math.max(1, mudCount);

  // 拍洗前小泥球快照
  beforeSnapCtx.clearRect(0, 0, 180, 180);
  beforeSnapCtx.fillStyle = '#fae7d2';
  beforeSnapCtx.fillRect(0, 0, 180, 180);
  beforeSnapCtx.drawImage(slot.muddyImg, 8, 8, 164, 164);

  // 小草叶 + 2 块顽固大泥团（需来回多搓几下才“啵”地弹飞爆星！）
  state.debris = [
    { u: 0.30, v: 0.25, rot: -0.45, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
    { u: 0.67, v: 0.58, rot: 0.55, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
  ];
  state.clumps = [
    { u: 0.33, v: 0.66, hp: 3, maxHp: 3, r: 22, popped: false, wobble: 0 },
    { u: 0.64, v: 0.72, hp: 3, maxHp: 3, r: 20, popped: false, wobble: 0 },
  ];

  // Feed 首次强迫症钩子
  if (withFeedPreviewHook && cfg.hookStroke && cfg.hookStroke.length > 0) {
    feedHookAppliedOnce = true;
    mudCtx.save();
    mudCtx.globalCompositeOperation = 'destination-out';
    for (const pt of cfg.hookStroke) {
      const cu = pt.u * SPRITE_SIZE, cv = pt.v * SPRITE_SIZE, r = 44;
      const g = mudCtx.createRadialGradient(cu, cv, r * 0.3, cu, cv, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.75, 'rgba(0,0,0,0.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mudCtx.fillStyle = g;
      mudCtx.beginPath();
      mudCtx.arc(cu, cv, r, 0, Math.PI * 2);
      mudCtx.fill();
      stampLatherOnFoamCanvas(cu + 8, cv + 6, 30, slot.img);
    }
    mudCtx.restore();
    mudTrackCtx.save();
    mudTrackCtx.globalCompositeOperation = 'destination-out';
    for (const pt of cfg.hookStroke) {
      mudTrackCtx.fillStyle = 'rgba(0,0,0,1)';
      mudTrackCtx.beginPath();
      mudTrackCtx.arc(pt.u * TRACK_SIZE, pt.v * TRACK_SIZE, (38 / SPRITE_SIZE) * TRACK_SIZE, 0, Math.PI * 2);
      mudTrackCtx.fill();
    }
    mudTrackCtx.restore();
    totalMudPixels = Math.max(1, countAlphaPixels(mudTrackCtx));
  }

  state.phase = 'scrub';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 0;
  state.eyeHitCount = 0;
  state.eyeSquintTimer = 0;
  state.eyeCooldown = 0;
  state.reactionText = '';
  state.reactionTimer = 0;
  state.accessory = 'none';
  state.foundEggs = {};
  state.toastText = '';
  state.toastTimer = 0;
  state.petBubbleText = '';
  state.petBubbleTimer = 0;
  state.fluffGlow = 0;
  state.foam = [];
  state.droplets = [];
  state.windStreaks = [];
  state.sparkles = [];
  state.hearts = [];
  state.startTime = performance.now();
  return true;
}

function stampLatherOnFoamCanvas(cu, cv, radius, cleanImg) {
  if (!foamCtx || !cleanImg) return;
  foamCtx.save();
  foamCtx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) {
    const ox = (Math.random() - 0.5) * radius * 0.9;
    const oy = (Math.random() - 0.5) * radius * 0.9;
    const r = radius * (0.48 + Math.random() * 0.44);
    const g = foamCtx.createRadialGradient(cu + ox - r * 0.2, cv + oy - r * 0.25, r * 0.1, cu + ox, cv + oy, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    g.addColorStop(0.65, 'rgba(248, 250, 255, 0.58)');
    g.addColorStop(1, 'rgba(240, 244, 250, 0.0)');
    foamCtx.fillStyle = g;
    foamCtx.beginPath();
    foamCtx.arc(cu + ox, cv + oy, r, 0, Math.PI * 2);
    foamCtx.fill();
  }
  foamCtx.globalCompositeOperation = 'destination-in';
  foamCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
  foamCtx.restore();
}

// ---------- 阶段切换：进入第 2 步「亲手拿花洒冲泡泡」 ----------
export function enterRinseStage(app) {
  if (state.phase !== 'scrub') return;
  const slot = assets.puppies[state.puppyIndex];
  const cleanImg = slot && slot.img;

  // 清掉残留的零星泥点，同时把小狗补齐成软萌白花花的奶油泡泡浴状态（眼睛依然露在外面！）
  mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  if (cleanImg) {
    foamCtx.save();
    foamCtx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 42; i++) {
      const fx = 90 + Math.random() * (SPRITE_SIZE - 180);
      const fy = 80 + Math.random() * (SPRITE_SIZE - 150);
      const fr = 32 + Math.random() * 44;
      const g = foamCtx.createRadialGradient(fx - fr * 0.25, fy - fr * 0.25, fr * 0.1, fx, fy, fr);
      g.addColorStop(0, 'rgba(255,255,255,0.92)');
      g.addColorStop(0.65, 'rgba(245,250,255,0.68)');
      g.addColorStop(1, 'rgba(235,244,252,0)');
      foamCtx.fillStyle = g;
      foamCtx.beginPath();
      foamCtx.arc(fx, fy, fr, 0, Math.PI * 2);
      foamCtx.fill();
    }
    foamCtx.globalCompositeOperation = 'destination-in';
    foamCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
    // 避开眼睛鼻头，让小狗可爱地从泡泡里探出眼睛
    const cfg = getCurrentPuppy();
    foamCtx.globalCompositeOperation = 'destination-out';
    for (const eye of cfg.eyes) {
      foamCtx.beginPath();
      foamCtx.arc(eye.x * SPRITE_SIZE, eye.y * SPRITE_SIZE, eye.r * SPRITE_SIZE * 1.15, 0, Math.PI * 2);
      foamCtx.fill();
    }
    foamCtx.restore();

    foamTrackCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
    foamTrackCtx.drawImage(foamCanvas, 0, 0, TRACK_SIZE, TRACK_SIZE);
    totalFoamPixels = Math.max(1, countAlphaPixels(foamTrackCtx, 42));
  }

  state.phase = 'rinse';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 40;
  resetPointerState();
  state.toastText = '泥搓净啦！拖动花洒冲走白泡泡';
  state.toastTimer = 2.6;
  playStepChime([523.25, 659.25, 783.99]);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

// ---------- 阶段切换：冲完泡 -> 甩水珠 -> 第 3 步「暖风吹风机吹干」 ----------
function triggerShakeToDry(app) {
  if (state.phase !== 'rinse') return;
  foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.phase = 'shaking';
  state.phaseTime = 0;
  state.stepPercent = 100;
  state.overallPercent = 72;
  resetPointerState();
  playHappyYip();
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

function enterDryStage(app) {
  const slot = assets.puppies[state.puppyIndex];
  const cleanImg = slot && slot.img;

  // 在小狗身上生成一层“湿漉漉晶莹水膜 + 挂着的小水珠”供玩家用暖风吹风机吹干！
  wetCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  if (cleanImg) {
    wetCtx.save();
    wetCtx.fillStyle = 'rgba(130, 198, 232, 0.28)';
    wetCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    // 晶莹水珠
    for (let i = 0; i < 65; i++) {
      const wx = 85 + Math.random() * (SPRITE_SIZE - 170);
      const wy = 75 + Math.random() * (SPRITE_SIZE - 140);
      const wr = 5 + Math.random() * 7;
      const g = wetCtx.createRadialGradient(wx - wr * 0.3, wy - wr * 0.3, 1, wx, wy, wr);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.6, 'rgba(162,226,255,0.75)');
      g.addColorStop(1, 'rgba(120,196,238,0.2)');
      wetCtx.fillStyle = g;
      wetCtx.beginPath();
      wetCtx.ellipse(wx, wy, wr * 0.78, wr * 1.12, 0, 0, Math.PI * 2);
      wetCtx.fill();
    }
    wetCtx.globalCompositeOperation = 'destination-in';
    wetCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
    wetCtx.restore();

    wetTrackCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
    wetTrackCtx.drawImage(wetCanvas, 0, 0, TRACK_SIZE, TRACK_SIZE);
    totalWetPixels = Math.max(1, countAlphaPixels(wetTrackCtx, 25));
  }

  state.phase = 'dry';
  state.phaseTime = 0;
  state.stepPercent = 0;
  state.overallPercent = 72;
  state.toastText = '最后一步！拿吹风机吹成蓬松小甜豆';
  state.toastTimer = 2.6;
  playStepChime([587.3, 740.0, 880.0]);
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

// ---------- 阶段切换：吹干完成！计算趣味搓澡师评级 ----------
function finishAllWash(app) {
  wetCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.phase = 'celebrate';
  state.phaseTime = 0;
  state.stepPercent = 100;
  state.overallPercent = 100;
  state.fluffGlow = 1;
  state.durationSec = Math.max(3, Math.round((performance.now() - state.startTime) / 1000));
  state.foam = [];
  state.windStreaks = [];
  resetPointerState();

  // 趣味搓澡师段位评级（评论区天然有梗！）
  if (state.eyeHitCount === 0 && state.durationSec <= 28) {
    state.gradeRank = 'SSS';
    state.gradeTitle = '金牌温柔搓澡大师';
  } else if (state.eyeHitCount === 0) {
    state.gradeRank = 'SS';
    state.gradeTitle = '细心宠狗小天使';
  } else if (state.eyeHitCount <= 2) {
    state.gradeRank = 'S';
    state.gradeTitle = '手速拉满洗狗侠';
  } else {
    state.gradeRank = 'A+';
    state.gradeTitle = '暴力冲眼搓澡战神';
  }

  state.washedCount += 1;
  const id = getCurrentPuppy().id;
  if (!state.unlockedIds.includes(id)) state.unlockedIds.push(id);
  playStepChime([523.25, 659.25, 783.99, 1046.5]);
  const rect = state.stageRect;
  spawnSparkleBurst(rect.x + rect.size * 0.5, rect.y + rect.size * 0.35, 28, '#ffe169');
  spawnHearts(rect.x + rect.size * 0.5, rect.y + rect.size * 0.26, 8);
  if (app && app.cloud && typeof app.cloud.scheduleSave === 'function') app.cloud.scheduleSave();
}

export function selectPuppy(idx, preserveHasTouched = false) {
  stopAllAudio();
  state.puppyIndex = ((idx % PUPPIES.length) + PUPPIES.length) % PUPPIES.length;
  mudInitializedFor = -1;
  if (!preserveHasTouched) state.hasTouched = false;
  resetPointerState();
  buildMudForPuppy(state.puppyIndex, false);
}

export function nextPuppy() { selectPuppy((state.puppyIndex + 1) % PUPPIES.length, true); }
export function setAccessory(accId) { state.accessory = accId; state.squishVel = 1.9; playBubblePop(); }

export function resetPointerState() {
  state.pointerDown = false;
  state.prevSpriteU = null;
  state.prevSpriteV = null;
  state.toolTilt = 0;
}

// ---------- 检测是不是不小心搓/冲到眼睛了（活人小反应！） ----------
function checkEyeSplash(u, v) {
  if (state.eyeCooldown > 0) return;
  const cfg = getCurrentPuppy();
  for (const eye of cfg.eyes) {
    const dx = u - eye.x * SPRITE_SIZE;
    const dy = v - eye.y * SPRITE_SIZE;
    const rr = eye.r * SPRITE_SIZE * 0.92;
    if (dx * dx + dy * dy <= rr * rr) {
      state.eyeHitCount += 1;
      state.eyeSquintTimer = 1.05;
      state.eyeCooldown = 2.6;
      state.earWiggle = 1.0;
      state.reactionText = EYE_LINES[(state.eyeHitCount - 1) % EYE_LINES.length];
      state.reactionTimer = 1.75;
      playWhimperSound();
      break;
    }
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
          total++;
          if (imgData[(y * TRACK_SIZE + x) * 4 + 3] > 48) remaining++;
        }
      }
    }
    if (total > 0 && remaining / total < 0.28) {
      state.foundEggs[egg.id] = true;
      state.toastText = egg.title;
      state.toastTimer = 2.6;
      state.earWiggle = 1.0;
      state.happyTimer = Math.max(state.happyTimer, 1.0);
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
  state.squishVel = 2.5;
  state.earWiggle = 1.0;
  state.happyTimer = 1.1;
  state.petBubbleText = PET_LINES[(state.petCount - 1) % PET_LINES.length];
  state.petBubbleTimer = 2.1;
  playHappyYip();
  spawnHearts(px, py - 24, 5);
  spawnSparkleBurst(px, py - 10, 9, '#ffe169');
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

// ---------- 统一交互入口：根据当前阶段自动执行「搓泥 / 花洒冲泡 / 吹风机吹干」 ----------
export function interactAtDesignPoint(px, py, isTapBurst, app, allowAutoAdvance = true) {
  if (state.phase !== 'scrub' && state.phase !== 'rinse' && state.phase !== 'dry') return false;
  if (mudInitializedFor !== state.puppyIndex) {
    if (!buildMudForPuppy(state.puppyIndex, false)) return false;
  }

  const rect = state.stageRect;
  const u = ((px - rect.x) / rect.size) * SPRITE_SIZE;
  const v = ((py - rect.y) / rect.size) * SPRITE_SIZE;
  if (u < -36 || u > SPRITE_SIZE + 36 || v < -36 || v > SPRITE_SIZE + 36) {
    state.prevSpriteU = null;
    state.prevSpriteV = null;
    return false;
  }

  state.hasTouched = true;
  state.pointerX = px;
  state.pointerY = py;

  const fromU = state.prevSpriteU !== null ? state.prevSpriteU : u;
  const fromV = state.prevSpriteV !== null ? state.prevSpriteV : v;
  const dx = u - fromU;
  const dy = v - fromV;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 16));

  if (dist > 1) {
    const targetTilt = Math.max(-0.42, Math.min(0.42, dx * 0.014));
    state.toolTilt += (targetTilt - state.toolTilt) * 0.35;
  }

  // ===== 第 1 步：海绵搓泥起泡 =====
  if (state.phase === 'scrub') {
    const brushR = isTapBurst ? 68 : 48;
    const hitMud = sampleTrackHasAlpha(mudTrackCtx, u, v, 4, 48);
    const cleanImg = assets.puppies[state.puppyIndex] && assets.puppies[state.puppyIndex].img;

    eraseStroke(mudCtx, mudTrackCtx, fromU, fromV, dx, dy, steps, brushR, 0.90, (cu, cv, s) => {
      if (hitMud && cleanImg && (s === steps || s % 2 === 0)) {
        stampLatherOnFoamCanvas(cu, cv, brushR * 0.72, cleanImg);
      }
    });

    // 搓飞小草叶
    for (const d of state.debris) {
      if (!d.detached && Math.hypot(d.u * SPRITE_SIZE - u, d.v * SPRITE_SIZE - v) < brushR + 28) {
        d.detached = true;
        d.vx = (Math.random() - 0.5) * 240; d.vy = -130 - Math.random() * 100; d.vr = (Math.random() - 0.5) * 9;
        playBubblePop();
      }
    }
    // 搓掉顽固泥团（需来回搓几下才会“啵”一声爆开！）
    for (const c of state.clumps) {
      if (!c.popped && Math.hypot(c.u * SPRITE_SIZE - u, c.v * SPRITE_SIZE - v) < brushR + c.r) {
        if (isTapBurst || dist > 14) {
          c.hp -= 1;
          c.wobble = 1.0;
          if (c.hp <= 0) {
            c.popped = true;
            const cx = rect.x + c.u * rect.size;
            const cy = rect.y + c.v * rect.size;
            spawnSparkleBurst(cx, cy, 10, '#ffe169');
            spawnMudFlecks(cx, cy, 10);
            playStepChime([660, 990]);
          }
        }
      }
    }

    checkEyeSplash(u, v);
    state.squishVel = Math.max(state.squishVel, hitMud ? 1.85 : 0.95);
    state.happyTimer = Math.max(state.happyTimer, 0.45);
    playScrubSound(hitMud);

    if (hitMud) {
      spawnFoamBurst(px, py, isTapBurst ? 11 : 4);
      spawnMudFlecks(px, py, isTapBurst ? 6 : 2);
      if (Math.random() < 0.24 || isTapBurst) playBubblePop();
      vibrateThrottled(app, 110);
    } else if (Math.random() < 0.4 || isTapBurst) {
      spawnFoamBurst(px, py, isTapBurst ? 4 : 1);
    }

    const now = performance.now();
    if (hitMud && (isTapBurst || now - state.lastProgressCheckAt > 90)) {
      state.lastProgressCheckAt = now;
      const cleanRatio = Math.min(1, 1 - countAlphaPixels(mudTrackCtx, 48) / totalMudPixels);
      state.stepPercent = Math.min(99, Math.round((cleanRatio / SCRUB_DONE_RATIO) * 100));
      state.overallPercent = Math.min(40, Math.round((state.stepPercent / 100) * 40));
      checkEasterEggs();
      if (allowAutoAdvance && cleanRatio >= SCRUB_DONE_RATIO) {
        enterRinseStage(app);
      }
    }
  }
  // ===== 第 2 步：亲手拿花洒冲泡泡！ =====
  else if (state.phase === 'rinse') {
    const brushR = isTapBurst ? 82 : 64;
    const hitFoam = sampleTrackHasAlpha(foamTrackCtx, u, v, 5, 42);
    eraseStroke(foamCtx, foamTrackCtx, fromU, fromV, dx, dy, steps, brushR, 0.92);

    checkEyeSplash(u, v);
    state.squishVel = Math.max(state.squishVel, 1.3);
    state.happyTimer = Math.max(state.happyTimer, 0.45);
    playWaterSpraySound();

    // 喷出晶莹水珠
    for (let i = 0; i < (isTapBurst ? 8 : 4); i++) {
      state.droplets.push({
        x: px + (Math.random() - 0.5) * 44,
        y: py + (Math.random() - 0.5) * 32,
        vx: (Math.random() - 0.5) * 120,
        vy: 140 + Math.random() * 180,
        r: 4 + Math.random() * 3.5,
        color: 'rgba(182, 238, 255, 0.90)',
        life: 0,
        maxLife: 0.52,
        gravity: 540,
      });
    }
    if (hitFoam) vibrateThrottled(app, 120);

    const now = performance.now();
    if (hitFoam && (isTapBurst || now - state.lastProgressCheckAt > 90)) {
      state.lastProgressCheckAt = now;
      const rinseRatio = Math.min(1, 1 - countAlphaPixels(foamTrackCtx, 42) / totalFoamPixels);
      state.stepPercent = Math.min(99, Math.round((rinseRatio / RINSE_DONE_RATIO) * 100));
      state.overallPercent = Math.min(72, 40 + Math.round((state.stepPercent / 100) * 32));
      if (rinseRatio >= RINSE_DONE_RATIO) {
        triggerShakeToDry(app);
      }
    }
  }
  // ===== 第 3 步：暖风吹风机吹干变蓬松！ =====
  else if (state.phase === 'dry') {
    const brushR = isTapBurst ? 86 : 68;
    const hitWet = sampleTrackHasAlpha(wetTrackCtx, u, v, 5, 25);
    eraseStroke(wetCtx, wetTrackCtx, fromU, fromV, dx, dy, steps, brushR, 0.94);

    state.squishVel = Math.max(state.squishVel, 1.2);
    state.happyTimer = Math.max(state.happyTimer, 0.5);
    playDryerWindSound();

    // 暖金风线 + 吹飞的小水珠 + 蓬松金星
    for (let i = 0; i < 3; i++) {
      state.windStreaks.push({
        x: px + 26 + (Math.random() - 0.5) * 20,
        y: py + (Math.random() - 0.5) * 38,
        vx: -260 - Math.random() * 140,
        vy: (Math.random() - 0.5) * 60,
        len: 28 + Math.random() * 24,
        life: 0,
        maxLife: 0.28,
      });
    }
    if (hitWet) {
      if (Math.random() < 0.45) spawnSparkleBurst(px, py, 2, '#ffe88a');
      vibrateThrottled(app, 130);
    }

    const now = performance.now();
    if (hitWet && (isTapBurst || now - state.lastProgressCheckAt > 90)) {
      state.lastProgressCheckAt = now;
      const dryRatio = Math.min(1, 1 - countAlphaPixels(wetTrackCtx, 25) / totalWetPixels);
      state.stepPercent = Math.min(99, Math.round((dryRatio / DRY_DONE_RATIO) * 100));
      state.overallPercent = Math.min(99, 72 + Math.round((state.stepPercent / 100) * 28));
      state.fluffGlow = dryRatio * 0.7;
      if (dryRatio >= DRY_DONE_RATIO) {
        finishAllWash(app);
      }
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
    const sx = Math.max(0, tu - boxR);
    const sy = Math.max(0, tv - boxR);
    const sw = Math.min(TRACK_SIZE - sx, boxR * 2 + 1);
    const sh = Math.min(TRACK_SIZE - sy, boxR * 2 + 1);
    const sample = tCtx.getImageData(sx, sy, sw, sh).data;
    for (let i = 3; i < sample.length; i += 4) if (sample[i] > alphaThresh) return true;
  } catch (_) {}
  return false;
}

function eraseStroke(targetCtx, tCtx, fromU, fromV, dx, dy, steps, brushR, trackRatio, onStep) {
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'destination-out';
  tCtx.save();
  tCtx.globalCompositeOperation = 'destination-out';
  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 1 : s / steps;
    const cu = fromU + dx * t;
    const cv = fromV + dy * t;
    const grad = targetCtx.createRadialGradient(cu, cv, brushR * 0.36, cu, cv, brushR);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.72, 'rgba(0,0,0,0.88)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    targetCtx.fillStyle = grad;
    targetCtx.beginPath();
    targetCtx.arc(cu, cv, brushR, 0, Math.PI * 2);
    targetCtx.fill();

    tCtx.fillStyle = 'rgba(0,0,0,1)';
    tCtx.beginPath();
    tCtx.arc((cu / SPRITE_SIZE) * TRACK_SIZE, (cv / SPRITE_SIZE) * TRACK_SIZE, (brushR * trackRatio / SPRITE_SIZE) * TRACK_SIZE, 0, Math.PI * 2);
    tCtx.fill();

    if (onStep) onStep(cu, cv, s);
  }
  targetCtx.restore();
  tCtx.restore();
}

function vibrateThrottled(app, gapMs) {
  const now = performance.now();
  if (app && typeof app.vibrate === 'function' && now - state.lastVibeAt > gapMs) {
    state.lastVibeAt = now;
    app.vibrate();
  }
}

// ---------- 粒子生成 ----------
function spawnFoamBurst(x, y, count) {
  for (let i = 0; i < count; i++) {
    if (state.foam.length > 90) state.foam.shift();
    const ang = Math.random() * Math.PI * 2, spd = 16 + Math.random() * 54;
    state.foam.push({
      x: x + (Math.random() - 0.5) * 34, y: y + (Math.random() - 0.5) * 34,
      r: 10 + Math.random() * 18, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 14,
      life: 0, maxLife: 1.3 + Math.random() * 1.0,
    });
  }
}

function spawnMudFlecks(x, y, count) {
  for (let i = 0; i < count; i++) {
    if (state.droplets.length > 90) state.droplets.shift();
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

// ---------- 每帧物理更新 ----------
export function stepCommonVisuals(dt, appRef) {
  state.time += dt;

  state.squishVel += (-120 * state.squish - 14 * state.squishVel) * dt;
  state.squish += state.squishVel * dt;
  if (Math.abs(state.squish) < 0.001 && Math.abs(state.squishVel) < 0.001) {
    state.squish = 0; state.squishVel = 0;
  }

  if (state.happyTimer > 0) state.happyTimer = Math.max(0, state.happyTimer - dt);
  if (state.earWiggle > 0) state.earWiggle = Math.max(0, state.earWiggle - dt * 1.4);
  if (state.toastTimer > 0) state.toastTimer = Math.max(0, state.toastTimer - dt);
  if (state.petBubbleTimer > 0) state.petBubbleTimer = Math.max(0, state.petBubbleTimer - dt);
  if (state.eyeSquintTimer > 0) state.eyeSquintTimer = Math.max(0, state.eyeSquintTimer - dt);
  if (state.eyeCooldown > 0) state.eyeCooldown = Math.max(0, state.eyeCooldown - dt);
  if (state.reactionTimer > 0) state.reactionTimer = Math.max(0, state.reactionTimer - dt);

  for (const c of state.clumps) {
    if (c.wobble > 0) c.wobble = Math.max(0, c.wobble - dt * 4);
  }

  for (const b of state.ambientBubbles) {
    b.y -= b.vy * dt;
    b.x += Math.sin(state.time * 1.4 + b.phase) * 10 * dt;
    if (b.y < 110) { b.y = DESIGN_H - 120; b.x = 60 + Math.random() * (DESIGN_W - 120); }
  }

  for (const d of state.debris) {
    if (d.detached && d.alpha > 0) {
      d.vy += 680 * dt; d.u += (d.vx * dt) / SPRITE_SIZE; d.v += (d.vy * dt) / SPRITE_SIZE;
      d.rot += d.vr * dt; d.alpha = Math.max(0, d.alpha - dt * 1.3);
    }
  }

  for (let i = state.foam.length - 1; i >= 0; i--) {
    const f = state.foam[i]; f.life += dt; f.x += f.vx * dt; f.y += f.vy * dt;
    f.vx *= 0.94; f.vy *= 0.94;
    if (f.life >= f.maxLife) state.foam.splice(i, 1);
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
    const s = state.sparkles[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
    s.vx *= 0.95; s.vy *= 0.95;
    if (s.life >= s.maxLife) state.sparkles.splice(i, 1);
  }

  for (let i = state.hearts.length - 1; i >= 0; i--) {
    const h = state.hearts[i]; h.life += dt; h.x += h.vx * dt; h.y += h.vy * dt;
    if (h.life >= h.maxLife) state.hearts.splice(i, 1);
  }

  // 甩水珠动画（0.8s 后进入第 3 步吹风机！）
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
    if (state.phaseTime >= 0.8) {
      state.shakeAngle = 0;
      enterDryStage(appRef);
    }
  } else if (state.phase === 'celebrate') {
    state.phaseTime += dt;
  }
}

// ---------- 共享舞台渲染 ----------
export function drawBathroomStage(ctx, app, options = {}) {
  const { showGuideSponge = false, isCelebrate = false } = options;

  if (assets.bgLoaded && assets.bg) {
    ctx.drawImage(assets.bg, 0, 0, DESIGN_W, DESIGN_H);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
    g.addColorStop(0, '#fae5cc'); g.addColorStop(1, '#ecc7a1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  }

  for (const b of state.ambientBubbles) drawIridescentBubble(ctx, b.x, b.y, b.r, b.alpha);

  const size = isCelebrate ? 426 : 470;
  const rx = (DESIGN_W - size) * 0.5 - (isCelebrate ? 0 : 6);
  const ry = isCelebrate ? 378 : 592;
  state.stageRect = { x: rx, y: ry, size };

  const anchorX = rx + size * 0.5;
  const anchorY = ry + size * 0.84;

  if (isCelebrate) {
    drawCelebrateHalo(ctx, anchorX, ry + size * 0.50, size * 0.58);
  } else {
    ctx.save();
    ctx.fillStyle = 'rgba(130, 88, 56, 0.14)';
    ctx.beginPath();
    ctx.ellipse(anchorX, ry + size * 0.90, size * 0.34, 22, 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const slot = assets.puppies[state.puppyIndex];
  const cfg = getCurrentPuppy();
  const breath = Math.sin(state.time * 2.8) * 0.014;
  const fluffBoost = state.fluffGlow * 0.025;
  const sx = 1 + fluffBoost + state.squish * 0.08 - breath * 0.5;
  const sy = 1 + fluffBoost - state.squish * 0.07 + breath;
  const wobble = state.phase === 'shaking'
    ? state.shakeAngle
    : (state.happyTimer > 0 ? Math.sin(state.time * 18) * 0.026 : 0) + Math.sin(state.time * 10) * state.earWiggle * 0.05;

  if (slot && slot.loaded && slot.img) {
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(wobble);
    ctx.scale(sx, sy);
    ctx.translate(-anchorX, -anchorY);

    // 1. 干净 3D 小狗
    ctx.drawImage(slot.img, rx, ry, size, size);

    // 2. 第 1 步：真 3D 湿泥层
    if (mudCanvas && state.phase === 'scrub') {
      ctx.drawImage(mudCanvas, rx, ry, size, size);
    }
    // 3. 第 1~2 步：奶油白泡挂层
    if (foamCanvas && (state.phase === 'scrub' || state.phase === 'rinse')) {
      ctx.drawImage(foamCanvas, rx, ry, size, size);
    }
    // 4. 第 3 步：湿漉漉水膜+挂水珠层（吹风机实时吹干！）
    if (wetCanvas && state.phase === 'dry') {
      ctx.drawImage(wetCanvas, rx, ry, size, size);
    }

    // 5. 顽固小泥团（第 1 步）
    if (state.phase === 'scrub') {
      for (const c of state.clumps) {
        if (c.popped) continue;
        const cx = rx + c.u * size;
        const cy = ry + c.v * size;
        const sc = 0.72 + (c.hp / c.maxHp) * 0.35 + Math.sin(state.time * 28) * c.wobble * 0.14;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        ctx.fillStyle = '#4e2b12';
        ctx.beginPath();
        ctx.arc(0, 0, c.r, 0, Math.PI * 2);
        ctx.arc(-10, 6, c.r * 0.65, 0, Math.PI * 2);
        ctx.arc(11, 5, c.r * 0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(182, 134, 86, 0.35)';
        ctx.beginPath();
        ctx.ellipse(-5, -6, 7, 4, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // 小草叶
      for (const d of state.debris) {
        if (d.alpha <= 0.02) continue;
        const dx = rx + d.u * size, dy = ry + d.v * size;
        ctx.save();
        ctx.globalAlpha = d.alpha;
        ctx.translate(dx, dy);
        ctx.rotate(d.rot);
        ctx.fillStyle = '#5c943e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b6624'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(10, 0); ctx.stroke();
        ctx.restore();
      }
    }

    // 6. 怕进眼睛！挤眉闭眼小特效（活人感爆棚！）
    if (state.eyeSquintTimer > 0 && cfg.eyes) {
      ctx.save();
      for (const eye of cfg.eyes) {
        const ex = rx + eye.x * size;
        const ey = ry + eye.y * size;
        const er = eye.r * size * 0.85;
        // 温柔盖上闭眼眼皮色并画弯弯 “> <” 眯眼线
        ctx.fillStyle = 'rgba(244, 212, 178, 0.86)';
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4a2810';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (eye.x < 0.5) {
          ctx.moveTo(ex - er * 0.55, ey - er * 0.35);
          ctx.lineTo(ex + er * 0.45, ey);
          ctx.lineTo(ex - er * 0.55, ey + er * 0.35);
        } else {
          ctx.moveTo(ex + er * 0.55, ey - er * 0.35);
          ctx.lineTo(ex - er * 0.45, ey);
          ctx.lineTo(ex + er * 0.55, ey + er * 0.35);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. 洗后免费换装小配饰！
    if (isCelebrate && state.accessory !== 'none') {
      drawPuppyAccessory(ctx, rx, ry, size, cfg, state.accessory);
    }

    ctx.restore();
  }

  // 前景浴缸泡沫（仅浴缸洗澡阶段显示）
  if (!isCelebrate) drawForegroundTubFoam(ctx, anchorX - 6, ry + size * 0.91);

  // 各类粒子
  for (const f of state.foam) drawCreamFoamPuff(ctx, f.x, f.y, f.r, Math.min(1, (1 - f.life / f.maxLife) * 1.5) * 0.90);
  for (const p of state.droplets) {
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const w of state.windStreaks) {
    const a = Math.max(0, 1 - w.life / w.maxLife);
    ctx.save(); ctx.globalAlpha = a * 0.78;
    ctx.strokeStyle = '#fff5cc'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + w.len, w.y); ctx.stroke();
    ctx.restore();
  }
  for (const s of state.sparkles) {
    const a = Math.max(0, 1 - s.life / s.maxLife);
    drawFourPointStar(ctx, s.x, s.y, s.size * (0.6 + 0.4 * a), s.color, a);
  }
  for (const h of state.hearts) drawHeart(ctx, h.x, h.y, h.size, '#ff6f8c', Math.max(0, 1 - h.life / h.maxLife));

  // 跟随手指的当前工具（海绵 / 手控花洒 / 暖风吹风机）
  if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry') {
    if (state.pointerDown) {
      if (state.phase === 'scrub') drawBathSponge(ctx, state.pointerX + 18, state.pointerY - 12, state.toolTilt, 1.0);
      else if (state.phase === 'rinse') drawHandheldShower(ctx, state.pointerX + 42, state.pointerY - 46, state.toolTilt, true);
      else if (state.phase === 'dry') drawHairDryer(ctx, state.pointerX + 68, state.pointerY - 12, state.toolTilt, true);
    } else if (showGuideSponge) {
      const gx = rx + size * 0.64 + Math.sin(state.time * 3.2) * 24;
      const gy = ry + size * 0.52 + Math.cos(state.time * 3.2) * 12;
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 250, 232, ${0.46 + 0.4 * pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(gx - 18, gy + 10, 30 + pulse * 13, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (state.phase === 'scrub' && !state.hasTouched) drawBathSponge(ctx, gx, gy, -0.22 + Math.sin(state.time * 3.2) * 0.14, 0.94);
      else if (state.phase === 'rinse') drawHandheldShower(ctx, gx + 28, gy - 32, -0.15, false);
      else if (state.phase === 'dry') drawHairDryer(ctx, gx + 54, gy, -0.1, false);
    }
  }

  // 情绪吐槽气泡（优先级高于彩蛋提示，就在小狗头顶！）
  if (!isCelebrate && state.reactionTimer > 0 && state.reactionText) {
    const a = Math.min(1, state.reactionTimer * 2.5);
    const ty = ry - 26;
    ctx.save(); ctx.globalAlpha = a;
    drawRoundedPill(ctx, DESIGN_W * 0.5, ty, 370, 52, '#fff0ec', '#d95b4b', 3, true);
    app.drawFittedText(ctx, state.reactionText, DESIGN_W * 0.5, ty, 336, 34, {
      weight: '700', color: '#a83324', maxSize: 23, minSize: 15,
    });
    ctx.restore();
  } else if (!isCelebrate && state.toastTimer > 0 && state.toastText) {
    const a = Math.min(1, state.toastTimer * 2.5);
    const ty = ry - 26 - (1 - a) * 10;
    ctx.save(); ctx.globalAlpha = a;
    drawRoundedPill(ctx, DESIGN_W * 0.5, ty, 466, 56, '#fff3c4', '#9a5a24', 3, true);
    drawFourPointStar(ctx, DESIGN_W * 0.5 - 204, ty, 12, '#f5a623', 1);
    drawFourPointStar(ctx, DESIGN_W * 0.5 + 204, ty, 12, '#f5a623', 1);
    app.drawFittedText(ctx, state.toastText, DESIGN_W * 0.5, ty, 376, 36, {
      weight: '700', color: '#6e3a12', maxSize: 23, minSize: 15,
    });
    ctx.restore();
  }

  // 通关摸头气泡
  if (isCelebrate) {
    const bubbleText = state.petBubbleTimer > 0 && state.petBubbleText ? state.petBubbleText : '点我摸摸头，还能戴配饰哦！';
    const by = ry - 14;
    ctx.save();
    drawRoundedPill(ctx, DESIGN_W * 0.5, by, 370, 48, 'rgba(255, 251, 240, 0.96)', '#c27b3c', 2.5, true);
    app.drawFittedText(ctx, bubbleText, DESIGN_W * 0.5, by, 334, 30, {
      weight: '700', color: '#7a3f15', maxSize: 21, minSize: 14,
    });
    ctx.restore();
  }
}

// ---------- 3 款可爱洗后配饰绘制 ----------
function drawPuppyAccessory(ctx, rx, ry, size, cfg, accId) {
  ctx.save();
  if (accId === 'flower') {
    // 戴在头顶侧边的小红花
    const fx = rx + (cfg.headTop.x - 0.14) * size;
    const fy = ry + (cfg.headTop.y + 0.04) * size;
    ctx.translate(fx, fy);
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5;
      ctx.fillStyle = '#ff6b81';
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 14, Math.sin(ang) * 14, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe169';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  } else if (accId === 'shades' && cfg.eyes && cfg.eyes.length === 2) {
    // 精准架在两只眼睛上的酷墨镜！
    const e0 = cfg.eyes[0], e1 = cfg.eyes[1];
    const lx = rx + e0.x * size, ly = ry + e0.y * size;
    const rx2 = rx + e1.x * size, ry2 = ry + e1.y * size;
    const lensW = (rx2 - lx) * 0.44;
    const lensH = lensW * 0.72;
    ctx.fillStyle = '#1f232b';
    ctx.strokeStyle = '#ffd859';
    ctx.lineWidth = 4;
    // 左镜片
    ctx.beginPath(); ctx.roundRect(lx - lensW * 0.52, ly - lensH * 0.5, lensW, lensH, 14); ctx.fill(); ctx.stroke();
    // 右镜片
    ctx.beginPath(); ctx.roundRect(rx2 - lensW * 0.48, ry2 - lensH * 0.5, lensW, lensH, 14); ctx.fill(); ctx.stroke();
    // 鼻梁连杆
    ctx.beginPath(); ctx.moveTo(lx + lensW * 0.48, ly - 4); ctx.lineTo(rx2 - lensW * 0.48, ry2 - 4); ctx.stroke();
    // 酷炫斜高光
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(lx - lensW * 0.28, ly - lensH * 0.24); ctx.lineTo(lx + lensW * 0.05, ly + lensH * 0.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx2 - lensW * 0.24, ry2 - lensH * 0.24); ctx.lineTo(rx2 + lensW * 0.08, ry2 + lensH * 0.18); ctx.stroke();
  } else if (accId === 'cap') {
    // 粉嫩波点小浴帽
    const cx = rx + cfg.headTop.x * size;
    const cy = ry + cfg.headTop.y * size;
    ctx.translate(cx, cy);
    const g = ctx.createLinearGradient(0, -54, 0, 20);
    g.addColorStop(0, '#ffbdd0'); g.addColorStop(1, '#ff8fab');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#d45a78'; ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, -14, 72, 42, 0, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(78, 12, 0, 14);
    ctx.quadraticCurveTo(-78, 12, -72, -14);
    ctx.fill(); ctx.stroke();
    // 白色波点与蕾丝松紧边
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [px, py] of [[-36, -24], [0, -34], [36, -22], [-18, -12], [20, -10]]) {
      ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#fff5f8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-66, 6); ctx.quadraticCurveTo(0, 18, 66, 6); ctx.stroke();
  }
  ctx.restore();
}

// ---------- 3 款高质感互动工具绘制 ----------
export function drawBathSponge(ctx, x, y, tilt, scaleVal = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(scaleVal, scaleVal);
  ctx.fillStyle = 'rgba(105, 62, 28, 0.22)';
  ctx.beginPath(); ctx.roundRect(-48, -26, 96, 62, 24); ctx.fill();
  ctx.fillStyle = '#e5b038';
  ctx.beginPath(); ctx.roundRect(-50, -32, 100, 62, 24); ctx.fill();
  const g = ctx.createLinearGradient(-46, -34, 46, 26);
  g.addColorStop(0, '#fff29c'); g.addColorStop(0.6, '#ffe066'); g.addColorStop(1, '#f4c542');
  ctx.fillStyle = g; ctx.strokeStyle = '#c48922'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-50, -38, 100, 58, 22); ctx.fill(); ctx.stroke();
  const pores = [[-26, -18, 6], [-4, -22, 4.5], [22, -16, 6.5], [-16, 2, 5], [10, -2, 5.5], [30, 4, 4]];
  ctx.fillStyle = 'rgba(196, 134, 30, 0.42)';
  for (const [px, py, pr] of pores) { ctx.beginPath(); ctx.ellipse(px, py, pr, pr * 0.78, 0.2, 0, Math.PI * 2); ctx.fill(); }
  drawCreamFoamPuff(ctx, -38, -28, 13, 0.95);
  drawCreamFoamPuff(ctx, 36, 16, 11, 0.90);
  ctx.restore();
}

export function drawHandheldShower(ctx, x, y, tilt, spraying) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.55 + tilt * 0.5);
  if (spraying) {
    for (let i = -3; i <= 3; i++) {
      ctx.strokeStyle = 'rgba(165, 232, 255, 0.86)';
      ctx.lineWidth = 3.8; ctx.lineCap = 'round';
      ctx.setLineDash([14, 12]); ctx.lineDashOffset = -state.time * 520 + i * 8;
      ctx.beginPath(); ctx.moveTo(i * 9, 18); ctx.lineTo(i * 19, 145); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#dce6ef'; ctx.strokeStyle = '#758a9c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(18, -12, 92, 20, 10); ctx.fill(); ctx.stroke();
  const g = ctx.createLinearGradient(-38, -20, 38, 20);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b6c9d9');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 4, 40, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawHairDryer(ctx, x, y, tilt, blowing) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * 0.4);
  if (blowing) {
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = 'rgba(255, 235, 165, 0.85)';
      ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.setLineDash([16, 14]); ctx.lineDashOffset = state.time * 540 + i * 7;
      ctx.beginPath(); ctx.moveTo(-48, i * 10); ctx.lineTo(-148, i * 20); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // 手柄
  ctx.fillStyle = '#f28b9c'; ctx.strokeStyle = '#a84457'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-4, 14, 24, 52, 10); ctx.fill(); ctx.stroke();
  // 机身圆筒
  const g = ctx.createLinearGradient(-46, -26, 42, 26);
  g.addColorStop(0, '#ffb8c6'); g.addColorStop(1, '#f07890');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(-42, -26, 84, 46, 22); ctx.fill(); ctx.stroke();
  // 银色风嘴
  ctx.fillStyle = '#e5edf4'; ctx.strokeStyle = '#7e90a0';
  ctx.beginPath(); ctx.roundRect(-52, -18, 16, 30, 5); ctx.fill(); ctx.stroke();
  // 尾部散热圈
  ctx.fillStyle = '#fff3f6';
  ctx.beginPath(); ctx.arc(24, -3, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCelebrateHalo(ctx, cx, cy, r) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
  glow.addColorStop(0, 'rgba(255, 250, 224, 0.92)');
  glow.addColorStop(0.55, 'rgba(255, 232, 168, 0.50)');
  glow.addColorStop(1, 'rgba(255, 232, 168, 0.0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.translate(cx, cy); ctx.rotate(state.time * 0.25);
  ctx.fillStyle = 'rgba(255, 248, 212, 0.26)';
  for (let i = 0; i < 10; i++) {
    ctx.rotate((Math.PI * 2) / 10);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -r * 0.92); ctx.lineTo(18, -r * 0.92); ctx.closePath(); ctx.fill();
  }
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
  for (const [ox, oy, r, a] of puffs) {
    drawCreamFoamPuff(ctx, cx + ox, baseY + oy + Math.sin(state.time * 2.0 + ox * 0.04) * 2.0, r, a);
  }
  ctx.restore();
}

function drawCreamFoamPuff(ctx, x, y, r, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.28, r * 0.08, x, y, r);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  g.addColorStop(0.65, 'rgba(249, 247, 244, 0.82)');
  g.addColorStop(1, 'rgba(232, 224, 216, 0.0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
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
  return { v: 2, washedCount: state.washedCount, unlockedIds: state.unlockedIds.slice(), puppyIndex: state.puppyIndex };
}

export function mergeArchiveRestore(saved) {
  if (!saved || typeof saved !== 'object') return;
  if (typeof saved.washedCount === 'number' && saved.washedCount > state.washedCount) state.washedCount = saved.washedCount;
  if (Array.isArray(saved.unlockedIds)) state.unlockedIds = Array.from(new Set([...state.unlockedIds, ...saved.unlockedIds]));
}
