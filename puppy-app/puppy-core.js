// 搓泥小狗 V2 核心引擎：真3D泥巴贴图擦除、留在身上的奶油泡沫层、花洒自上而下冲净、Feed强迫症钩子、彩蛋检测与洗后摸头互动
import { DESIGN_W, DESIGN_H } from './safe-layout.js';

export const SPRITE_SIZE = 540;
const TRACK_SIZE = 64;
const AUTO_FINISH_RATIO = 0.90;

export const PUPPIES = [
  {
    id: 'shiba',
    name: '奶糖',
    breed: '小柴犬',
    src: 'assets/puppy-shiba.png',
    muddySrc: 'assets/puppy-shiba-muddy.png',
    tag: '泥坑小柴变回小甜豆',
    accent: '#e88b3a',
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
    hookStroke: null,
    eggs: [
      { id: 'star_crown', x: 0.590, y: 0.150, r: 0.125, title: '发现彩蛋：隐藏款星星皇冠' },
      { id: 'natural_spot', x: 0.240, y: 0.380, r: 0.120, title: '天然巧克力斑点不是泥哦' },
    ],
  },
];

const PET_LINES = [
  '香喷喷！好舒服~',
  '再摸摸我的头嘛！',
  '汪呜~最喜欢你！',
  '尾巴摇成螺旋桨啦！',
  '洗完澡像棉花糖一样软！',
];

// 资产缓存（干净3D图 + 湿泥3D图）
export const assets = {
  bg: null,
  bgLoaded: false,
  puppies: PUPPIES.map(() => ({ img: null, loaded: false, muddyImg: null, muddyLoaded: false })),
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
  // 互动动画
  squish: 0,
  squishVel: 0,
  happyTimer: 0,
  shakeAngle: 0,
  earWiggle: 0,
  // 摸头互动
  petCount: 0,
  petBubbleText: '',
  petBubbleTimer: 0,
  // 手指/海绵位置（设计坐标）
  pointerDown: false,
  pointerX: 360,
  pointerY: 780,
  prevSpriteU: null,
  prevSpriteV: null,
  spongeTilt: 0,
  lastVibeAt: 0,
  lastProgressCheckAt: 0,
  // 彩蛋提示
  foundEggs: {},
  toastText: '',
  toastTimer: 0,
  // 贴在泥巴上的小草叶/小花（搓到会弹飞）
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
  stageRect: { x: 119, y: 592, size: 470 },
};

// 离屏画布：真3D泥层、奶油挂泡层、像素级差分追踪层、洗前快照
let mudCanvas = null;
let mudCtx = null;
let foamCanvas = null;
let foamCtx = null;
let trackCanvas = null;
let trackCtx = null;
let cleanSmallCanvas = null;
let cleanSmallCtx = null;
let muddySmallCanvas = null;
let muddySmallCtx = null;
let beforeSnapCanvas = null;
let beforeSnapCtx = null;

let totalMudPixels = 1;
let mudInitializedFor = -1;
let feedHookAppliedOnce = false;

