// 详情全屏场景 V4：3D工具栏缩略图 + 智能残点提示 + 3星段位评级 + 对比照实时同步配饰 + 隐藏SSR进度
import { DESIGN_W } from '../safe-layout.js';
import {
  ACCESSORIES,
  assets,
  state,
  isSSRUnlocked,
  getCurrentPuppy,
  getBeforeSnapCanvas,
  interactAtDesignPoint,
  enterRinseStage,
  petCleanPuppy,
  setAccessory,
  selectPuppy,
  nextPuppy,
  resetPointerState,
  toggleMute,
  drawBathroomStage,
  drawPuppyAccessory,
  drawRoundedPill,
  drawGlossyButton,
  drawSpeakerIcon,
  drawFivePointStar,
} from '../puppy-core.js';

function hitRect(p, r) {
  return !!r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function createScene() {
  let app = null;
  let muteBtn = null;
  let switchBtn = null;
  let nextBtn = null;
  let replayBtn = null;
  let toolSlots = [];
  let accBtns = [];
  let topBarY = 198;
  let bottomDockY = 1345;

  function layout() {
    if (!app) return;
    const box = app.box;
    topBarY = Math.max(198, box.top + 28);
    bottomDockY = Math.min(1345, box.bottom - 52);

    muteBtn = { x: Math.min(box.right - 64, DESIGN_W - 88), y: topBarY - 30, w: 60, h: 60 };
    switchBtn = { x: Math.min(box.right - 186, DESIGN_W - 210), y: topBarY + 48, w: 184, h: 48 };
    nextBtn = { x: DESIGN_W * 0.5 - 12, y: bottomDockY - 38, w: 266, h: 80 };
    replayBtn = { x: DESIGN_W * 0.5 - 252, y: bottomDockY - 38, w: 218, h: 80 };

    const slotW = 198, slotH = 86, gap = 14;
    const startX = (DESIGN_W - (slotW * 3 + gap * 2)) * 0.5;
    const slotY = bottomDockY - slotH * 0.5;
    toolSlots = [
      { id: 'scrub', step: '1', label: '海绵搓泥', toolKey: 'sponge', x: startX, y: slotY, w: slotW, h: slotH },
      { id: 'rinse', step: '2', label: '花洒冲泡', toolKey: 'shower', x: startX + slotW + gap, y: slotY, w: slotW, h: slotH },
      { id: 'dry', step: '3', label: '吹干蓬松', toolKey: 'dryer', x: startX + (slotW + gap) * 2, y: slotY, w: slotW, h: slotH },
    ];

    const cardH = 398;
    const cardY = bottomDockY - cardH - 54;
    const accY = cardY + cardH - 92;
    const aw = 132, ah = 44, ag = 14;
    const ax0 = (DESIGN_W - (aw * 4 + ag * 3)) * 0.5;
    accBtns = ACCESSORIES.map((a, idx) => ({
      id: a.id, label: a.label, x: ax0 + idx * (aw + ag), y: accY, w: aw, h: ah,
    }));
  }

  return {
    mount(a) { app = a; layout(); },
    onLayout() { layout(); },
    unmount() { resetPointerState(); },
    update() {},
    onPointer(type, p) {
      if (!app) return;
      if (type === 'pointerdown') {
        if (hitRect(p, muteBtn)) { toggleMute(); app.vibrate(); app.invalidate(); return; }
        if (state.phase === 'celebrate') {
          if (hitRect(p, nextBtn)) { app.vibrate(); nextPuppy(); app.invalidate(); return; }
          if (hitRect(p, replayBtn)) { app.vibrate(); selectPuppy(state.puppyIndex, true); app.invalidate(); return; }
          for (const ab of accBtns) {
            if (hitRect(p, ab)) { setAccessory(ab.id); app.vibrate(); app.invalidate(); return; }
          }
          if (petCleanPuppy(p.x, p.y, app)) app.invalidate();
          return;
        }
        if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry') {
          if (hitRect(p, switchBtn)) { app.vibrate(); nextPuppy(); app.invalidate(); return; }
          if (state.phase === 'scrub' && state.stepPercent >= 75 && hitRect(p, toolSlots[1])) {
            enterRinseStage(app); app.invalidate(); return;
          }
          state.pointerDown = true;
          interactAtDesignPoint(p.x, p.y, true, app, true);
          app.invalidate();
        }
      } else if (type === 'pointermove') {
        if ((state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry') && state.pointerDown) {
          interactAtDesignPoint(p.x, p.y, false, app, true);
          app.invalidate();
        }
      } else if (type === 'pointerup' || type === 'pointercancel') {
        resetPointerState();
        app.invalidate();
      }
    },
    render(ctx) {
      if (!app) return;
      app.applyDesignTransform(ctx);

      const isCelebrate = state.phase === 'celebrate';
      drawBathroomStage(ctx, app, {
        showGuideSponge: state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry',
        isCelebrate,
      });

      drawTopHud(ctx, app, topBarY, muteBtn, switchBtn, isCelebrate);

      if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry') {
        drawToolDock(ctx, app, toolSlots, bottomDockY);
      } else if (state.phase === 'shaking') {
        drawRoundedPill(ctx, DESIGN_W * 0.5, bottomDockY, 360, 62, 'rgba(255, 250, 236, 0.96)', '#7c451d', 3, true);
        app.drawFittedText(ctx, '哗啦啦！甩干水珠中...', DESIGN_W * 0.5, bottomDockY, 320, 36, {
          weight: '700', color: '#6c3812', maxSize: 25, minSize: 16,
        });
      } else if (isCelebrate) {
        drawCelebrateCard(ctx, app, bottomDockY, accBtns, replayBtn, nextBtn);
      }
    },
  };
}

