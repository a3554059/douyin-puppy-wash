// 搓泥小狗核心引擎：4只3D小狗资产、像素级泥层擦除、彩蛋检测、花洒冲洗、洗前洗后对比与拟真音效
import { DESIGN_W, DESIGN_H } from './safe-layout.js';

export const SPRITE_SIZE = 540;
const TRACK_SIZE = 64;
const AUTO_FINISH_RATIO = 0.92;

export const PUPPIES = [
  {
    id: 'shiba',
    name: '奶糖',
    breed: '小柴犬',
    src: 'assets/puppy-shiba.png',
    tag: '泥坑小柴变回小甜豆',
    accent: '#e88b3a',
    cutouts: [
      { x: 0.375, y: 0.365, r: 0.088 },
      { x: 0.625, y: 0.365, r: 0.088 },
      { x: 0.500, y: 0.455, r: 0.072 },
    ],
    eggs: [
      { id: 'black_ear', x: 0.695, y: 0.165, r: 0.115, title: '发现彩蛋：天生一只黑耳朵' },
      { id: 'heart_chest', x: 0.500, y: 0.655, r: 0.115, title: '发现彩蛋：胸口藏了小白心' },
    ],
  },
  {
    id: 'bichon',
    name: '棉花糖',
    breed: '小比熊',
    src: 'assets/puppy-bichon.png',
    tag: '黑泥团子洗出白棉花糖',
    accent: '#4da892',
    cutouts: [
      { x: 0.405, y: 0.440, r: 0.080 },
      { x: 0.595, y: 0.440, r: 0.080 },
      { x: 0.500, y: 0.508, r: 0.068 },
    ],
    eggs: [
      { id: 'duck_head', x: 0.515, y: 0.145, r: 0.115, title: '发现彩蛋：头顶藏着小黄鸭' },
      { id: 'pink_paw', x: 0.285, y: 0.815, r: 0.105, title: '发现彩蛋：洗出软糯小肉垫' },
    ],
  },
  {
    id: 'corgi',
    name: '旺财',
    breed: '小柯基',
    src: 'assets/puppy-corgi.png',
    tag: '满身泥巴的领结绅士基',
    accent: '#d96348',
    cutouts: [
      { x: 0.405, y: 0.402, r: 0.082 },
      { x: 0.598, y: 0.402, r: 0.082 },
      { x: 0.495, y: 0.476, r: 0.070 },
    ],
    eggs: [
      { id: 'red_bow', x: 0.500, y: 0.635, r: 0.115, title: '发现彩蛋：居然戴着红领结' },
      { id: 'big_ear', x: 0.255, y: 0.215, r: 0.120, title: '发现彩蛋：超大雷达招风耳' },
    ],
  },
  {
    id: 'spotted',
    name: '星宝',
    breed: '小斑点',
    src: 'assets/puppy-spotted.png',
    tag: '隐藏款小皇冠斑点狗',
    accent: '#c9932c',
    cutouts: [
      { x: 0.405, y: 0.422, r: 0.080 },
      { x: 0.595, y: 0.422, r: 0.080 },
      { x: 0.498, y: 0.492, r: 0.068 },
    ],
    eggs: [
      { id: 'star_crown', x: 0.590, y: 0.150, r: 0.115, title: '发现彩蛋：隐藏款星星皇冠' },
      { id: 'natural_spot', x: 0.240, y: 0.380, r: 0.115, title: '天然巧克力斑点不是泥哦' },
    ],
  },
];

// 资产缓存
export const assets = {
  bg: null,
  bgLoaded: false,
  puppies: PUPPIES.map(() => ({ img: null, loaded: false })),
};

// 游戏全局状态（Feed 与 Detail 共享，切页不丢进度）
export const state = {
  time: 0,
  puppyIndex: 0,
  phase: 'scrub', // 'scrub' | 'rinsing' | 'shaking' | 'celebrate'
  phaseTime: 0,
  cleanRatio: 0,
  displayPercent: 0,
  hasTouched: false,
  startTime: 0,
  durationSec: 0,
  muted: false,
  // 互动动画状态
  squish: 0,
  squishVel: 0,
  happyTimer: 0,
  shakeAngle: 0,
  earWiggle: 0,
  // 手指/海绵位置（设计坐标）
  pointerDown: false,
  pointerX: 375,
  pointerY: 700,
  prevSpriteU: null,
  prevSpriteV: null,
  spongeTilt: 0,
  lastVibeAt: 0,
  lastProgressCheckAt: 0,
  // 彩蛋提示
  foundEggs: {},
  toastText: '',
  toastTimer: 0,
  // 贴在泥巴上的小草叶/树枝（搓到会飞落）
  debris: [],
  // 粒子
  foam: [],
  ambientBubbles: [],
  droplets: [],
  sparkles: [],
  hearts: [],
  // 存档进度
  washedCount: 0,
  unlockedIds: [],
  // 当前小狗绘制区域（设计坐标）
  stageRect: { x: 115, y: 455, size: 520 },
};

// 离屏画布：泥层、进度追踪、洗前快照、花洒残留淡出
let mudCanvas = null;
let mudCtx = null;
let trackCanvas = null;
let trackCtx = null;
let beforeSnapCanvas = null;
let beforeSnapCtx = null;
let totalMudPixels = 1;
let mudInitializedFor = -1;
let mudSeedCounter = 1;