function ensureOffscreens() {
  if (!mudCanvas) {
    mudCanvas = document.createElement('canvas');
    mudCanvas.width = SPRITE_SIZE;
    mudCanvas.height = SPRITE_SIZE;
    mudCtx = mudCanvas.getContext('2d');
  }
  if (!foamCanvas) {
    foamCanvas = document.createElement('canvas');
    foamCanvas.width = SPRITE_SIZE;
    foamCanvas.height = SPRITE_SIZE;
    foamCtx = foamCanvas.getContext('2d');
  }
  if (!trackCanvas) {
    trackCanvas = document.createElement('canvas');
    trackCanvas.width = TRACK_SIZE;
    trackCanvas.height = TRACK_SIZE;
    trackCtx = trackCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (!cleanSmallCanvas) {
    cleanSmallCanvas = document.createElement('canvas');
    cleanSmallCanvas.width = TRACK_SIZE;
    cleanSmallCanvas.height = TRACK_SIZE;
    cleanSmallCtx = cleanSmallCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (!muddySmallCanvas) {
    muddySmallCanvas = document.createElement('canvas');
    muddySmallCanvas.width = TRACK_SIZE;
    muddySmallCanvas.height = TRACK_SIZE;
    muddySmallCtx = muddySmallCanvas.getContext('2d', { willReadFrequently: true });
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
    try { audioCtx = new AC(); } catch (_) { return null; }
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
  if (now - lastScrubAudioAt < 82) return;
  lastScrubAudioAt = now;
  const ac = ensureAudio();
  if (!ac || !noiseBuffer) return;
  try {
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hitMud ? 700 + Math.random() * 340 : 1280 + Math.random() * 280;
    filter.Q.value = 1.6;
    const gain = ac.createGain();
    const t = ac.currentTime;
    const peak = hitMud ? 0.088 : 0.036;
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
    const base = 440 + Math.random() * 260;
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.9, t + 0.055);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.052, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  } catch (_) {}
}

export function playHappyYip() {
  const ac = ensureAudio();
  if (!ac) return;
  // 可爱轻快小奶狗“汪呜”双音
  [0, 0.11].forEach((offset, idx) => {
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t = ac.currentTime + offset;
      osc.type = 'triangle';
      const f0 = idx === 0 ? 520 : 620;
      const f1 = idx === 0 ? 780 : 920;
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
    gain.gain.linearRampToValueAtTime(0.078, t + 0.18);
    gain.gain.setValueAtTime(0.072, t + 1.18);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.62);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t);
    src.stop(t + 1.65);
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
    const slot = assets.puppies[idx];
    if (!slot.img) {
      const im = new Image();
      im.onload = () => {
        slot.img = im;
        slot.loaded = true;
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
        slot.muddyImg = mim;
        slot.muddyLoaded = true;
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

export function getCurrentPuppy() {
  return PUPPIES[state.puppyIndex] || PUPPIES[0];
}

export function getBeforeSnapCanvas() {
  return beforeSnapCanvas;
}

// ---------- 用真 3D 湿泥图构建泥层 + 像素差分追踪层 ----------
export function buildMudForPuppy(idx, withFeedPreviewHook = false) {
  ensureOffscreens();
  const slot = assets.puppies[idx];
  const cfg = PUPPIES[idx];
  if (!slot || !slot.loaded || !slot.img || !slot.muddyLoaded || !slot.muddyImg) return false;

  mudInitializedFor = idx;

  // 1. 直接把真 3D 湿泥小狗绘制到 mudCanvas
  mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  mudCtx.globalCompositeOperation = 'source-over';
  mudCtx.drawImage(slot.muddyImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);

  // 2. 清空挂泡奶油层
  foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  // 3. 计算真实“有泥巴的像素”差分遮罩（眼睛和原本干净的区域不计入泥巴总量）
  cleanSmallCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
  cleanSmallCtx.drawImage(slot.img, 0, 0, TRACK_SIZE, TRACK_SIZE);
  muddySmallCtx.clearRect(0, 0, TRACK_SIZE, TRACK_SIZE);
  muddySmallCtx.drawImage(slot.muddyImg, 0, 0, TRACK_SIZE, TRACK_SIZE);

  const cData = cleanSmallCtx.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  const mData = muddySmallCtx.getImageData(0, 0, TRACK_SIZE, TRACK_SIZE).data;
  const tImg = trackCtx.createImageData(TRACK_SIZE, TRACK_SIZE);
  const td = tImg.data;
  let mudCount = 0;

  for (let i = 0; i < cData.length; i += 4) {
    const ca = cData[i + 3];
    const ma = mData[i + 3];
    if (ca > 100 && ma > 100) {
      const diff = Math.abs(cData[i] - mData[i]) + Math.abs(cData[i + 1] - mData[i + 1]) + Math.abs(cData[i + 2] - mData[i + 2]);
      if (diff > 58) {
        td[i] = 120; td[i + 1] = 72; td[i + 2] = 36; td[i + 3] = 255;
        mudCount++;
      }
    }
  }
  trackCtx.putImageData(tImg, 0, 0);
  totalMudPixels = Math.max(1, mudCount);

  // 4. 在预擦 Feed 钩子前，先拍一张 100% 脏兮兮的洗前对比照
  beforeSnapCtx.clearRect(0, 0, 180, 180);
  beforeSnapCtx.fillStyle = '#fae7d2';
  beforeSnapCtx.fillRect(0, 0, 180, 180);
  beforeSnapCtx.drawImage(slot.muddyImg, 8, 8, 164, 164);

  // 5. 身上放 3 片立体感小草叶（搓到弹飞掉落）
  state.debris = [
    { u: 0.30, v: 0.25, rot: -0.45, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
    { u: 0.67, v: 0.58, rot: 0.55, type: 'leaf', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
    { u: 0.36, v: 0.74, rot: 0.25, type: 'twig', detached: false, vx: 0, vy: 0, vr: 0, alpha: 1 },
  ];

  // 6. Feed 首屏强迫症钩子：首次进入默认在右脸颊轻轻擦开一小块+留一点奶油泡，制造强烈反差勾人上手！
  if (withFeedPreviewHook && cfg.hookStroke && cfg.hookStroke.length > 0) {
    feedHookAppliedOnce = true;
    mudCtx.save();
    mudCtx.globalCompositeOperation = 'destination-out';
    for (const pt of cfg.hookStroke) {
      const cu = pt.u * SPRITE_SIZE;
      const cv = pt.v * SPRITE_SIZE;
      const r = 44;
      const g = mudCtx.createRadialGradient(cu, cv, r * 0.3, cu, cv, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.75, 'rgba(0,0,0,0.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mudCtx.fillStyle = g;
      mudCtx.beginPath();
      mudCtx.arc(cu, cv, r, 0, Math.PI * 2);
      mudCtx.fill();

      // 在边缘抹一点点柔和奶油泡
      stampLatherOnFoamCanvas(cu + 10, cv + 6, 30, slot.img);
    }
    mudCtx.restore();
    // 同步扣除预擦那一点点的 track，但不计入 0% 起点偏移（重新校准 totalMudPixels 让玩家仍从 0% 开始）
    trackCtx.save();
    trackCtx.globalCompositeOperation = 'destination-out';
    for (const pt of cfg.hookStroke) {
      trackCtx.fillStyle = 'rgba(0,0,0,1)';
      trackCtx.beginPath();
      trackCtx.arc(pt.u * TRACK_SIZE, pt.v * TRACK_SIZE, (38 / SPRITE_SIZE) * TRACK_SIZE, 0, Math.PI * 2);
      trackCtx.fill();
    }
    trackCtx.restore();
    totalMudPixels = Math.max(1, countRemainingMudPixels());
  }

  state.cleanRatio = 0;
  state.displayPercent = 0;
  state.phase = 'scrub';
  state.phaseTime = 0;
  state.foundEggs = {};
  state.toastText = '';
  state.toastTimer = 0;
  state.petBubbleText = '';
  state.petBubbleTimer = 0;
  state.foam = [];
  state.droplets = [];
  state.sparkles = [];
  state.hearts = [];
  state.startTime = performance.now();
  return true;
}

// 在小狗身体轮廓内印上柔和的“奶油挂泡”（花洒一冲全冲走！）
function stampLatherOnFoamCanvas(cu, cv, radius, cleanImg) {
  if (!foamCtx || !cleanImg) return;
  foamCtx.save();
  foamCtx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) {
    const ox = (Math.random() - 0.5) * radius * 0.9;
    const oy = (Math.random() - 0.5) * radius * 0.9;
    const r = radius * (0.45 + Math.random() * 0.42);
    const g = foamCtx.createRadialGradient(cu + ox - r * 0.2, cv + oy - r * 0.25, r * 0.1, cu + ox, cv + oy, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    g.addColorStop(0.62, 'rgba(250, 248, 245, 0.42)');
    g.addColorStop(1, 'rgba(245, 242, 238, 0.0)');
    foamCtx.fillStyle = g;
    foamCtx.beginPath();
    foamCtx.arc(cu + ox, cv + oy, r, 0, Math.PI * 2);
    foamCtx.fill();
  }
  // 严格限制在干净小狗轮廓内，不溢出到背景瓷砖上
  foamCtx.globalCompositeOperation = 'destination-in';
  foamCtx.drawImage(cleanImg, 0, 0, SPRITE_SIZE, SPRITE_SIZE);
  foamCtx.restore();
}

export function selectPuppy(idx, preserveHasTouched = false) {
  stopAllAudio();
  state.puppyIndex = ((idx % PUPPIES.length) + PUPPIES.length) % PUPPIES.length;
  mudInitializedFor = -1;
  if (!preserveHasTouched) state.hasTouched = false;
  resetPointerState();
  buildMudForPuppy(state.puppyIndex, false);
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
    if (total > 0 && remaining / total < 0.26) {
      state.foundEggs[egg.id] = true;
      state.toastText = egg.title;
      state.toastTimer = 2.6;
      state.earWiggle = 1.0;
      state.happyTimer = Math.max(state.happyTimer, 1.0);
      playEggChime();
      const rect = state.stageRect;
      const sx = rect.x + egg.x * rect.size;
      const sy = rect.y + egg.y * rect.size;
      spawnSparkleBurst(sx, sy, 14, '#ffd859');
      spawnHearts(sx, sy - 20, 3);
    }
  }
}

// ---------- 洗完后“摸头杀”互动 ----------
export function petCleanPuppy(px, py, app) {
  if (state.phase !== 'celebrate') return false;
  const r = state.stageRect;
  if (px < r.x + 40 || px > r.x + r.size - 40 || py < r.y + 20 || py > r.y + r.size) return false;
  state.petCount += 1;
  state.squishVel = 2.4;
  state.earWiggle = 1.0;
  state.happyTimer = 1.1;
  state.petBubbleText = PET_LINES[(state.petCount - 1) % PET_LINES.length];
  state.petBubbleTimer = 2.0;
  playHappyYip();
  spawnHearts(px, py - 24, 5);
  spawnSparkleBurst(px, py - 10, 8, '#ffe169');
  if (app && typeof app.vibrate === 'function') app.vibrate();
  return true;
}

// ---------- 像素级搓泥接口（Feed 和 Detail 通用！） ----------
export function scrubAtDesignPoint(px, py, isTapBurst, app) {
  if (state.phase !== 'scrub') return false;
  if (mudInitializedFor !== state.puppyIndex) {
    if (!buildMudForPuppy(state.puppyIndex, false)) return false;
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

  const fromU = state.prevSpriteU !== null ? state.prevSpriteU : u;
  const fromV = state.prevSpriteV !== null ? state.prevSpriteV : v;
  const dx = u - fromU;
  const dy = v - fromV;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 16));
  const brushR = isTapBurst ? 68 : 48;

  if (dist > 1) {
    const targetTilt = Math.max(-0.45, Math.min(0.45, dx * 0.015));
    state.spongeTilt += (targetTilt - state.spongeTilt) * 0.35;
  }

  // 采样追踪层，确认下方是否真有泥巴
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

  const cleanImg = assets.puppies[state.puppyIndex] && assets.puppies[state.puppyIndex].img;

  mudCtx.save();
  mudCtx.globalCompositeOperation = 'destination-out';
  trackCtx.save();
  trackCtx.globalCompositeOperation = 'destination-out';

  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 1 : s / steps;
    const cu = fromU + dx * t;
    const cv = fromV + dy * t;

    const grad = mudCtx.createRadialGradient(cu, cv, brushR * 0.36, cu, cv, brushR);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.72, 'rgba(0,0,0,0.88)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    mudCtx.fillStyle = grad;
    mudCtx.beginPath();
    mudCtx.arc(cu, cv, brushR, 0, Math.PI * 2);
    mudCtx.fill();

    const tu = (cu / SPRITE_SIZE) * TRACK_SIZE;
    const tv = (cv / SPRITE_SIZE) * TRACK_SIZE;
    const tr = (brushR * 0.90 / SPRITE_SIZE) * TRACK_SIZE;
    trackCtx.fillStyle = 'rgba(0,0,0,1)';
    trackCtx.beginPath();
    trackCtx.arc(tu, tv, tr, 0, Math.PI * 2);
    trackCtx.fill();

    // 搓掉真泥巴时，顺手在身上留一层软糯奶油白泡泡（最后花洒一冲超解压！）
    if (hitMud && cleanImg && (s === steps || s % 2 === 0)) {
      stampLatherOnFoamCanvas(cu, cv, brushR * 0.72, cleanImg);
    }
  }
  mudCtx.restore();
  trackCtx.restore();

  state.prevSpriteU = u;
  state.prevSpriteV = v;

  // 搓飞身上的小草叶/树枝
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

  state.squishVel = Math.max(state.squishVel, hitMud ? 1.85 : 0.95);
  state.happyTimer = Math.max(state.happyTimer, 0.48);
  playScrubSound(hitMud);

  if (hitMud) {
    spawnFoamBurst(px, py, isTapBurst ? 11 : 4);
    spawnMudFlecks(px, py, isTapBurst ? 6 : 2);
    if (Math.random() < 0.24 || isTapBurst) playBubblePop();
    const now = performance.now();
    if (app && typeof app.vibrate === 'function' && now - state.lastVibeAt > 110) {
      state.lastVibeAt = now;
      app.vibrate();
    }
  } else {
    if (Math.random() < 0.45 || isTapBurst) spawnFoamBurst(px, py, isTapBurst ? 5 : 1);
  }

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

// ---------- 花洒自动冲洗（自上而下把满身奶油白泡和最后残泥一起冲掉！） ----------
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
  if (foamCtx) foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  state.foam = [];
  state.washedCount += 1;
  const id = getCurrentPuppy().id;
  if (!state.unlockedIds.includes(id)) state.unlockedIds.push(id);
  playCelebrateChime();
  const rect = state.stageRect;
  spawnSparkleBurst(rect.x + rect.size * 0.5, rect.y + rect.size * 0.40, 26, '#ffe169');
  spawnHearts(rect.x + rect.size * 0.5, rect.y + rect.size * 0.28, 7);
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
    const spd = 50 + Math.random() * 165;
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
      vy: -60 - Math.random() * 48,
      vx: (Math.random() - 0.5) * 38,
      size: 14 + Math.random() * 10,
      life: 0,
      maxLife: 1.0 + Math.random() * 0.5,
    });
  }
}

// ---------- 每帧物理与动画更新 ----------
export function stepCommonVisuals(dt, appRef) {
  state.time += dt;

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
  if (state.petBubbleTimer > 0) state.petBubbleTimer = Math.max(0, state.petBubbleTimer - dt);

  for (const b of state.ambientBubbles) {
    b.y -= b.vy * dt;
    b.x += Math.sin(state.time * 1.4 + b.phase) * 10 * dt;
    if (b.y < 110) {
      b.y = DESIGN_H - 120;
      b.x = 60 + Math.random() * (DESIGN_W - 120);
    }
  }

  for (const d of state.debris) {
    if (d.detached && d.alpha > 0) {
      d.vy += 680 * dt;
      d.u += (d.vx * dt) / SPRITE_SIZE;
      d.v += (d.vy * dt) / SPRITE_SIZE;
      d.rot += d.vr * dt;
      d.alpha = Math.max(0, d.alpha - dt * 1.3);
    }
  }

  for (let i = state.foam.length - 1; i >= 0; i--) {
    const f = state.foam[i];
    f.life += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= 0.94;
    f.vy *= 0.94;
    if (state.phase === 'rinsing') {
      f.y += 320 * dt;
      f.life += dt * 2.6;
    }
    if (f.life >= f.maxLife) state.foam.splice(i, 1);
  }

  for (let i = state.droplets.length - 1; i >= 0; i--) {
    const p = state.droplets[i];
    p.life += dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life >= p.maxLife) state.droplets.splice(i, 1);
  }

  for (let i = state.sparkles.length - 1; i >= 0; i--) {
    const s = state.sparkles[i];
    s.life += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.95;
    s.vy *= 0.95;
    if (s.life >= s.maxLife) state.sparkles.splice(i, 1);
  }

  for (let i = state.hearts.length - 1; i >= 0; i--) {
    const h = state.hearts[i];
    h.life += dt;
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    if (h.life >= h.maxLife) state.hearts.splice(i, 1);
  }

  // 冲洗阶段：自上而下把挂泡层和最后残泥顺着水流擦净！
  if (state.phase === 'rinsing') {
    state.phaseTime += dt;
    const sweepY = Math.min(SPRITE_SIZE + 40, (state.phaseTime / 1.32) * (SPRITE_SIZE + 60));
    if (foamCtx) {
      foamCtx.save();
      foamCtx.globalCompositeOperation = 'destination-out';
      const g = foamCtx.createLinearGradient(0, sweepY - 90, 0, sweepY + 10);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      foamCtx.fillStyle = g;
      foamCtx.fillRect(0, 0, SPRITE_SIZE, sweepY + 10);
      foamCtx.restore();
    }
    if (mudCtx) {
      mudCtx.save();
      mudCtx.globalCompositeOperation = 'destination-out';
      const g2 = mudCtx.createLinearGradient(0, sweepY - 80, 0, sweepY + 10);
      g2.addColorStop(0, 'rgba(0,0,0,1)');
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      mudCtx.fillStyle = g2;
      mudCtx.fillRect(0, 0, SPRITE_SIZE, sweepY + 10);
      mudCtx.restore();
    }

    const rect = state.stageRect;
    for (let i = 0; i < 5; i++) {
      state.droplets.push({
        x: rect.x + rect.size * (0.18 + Math.random() * 0.68),
        y: rect.y - 30 + Math.random() * 30,
        vx: -105 + (Math.random() - 0.5) * 60,
        vy: 390 + Math.random() * 165,
        r: 4 + Math.random() * 3.5,
        color: 'rgba(182, 236, 255, 0.88)',
        life: 0,
        maxLife: 0.72,
        gravity: 420,
      });
    }
    if (state.phaseTime >= 1.55) {
      state.phase = 'shaking';
      state.phaseTime = 0;
      if (mudCtx) mudCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      if (foamCtx) foamCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
      playHappyYip();
    }
  } else if (state.phase === 'shaking') {
    state.phaseTime += dt;
    state.shakeAngle = Math.sin(state.phaseTime * 42) * 0.14 * (1 - state.phaseTime / 0.85);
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

// ---------- 共享舞台渲染 ----------
export function drawBathroomStage(ctx, app, options = {}) {
  const { showGuideSponge = false, stageYOffset = 0, isCelebrate = false } = options;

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

  // 2. 漂浮彩虹泡泡
  for (const b of state.ambientBubbles) {
    drawIridescentBubble(ctx, b.x, b.y, b.r, b.alpha);
  }

  // 3. 小狗精准坐在 720x1560 陶瓷浴缸中（通关时抬升并换暖金光环底座，不再带浴缸泡泡浮空！）
  const size = isCelebrate ? 430 : 470;
  const rx = (DESIGN_W - size) * 0.5 - (isCelebrate ? 0 : 6);
  const ry = (isCelebrate ? 385 : 592) + (isCelebrate ? 0 : stageYOffset);
  state.stageRect = { x: rx, y: ry, size };

  const anchorX = rx + size * 0.5;
  const anchorY = ry + size * 0.84;

  // 通关暖金星光光环底座（替代浮空泡泡！）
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
  const breath = Math.sin(state.time * 2.8) * 0.014;
  const sx = 1 + state.squish * 0.08 - breath * 0.5;
  const sy = 1 - state.squish * 0.07 + breath;
  const wobble = state.phase === 'shaking'
    ? state.shakeAngle
    : (state.happyTimer > 0 ? Math.sin(state.time * 18) * 0.028 : 0) + Math.sin(state.time * 10) * state.earWiggle * 0.05;

  if (slot && slot.loaded && slot.img) {
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.rotate(wobble);
    ctx.scale(sx, sy);
    ctx.translate(-anchorX, -anchorY);

    // 底层：电影级干净 3D 小狗
    ctx.drawImage(slot.img, rx, ry, size, size);

    // 中层：像素对齐的真 3D 湿泥小狗层（被海绵实时擦除！）
    if (mudCanvas && (state.phase === 'scrub' || state.phase === 'rinsing')) {
      ctx.drawImage(mudCanvas, rx, ry, size, size);
    }

    // 上层：搓出来的奶油白泡泡挂层（花洒一冲自上而下冲净！）
    if (foamCanvas && (state.phase === 'scrub' || state.phase === 'rinsing')) {
      ctx.drawImage(foamCanvas, rx, ry, size, size);
    }

    // 身上粘着的小草叶/小树枝（搓到会飞落）
    for (const d of state.debris) {
      if (d.alpha <= 0.02 || state.phase === 'celebrate') continue;
      const dx = rx + d.u * size;
      const dy = ry + d.v * size;
      ctx.save();
      ctx.globalAlpha = d.alpha * (state.phase === 'rinsing' ? Math.max(0, 1 - state.phaseTime) : 1);
      ctx.translate(dx, dy);
      ctx.rotate(d.rot);
      if (d.type === 'leaf') {
        ctx.fillStyle = '#5c943e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b6624';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(10, 0);
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#5c3c22';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-11, 2);
        ctx.lineTo(11, -2);
        ctx.moveTo(2, 0);
        ctx.lineTo(7, -6);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // 4. 仅在浴缸内洗澡阶段绘制前景浴缸泡沫（通关时不再带泡沫飘在半空！）
  if (!isCelebrate) {
    drawForegroundTubFoam(ctx, anchorX - 6, ry + size * 0.91);
  }

  // 5. 飞溅奶油泡沫粒子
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

  // 9. 跟随手指的立体小黄海绵（或 Feed 引导海绵）
  if (state.phase === 'scrub') {
    if (state.pointerDown) {
      drawBathSponge(ctx, state.pointerX + 18, state.pointerY - 12, state.spongeTilt, 1.0);
    } else if (showGuideSponge && !state.hasTouched) {
      const gx = rx + size * 0.63 + Math.sin(state.time * 3.2) * 24;
      const gy = ry + size * 0.52 + Math.cos(state.time * 3.2) * 12;
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 4.5);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 250, 232, ${0.48 + 0.4 * pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(gx - 18, gy + 10, 30 + pulse * 13, 0, Math.PI * 2);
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

  // 11. 洗后“摸头杀”俏皮气泡
  if (isCelebrate) {
    const bubbleText = state.petBubbleTimer > 0 && state.petBubbleText
      ? state.petBubbleText
      : '点我摸摸头，香喷喷的！';
    const by = ry - 14;
    ctx.save();
    drawRoundedPill(ctx, DESIGN_W * 0.5, by, 336, 48, 'rgba(255, 251, 240, 0.96)', '#c27b3c', 2.5, true);
    app.drawFittedText(ctx, bubbleText, DESIGN_W * 0.5, by, 304, 30, {
      weight: '700',
      color: '#7a3f15',
      maxSize: 21,
      minSize: 14,
    });
    ctx.restore();
  }
}

function rectRight(r) { return r.x + r.size; }

// 通关暖金柔光光环 + 慢旋光芒
function drawCelebrateHalo(ctx, cx, cy, r) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
  glow.addColorStop(0, 'rgba(255, 250, 224, 0.92)');
  glow.addColorStop(0.55, 'rgba(255, 232, 168, 0.50)');
  glow.addColorStop(1, 'rgba(255, 232, 168, 0.0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // 轻柔旋转的暖金射线
  ctx.translate(cx, cy);
  ctx.rotate(state.time * 0.25);
  ctx.fillStyle = 'rgba(255, 248, 212, 0.26)';
  for (let i = 0; i < 10; i++) {
    ctx.rotate((Math.PI * 2) / 10);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-18, -r * 0.92);
    ctx.lineTo(18, -r * 0.92);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 周围常驻闪烁小星星
  const pts = [
    [-r * 0.72, -r * 0.42, 12, 0],
    [r * 0.76, -r * 0.35, 14, 1.5],
    [-r * 0.68, r * 0.34, 10, 3.1],
    [r * 0.70, r * 0.30, 11, 4.4],
  ];
  for (const [ox, oy, sz, ph] of pts) {
    const pulse = 0.55 + 0.45 * Math.sin(state.time * 4.0 + ph);
    drawFourPointStar(ctx, cx + ox, cy + oy, sz * pulse, '#fff4b8', 0.9);
  }
}

// ---------- 矢量小组件绘制 ----------
function drawForegroundTubFoam(ctx, cx, baseY) {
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

  ctx.fillStyle = 'rgba(105, 62, 28, 0.22)';
  ctx.beginPath();
  ctx.roundRect(-48, -26, 96, 62, 24);
  ctx.fill();

  ctx.fillStyle = '#e5b038';
  ctx.beginPath();
  ctx.roundRect(-50, -32, 100, 62, 24);
  ctx.fill();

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

  const pores = [[-26, -18, 6], [-4, -22, 4.5], [22, -16, 6.5], [-16, 2, 5], [10, -2, 5.5], [30, 4, 4], [-32, 4, 4]];
  ctx.fillStyle = 'rgba(196, 134, 30, 0.42)';
  for (const [px, py, pr] of pores) {
    ctx.beginPath();
    ctx.ellipse(px, py, pr, pr * 0.78, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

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

  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = 'rgba(185, 240, 255, 0.80)';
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

  ctx.fillStyle = '#d9e3ec';
  ctx.strokeStyle = '#7e90a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(22, -14, 140, 22, 10);
  ctx.fill();
  ctx.stroke();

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
  ctx.fillStyle = 'rgba(90, 44, 18, 0.28)';
  ctx.beginPath();
  ctx.roundRect(x, y + 7, w, h, r);
  ctx.fill();
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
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