function drawTopHud(ctx, app, topY, muteBtn, switchBtn, isCelebrate) {
  const puppy = getCurrentPuppy();

  const badgeW = 204, badgeH = 56, badgeCx = 26 + badgeW * 0.5;
  drawRoundedPill(ctx, badgeCx, topY, badgeW, badgeH, 'rgba(255, 249, 234, 0.96)', '#9a5a24', 3, true);
  app.drawFittedText(ctx, `${puppy.name} · ${puppy.breed}`, badgeCx, topY, badgeW - 22, 34, {
    weight: '700', color: '#6d3912', maxSize: 21, minSize: 14,
  });

  const barX = 242, barW = Math.max(220, muteBtn.x - barX - 14), barH = 48, barY = topY - barH * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(110, 58, 24, 0.22)';
  ctx.beginPath(); ctx.roundRect(barX, barY + 5, barW, barH, barH * 0.5); ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 240, 0.96)'; ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, barH * 0.5); ctx.fill(); ctx.stroke();

  const pct = isCelebrate ? 100 : Math.max(0, Math.min(100, state.stepPercent));
  const fillW = Math.max(pct > 0 ? 30 : 0, ((barW - 8) * pct) / 100);
  if (fillW > 0) {
    const g = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    if (state.phase === 'rinse' || state.phase === 'shaking') { g.addColorStop(0, '#62c8f5'); g.addColorStop(1, '#2b95d6'); }
    else if (state.phase === 'dry') { g.addColorStop(0, '#ffb469'); g.addColorStop(1, '#e87846'); }
    else { g.addColorStop(0, '#5ad2a6'); g.addColorStop(1, '#2ea279'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(barX + 4, barY + 4, fillW, barH - 8, (barH - 8) * 0.5); ctx.fill();
  }

  let barLabel = '洗护完成 100%';
  if (state.phase === 'scrub') barLabel = `1/3 搓泥 ${pct}%`;
  else if (state.phase === 'rinse') barLabel = `2/3 冲泡 ${pct}%`;
  else if (state.phase === 'shaking') barLabel = '甩水珠中...';
  else if (state.phase === 'dry') barLabel = `3/3 吹干 ${pct}%`;

  ctx.save();
  ctx.font = `700 20px ${app.font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 252, 244, 0.92)';
  ctx.strokeText(barLabel, barX + barW * 0.5, topY);
  ctx.fillStyle = '#5c2e0e';
  ctx.fillText(barLabel, barX + barW * 0.5, topY);
  ctx.restore();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255, 249, 234, 0.96)'; ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  drawSpeakerIcon(ctx, muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, state.muted);
  ctx.restore();

  if (!isCelebrate && switchBtn) {
    const scx = switchBtn.x + switchBtn.w * 0.5, scy = switchBtn.y + switchBtn.h * 0.5;
    const totalAvail = isSSRUnlocked() ? 4 : 3;
    const label = isSSRUnlocked() ? `换一只 (${state.puppyIndex + 1}/4)` : `换一只 (${state.puppyIndex + 1}/3+SSR)`;
    drawRoundedPill(ctx, scx, scy, switchBtn.w, switchBtn.h, 'rgba(255, 244, 212, 0.95)', '#9a5a24', 2.5, false);
    app.drawFittedText(ctx, label, scx, scy, switchBtn.w - 18, 28, {
      weight: '700', color: '#754016', maxSize: 18, minSize: 12,
    });
    void totalAvail;
  }
}

function drawToolDock(ctx, app, slots, bottomY) {
  const puppy = getCurrentPuppy();
  let tip = puppy.clumpKind === 'burr'
    ? '按住搓泥，把小苍耳球啵啵搓掉！'
    : '按住搓泥，搓爆顽固泥团！注意别怼眼睛';
  if (state.phase === 'scrub' && state.stepPercent >= 75) tip = '快搓完啦！跟着黄光圈搓，或点「花洒冲泡」';
  else if (state.phase === 'rinse') tip = state.hintSpot ? '把黄光圈里最后一点白泡冲干净！' : '拖动 3D 花洒，把珍珠白泡全冲掉';
  else if (state.phase === 'dry') tip = state.hintSpot ? '吹干黄光圈里的最后几颗小水珠！' : '拖动吹风机来回吹，吹出蓬松香香毛';

  const tipY = bottomY - 78;
  drawRoundedPill(ctx, DESIGN_W * 0.5, tipY, 520, 44, 'rgba(255, 250, 236, 0.94)', '#b47842', 2.2, false);
  app.drawFittedText(ctx, tip, DESIGN_W * 0.5, tipY, 486, 26, {
    weight: '700', color: '#723e16', maxSize: 19, minSize: 13,
  });

  const stepOrder = { scrub: 0, rinse: 1, dry: 2 };
  const curIdx = stepOrder[state.phase] ?? 0;

  slots.forEach((slot, idx) => {
    const active = idx === curIdx;
    const done = idx < curIdx;
    const canEarlyTap = state.phase === 'scrub' && idx === 1 && state.stepPercent >= 75;
    const pulse = active || canEarlyTap ? 1 + Math.sin(state.time * 5.2) * 0.025 : 1;
    const cx = slot.x + slot.w * 0.5, cy = slot.y + slot.h * 0.5;

    ctx.save();
    ctx.translate(cx, cy); ctx.scale(pulse, pulse); ctx.translate(-cx, -cy);

    ctx.fillStyle = 'rgba(98, 52, 22, 0.22)';
    ctx.beginPath(); ctx.roundRect(slot.x, slot.y + 6, slot.w, slot.h, 24); ctx.fill();

    let bg = 'rgba(255, 249, 238, 0.90)', border = '#b98350', textCol = '#7b4822';
    if (active) {
      bg = idx === 0 ? '#2ea279' : (idx === 1 ? '#3298d4' : '#e87c49');
      border = '#fffdf7'; textCol = '#fffdf7';
    } else if (done) {
      bg = '#e4f6ec'; border = '#3ea87d'; textCol = '#257052';
    } else if (canEarlyTap) {
      bg = '#dff3ff'; border = '#3298d4'; textCol = '#1c6b9c';
    }

    ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = active ? 4 : 2.5;
    ctx.beginPath(); ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 24); ctx.fill(); ctx.stroke();

    // 左侧 3D 粘土工具实拍缩略图（完成时盖上绿色对勾！）
    const iconX = slot.x + 40, iconY = cy;
    ctx.fillStyle = active ? 'rgba(255,255,255,0.28)' : 'rgba(255,244,224,0.85)';
    ctx.beginPath(); ctx.arc(iconX, iconY, 26, 0, Math.PI * 2); ctx.fill();
    const tAsset = assets.tools[slot.toolKey];
    if (done) {
      ctx.strokeStyle = '#258c63'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(iconX - 10, iconY); ctx.lineTo(iconX - 2, iconY + 8); ctx.lineTo(iconX + 11, iconY - 8); ctx.stroke();
    } else if (tAsset && tAsset.loaded && tAsset.img) {
      ctx.drawImage(tAsset.img, iconX - 23, iconY - 23, 46, 46);
    }

    const statusStr = done ? '已完成' : (active ? '使用中' : (canEarlyTap ? '点我切换' : `第${slot.step}步`));
    app.drawFittedText(ctx, slot.label, slot.x + 128, cy - 12, 122, 26, { weight: '800', color: textCol, maxSize: 21, minSize: 14 });
    app.drawFittedText(ctx, statusStr, slot.x + 128, cy + 16, 118, 20, {
      weight: '700', color: active ? 'rgba(255,253,245,0.92)' : textCol, maxSize: 15, minSize: 12,
    });
    ctx.restore();
  });
}

function drawCelebrateCard(ctx, app, bottomY, accBtns, replayBtn, nextBtn) {
  const puppy = getCurrentPuppy();
  const cardW = 636, cardH = 398;
  const cardX = (DESIGN_W - cardW) * 0.5;
  const cardY = bottomY - cardH - 54;

  ctx.save();
  ctx.fillStyle = 'rgba(104, 54, 24, 0.24)';
  ctx.beginPath(); ctx.roundRect(cardX, cardY + 10, cardW, cardH, 32); ctx.fill();

  ctx.fillStyle = 'rgba(255, 251, 240, 0.97)';
  ctx.strokeStyle = '#b47238'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 32); ctx.fill(); ctx.stroke();

  // 顶部 3 颗大金星 + 段位称号横幅
  const starY = cardY + 26;
  for (let i = 0; i < 3; i++) {
    const sx = DESIGN_W * 0.5 + (i - 1) * 42;
    const lit = i < state.gradeStars;
    drawFivePointStar(ctx, sx, starY, i === 1 ? 18 : 15, lit ? '#ffd23f' : '#e6dcc8', lit ? '#b86d14' : '#bfa98a');
  }

  drawRoundedPill(ctx, DESIGN_W * 0.5, cardY + 66, 390, 42, '#ffe69a', '#b66c22', 2.5, false);
  app.drawFittedText(ctx, `${state.gradeRank}级 · ${state.gradeTitle}`, DESIGN_W * 0.5, cardY + 66, 344, 28, {
    weight: '900', color: '#7a3b0e', maxSize: 22, minSize: 15,
  });

  const eyeNote = state.eyeHitCount === 0 ? '零冲眼超温柔' : `不小心怼眼${state.eyeHitCount}次`;
  app.drawFittedText(ctx, `${puppy.name}洗香啦 · 用时${state.durationSec}秒 · ${eyeNote}`, DESIGN_W * 0.5, cardY + 102, 580, 24, {
    weight: '700', color: '#9c5c26', maxSize: 18, minSize: 13,
  });

  // 左右 洗前 vs 洗后 对比框（洗后小图实时同步戴上当前配饰！）
  const boxSize = 128;
  const leftX = DESIGN_W * 0.5 - boxSize - 36;
  const rightX = DESIGN_W * 0.5 + 36;
  const imgY = cardY + 122;
  drawCompareFrame(ctx, app, leftX, imgY, boxSize, getBeforeSnapCanvas(), '洗前小泥球', '#8c5a32', null);

  ctx.fillStyle = '#e88b3a';
  ctx.beginPath();
  ctx.moveTo(DESIGN_W * 0.5 - 18, imgY + boxSize * 0.5 - 10);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 - 10);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 - 20);
  ctx.lineTo(DESIGN_W * 0.5 + 22, imgY + boxSize * 0.5);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 + 20);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 + 10);
  ctx.lineTo(DESIGN_W * 0.5 - 18, imgY + boxSize * 0.5 + 10);
  ctx.closePath(); ctx.fill();

  const curImg = assets.puppies[state.puppyIndex] && assets.puppies[state.puppyIndex].img;
  drawCompareFrame(ctx, app, rightX, imgY, boxSize, curImg, '洗后香香狗', '#2ea279', puppy);

  // 免费配饰换装条
  app.drawFittedText(ctx, '给香香狗戴个配饰（对比照同步更新）：', DESIGN_W * 0.5, cardY + 282, 460, 22, {
    weight: '700', color: '#875024', maxSize: 16, minSize: 12,
  });
  for (const ab of accBtns) {
    const sel = state.accessory === ab.id;
    const cx = ab.x + ab.w * 0.5, cy = ab.y + ab.h * 0.5;
    drawRoundedPill(ctx, cx, cy, ab.w, ab.h, sel ? '#e88b3a' : '#fff4db', sel ? '#7a3b0e' : '#cc945b', sel ? 3 : 2, false);
    app.drawFittedText(ctx, ab.label, cx, cy, ab.w - 16, 26, {
      weight: '700', color: sel ? '#fffdf8' : '#734016', maxSize: 18, minSize: 13,
    });
  }

  // 底部图鉴 + SSR 解锁提示
  const ssrHint = isSSRUnlocked()
    ? `小狗图鉴 ${state.unlockedIds.length}/4 · 隐藏SSR已解锁`
    : `小狗图鉴 ${state.unlockedIds.length}/4 · 再洗${Math.max(1, 2 - state.washedCount)}只解锁隐藏SSR`;
  app.drawFittedText(ctx, ssrHint, DESIGN_W * 0.5, cardY + cardH - 22, 580, 24, {
    weight: '700', color: '#7d4a22', maxSize: 17, minSize: 13,
  });
  ctx.restore();

  drawGlossyButton(ctx, app, replayBtn, '再洗一遍', '#e28b3b', '#fffaf0');
  drawGlossyButton(ctx, app, nextBtn, '洗下一只小狗', '#2ea279', '#fffaf0');
}

function drawCompareFrame(ctx, app, x, y, size, imgSource, caption, tagColor, puppyForAcc) {
  ctx.save();
  ctx.fillStyle = '#fae7d2'; ctx.strokeStyle = '#d49d6a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, size, size, 20); ctx.fill(); ctx.stroke();
  if (imgSource) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, size - 6, size - 6, 17); ctx.clip();
    ctx.drawImage(imgSource, x + 4, y + 4, size - 8, size - 8);
    if (puppyForAcc && state.accessory !== 'none') {
      drawPuppyAccessory(ctx, x + 4, y + 4, size - 8, puppyForAcc, state.accessory);
    }
    ctx.restore();
  }
  drawRoundedPill(ctx, x + size * 0.5, y + size - 13, 110, 25, tagColor, '#fffdf7', 2, false);
  app.drawFittedText(ctx, caption, x + size * 0.5, y + size - 13, 98, 17, {
    weight: '700', color: '#ffffff', maxSize: 14, minSize: 11,
  });
  ctx.restore();
}