function ensureOffscreens() {
  if (!mudCanvas) {
    mudCanvas = document.createElement('canvas');
    mudCanvas.width = SPRITE_SIZE;
    mudCanvas.height = SPRITE_SIZE;
    mudCtx = mudCanvas.getContext('2d');
  }
  if (!trackCanvas) {
    trackCanvas = document.createElement('canvas');
    trackCanvas.width = TRACK_SIZE;
    trackCanvas.height = TRACK_SIZE;
    trackCtx = trackCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (!beforeSnapCanvas) {
    beforeSnapCanvas = document.createElement('canvas');
    beforeSnapCanvas.width = 180;
    beforeSnapCanvas.height = 180;
    beforeSnapCtx = beforeSnapCanvas.getContext('2d');
  }
}

// ---------- Web Audio 拟真音效引擎 ----------
let audioCtx = null;
let noiseBuffer = null;
let lastScrubAudioAt = 0;
let activeRinseNode = null;

function ensureAudio() {
  if (state.muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      audioCtx = new AC();
    } catch (_) {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!noiseBuffer && audioCtx) {
    const len = audioCtx.sampleRate * 1.0;
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  return audioCtx;
}

export function stopAllAudio() {
  if (activeRinseNode) {
    try { activeRinseNode.stop(); } catch (_) {}
    activeRinseNode = null;
  }
  if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
}

export function toggleMute() {
  state.muted = !state.muted;
  if (state.muted) stopAllAudio();
  else ensureAudio();
}

export function playScrubSound(hitMud) {
  const now = performance.now();
  if (now - lastScrubAudioAt < 85) return;
  lastScrubAudioAt = now;
  const ac = ensureAudio();
  if (!ac || !noiseBuffer) return;
  try {
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hitMud ? 720 + Math.random() * 340 : 1200 + Math.random() * 300;
    filter.Q.value = 1.6;
    const gain = ac.createGain();
    const t = ac.currentTime;
    const peak = hitMud ? 0.085 : 0.035;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t, Math.random() * 0.6, 0.11);
  } catch (_) {}
}

export function playBubblePop() {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const t = ac.currentTime;
    osc.type = 'sine';
    const base = 420 + Math.random() * 260;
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

export function playEggChime() {
  const ac = ensureAudio();
  if (!ac) return;
  const notes = [587.3, 784.0, 987.8, 1174.7];
  notes.forEach((freq, i) => {
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t = ac.currentTime + i * 0.065;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    } catch (_) {}
  });
}

export function playRinseSound() {
  const ac = ensureAudio();
  if (!ac || !noiseBuffer) return;
  if (activeRinseNode) {
    try { activeRinseNode.stop(); } catch (_) {}
    activeRinseNode = null;
  }
  try {
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1650;
    filter.Q.value = 0.7;
    const gain = ac.createGain();
    const t = ac.currentTime;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.075, t + 0.18);
    gain.gain.setValueAtTime(0.07, t + 1.15);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t);
    src.stop(t + 1.58);
    activeRinseNode = src;
    src.onended = () => { if (activeRinseNode === src) activeRinseNode = null; };
  } catch (_) {}
}

export function playCelebrateChime() {
  const ac = ensureAudio();
  if (!ac) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t = ac.currentTime + i * 0.08;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    } catch (_) {}
  });
}

// ---------- 伪随机数（保证每次泥巴分布自然饱满） ----------
function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------- 资产预加载 ----------
export function preloadCoreAssets(onReady) {
  ensureOffscreens();
  if (!assets.bg) {
    const bgImg = new Image();
    bgImg.onload = () => {
      assets.bg = bgImg;
      assets.bgLoaded = true;
      if (onReady) onReady();
    };
    bgImg.src = 'assets/bg-bath.jpg';
  }
  PUPPIES.forEach((p, idx) => {
    if (assets.puppies[idx].img) return;
    const im = new Image();
    im.onload = () => {
      assets.puppies[idx].img = im;
      assets.puppies[idx].loaded = true;
      if (idx === state.puppyIndex && mudInitializedFor !== idx) {
        buildMudForPuppy(idx);
      }
      if (onReady) onReady();
    };
    im.src = p.src;
  });

  // 初始化环境漂浮泡泡
  if (state.ambientBubbles.length === 0) {
    for (let i = 0; i < 14; i++) {
      state.ambientBubbles.push({
        x: 60 + Math.random() * (DESIGN_W - 120),
        y: 180 + Math.random() * (DESIGN_H - 360),
        r: 9 + Math.random() * 18,
        vy: 14 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.28,
      });
    }
  }
}

export function getCurrentPuppy() {
  return PUPPIES[state.puppyIndex] || PUPPIES[0];
}

export function getBeforeSnapCanvas() {
  return beforeSnapCanvas;
}

