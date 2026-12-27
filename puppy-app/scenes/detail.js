// 详情全屏场景：完整海绵搓泥、彩蛋发现、花洒自动冲洗、洗前洗后对比卡与4只小狗图鉴
import { DESIGN_W } from '../safe-layout.js';
import {
  PUPPIES,
  assets,
  state,
  getCurrentPuppy,
  getBeforeSnapCanvas,
  scrubAtDesignPoint,
  triggerShowerRinse,
  petCleanPuppy,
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
  let rinseBtn = null;
  let switchBtn = null;
  let nextBtn = null;
  let replayBtn = null;
  let topBarY = 198;
  let bottomDockY = 1340;

  function layout() {
    if (!app) return;
    const box = app.box;
    topBarY = Math.max(198, box.top + 28);
    bottomDockY = Math.min(1340, box.bottom - 56);

    muteBtn = { x: Math.min(box.right - 64, DESIGN_W - 88), y: topBarY - 30, w: 60, h: 60 };
    rinseBtn = app.placeCenteredHitbox({ width: 340, height: 88, preferredY: bottomDockY - 44 });
    switchBtn = { x: Math.min(box.right - 166, DESIGN_W - 190), y: topBarY + 48, w: 164, h: 48 };
    nextBtn = { x: DESIGN_W * 0.5 - 12, y: bottomDockY - 38, w: 266, h: 80 };
    replayBtn = { x: DESIGN_W * 0.5 - 252, y: bottomDockY - 38, w: 218, h: 80 };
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
          // 洗完后点击干净小狗触发“摸头杀”弹跳+冒爱心+轻叫！
          if (petCleanPuppy(p.x, p.y, app)) {
            app.invalidate();
          }
          return;
        }
        if (state.phase === 'scrub') {
          if (hitRect(p, switchBtn)) {
            app.vibrate();
            nextPuppy();
            app.invalidate();
            return;
          }
          if (state.displayPercent >= 78 && hitRect(p, rinseBtn)) {
            triggerShowerRinse(app);
            app.invalidate();
            return;
          }
          state.pointerDown = true;
          scrubAtDesignPoint(p.x, p.y, true, app);
          app.invalidate();
        }
      } else if (type === 'pointermove') {
        if (state.phase === 'scrub' && state.pointerDown) {
          scrubAtDesignPoint(p.x, p.y, false, app);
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
        showGuideSponge: state.phase === 'scrub',
        stageYOffset: 0,
        isCelebrate,
      });

      drawTopHud(ctx, app, topBarY, muteBtn, switchBtn, isCelebrate);

      if (state.phase === 'scrub') {
        drawScrubBottomDock(ctx, app, bottomDockY, rinseBtn);
      } else if (state.phase === 'rinsing' || state.phase === 'shaking') {
        const msg = state.phase === 'rinsing' ? '花洒冲泡泡中...' : '香喷喷！甩干水珠！';
        drawRoundedPill(ctx, DESIGN_W * 0.5, bottomDockY, 350, 62, 'rgba(255, 250, 236, 0.96)', '#7c451d', 3, true);
        app.drawFittedText(ctx, msg, DESIGN_W * 0.5, bottomDockY, 310, 38, {
          weight: '700',
          color: '#6c3812',
          maxSize: 26,
          minSize: 16,
        });
      } else if (isCelebrate) {
        drawCelebrateCard(ctx, app, bottomDockY, replayBtn, nextBtn);
      }
    },
  };
}

