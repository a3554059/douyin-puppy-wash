// 详情全屏场景 V3：3步手控工具栏（搓泥 -> 手控花洒 -> 暖风吹干）+ 搓澡师评级 + 洗后换装 + 摸头杀
import { DESIGN_W } from '../safe-layout.js';
import {
  ACCESSORIES,
  assets,
  state,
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
  drawRoundedPill,
  drawGlossyButton,
  drawSpeakerIcon,
  drawFourPointStar,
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
  let bottomDockY = 1340;

  function layout() {
    if (!app) return;
    const box = app.box;
    topBarY = Math.max(198, box.top + 28);
    bottomDockY = Math.min(1345, box.bottom - 52);

    muteBtn = { x: Math.min(box.right - 64, DESIGN_W - 88), y: topBarY - 30, w: 60, h: 60 };
    switchBtn = { x: Math.min(box.right - 166, DESIGN_W - 190), y: topBarY + 48, w: 164, h: 48 };
    nextBtn = { x: DESIGN_W * 0.5 - 12, y: bottomDockY - 38, w: 266, h: 80 };
    replayBtn = { x: DESIGN_W * 0.5 - 252, y: bottomDockY - 38, w: 218, h: 80 };

    // 底部 3 步立体工具槽（海绵搓泥 / 手控花洒 / 暖风吹干）
    const slotW = 196;
    const slotH = 84;
    const gap = 16;
    const totalW = slotW * 3 + gap * 2;
    const startX = (DESIGN_W - totalW) * 0.5;
    const slotY = bottomDockY - slotH * 0.5;
    toolSlots = [
      { id: 'scrub', step: '1', label: '海绵搓泥', x: startX, y: slotY, w: slotW, h: slotH },
      { id: 'rinse', step: '2', label: '花洒冲泡', x: startX + slotW + gap, y: slotY, w: slotW, h: slotH },
      { id: 'dry', step: '3', label: '吹干蓬松', x: startX + (slotW + gap) * 2, y: slotY, w: slotW, h: slotH },
    ];

    // 通关卡片里的 4 枚配饰切换按钮
    const cardW = 636;
    const cardH = 382;
    const cardY = bottomDockY - cardH - 58;
    const accY = cardY + cardH - 92;
    const aw = 132;
    const ah = 44;
    const ag = 14;
    const ax0 = (DESIGN_W - (aw * 4 + ag * 3)) * 0.5;
    accBtns = ACCESSORIES.map((a, idx) => ({
      id: a.id,
      label: a.label,
      x: ax0 + idx * (aw + ag),
      y: accY,
      w: aw,
      h: ah,
    }));
  }

  return {
    mount(a) {
      app = a;
      layout();
    },
    onLayout() {
      layout();
    },
    unmount() {
      resetPointerState();
    },
    update() {},
    onPointer(type, p) {
      if (!app) return;
      if (type === 'pointerdown') {
        if (hitRect(p, muteBtn)) {
          toggleMute();
          app.vibrate();
          app.invalidate();
          return;
        }
        if (state.phase === 'celebrate') {
          if (hitRect(p, nextBtn)) {
            app.vibrate();
            nextPuppy();
            app.invalidate();
            return;
          }
          if (hitRect(p, replayBtn)) {
            app.vibrate();
            selectPuppy(state.puppyIndex, true);
            app.invalidate();
            return;
          }
          for (const ab of accBtns) {
            if (hitRect(p, ab)) {
              setAccessory(ab.id);
              app.vibrate();
              app.invalidate();
              return;
            }
          }
          if (petCleanPuppy(p.x, p.y, app)) {
            app.invalidate();
          }
          return;
        }
        if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry') {
          if (hitRect(p, switchBtn)) {
            app.vibrate();
            nextPuppy();
            app.invalidate();
            return;
          }
          // 若第 1 步搓泥进度 >= 75%，点底部「2 花洒冲泡」可提前切到花洒！
          if (state.phase === 'scrub' && state.stepPercent >= 75 && hitRect(p, toolSlots[1])) {
            enterRinseStage(app);
            app.invalidate();
            return;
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

  // 左侧小狗名牌
  const badgeW = 204;
  const badgeH = 56;
  const badgeCx = 26 + badgeW * 0.5;
  drawRoundedPill(ctx, badgeCx, topY, badgeW, badgeH, 'rgba(255, 249, 234, 0.96)', '#9a5a24', 3, true);
  app.drawFittedText(ctx, `${puppy.name} · ${puppy.breed}`, badgeCx, topY, badgeW - 22, 34, {
    weight: '700', color: '#6d3912', maxSize: 21, minSize: 14,
  });

  // 中间当前步骤进度条
  const barX = 242;
  const barW = Math.max(220, muteBtn.x - barX - 14);
  const barH = 48;
  const barY = topY - barH * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(110, 58, 24, 0.22)';
  ctx.beginPath(); ctx.roundRect(barX, barY + 5, barW, barH, barH * 0.5); ctx.fill();
  ctx.fillStyle = 'rgba(255, 250, 240, 0.96)';
  ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, barH * 0.5); ctx.fill(); ctx.stroke();

  const pct = isCelebrate ? 100 : Math.max(0, Math.min(100, state.stepPercent));
  const fillW = Math.max(pct > 0 ? 30 : 0, ((barW - 8) * pct) / 100);
  if (fillW > 0) {
    const g = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    if (state.phase === 'rinse' || state.phase === 'shaking') {
      g.addColorStop(0, '#62c8f5'); g.addColorStop(1, '#2b95d6');
    } else if (state.phase === 'dry') {
      g.addColorStop(0, '#ffb469'); g.addColorStop(1, '#e87846');
    } else {
      g.addColorStop(0, '#5ad2a6'); g.addColorStop(1, '#2ea279');
    }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(barX + 4, barY + 4, fillW, barH - 8, (barH - 8) * 0.5); ctx.fill();
  }

  let barLabel = `洗护完成 100%`;
  if (state.phase === 'scrub') barLabel = `1/3 搓泥 ${pct}%`;
  else if (state.phase === 'rinse') barLabel = `2/3 冲泡 ${pct}%`;
  else if (state.phase === 'shaking') barLabel = `甩水珠中...`;
  else if (state.phase === 'dry') barLabel = `3/3 吹干 ${pct}%`;

  app.drawFittedText(ctx, barLabel, barX + barW * 0.5, topY, barW - 22, 28, {
    weight: '700', color: pct >= 55 ? '#fffdf8' : '#6e3a12', maxSize: 20, minSize: 13,
  });
  ctx.restore();

  // 右上角静音按钮
  ctx.save();
  ctx.fillStyle = 'rgba(255, 249, 234, 0.96)';
  ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  drawSpeakerIcon(ctx, muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, state.muted);
  ctx.restore();

  if (!isCelebrate && switchBtn) {
    const scx = switchBtn.x + switchBtn.w * 0.5, scy = switchBtn.y + switchBtn.h * 0.5;
    drawRoundedPill(ctx, scx, scy, switchBtn.w, switchBtn.h, 'rgba(255, 244, 212, 0.95)', '#9a5a24', 2.5, false);
    app.drawFittedText(ctx, `换一只 (${state.puppyIndex + 1}/4)`, scx, scy, switchBtn.w - 20, 28, {
      weight: '700', color: '#754016', maxSize: 19, minSize: 13,
    });
  }
}

function drawToolDock(ctx, app, slots, bottomY) {
  // 工具栏上方一句极短提示
  let tip = '按住搓泥，搓爆顽固泥团！注意别怼眼睛';
  if (state.phase === 'scrub' && state.stepPercent >= 75) tip = '快搓完啦！可点「花洒冲泡」直接冲';
  else if (state.phase === 'rinse') tip = '按住拖动花洒，把白泡泡全部冲干净';
  else if (state.phase === 'dry') tip = '拖动吹风机来回吹，吹出蓬松香香毛';

  const tipY = bottomY - 76;
  drawRoundedPill(ctx, DESIGN_W * 0.5, tipY, 500, 44, 'rgba(255, 250, 236, 0.94)', '#b47842', 2.2, false);
  app.drawFittedText(ctx, tip, DESIGN_W * 0.5, tipY, 466, 26, {
    weight: '700', color: '#723e16', maxSize: 19, minSize: 13,
  });

  const stepOrder = { scrub: 0, rinse: 1, dry: 2 };
  const curIdx = stepOrder[state.phase] ?? 0;

  slots.forEach((slot, idx) => {
    const active = idx === curIdx;
    const done = idx < curIdx;
    const canEarlyTap = state.phase === 'scrub' && idx === 1 && state.stepPercent >= 75;
    const pulse = active || canEarlyTap ? 1 + Math.sin(state.time * 5.2) * 0.025 : 1;
    const cx = slot.x + slot.w * 0.5;
    const cy = slot.y + slot.h * 0.5;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.translate(-cx, -cy);

    // 阴影
    ctx.fillStyle = 'rgba(98, 52, 22, 0.22)';
    ctx.beginPath(); ctx.roundRect(slot.x, slot.y + 6, slot.w, slot.h, 24); ctx.fill();

    // 卡片底色
    let bg = 'rgba(255, 249, 238, 0.88)';
    let border = '#b98350';
    let textCol = '#7b4822';
    if (active) {
      bg = idx === 0 ? '#2ea279' : (idx === 1 ? '#3298d4' : '#e87c49');
      border = '#fffdf7';
      textCol = '#fffdf7';
    } else if (done) {
      bg = '#e4f6ec';
      border = '#3ea87d';
      textCol = '#257052';
    } else if (canEarlyTap) {
      bg = '#dff3ff';
      border = '#3298d4';
      textCol = '#1c6b9c';
    }

    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.beginPath(); ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 24); ctx.fill(); ctx.stroke();

    // 左侧小图标圆圈
    const iconX = slot.x + 38;
    const iconY = cy;
    ctx.fillStyle = active ? 'rgba(255,255,255,0.24)' : 'rgba(180,120,66,0.14)';
    ctx.beginPath(); ctx.arc(iconX, iconY, 22, 0, Math.PI * 2); ctx.fill();
    drawMiniToolIcon(ctx, iconX, iconY, idx, done, active);

    // 右侧标题 + 状态
    const statusStr = done ? '已完成' : (active ? '使用中' : (canEarlyTap ? '点我切换' : `第${slot.step}步`));
    app.drawFittedText(ctx, slot.label, slot.x + 124, cy - 12, 126, 26, {
      weight: '800', color: textCol, maxSize: 21, minSize: 14,
    });
    app.drawFittedText(ctx, statusStr, slot.x + 124, cy + 16, 120, 20, {
      weight: '700', color: active ? 'rgba(255,253,245,0.90)' : textCol, maxSize: 15, minSize: 12,
    });

    ctx.restore();
  });
}

function drawMiniToolIcon(ctx, cx, cy, idx, done, active) {
  ctx.save();
  ctx.translate(cx, cy);
  if (done) {
    ctx.strokeStyle = '#258c63'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-2, 7); ctx.lineTo(10, -7); ctx.stroke();
    ctx.restore();
    return;
  }
  const stroke = active ? '#ffffff' : '#854d22';
  if (idx === 0) {
    // 小海绵
    ctx.fillStyle = '#ffe066'; ctx.strokeStyle = stroke; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-13, -9, 26, 18, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c4861e';
    ctx.beginPath(); ctx.arc(-5, -2, 2, 0, Math.PI * 2); ctx.arc(4, 2, 2, 0, Math.PI * 2); ctx.arc(6, -4, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (idx === 1) {
    // 小花洒
    ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-2, -4, 9, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -4); ctx.lineTo(13, -10); ctx.stroke();
    ctx.fillStyle = active ? '#cceeff' : '#3298d4';
    for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.arc(dx - 2, 7, 2.2, 0, Math.PI * 2); ctx.fill(); }
  } else {
    // 小吹风机
    ctx.fillStyle = '#ff9cb0'; ctx.strokeStyle = stroke; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-11, -9, 20, 13, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(1, 3, 6, 10, 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

function drawCelebrateCard(ctx, app, bottomY, accBtns, replayBtn, nextBtn) {
  const puppy = getCurrentPuppy();
  const cardW = 636;
  const cardH = 382;
  const cardX = (DESIGN_W - cardW) * 0.5;
  const cardY = bottomY - cardH - 58;

  ctx.save();
  ctx.fillStyle = 'rgba(104, 54, 24, 0.24)';
  ctx.beginPath(); ctx.roundRect(cardX, cardY + 10, cardW, cardH, 32); ctx.fill();

  ctx.fillStyle = 'rgba(255, 251, 240, 0.97)';
  ctx.strokeStyle = '#b47238'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 32); ctx.fill(); ctx.stroke();

  // 顶部趣味搓澡师段位评级横幅！
  const rankW = 396;
  drawRoundedPill(ctx, DESIGN_W * 0.5, cardY + 38, rankW, 44, '#ffe69a', '#b66c22', 2.5, false);
  drawFourPointStar(ctx, DESIGN_W * 0.5 - 174, cardY + 38, 10, '#e58a1c', 1);
  drawFourPointStar(ctx, DESIGN_W * 0.5 + 174, cardY + 38, 10, '#e58a1c', 1);
  app.drawFittedText(ctx, `${state.gradeRank}级 · ${state.gradeTitle}`, DESIGN_W * 0.5, cardY + 38, 330, 30, {
    weight: '900', color: '#7a3b0e', maxSize: 22, minSize: 15,
  });

  // 副标题：耗时 + 冲眼彩蛋吐槽
  const eyeNote = state.eyeHitCount === 0 ? '零冲眼超温柔' : `不小心怼眼${state.eyeHitCount}次`;
  app.drawFittedText(ctx, `${puppy.name}洗香啦 · 用时${state.durationSec}秒 · ${eyeNote}`, DESIGN_W * 0.5, cardY + 78, 580, 26, {
    weight: '700', color: '#9c5c26', maxSize: 19, minSize: 14,
  });

  // 左右 洗前 vs 洗后 对比框
  const boxSize = 132;
  const leftX = DESIGN_W * 0.5 - boxSize - 36;
  const rightX = DESIGN_W * 0.5 + 36;
  const imgY = cardY + 102;
  drawCompareFrame(ctx, app, leftX, imgY, boxSize, getBeforeSnapCanvas(), '洗前小泥球', '#8c5a32');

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
  drawCompareFrame(ctx, app, rightX, imgY, boxSize, curImg, '洗后香香狗', '#2ea279');

  // 免费配饰换装条（给香香狗戴小红花 / 酷墨镜 / 粉浴帽！）
  app.drawFittedText(ctx, '给香香狗换个小配饰：', DESIGN_W * 0.5, cardY + 266, 360, 22, {
    weight: '700', color: '#875024', maxSize: 17, minSize: 13,
  });
  for (const ab of accBtns) {
    const sel = state.accessory === ab.id;
    const cx = ab.x + ab.w * 0.5, cy = ab.y + ab.h * 0.5;
    drawRoundedPill(ctx, cx, cy, ab.w, ab.h, sel ? '#e88b3a' : '#fff4db', sel ? '#7a3b0e' : '#cc945b', sel ? 3 : 2, false);
    app.drawFittedText(ctx, ab.label, cx, cy, ab.w - 16, 26, {
      weight: '700', color: sel ? '#fffdf8' : '#734016', maxSize: 18, minSize: 13,
    });
  }

  // 底部图鉴统计
  app.drawFittedText(
    ctx,
    `小狗洗护图鉴 ${state.unlockedIds.length}/4 · 累计洗净 ${state.washedCount} 只`,
    DESIGN_W * 0.5,
    cardY + cardH - 22,
    580,
    24,
    { weight: '700', color: '#7d4a22', maxSize: 18, minSize: 13 }
  );
  ctx.restore();

  drawGlossyButton(ctx, app, replayBtn, '再洗一遍', '#e28b3b', '#fffaf0');
  drawGlossyButton(ctx, app, nextBtn, '洗下一只小狗', '#2ea279', '#fffaf0');
}

function drawCompareFrame(ctx, app, x, y, size, imgSource, caption, tagColor) {
  ctx.save();
  ctx.fillStyle = '#fae7d2'; ctx.strokeStyle = '#d49d6a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, size, size, 20); ctx.fill(); ctx.stroke();
  if (imgSource) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, size - 6, size - 6, 17); ctx.clip();
    ctx.drawImage(imgSource, x + 4, y + 4, size - 8, size - 8); ctx.restore();
  }
  drawRoundedPill(ctx, x + size * 0.5, y + size - 14, 114, 26, tagColor, '#fffdf7', 2, false);
  app.drawFittedText(ctx, caption, x + size * 0.5, y + size - 14, 102, 18, {
    weight: '700', color: '#ffffff', maxSize: 14, minSize: 12,
  });
  ctx.restore();
}