// ---------- 为指定小狗生成贴合轮廓的湿润泥巴层 ----------
export function buildMudForPuppy(idx) {
  ensureOffscreens();
  const asset = assets.puppies[idx];
  const cfg = PUPPIES[idx];
  if (!asset || !asset.loaded || !asset.img) return false;

  mudInitializedFor = idx;
  const rng = createRng(1007 + idx * 97 + (mudSeedCounter++) * 31);

  mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  // 1. 底层潮湿泥浆底色（层次感暖泥棕）
  const baseGrad = mudCtx.createLinearGradient(0, 40, 0, SPRITE_SIZE - 20);
  baseGrad.addColorStop(0, 'rgba(116, 74, 42, 0.90)');
  baseGrad.addColorStop(0.5, 'rgba(96, 58, 30, 0.94)');
  baseGrad.addColorStop(1, 'rgba(72, 42, 20, 0.96)');
  mudCtx.fillStyle = baseGrad;
  mudCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  // 2. 叠加立体感厚泥块 + 深色泥点 + 湿泥高光
  for (let i = 0; i < 65; i++) {
    const cx = 60 + rng() * (SPRITE_SIZE - 120);
    const cy = 60 + rng() * (SPRITE_SIZE - 110);
    const rx = 24 + rng() * 58;
    const ry = 18 + rng() * 44;
    const rot = rng() * Math.PI;
    const tone = rng();
    mudCtx.save();
    mudCtx.translate(cx, cy);
    mudCtx.rotate(rot);
    mudCtx.beginPath();
    mudCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    if (tone < 0.45) mudCtx.fillStyle = 'rgba(78, 46, 23, 0.65)';
    else if (tone < 0.80) mudCtx.fillStyle = 'rgba(128, 86, 50, 0.55)';
    else mudCtx.fillStyle = 'rgba(58, 34, 17, 0.60)';
    mudCtx.fill();

    // 湿润泥巴的小高光边
    if (tone > 0.55) {
      mudCtx.beginPath();
      mudCtx.ellipse(-rx * 0.25, -ry * 0.25, rx * 0.35, ry * 0.22, -0.3, 0, Math.PI * 2);
      mudCtx.fillStyle = 'rgba(196, 152, 108, 0.24)';
      mudCtx.fill();
    }
    mudCtx.restore();
  }

  // 3. 细碎泥沙颗粒（增强触感）
  for (let i = 0; i < 160; i++) {
    const x = 50 + rng() * (SPRITE_SIZE - 100);
    const y = 50 + rng() * (SPRITE_SIZE - 90);
    const r = 2 + rng() * 6;
    mudCtx.fillStyle = rng() > 0.5 ? 'rgba(52, 28, 12, 0.52)' : 'rgba(154, 112, 72, 0.36)';
    mudCtx.beginPath();
    mudCtx.arc(x, y, r, 0, Math.PI * 2);
    mudCtx.fill();
  }

  // 4. 严丝合缝裁剪到小狗实际透明轮廓内
  mudCtx.globalCompositeOperation = 'destination-in';
  mudCtx.drawImage(asset.img, 0, 0, SPRITE_SIZE, SPRITE_SIZE);

  // 5. 眼睛和鼻头温柔抠空，让水汪汪的大眼睛始终露在外面求洗澡！
  mudCtx.globalCompositeOperation = 'destination-out';
  for (const hole of cfg.cutouts) {
    const hx = hole.x * SPRITE_SIZE;
    const hy = hole.y * SPRITE_SIZE;
    const hr = hole.r * SPRITE_SIZE;
    const g = mudCtx.createRadialGradient(hx, hy, hr * 0.45, hx, hy, hr);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.75, 'rgba(0,0,0,0.85)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    mudCtx.fillStyle = g;
    mudCtx.beginPath();
    mudCtx.arc(hx, hy, hr, 0, Math.PI * 2);
    mudCtx.fill();
  }
  mudCtx.globalCompositeOperation = 'source-over';

  // 6. 同步低分辨率进度追踪画布
  trackCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
  trackCtx.drawImage(mudCanvas, 0, 0, TRACK_SIZE, TRACK_SIZE);
  totalMudPixels = Math.max(1, countRemainingMudPixels());

  // 7. 生成洗前小泥球快照（用于通关前后对比卡）
  beforeSnapCtx.clearRect(0, 0, 180, 180);
  beforeSnapCtx.fillStyle = '#fae7d2';
  beforeSnapCtx.fillRect(0, 0, 180, 180);
  beforeSnapCtx.drawImage(asset.img, 8, 8, 164, 164);
  beforeSnapCtx.drawImage(mudCanvas, 8, 8, 164, 164);

  // 8. 身上粘几片可爱小草叶/小泥花（搓到会弹飞掉落）
  state.debris = [
    { u: 0.34, v: 0.24, rot: -0.4, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
    { u: 0.66, v: 0.56, rot: 0.6, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
    { u: 0.38, v: 0.72, rot: 0.2, type: 'twig', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
    { u: 0.56, v: 0.28, rot: -0.7, type: 'twig', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
  ];

  state.cleanRatio = 0;
  state.displayPercent = 0;
  state.phase = 'scrub';
  state.phaseTime = 0;
  state.foundEggs = {};
  state.toastText = '';
  state.toastTimer = 0;
  state.foam = [];
  state.droplets = [];
  state.sparkles = [];
  state.hearts = [];
  state.startTime = performance.now();
  return true;
}

export function selectPuppy(idx, preserveHasTouched = false) {
  stopAllAudio();
  state.puppyIndex = ((idx % PUPPIES.length) + PUPPIES.length) % PUPPIES.length;
  mudInitializedFor = -1;
  if (!preserveHasTouched) state.hasTouched = false;
  resetPointerState();
  buildMudForPuppy(state.puppyIndex);
}

export function nextPuppy() {
  selectPuppy((state.puppyIndex + 1) % PUPPIES.length, true);
}

export function resetPointerState() {
  state.pointerDown = false;
  state.prevSpriteU = null;
  state.prevSpriteV = null;
  state.spongeTilt = 0;
}

function countRemainingMudPixels() {
  const imgData = trackCtx.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  let count = 0;
  for (let i = 3; i < imgData.length; i += 4) {
    if (imgData[i] > 48) count++;
  }
  return count;
}

function checkEasterEggs() {
  const cfg = getCurrentPuppy();
  if (!cfg || !cfg.eggs) return;
  const imgData = trackCtx.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  for (const egg of cfg.eggs) {
    if (state.foundEggs[egg.id]) continue;
    const cx = egg.x * TRACK_SIZE;
    const cy = egg.y * TRACK_SIZE;
    const r = egg.r * TRACK_SIZE;
    const x0 = Math.max(0, Math.floor(cx - r));
    const x1 = Math.min(TRACK_SIZE - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r));
    const y1 = Math.min(TRACK_SIZE - 1, Math.ceil(cy + r));
    let remaining = 0;
    let total = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) {
          total++;
          if (imgData[(y * TRACK_SIZE + x) * 4 + 3] > 48) remaining++;
        }
      }
    }
    if (total > 0 && remaining / total < 0.22) {
      state.foundEggs[egg.id] = true;
      state.toastText = egg.title;
      state.toastTimer = 2.6;
      state.earWiggle = 1.0;
      state.happyTimer = Math.max(state.happyTimer, 1.0);
      playEggChime();
      // 在彩蛋位置爆出金星
      const rect = state.stageRect;
      const sx = rect.x + egg.x * rect.size;
      const sy = rect.y + egg.y * rect.size;
      spawnSparkleBurst(sx, sy, 14, '#ffd859');
      spawnHearts(sx, sy - 20, 3);
    }
  }
}