function drawTopHud(ctx, app, topY, muteBtn, switchBtn, isCelebrate) {
  const puppy = getCurrentPuppy();

  // 左侧小狗名牌
  const badgeW = 216;
  const badgeH = 56;
  const badgeCx = 28 + badgeW * 0.5;
  drawRoundedPill(ctx, badgeCx, topY, badgeW, badgeH, 'rgba(255, 249, 234, 0.96)', '#9a5a24', 3, true);
  app.drawFittedText(ctx, `${puppy.name} · ${puppy.breed}`, badgeCx, topY, badgeW - 24, 34, {
    weight: '700',
    color: '#6d3912',
    maxSize: 22,
    minSize: 15,
  });

  // 中间洁净度泡泡进度条
  const barX = 258;
  const barW = Math.max(210, muteBtn.x - barX - 16);
  const barH = 46;
  const barY = topY - barH * 0.5;
  ctx.save();
  ctx.fillStyle = 'rgba(110, 58, 24, 0.22)';
  ctx.beginPath();
  ctx.roundRect(barX, barY + 5, barW, barH, barH * 0.5);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 250, 240, 0.96)';
  ctx.strokeStyle = '#9a5a24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, barH * 0.5);
  ctx.fill();
  ctx.stroke();

  const pct = Math.max(0, Math.min(100, state.displayPercent));
  const fillW = Math.max(pct > 0 ? 30 : 0, ((barW - 8) * pct) / 100);
  if (fillW > 0) {
    const g = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    g.addColorStop(0, '#5ad2a6');
    g.addColorStop(1, '#2ea279');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(barX + 4, barY + 4, fillW, barH - 8, (barH - 8) * 0.5);
    ctx.fill();
  }
  app.drawFittedText(ctx, `洁净度 ${pct}%`, barX + barW * 0.5, topY, barW - 24, 28, {
    weight: '700',
    color: pct >= 55 ? '#fffdf8' : '#6e3a12',
    maxSize: 20,
    minSize: 14,
  });
  ctx.restore();

  // 右上角静音切换按钮
  ctx.save();
  ctx.fillStyle = 'rgba(255, 249, 234, 0.96)';
  ctx.strokeStyle = '#9a5a24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawSpeakerIcon(ctx, muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, state.muted);
  ctx.restore();

  // 第二行右侧「换只小狗」小胶囊（仅搓泥阶段显示）
  if (!isCelebrate && switchBtn) {
    const scx = switchBtn.x + switchBtn.w * 0.5;
    const scy = switchBtn.y + switchBtn.h * 0.5;
    drawRoundedPill(ctx, scx, scy, switchBtn.w, switchBtn.h, 'rgba(255, 244, 212, 0.95)', '#9a5a24', 2.5, false);
    app.drawFittedText(ctx, `换一只 (${state.puppyIndex + 1}/4)`, scx, scy, switchBtn.w - 20, 28, {
      weight: '700',
      color: '#754016',
      maxSize: 19,
      minSize: 13,
    });
  }
}

function drawScrubBottomDock(ctx, app, bottomY, rinseBtn) {
  if (state.displayPercent >= 78 && rinseBtn) {
    const pulse = 1 + Math.sin(state.time * 6) * 0.03;
    const cx = rinseBtn.x + rinseBtn.w * 0.5;
    const cy = rinseBtn.y + rinseBtn.h * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.translate(-cx, -cy);
    drawGlossyButton(ctx, app, rinseBtn, '一键花洒冲泡泡', '#369cd4', '#fffdf8');
    ctx.restore();
    return;
  }

  const hint = state.displayPercent < 25
    ? '按住小狗来回搓，洗出隐藏彩蛋'
    : '继续搓搓耳朵和肚皮，泡泡越搓越软';
  drawRoundedPill(ctx, DESIGN_W * 0.5, bottomY, 470, 58, 'rgba(255, 248, 232, 0.95)', '#a66934', 2.5, true);
  app.drawFittedText(ctx, hint, DESIGN_W * 0.5, bottomY, 430, 32, {
    weight: '700',
    color: '#6f3c14',
    maxSize: 21,
    minSize: 14,
  });
}