// ---------- 像素级搓泥接口（Feed 和 Detail 通用！） ----------
export function scrubAtDesignPoint(px, py, isTapBurst, app) {
  if (state.phase !== 'scrub') return false;
  if (mudInitializedFor !== state.puppyIndex) {
    if (!buildMudForPuppy(state.puppyIndex)) return false;
  }

  const rect = state.stageRect;
  const u = ((px - rect.x) / rect.size) * SPRITE_SIZE;
  const v = ((py - rect.y) / rect.size) * SPRITE_SIZE;
  if (u < -30 || u > SPRITE_SIZE + 30 || v < -30 || v > SPRITE_SIZE + 30) {
    state.prevSpriteU = null;
    state.prevSpriteV = null;
    return false;
  }

  state.hasTouched = true;
  state.pointerX = px;
  state.pointerY = py;

  // 计算笔刷插值路径（快速滑屏不留断点）
  const fromU = state.prevSpriteU !== null ? state.prevSpriteU : u;
  const fromV = state.prevSpriteV !== null ? state.prevSpriteV : v;
  const dx = u - fromU;
  const dy = v - fromV;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 16));
  const brushR = isTapBurst ? 66 : 46;

  // 平滑倾斜海绵
  if (dist > 1) {
    const targetTilt = Math.max(-0.45, Math.min(0.45, dx * 0.015));
    state.spongeTilt += (targetTilt - state.spongeTilt) * 0.35;
  }

  // 先在追踪画布采样该点下方是否真的还有泥巴（重复擦干净区域不涨假进度）
  const tuCheck = Math.max(0, Math.min(TRACK_SIZE - 1, Math.round((u / SPRITE_SIZE) * TRACK_SIZE)));
  const tvCheck = Math.max(0, Math.min(TRACK_SIZE - 1, Math.round((v / SPRITE_SIZE) * TRACK_SIZE)));
  let hitMud = false;
  try {
    const boxR = 4;
    const sx = Math.max(0, tuCheck - boxR);
    const sy = Math.max(0, tvCheck - boxR);
    const sw = Math.min(TRACK_SIZE - sx, boxR * 2 + 1);
    const sh = Math.min(TRACK_SIZE - sy, boxR * 2 + 1);
    const sample = trackCtx.getImageData(sx, sy, sw, sh).data;
    for (let i = 3; i < sample.length; i += 4) {
      if (sample[i] > 48) { hitMud = true; break; }
    }
  } catch (_) {}

  // 执行柔边擦除
  mudCtx.save();
  mudCtx.globalCompositeOperation = 'destination-out';
  trackCtx.save();
  trackCtx.globalCompositeOperation = 'destination-out';

  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 1 : s / steps;
    const cu = fromU + dx * t;
    const cv = fromV + dy * t;

    const grad = mudCtx.createRadialGradient(cu, cv, brushR * 0.35, cu, cv, brushR);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.72, 'rgba(0,0,0,0.88)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    mudCtx.fillStyle = grad;
    mudCtx.beginPath();
    mudCtx.arc(cu, cv, brushR, 0, Math.PI * 2);
    mudCtx.fill();

    const tu = (cu / SPRITE_SIZE) * TRACK_SIZE;
    const tv = (cv / SPRITE_SIZE) * TRACK_SIZE;
    const tr = (brushR * 0.88 / SPRITE_SIZE) * TRACK_SIZE;
    trackCtx.fillStyle = 'rgba(0,0,0,1)';
    trackCtx.beginPath();
    trackCtx.arc(tu, tv, tr, 0, Math.PI * 2);
    trackCtx.fill();
  }
  mudCtx.restore();
  trackCtx.restore();

  state.prevSpriteU = u;
  state.prevSpriteV = v;

  // 检查有没有把身上的小草叶/树枝搓飞
  for (const d of state.debris) {
    if (!d.detached) {
      const du = d.u * SPRITE_SIZE - u;
      const dv = d.v * SPRITE_SIZE - v;
      if (du * du + dv * dv < (brushR + 28) * (brushR + 28)) {
        d.detached = true;
        d.vx = (Math.random() - 0.5) * 240;
        d.vy = -120 - Math.random() * 110;
        d.vr = (Math.random() - 0.5) * 9;
        playBubblePop();
      }
    }
  }

  // 触感反馈 & 泡沫粒子
  state.squishVel = Math.max(state.squishVel, hitMud ? 1.8 : 0.9);
  state.happyTimer = Math.max(state.happyTimer, 0.45);
  playScrubSound(hitMud);

  if (hitMud) {
    spawnFoamBurst(px, py, isTapBurst ? 11 : 4);
    spawnMudFlecks(px, py, isTapBurst ? 6 : 2);
    if (Math.random() < 0.22 || isTapBurst) playBubblePop();
    const now = performance.now();
    if (app && typeof app.vibrate === 'function' && now - state.lastVibeAt > 110) {
      state.lastVibeAt = now;
      app.vibrate();
    }
  } else {
    if (Math.random() < 0.45 || isTapBurst) spawnFoamBurst(px, py, isTapBurst ? 5 : 1);
  }

  // 节流统计洁净度 + 彩蛋检测
  const now = performance.now();
  if (hitMud && (isTapBurst || now - state.lastProgressCheckAt > 95)) {
    state.lastProgressCheckAt = now;
    const rem = countRemainingMudPixels();
    const rawClean = 1 - rem / totalMudPixels;
    state.cleanRatio = Math.max(state.cleanRatio, Math.min(1, rawClean));
    state.displayPercent = Math.min(99, Math.round((state.cleanRatio / AUTO_FINISH_RATIO) * 100));
    checkEasterEggs();

    if (state.cleanRatio >= AUTO_FINISH_RATIO) {
      triggerShowerRinse(app);
    }
  }

  return true;
}

// ---------- 花洒自动冲洗收尾（绝不卡在 99%） ----------
export function triggerShowerRinse(app) {
  if (state.phase !== 'scrub') return;
  state.phase = 'rinsing';
  state.phaseTime = 0;
  state.cleanRatio = 1;
  state.displayPercent = 100;
  state.durationSec = Math.max(1, Math.round((performance.now() - state.startTime) / 1000));
  resetPointerState();
  playRinseSound();
  if (app && typeof app.vibrate === 'function') app.vibrate();
}

function finishWash(app) {
  state.phase = 'celebrate';
  state.phaseTime = 0;
  if (mudCtx) mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.foam = [];
  state.washedCount += 1;
  const id = getCurrentPuppy().id;
  if (!state.unlockedIds.includes(id)) state.unlockedIds.push(id);
  playCelebrateChime();
  const rect = state.stageRect;
  spawnSparkleBurst(rect.x + rect.size * 0.5, rect.y + rect.size * 0.42, 24, '#ffe169');
  spawnHearts(rect.x + rect.size * 0.5, rect.y + rect.size * 0.30, 7);
  if (app && app.cloud && typeof app.cloud.scheduleSave === 'function') {
    app.cloud.scheduleSave();
  }
}

// ---------- 粒子生成 ----------
function spawnFoamBurst(x, y, count) {
  for (let i = 0; i < count; i++) {
    if (state.foam.length > 90) state.foam.shift();
    const ang = Math.random() * Math.PI * 2;
    const spd = 16 + Math.random() * 54;
    state.foam.push({
      x: x + (Math.random() - 0.5) * 34,
      y: y + (Math.random() - 0.5) * 34,
      r: 10 + Math.random() * 19,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 14,
      life: 0,
      maxLife: 1.4 + Math.random() * 1.1,
    });
  }
}

function spawnMudFlecks(x, y, count) {
  for (let i = 0; i < count; i++) {
    if (state.droplets.length > 80) state.droplets.shift();
    const ang = Math.random() * Math.PI * 2;
    const spd = 70 + Math.random() * 130;
    state.droplets.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 60,
      r: 3 + Math.random() * 4.5,
      color: Math.random() > 0.4 ? '#6e4322' : '#4f2d14',
      life: 0,
      maxLife: 0.48 + Math.random() * 0.28,
      gravity: 560,
    });
  }
}

function spawnSparkleBurst(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
    const spd = 50 + Math.random() * 160;
    state.sparkles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 40,
      size: 8 + Math.random() * 12,
      color: i % 3 === 0 ? '#ffffff' : color,
      life: 0,
      maxLife: 0.75 + Math.random() * 0.5,
    });
  }
}

function spawnHearts(x, y, count) {
  for (let i = 0; i < count; i++) {
    state.hearts.push({
      x: x + (Math.random() - 0.5) * 120,
      y: y + (Math.random() - 0.5) * 40,
      vy: -55 - Math.random() * 45,
      vx: (Math.random() - 0.5) * 36,
      size: 14 + Math.random() * 10,
      life: 0,
      maxLife: 1.0 + Math.random() * 0.5,
    });
  }
}