function drawCelebrateCard(ctx, app, bottomY, replayBtn, nextBtn) {
  const puppy = getCurrentPuppy();
  const cardW = 636;
  const cardH = 330;
  const cardX = (DESIGN_W - cardW) * 0.5;
  const cardY = bottomY - cardH - 64;

  ctx.save();
  // 卡片暖阴影与底板
  ctx.fillStyle = 'rgba(104, 54, 24, 0.24)';
  ctx.beginPath();
  ctx.roundRect(cardX, cardY + 10, cardW, cardH, 32);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 251, 240, 0.97)';
  ctx.strokeStyle = '#b47238';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.stroke();

  // 卡片标题行
  drawFourPointStar(ctx, DESIGN_W * 0.5 - 192, cardY + 42, 13, '#f5a623', 1);
  drawFourPointStar(ctx, DESIGN_W * 0.5 + 192, cardY + 42, 13, '#f5a623', 1);
  app.drawFittedText(ctx, `${puppy.name} 洗干净啦`, DESIGN_W * 0.5, cardY + 42, 350, 40, {
    weight: '900',
    color: '#6e3912',
    maxSize: 34,
    minSize: 22,
  });
  app.drawFittedText(ctx, `${puppy.tag} · 用时 ${state.durationSec}秒`, DESIGN_W * 0.5, cardY + 82, 560, 28, {
    weight: '700',
    color: '#a6622b',
    maxSize: 21,
    minSize: 15,
  });

  // 左右 洗前 vs 洗后 真实对比框
  const boxSize = 140;
  const leftX = DESIGN_W * 0.5 - boxSize - 36;
  const rightX = DESIGN_W * 0.5 + 36;
  const imgY = cardY + 110;

  drawCompareFrame(ctx, app, leftX, imgY, boxSize, getBeforeSnapCanvas(), '洗前小泥球', '#8c5a32');

  // 中间箭头
  ctx.fillStyle = '#e88b3a';
  ctx.beginPath();
  ctx.moveTo(DESIGN_W * 0.5 - 18, imgY + boxSize * 0.5 - 10);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 - 10);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 - 20);
  ctx.lineTo(DESIGN_W * 0.5 + 22, imgY + boxSize * 0.5);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 + 20);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 + 10);
  ctx.lineTo(DESIGN_W * 0.5 - 18, imgY + boxSize * 0.5 + 10);
  ctx.closePath();
  ctx.fill();

  const curImg = assets.puppies[state.puppyIndex] && assets.puppies[state.puppyIndex].img;
  drawCompareFrame(ctx, app, rightX, imgY, boxSize, curImg, '洗后香香狗', '#2ea279');

  // 底部 4 只小狗洗护图鉴进度
  const unlocked = state.unlockedIds.length;
  app.drawFittedText(
    ctx,
    `小狗洗护图鉴 ${unlocked}/4 · 累计洗净 ${state.washedCount} 只`,
    DESIGN_W * 0.5,
    cardY + cardH - 30,
    580,
    26,
    { weight: '700', color: '#7d4a22', maxSize: 19, minSize: 14 }
  );

  ctx.restore();

  // 底部双按钮：再洗一遍 + 洗下一只小狗
  drawGlossyButton(ctx, app, replayBtn, '再洗一遍', '#e28b3b', '#fffaf0');
  drawGlossyButton(ctx, app, nextBtn, '洗下一只小狗', '#2ea279', '#fffaf0');
}

function drawCompareFrame(ctx, app, x, y, size, imgSource, caption, tagColor) {
  ctx.save();
  ctx.fillStyle = '#fae7d2';
  ctx.strokeStyle = '#d49d6a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 20);
  ctx.fill();
  ctx.stroke();

  if (imgSource) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, size - 6, size - 6, 17);
    ctx.clip();
    ctx.drawImage(imgSource, x + 4, y + 4, size - 8, size - 8);
    ctx.restore();
  }

  drawRoundedPill(ctx, x + size * 0.5, y + size - 14, 118, 28, tagColor, '#fffdf7', 2, false);
  app.drawFittedText(ctx, caption, x + size * 0.5, y + size - 14, 106, 20, {
    weight: '700',
    color: '#ffffff',
    maxSize: 15,
    minSize: 12,
  });
  ctx.restore();
}