// ---------- 每帧物理与动画更新 ----------
export function stepCommonVisuals(dt, appRef) {
  state.time += dt;

  // 弹性压扁恢复
  const k = 120;
  const damp = 14;
  state.squishVel += (-k * state.squish - damp * state.squishVel) * dt;
  state.squish += state.squishVel * dt;
  if (Math.abs(state.squish) < 0.001 && Math.abs(state.squishVel) < 0.001) {
    state.squish = 0; state.squishVel = 0;
  }

  if (state.happyTimer > 0) state.happyTimer = Math.max(0, state.happyTimer - dt);
  if (state.earWiggle > 0) state.earWiggle = Math.max(0, state.earWiggle - dt * 1.4);
  if (state.toastTimer > 0) state.toastTimer = Math.max(0, state.toastTimer - dt);

  // 环境泡泡缓缓上升
  for (const b of state.ambientBubbles) {
    b.y -= b.vy * dt;
    b.x += Math.sin(state.time * 1.4 + b.phase) * 10 * dt;
    if (b.y < 110) {
      b.y = DESIGN_H - 120;
      b.x = 60 + Math.random() * (DESIGN_W - 120);
    }
  }

  // 掉落的树叶/树枝
  for (const d of state.debris) {
    if (d.detached && d.alpha > 0) {
      d.vy += 680 * dt;
      d.u += (d.vx * dt) / SPRITE_SIZE;
      d.v += (d.vy * dt) / SPRITE_SIZE;
      d.rot += d.vr * dt;
      d.alpha = Math.max(0, d.alpha - dt * 1.3);
    }
  }

  // 泡沫粒子
  for (let i = state.foam.length - 1; i >= 0; i--) {
    const f = state.foam[i];
    f.life += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= 0.94;
    f.vy *= 0.94;
    if (state.phase === 'rinsing') {
      f.y += 280 * dt;
      f.life += dt * 2.5;
    }
    if (f.life >= f.maxLife) state.foam.splice(i, 1);
  }

  // 水珠/泥点
  for (let i = state.droplets.length - 1; i >= 0; i--) {
    const p = state.droplets[i];
    p.life += dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life >= p.maxLife) state.droplets.splice(i, 1);
  }

  // 闪光星
  for (let i = state.sparkles.length - 1; i >= 0; i--) {
    const s = state.sparkles[i];
    s.life += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.95;
    s.vy *= 0.95;
    if (s.life >= s.maxLife) state.sparkles.splice(i, 1);
  }

  // 漂浮爱心
  for (let i = state.hearts.length - 1; i >= 0; i--) {
    const h = state.hearts[i];
    h.life += dt;
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    if (h.life >= h.maxLife) state.hearts.splice(i, 1);
  }

  // 冲洗阶段 -> 甩水阶段 -> 庆祝阶段
  if (state.phase === 'rinsing') {
    state.phaseTime += dt;
    // 冲水粒子
    const rect = state.stageRect;
    for (let i = 0; i < 4; i++) {
      state.droplets.push({
        x: rect.x + rect.size * (0.2 + Math.random() * 0.7),
        y: rect.y - 30 + Math.random() * 30,
        vx: -110 + (Math.random() - 0.5) * 60,
        vy: 380 + Math.random() * 160,
        r: 4 + Math.random() * 3.5,
        color: 'rgba(182, 236, 255, 0.88)',
        life: 0,
        maxLife: 0.75,
        gravity: 420,
      });
    }
    if (state.phaseTime >= 1.55) {
      state.phase = 'shaking';
      state.phaseTime = 0;
      if (mudCtx) mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      playBubblePop();
    }
  } else if (state.phase === 'shaking') {
    state.phaseTime += dt;
    state.shakeAngle = Math.sin(state.phaseTime * 42) * 0.14 * (1 - state.phaseTime / 0.85);
    // 甩出水珠！
    const rect = state.stageRect;
    const cx = rect.x + rect.size * 0.5;
    const cy = rect.y + rect.size * 0.48;
    for (let i = 0; i < 3; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 220 + Math.random() * 200;
      state.droplets.push({
        x: cx + Math.cos(ang) * 90,
        y: cy + Math.sin(ang) * 90,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        r: 4.5 + Math.random() * 4,
        color: 'rgba(215, 246, 255, 0.92)',
        life: 0,
        maxLife: 0.65,
        gravity: 520,
      });
    }
    if (state.phaseTime >= 0.85) {
      state.shakeAngle = 0;
      finishWash(appRef);
    }
  } else if (state.phase === 'celebrate') {
    state.phaseTime += dt;
  }
}

// ---------- 共享舞台渲染（暖色阳光浴室 + 浴缸 + 3D小狗 + 泥层 + 前景泡沫 + 粒子） ----------
export function drawBathroomStage(ctx, app, options = {}) {
  const { showGuideSponge = false, stageYOffset = 0 } = options;

  // 1. 阳光暖瓷砖浴室底图
  if (assets.bgLoaded && assets.bg) {
    ctx.drawImage(assets.bg, 0, 0, DESIGN_W, DESIGN_H);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, DESIGN_H);
    g.addColorStop(0, '#fae5cc');
    g.addColorStop(1, '#ecc7a1');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);
  }

  // 2. 漂浮彩虹泡泡（背景层）
  for (const b of state.ambientBubbles) {
    drawIridescentBubble(ctx, b.x, b.y, b.r, b.alpha);
  }

  // 3. 小狗精准坐在 720x1560 陶瓷浴缸水面正中！
  const size = 470;
  const rx = (DESIGN_W - size) * 0.5 - 6;
  const ry = 592 + stageYOffset;
  state.stageRect = { x: rx, y: ry, size };

  const curAsset = assets.puppies[state.puppyIndex];
  const breath = Math.sin(state.time * 2.8) * 0.014;
  const sx = 1 + state.squish * 0.08 - breath * 0.5;
  const sy = 1 - state.squish * 0.07 + breath;
  const wobble = state.phase === 'shaking'
    ? state.shakeAngle
    : (state.happyTimer > 0 ? Math.sin(state.time * 18) * 0.025 : 0) + Math.sin(state.time * 10) * state.earWiggle * 0.05;

  const anchorX = rx + size * 0.5;
  const anchorY = ry + size * 0.84;

  // 浴缸水面柔和倒影
  ctx.save();
  ctx.fillStyle = 'rgba(130, 88, 56, 0.14)';
  ctx.beginPath();
  ctx.ellipse(anchorX, ry + size * 0.90, size * 0.34, 22, 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (curAsset && curAsset.loaded && curAsset.img) {
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(wobble);
    ctx.scale(sx, sy);
    ctx.translate(-anchorX, -anchorY);

    // 干净的3D小狗本体
    ctx.drawImage(curAsset.img, rx, ry, size, size);

    // 泥巴层（rinsing 时顺滑淡出）
    if (mudCanvas && (state.phase === 'scrub' || state.phase === 'rinsing')) {
      const mudAlpha = state.phase === 'rinsing' ? Math.max(0, 1 - state.phaseTime / 1.15) : 1;
      if (mudAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = mudAlpha;
        ctx.drawImage(mudCanvas, rx, ry, size, size);
        ctx.restore();
      }
    }

    // 身上粘着的小草叶/小树枝
    for (const d of state.debris) {
      if (d.alpha <= 0.02) continue;
      if (state.phase === 'celebrate') continue;
      const dx = rx + d.u * size;
      const dy = ry + d.v * size;
      ctx.save();
      ctx.globalAlpha = d.alpha * (state.phase === 'rinsing' ? Math.max(0, 1 - state.phaseTime) : 1);
      ctx.translate(dx, dy);
      ctx.rotate(d.rot);
      if (d.type === 'leaf') {
        ctx.fillStyle = '#5c943e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b6624';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(11, 0);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#5c3c22';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, 2);
        ctx.lineTo(12, -2);
        ctx.moveTo(2, 0);
        ctx.lineTo(8, -7);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // 4. 前景柔化浴缸泡沫（顺着浴缸水面向右下微倾，自然包裹小狗下爪而不压住小黄鸭）
  drawForegroundTubFoam(ctx, anchorX - 6, ry + size * 0.91);

  // 5. 搓出来的奶油泡沫粒子
  for (const f of state.foam) {
    const a = Math.min(1, (1 - f.life / f.maxLife) * 1.5);
    drawCreamFoamPuff(ctx, f.x, f.y, f.r, a * 0.90);
  }

  // 6. 水珠 / 泥点粒子
  for (const p of state.droplets) {
    const a = Math.max(0, 1 - p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. 花洒头与喷水效果
  if (state.phase === 'rinsing') {
    drawShowerHead(ctx, rectRight(state.stageRect) - 10, ry - 40, state.phaseTime);
  }

  // 8. 金色闪光星 & 漂浮爱心
  for (const s of state.sparkles) {
    const a = Math.max(0, 1 - s.life / s.maxLife);
    drawFourPointStar(ctx, s.x, s.y, s.size * (0.6 + 0.4 * a), s.color, a);
  }
  for (const h of state.hearts) {
    const a = Math.max(0, 1 - h.life / h.maxLife);
    drawHeart(ctx, h.x, h.y, h.size, '#ff6f8c', a);
  }

  // 9. 跟随手指的立体小黄海绵（或 Feed 未触碰时的引导弹跳海绵）
  if (state.phase === 'scrub') {
    if (state.pointerDown) {
      drawBathSponge(ctx, state.pointerX + 18, state.pointerY - 12, state.spongeTilt, 1.0);
    } else if (showGuideSponge && !state.hasTouched) {
      const gx = rx + size * 0.56 + Math.sin(state.time * 3.2) * 26;
      const gy = ry + size * 0.60 + Math.cos(state.time * 3.2) * 12;
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 250, 232, ${0.45 + 0.4 * pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(gx - 18, gy + 10, 32 + pulse * 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawBathSponge(ctx, gx, gy, -0.22 + Math.sin(state.time * 3.2) * 0.14, 0.94);
    }
  }

  // 10. 彩蛋发现浮条提示
  if (state.toastTimer > 0 && state.toastText) {
    const a = Math.min(1, state.toastTimer * 2.5);
    const ty = ry - 28 - (1 - a) * 10;
    ctx.save();
    ctx.globalAlpha = a;
    drawRoundedPill(ctx, DESIGN_W * 0.5, ty, 440, 56, '#fff3c4', '#9a5a24', 3, true);
    drawFourPointStar(ctx, DESIGN_W * 0.5 - 190, ty, 12, '#f5a623', 1);
    drawFourPointStar(ctx, DESIGN_W * 0.5 + 190, ty, 12, '#f5a623', 1);
    app.drawFittedText(ctx, state.toastText, DESIGN_W * 0.5, ty, 350, 36, {
      weight: '700',
      color: '#6e3a12',
      maxSize: 24,
      minSize: 16,
    });
    ctx.restore();
  }
}

function rectRight(r) { return r.x + r.size; }

// ---------- 矢量小组件绘制（零 Emoji 缺字风险） ----------
function drawForegroundTubFoam(ctx, cx, baseY) {
  // 顺着真实浴缸水面弧度铺设柔化错落小泡泡（不遮挡右侧小黄鸭）
  const puffs = [
    [-142, -8, 22, 0.72], [-116, -2, 28, 0.84], [-82, 4, 25, 0.88],
    [-46, 8, 30, 0.90], [-10, 12, 26, 0.92], [26, 11, 29, 0.90],
    [64, 8, 25, 0.88], [98, 4, 27, 0.84], [126, 0, 21, 0.74],
    [-104, 14, 20, 0.65], [-60, 18, 24, 0.72], [-18, 22, 25, 0.74],
    [22, 21, 24, 0.72], [68, 17, 22, 0.68], [108, 13, 18, 0.60],
    [-128, 8, 13, 0.80], [-30, 2, 15, 0.86], [44, 3, 14, 0.85], [84, 15, 13, 0.78],
  ];
  ctx.save();
  for (const [ox, oy, r, a] of puffs) {
    const bob = Math.sin(state.time * 2.0 + ox * 0.04) * 2.0;
    drawCreamFoamPuff(ctx, cx + ox, baseY + oy + bob, r, a);
  }
  ctx.restore();
}

function drawCreamFoamPuff(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.28, r * 0.08, x, y, r);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  g.addColorStop(0.65, 'rgba(249, 247, 244, 0.82)');
  g.addColorStop(1, 'rgba(232, 224, 216, 0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawIridescentBubble(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.65)');
  g.addColorStop(0.65, 'rgba(255,235,245,0.18)');
  g.addColorStop(0.88, 'rgba(180,235,255,0.38)');
  g.addColorStop(1, 'rgba(255,255,255,0.75)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.32, y - r * 0.32, r * 0.24, r * 0.14, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBathSponge(ctx, x, y, tilt, scaleVal = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scaleVal, scaleVal);

  // 柔和阴影
  ctx.fillStyle = 'rgba(105, 62, 28, 0.22)';
  ctx.beginPath();
  ctx.roundRect(-48, -26, 96, 62, 24);
  ctx.fill();

  // 海绵立体底边
  ctx.fillStyle = '#e5b038';
  ctx.beginPath();
  ctx.roundRect(-50, -32, 100, 62, 24);
  ctx.fill();

  // 海绵暖黄正面
  const g = ctx.createLinearGradient(-46, -34, 46, 26);
  g.addColorStop(0, '#fff29c');
  g.addColorStop(0.6, '#ffe066');
  g.addColorStop(1, '#f4c542');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#c48922';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-50, -38, 100, 58, 22);
  ctx.fill();
  ctx.stroke();

  // 海绵气孔质感
  const pores = [[-26, -18, 6], [-4, -22, 4.5], [22, -16, 6.5], [-16, 2, 5], [10, -2, 5.5], [30, 4, 4], [-32, 4, 4]];
  ctx.fillStyle = 'rgba(196, 134, 30, 0.42)';
  for (const [px, py, pr] of pores) {
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 0.78, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 海绵边角沾着奶油小泡泡
  drawCreamFoamPuff(ctx, -38, -28, 13, 0.95);
  drawCreamFoamPuff(ctx, -24, -36, 10, 0.92);
  drawCreamFoamPuff(ctx, 36, 16, 11, 0.9);
  ctx.restore();
}

function drawShowerHead(ctx, x, y, phaseTime) {
  const slide = Math.min(1, phaseTime / 0.25);
  const sx = x + (1 - slide) * 160;
  const sy = y - (1 - slide) * 80;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(-0.55 + Math.sin(phaseTime * 7) * 0.08);

  // 喷出的晶莹水流束
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = 'rgba(185, 240, 255, 0.78)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = -phaseTime * 480 + i * 9;
    ctx.beginPath();
    ctx.moveTo(i * 11, 22);
    ctx.lineTo(i * 26, 360);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // 银色金属手柄
  ctx.fillStyle = '#d9e3ec';
  ctx.strokeStyle = '#7e90a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(22, -14, 140, 22, 10);
  ctx.fill();
  ctx.stroke();

  // 喷头圆盘
  const g = ctx.createLinearGradient(-46, -24, 46, 24);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#bccbd8');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 6, 48, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawFourPointStar(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.32;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHeart(ctx, x, y, size, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.6, -size * 0.2, -size * 0.5, -size * 0.75, 0, -size * 0.3);
  ctx.bezierCurveTo(size * 0.5, -size * 0.75, size * 0.6, -size * 0.2, 0, size * 0.35);
  ctx.fill();
  ctx.restore();
}

export function drawSpeakerIcon(ctx, cx, cy, muted) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#6e3f1c';
  ctx.strokeStyle = '#6e3f1c';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // 喇叭本体
  ctx.beginPath();
  ctx.moveTo(-11, -5);
  ctx.lineTo(-5, -5);
  ctx.lineTo(2, -11);
  ctx.lineTo(2, 11);
  ctx.lineTo(-5, 5);
  ctx.lineTo(-11, 5);
  ctx.closePath();
  ctx.fill();
  if (muted) {
    ctx.strokeStyle = '#d4503f';
    ctx.beginPath();
    ctx.moveTo(6, -5);
    ctx.lineTo(14, 5);
    ctx.moveTo(14, -5);
    ctx.lineTo(6, 5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(4, 0, 6, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, 0, 11, -0.7, 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRoundedPill(ctx, cx, cy, w, h, fill, stroke, lineW = 3, withShadow = false) {
  const x = cx - w * 0.5;
  const y = cy - h * 0.5;
  const r = h * 0.5;
  ctx.save();
  if (withShadow) {
    ctx.fillStyle = 'rgba(104, 54, 24, 0.20)';
    ctx.beginPath();
    ctx.roundRect(x, y + 6, w, h, r);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGlossyButton(ctx, app, box, label, bgColor = '#2fa37a', borderColor = '#fffaf0') {
  const { x, y, w, h } = box;
  const r = h * 0.5;
  ctx.save();
  // 立体暖阴影
  ctx.fillStyle = 'rgba(90, 44, 18, 0.28)';
  ctx.beginPath();
  ctx.roundRect(x, y + 7, w, h, r);
  ctx.fill();
  // 主体胶囊
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  // 顶部果冻高光
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 6, w - 28, h * 0.42, r * 0.6);
  ctx.fill();
  app.drawFittedText(ctx, label, x + w * 0.5, y + h * 0.5, w - 44, h - 18, {
    weight: '700',
    color: '#fffdf7',
    maxSize: 30,
    minSize: 18,
  });
  ctx.restore();
}

export function drawChunkyTitle(ctx, font, text, cx, cy, size = 76) {
  ctx.save();
  ctx.font = `900 ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(104, 52, 24, 0.30)';
  ctx.strokeText(text, cx, cy + 7);
  ctx.strokeStyle = '#743c1c';
  ctx.strokeText(text, cx, cy);
  ctx.fillStyle = '#fffbf0';
  ctx.fillText(text, cx, cy);
  ctx.restore();
}

// ---------- 云存档快照与恢复 ----------
export function getArchiveSnapshot() {
  return {
    v: 1,
    washedCount: state.washedCount,
    unlockedIds: state.unlockedIds.slice(),
    puppyIndex: state.puppyIndex,
  };
}

export function mergeArchiveRestore(saved) {
  if (!saved || typeof saved !== 'object') return;
  if (typeof saved.washedCount === 'number' && saved.washedCount > state.washedCount) {
    state.washedCount = saved.washedCount;
  }
  if (Array.isArray(saved.unlockedIds)) {
    const merged = new Set([...state.unlockedIds, ...saved.unlockedIds]);
    state.unlockedIds = Array.from(merged);
  }
}
