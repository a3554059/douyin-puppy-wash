// 详情全屏场景 V7 上头成瘾循环版：
// 1. 顶部金爪币银行 + 店长段位成长条 + 可视化 4 狗 SPA 客人图鉴弹窗
// 2. 甩水狂点互动 + 通关左右对称「喂骨头」&「拍立得大片」快门按钮
// 3. 8 款可收集配饰 + 80币「开配饰盲盒」扭蛋开箱弹窗 + 下一位排队客人悬赏预告
import { DESIGN_W, DESIGN_H } from '../safe-layout.js';
import {
  PUPPIES,
  SCENTS,
  ACCESSORIES,
  GACHA_COST,
  assets,
  state,
  isSSRUnlocked,
  getCurrentPuppy,
  getCurrentScent,
  getBeforeSnapCanvas,
  getShopRankInfo,
  getNextCustomerInfo,
  interactAtDesignPoint,
  enterRinseStage,
  setScent,
  petCleanPuppy,
  tapRubberDuck,
  tapShakeBoost,
  takeCelebratePhoto,
  closePolaroid,
  feedPuppyTreat,
  openGachaCapsule,
  closeGachaReveal,
  setAccessory,
  selectPuppy,
  nextPuppy,
  resetPointerState,
  toggleMute,
  drawBathroomStage,
  drawPuppyAccessory,
  drawPawCoinIcon,
  drawRoundedPill,
  drawGlossyButton,
  drawSpeakerIcon,
  drawFivePointStar,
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
  let treatBtn = null;
  let photoBtn = null;
  let gachaBtn = null;
  let toolSlots = [];
  let scentBtns = [];
  let accBtns = [];
  let dexCards = [];
  let dexCloseBtn = null;
  let dexModalRect = null;
  let showDexModal = false;
  let topBarY = 198;
  let bottomDockY = 1345;

  function layout() {
    if (!app) return;
    const box = app.box;
    topBarY = Math.max(198, box.top + 28);
    bottomDockY = Math.min(1345, box.bottom - 52);

    muteBtn = { x: Math.min(box.right - 64, DESIGN_W - 88), y: topBarY - 30, w: 60, h: 60 };
    switchBtn = { x: 484, y: topBarY + 48, w: 210, h: 46 };

    // 通关舞台左右对称交互圆钮：左「喂骨头」· 右「拍美照」
    treatBtn = { x: 42, y: 646, w: 82, h: 82 };
    photoBtn = { x: DESIGN_W - 124, y: 646, w: 82, h: 82 };

    // 通关底部双大按钮：左「再洗一遍」· 右「接下一单 · 赚悬赏币」
    const btnY = bottomDockY - 40;
    replayBtn = { x: 48, y: btnY, w: 204, h: 80 };
    nextBtn = { x: 268, y: btnY, w: 404, h: 80 };

    // 底部 4 把 3D 宠物 SPA 工具卡片
    const slotW = 152, slotH = 92, gap = 12;
    const startX = (DESIGN_W - (slotW * 4 + gap * 3)) * 0.5;
    const slotY = bottomDockY - slotH * 0.5;
    toolSlots = [
      { id: 'scrub', step: '1', label: '搓泥', toolKey: 'sponge', x: startX, y: slotY, w: slotW, h: slotH },
      { id: 'rinse', step: '2', label: '花洒', toolKey: 'shower', x: startX + (slotW + gap), y: slotY, w: slotW, h: slotH },
      { id: 'dry', step: '3', label: '吹干', toolKey: 'dryer', x: startX + (slotW + gap) * 2, y: slotY, w: slotW, h: slotH },
      { id: 'comb', step: '4', label: '梳毛', toolKey: 'comb', x: startX + (slotW + gap) * 3, y: slotY, w: slotW, h: slotH },
    ];

    // 第 1 步时的 3 款香氛沐浴露快速切换条
    const sw = 154, sh = 46, sg = 14;
    const sx0 = (DESIGN_W - (sw * 3 + sg * 2)) * 0.5;
    const sy = bottomDockY - 152;
    scentBtns = SCENTS.map((s, idx) => ({
      id: s.id, name: s.name, dot: s.dot, x: sx0 + idx * (sw + sg), y: sy, w: sw, h: sh,
    }));

    // 通关卡片内 8 款配饰（2 行 × 4 列）+ 盲盒扭蛋按钮
    const cardH = 486;
    const cardY = btnY - cardH - 18;
    gachaBtn = { x: DESIGN_W * 0.5 + 32, y: cardY + 236, w: 256, h: 36 };
    const aw = 140, ah = 38, agx = 10, agy = 8;
    const ax0 = (DESIGN_W - (aw * 4 + agx * 3)) * 0.5;
    const accY0 = cardY + 282;
    accBtns = ACCESSORIES.map((a, idx) => ({
      id: a.id,
      label: a.label,
      rarity: a.rarity,
      x: ax0 + (idx % 4) * (aw + agx),
      y: accY0 + Math.floor(idx / 4) * (ah + agy),
      w: aw,
      h: ah,
    }));

    // 可视化 4 狗 SPA 图鉴选狗弹窗布局
    const mw = 616, mh = 668;
    const mx = (DESIGN_W - mw) * 0.5;
    const my = Math.max(topBarY + 60, (DESIGN_H - mh) * 0.5 - 20);
    dexModalRect = { x: mx, y: my, w: mw, h: mh };
    dexCloseBtn = { x: mx + mw - 64, y: my + 18, w: 46, h: 46 };
    const cw = 266, ch = 232, cgx = 24, cgy = 20;
    const cx0 = mx + (mw - (cw * 2 + cgx)) * 0.5;
    const cy0 = my + 114;
    dexCards = PUPPIES.map((p, idx) => ({
      idx,
      puppy: p,
      x: cx0 + (idx % 2) * (cw + cgx),
      y: cy0 + Math.floor(idx / 2) * (ch + cgy),
      w: cw,
      h: ch,
    }));
  }

  return {
    mount(a) { app = a; showDexModal = false; layout(); },
    onLayout() { layout(); },
    unmount() { showDexModal = false; resetPointerState(); },
    update() {},
    onPointer(type, p) {
      if (!app) return;
      if (type === 'pointerdown') {
        if (state.gachaReveal) {
          closeGachaReveal();
          app.vibrate();
          app.invalidate();
          return;
        }
        if (state.showPolaroid) {
          closePolaroid();
          app.vibrate();
          app.invalidate();
          return;
        }
        if (showDexModal) {
          if (hitRect(p, dexCloseBtn) || !hitRect(p, dexModalRect)) {
            showDexModal = false;
            app.vibrate();
            app.invalidate();
            return;
          }
          for (const card of dexCards) {
            if (hitRect(p, card)) {
              if (card.puppy.isSSR && !isSSRUnlocked()) {
                state.toastText = `再洗净 ${Math.max(1, 2 - state.washedCount)} 只即可解锁隐藏SSR星宝！`;
                state.toastTimer = 2.4;
                app.vibrate();
                app.invalidate();
                return;
              }
              showDexModal = false;
              selectPuppy(card.idx, true);
              app.vibrate();
              app.invalidate();
              return;
            }
          }
          return;
        }

        if (hitRect(p, muteBtn)) { toggleMute(); app.vibrate(); app.invalidate(); return; }
        if (state.phase === 'shaking') {
          if (tapShakeBoost(p.x, p.y, app)) app.invalidate();
          return;
        }
        if (state.phase === 'celebrate') {
          if (hitRect(p, treatBtn)) { feedPuppyTreat(app); app.invalidate(); return; }
          if (hitRect(p, photoBtn)) { takeCelebratePhoto(app); app.invalidate(); return; }
          if (hitRect(p, gachaBtn)) {
            if (state.coins >= GACHA_COST) {
              openGachaCapsule(app);
            } else {
              state.petBubbleText = `还差 ${GACHA_COST - state.coins} 币就能开盲盒啦！`;
              state.petBubbleTimer = 2.2;
              app.vibrate();
            }
            app.invalidate();
            return;
          }
          if (hitRect(p, nextBtn)) { app.vibrate(); nextPuppy(); app.invalidate(); return; }
          if (hitRect(p, replayBtn)) { app.vibrate(); selectPuppy(state.puppyIndex, true); app.invalidate(); return; }
          for (const ab of accBtns) {
            if (hitRect(p, ab)) {
              if (state.ownedAccessories.includes(ab.id)) {
                setAccessory(ab.id);
              } else if (state.coins >= GACHA_COST) {
                openGachaCapsule(app);
              } else {
                state.petBubbleText = `「${ab.label}」在盲盒里！攒够80币免费抽`;
                state.petBubbleTimer = 2.2;
              }
              app.vibrate();
              app.invalidate();
              return;
            }
          }
          if (petCleanPuppy(p.x, p.y, app)) app.invalidate();
          return;
        }
        if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry' || state.phase === 'comb') {
          if (hitRect(p, switchBtn)) {
            showDexModal = true;
            resetPointerState();
            app.vibrate();
            app.invalidate();
            return;
          }
          if (state.phase === 'scrub') {
            for (const sb of scentBtns) {
              if (hitRect(p, sb)) { setScent(sb.id, app); app.invalidate(); return; }
            }
            if (state.stepPercent >= 74 && hitRect(p, toolSlots[1])) {
              enterRinseStage(app); app.invalidate(); return;
            }
          }
          if (tapRubberDuck(p.x, p.y, app)) { app.invalidate(); return; }
          state.pointerDown = true;
          interactAtDesignPoint(p.x, p.y, true, app, true);
          app.invalidate();
        }
      } else if (type === 'pointermove') {
        if (!showDexModal && !state.showPolaroid && !state.gachaReveal && (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry' || state.phase === 'comb') && state.pointerDown) {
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
        showGuideSponge: !showDexModal && !state.showPolaroid && !state.gachaReveal && (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry' || state.phase === 'comb'),
        isCelebrate,
      });

      drawTopHud(ctx, app, topBarY, muteBtn, switchBtn, isCelebrate);

      if (state.phase === 'scrub' || state.phase === 'rinse' || state.phase === 'dry' || state.phase === 'comb') {
        if (state.phase === 'scrub') drawScentBar(ctx, app, scentBtns);
        drawToolDock(ctx, app, toolSlots, bottomDockY);
      } else if (state.phase === 'shaking') {
        const pulse = 1 + Math.sin(state.time * 10) * 0.03;
        ctx.save();
        ctx.translate(DESIGN_W * 0.5, bottomDockY);
        ctx.scale(pulse, pulse);
        drawRoundedPill(ctx, 0, 0, 440, 66, '#fff2c2', '#c96f1e', 3.5, true);
        app.drawFittedText(ctx, '快狂点小狗！爆彩虹水珠 +15币！', 0, 0, 400, 36, {
          weight: '900', color: '#7a3b0e', maxSize: 23, minSize: 15,
        });
        ctx.restore();
      } else if (isCelebrate) {
        drawTreatCircleBtn(ctx, app, treatBtn);
        drawPhotoShutterBtn(ctx, app, photoBtn);
        drawCelebrateCard(ctx, app, bottomDockY, accBtns, gachaBtn, replayBtn, nextBtn);
      }

      if (showDexModal) {
        drawPuppyDexModal(ctx, app, dexModalRect, dexCloseBtn, dexCards);
      }
      if (state.showPolaroid) {
        drawPolaroidOverlay(ctx, app);
      }
      if (state.gachaReveal) {
        drawGachaRevealModal(ctx, app);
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
    if (state.feverTimer > 0) { g.addColorStop(0, '#ffe169'); g.addColorStop(1, '#ff7b29'); }
    else if (state.phase === 'rinse' || state.phase === 'shaking') { g.addColorStop(0, '#62c8f5'); g.addColorStop(1, '#2b95d6'); }
    else if (state.phase === 'dry') { g.addColorStop(0, '#ffb469'); g.addColorStop(1, '#e87846'); }
    else if (state.phase === 'comb') { g.addColorStop(0, '#f5c26b'); g.addColorStop(1, '#c97e2c'); }
    else { g.addColorStop(0, '#5ad2a6'); g.addColorStop(1, '#2ea279'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(barX + 4, barY + 4, fillW, barH - 8, (barH - 8) * 0.5); ctx.fill();
  }

  let barLabel = 'SPA 完成 100%';
  if (state.feverTimer > 0) barLabel = `超级爆发! ${pct}%`;
  else if (state.phase === 'scrub') barLabel = `1/4 搓泥 ${pct}%`;
  else if (state.phase === 'rinse') barLabel = `2/4 冲泡 ${pct}%`;
  else if (state.phase === 'shaking') barLabel = '狂点甩水珠!';
  else if (state.phase === 'dry') barLabel = `3/4 吹干 ${pct}%`;
  else if (state.phase === 'comb') barLabel = `4/4 梳毛 ${pct}%`;

  ctx.font = `700 20px ${app.font}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255, 252, 244, 0.94)';
  ctx.strokeText(barLabel, barX + barW * 0.5, topY);
  ctx.fillStyle = '#5c2e0e';
  ctx.fillText(barLabel, barX + barW * 0.5, topY);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(255, 249, 234, 0.96)'; ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  drawSpeakerIcon(ctx, muteBtn.x + muteBtn.w * 0.5, muteBtn.y + muteBtn.h * 0.5, state.muted);
  ctx.restore();

  const row2Y = topY + 71;
  if (!isCelebrate) {
    // 第 2 行左：极速挑战计时器
    const tSec = state.elapsedSec.toFixed(1);
    const fast = state.elapsedSec <= 25;
    const timerW = 244, timerH = 44, timerCx = 26 + timerW * 0.5;
    const tBg = fast ? 'rgba(232, 250, 238, 0.95)' : 'rgba(255, 245, 224, 0.95)';
    const tBd = fast ? '#2e9e72' : '#b87a38';
    const tFg = fast ? '#1d6e4e' : '#7a4518';
    drawRoundedPill(ctx, timerCx, row2Y, timerW, timerH, tBg, tBd, 2.5, false);
    const tLabel = state.timerRunning
      ? (fast ? `计时 ${tSec}s · 冲25s SSS` : `计时 ${tSec}s · 温柔慢洗`)
      : (state.bestSec > 0 ? `最快 ${state.bestSec.toFixed(1)}s · 冲SSS` : '极速挑战 · 25s拿SSS');
    app.drawFittedText(ctx, tLabel, timerCx, row2Y, timerW - 22, 26, { weight: '700', color: tFg, maxSize: 17, minSize: 12 });

    // 第 2 行中：金爪币钱包（飞币落点！）
    const coinW = 190, coinCx = 282 + coinW * 0.5;
    drawRoundedPill(ctx, coinCx, row2Y, coinW, 44, 'rgba(255, 247, 214, 0.96)', '#c97e24', 2.5, false);
    drawPawCoinIcon(ctx, 282 + 24, row2Y, 13);
    app.drawFittedText(ctx, `${state.coins} 金爪币`, coinCx + 12, row2Y, coinW - 46, 26, {
      weight: '800', color: '#7a3f0e', maxSize: 18, minSize: 13,
    });

    // 第 2 行右：可视化图鉴选狗
    if (switchBtn) {
      const scx = switchBtn.x + switchBtn.w * 0.5, scy = switchBtn.y + switchBtn.h * 0.5;
      const label = isSSRUnlocked() ? `小狗图鉴 (${state.unlockedIds.length}/4)` : `选小狗 (${state.unlockedIds.length}/3+SSR)`;
      drawRoundedPill(ctx, scx, scy, switchBtn.w, switchBtn.h, 'rgba(255, 244, 212, 0.95)', '#9a5a24', 2.5, false);
      app.drawFittedText(ctx, label, scx, scy, switchBtn.w - 18, 26, { weight: '700', color: '#754016', maxSize: 17, minSize: 12 });
    }
  } else {
    // 通关页第 2 行：左「店长段位等级条」 + 右「金爪币总额」
    const rk = getShopRankInfo();
    const rkW = 458, rkCx = 26 + rkW * 0.5;
    drawRoundedPill(ctx, rkCx, row2Y, rkW, 44, 'rgba(255, 249, 234, 0.96)', '#b87a38', 2.5, false);
    const rkText = rk.nextRank
      ? `Lv.${rk.rank.level} ${rk.rank.title} · 再洗${rk.needDogs}只升「${rk.nextRank.title}」`
      : `Lv.${rk.rank.level} ${rk.rank.title} · 已登顶满级店长！`;
    app.drawFittedText(ctx, rkText, rkCx, row2Y, rkW - 26, 26, { weight: '800', color: '#7a3f0e', maxSize: 16, minSize: 12 });

    const coinW = 198, coinCx = 496 + coinW * 0.5;
    drawRoundedPill(ctx, coinCx, row2Y, coinW, 44, 'rgba(255, 244, 198, 0.98)', '#c97e24', 2.8, false);
    drawPawCoinIcon(ctx, 496 + 24, row2Y, 13);
    app.drawFittedText(ctx, `${state.coins} 金爪币`, coinCx + 12, row2Y, coinW - 46, 26, {
      weight: '900', color: '#7a3f0e', maxSize: 18, minSize: 13,
    });
  }
}

function drawTreatCircleBtn(ctx, app, btn) {
  if (!btn) return;
  const cx = btn.x + btn.w * 0.5, cy = btn.y + btn.h * 0.5;
  const pulse = 1 + Math.sin(state.time * 4.5 + 1.2) * 0.035;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(104, 54, 24, 0.24)';
  ctx.beginPath(); ctx.arc(0, 6, 38, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, -38, 0, 38);
  g.addColorStop(0, '#fff2de'); g.addColorStop(1, '#ffb870');
  ctx.fillStyle = g; ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // 小骨头图标
  ctx.save();
  ctx.translate(0, -6); ctx.rotate(-0.28);
  ctx.fillStyle = '#fff9eb'; ctx.strokeStyle = '#7a3f12'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(-14, -5, 28, 10, 4); ctx.fill();
  for (const [bx, by] of [[-14, -5], [-14, 5], [14, -5], [14, 5]]) {
    ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#fff9eb';
  ctx.beginPath(); ctx.roundRect(-14, -4, 28, 8, 3); ctx.fill();
  ctx.restore();

  app.drawFittedText(ctx, '喂骨头', 0, 21, 58, 16, { weight: '800', color: '#733b12', maxSize: 13, minSize: 11 });
  ctx.restore();
}

function drawPhotoShutterBtn(ctx, app, btn) {
  if (!btn) return;
  const cx = btn.x + btn.w * 0.5, cy = btn.y + btn.h * 0.5;
  const pulse = 1 + Math.sin(state.time * 4.5) * 0.035;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(104, 54, 24, 0.24)';
  ctx.beginPath(); ctx.arc(0, 6, 38, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, -38, 0, 38);
  g.addColorStop(0, '#fff7dc'); g.addColorStop(1, '#ffd56b');
  ctx.fillStyle = g; ctx.strokeStyle = '#9a5a24'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#733b12';
  ctx.beginPath(); ctx.roundRect(-18, -15, 36, 23, 6); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-9, -20, 18, 7, 3); ctx.fill();
  ctx.fillStyle = '#fff9eb';
  ctx.beginPath(); ctx.arc(0, -3.5, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4794c4';
  ctx.beginPath(); ctx.arc(0, -3.5, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-1.8, -5.2, 1.8, 0, Math.PI * 2); ctx.fill();

  app.drawFittedText(ctx, '拍美照', 0, 21, 58, 16, { weight: '800', color: '#733b12', maxSize: 13, minSize: 11 });
  ctx.restore();
}

function drawPolaroidOverlay(ctx, app) {
  const puppy = getCurrentPuppy();
  const scent = getCurrentScent();
  const slot = assets.puppies[state.puppyIndex];
  const p = Math.min(1, state.polaroidPop);
  const sc = 0.72 + 0.28 * (1 - Math.pow(1 - p, 3));

  ctx.save();
  ctx.fillStyle = `rgba(48, 28, 14, ${0.62 * p})`;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  ctx.translate(DESIGN_W * 0.5, DESIGN_H * 0.48);
  ctx.rotate(-0.04);
  ctx.scale(sc, sc);

  const pw = 510, ph = 640;
  ctx.fillStyle = 'rgba(32, 16, 6, 0.34)';
  ctx.beginPath(); ctx.roundRect(-pw * 0.5 + 8, -ph * 0.5 + 16, pw, ph, 18); ctx.fill();

  // 经典纯白厚边拍立得相纸
  ctx.fillStyle = '#fffdf9';
  ctx.strokeStyle = '#e6d5be'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, 16); ctx.fill(); ctx.stroke();

  // 顶部装饰胶带
  ctx.fillStyle = 'rgba(255, 200, 140, 0.72)';
  ctx.save(); ctx.rotate(0.06);
  ctx.fillRect(-70, -ph * 0.5 - 16, 140, 34);
  ctx.restore();

  // 照片画框
  const fx = -224, fy = -286, fs = 448;
  const bgG = ctx.createLinearGradient(0, fy, 0, fy + fs);
  bgG.addColorStop(0, '#fff2d8'); bgG.addColorStop(1, '#f7d5b0');
  ctx.fillStyle = bgG;
  ctx.beginPath(); ctx.roundRect(fx, fy, fs, fs, 10); ctx.fill();

  if (slot && slot.loaded && slot.img) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(fx, fy, fs, fs, 10); ctx.clip();
    drawFourPointStar(ctx, fx + 54, fy + 58, 16, '#ffe169', 0.9);
    drawFourPointStar(ctx, fx + fs - 52, fy + 76, 13, '#ffffff', 0.9);
    ctx.drawImage(slot.img, fx + 22, fy + 26, fs - 44, fs - 44);
    if (state.accessory !== 'none') {
      drawPuppyAccessory(ctx, fx + 22, fy + 26, fs - 44, puppy, state.accessory);
    }
    ctx.restore();
  }

  // 右上角印章徽章
  drawRoundedPill(ctx, fx + fs - 78, fy + 34, 132, 38, '#ffe69a', '#b66c22', 2.5, false);
  app.drawFittedText(ctx, `${state.gradeRank}级 · ${state.durationSec.toFixed(1)}s`, fx + fs - 78, fy + 34, 118, 22, {
    weight: '900', color: '#73380e', maxSize: 16, minSize: 12,
  });

  // 拍立得底部手写风文案
  app.drawFittedText(ctx, `${scent.adverb} · ${puppy.name}（${puppy.breed}）`, 0, 212, 440, 34, {
    weight: '900', color: '#5c2e0e', maxSize: 27, minSize: 18,
  });
  app.drawFittedText(ctx, `${getShopRankInfo().rank.title} · 搓泥小狗 SPA 馆认证大片`, 0, 254, 440, 24, {
    weight: '700', color: '#9c6234', maxSize: 18, minSize: 13,
  });
  app.drawFittedText(ctx, '截图发评论区晒狗！点任意处收起照片', 0, 294, 440, 22, {
    weight: '700', color: '#2ea279', maxSize: 17, minSize: 13,
  });
  ctx.restore();
}

function drawGachaRevealModal(ctx, app) {
  const rev = state.gachaReveal;
  if (!rev) return;
  const p = Math.min(1, rev.timer * 3.8);
  const sc = 0.72 + 0.28 * (1 - Math.pow(1 - p, 3));
  const puppy = getCurrentPuppy();
  const slot = assets.puppies[state.puppyIndex];

  ctx.save();
  ctx.fillStyle = `rgba(42, 22, 10, ${0.68 * p})`;
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  ctx.translate(DESIGN_W * 0.5, DESIGN_H * 0.48);
  ctx.scale(sc, sc);

  // 背后金色旋转放射光芒
  ctx.save();
  ctx.rotate(state.time * 0.7);
  ctx.fillStyle = 'rgba(255, 232, 130, 0.25)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -320); ctx.lineTo(22, -320); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  const mw = 540, mh = 540;
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#e09124'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-mw * 0.5, -mh * 0.5, mw, mh, 36); ctx.fill(); ctx.stroke();

  const rarityCol = rev.acc.rarity === 'SSR' ? '#e85d24' : (rev.acc.rarity === 'SR' ? '#c9488a' : '#2ea279');
  drawRoundedPill(ctx, 0, -214, 320, 50, rarityCol, '#fffdf5', 3, true);
  const headStr = rev.isDup ? `全图鉴满星 · 返还 +${rev.bonusCoins}币!` : `盲盒抽中 ${rev.acc.rarity} 稀有配饰！`;
  app.drawFittedText(ctx, headStr, 0, -214, 290, 28, { weight: '900', color: '#ffffff', maxSize: 22, minSize: 15 });

  // 实时试戴预览框
  const boxS = 264;
  ctx.fillStyle = '#fae7d0'; ctx.strokeStyle = '#e0a96d'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-boxS * 0.5, -166, boxS, boxS, 28); ctx.fill(); ctx.stroke();
  if (slot && slot.loaded && slot.img) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(-boxS * 0.5 + 3, -163, boxS - 6, boxS - 6, 25); ctx.clip();
    ctx.drawImage(slot.img, -boxS * 0.5 + 10, -156, boxS - 20, boxS - 20);
    drawPuppyAccessory(ctx, -boxS * 0.5 + 10, -156, boxS - 20, puppy, rev.acc.id);
    ctx.restore();
  }

  app.drawFittedText(ctx, `「${rev.acc.rarity} · ${rev.acc.label}」`, 0, 134, 460, 36, {
    weight: '900', color: '#73380e', maxSize: 30, minSize: 20,
  });
  app.drawFittedText(ctx, `已自动给${puppy.name}戴上！已收集 ${state.ownedAccessories.length - 1}/7 款配饰`, 0, 178, 460, 26, {
    weight: '700', color: '#9c5c26', maxSize: 18, minSize: 13,
  });

  drawRoundedPill(ctx, 0, 226, 280, 52, '#2ea279', '#fffdf7', 3, true);
  app.drawFittedText(ctx, '太赞啦！点此收下', 0, 226, 240, 28, { weight: '800', color: '#ffffff', maxSize: 22, minSize: 15 });
  ctx.restore();
}

function drawPuppyDexModal(ctx, app, modal, closeBtn, cards) {
  ctx.save();
  ctx.fillStyle = 'rgba(54, 30, 14, 0.58)';
  ctx.fillRect(0, 0, DESIGN_W, DESIGN_H);

  ctx.fillStyle = 'rgba(104, 54, 24, 0.28)';
  ctx.beginPath(); ctx.roundRect(modal.x, modal.y + 12, modal.w, modal.h, 34); ctx.fill();

  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#b47238'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.roundRect(modal.x, modal.y, modal.w, modal.h, 34); ctx.fill(); ctx.stroke();

  drawRoundedPill(ctx, DESIGN_W * 0.5, modal.y + 44, 310, 48, '#ffe69a', '#b66c22', 2.8, false);
  app.drawFittedText(ctx, '小狗 SPA 客人图鉴', DESIGN_W * 0.5, modal.y + 44, 276, 30, {
    weight: '900', color: '#73380e', maxSize: 23, minSize: 16,
  });
  app.drawFittedText(ctx, `已收集 ${state.unlockedIds.length}/4 只 · 点选立即开始洗护`, DESIGN_W * 0.5, modal.y + 88, 520, 24, {
    weight: '700', color: '#945728', maxSize: 17, minSize: 13,
  });

  const clx = closeBtn.x + closeBtn.w * 0.5, cly = closeBtn.y + closeBtn.h * 0.5;
  ctx.fillStyle = '#fae5c8'; ctx.strokeStyle = '#a8642c'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(clx, cly, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#73380e'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(clx - 8, cly - 8); ctx.lineTo(clx + 8, cly + 8); ctx.moveTo(clx + 8, cly - 8); ctx.lineTo(clx - 8, cly + 8); ctx.stroke();

  const ssrOpen = isSSRUnlocked();
  for (const card of cards) {
    const p = card.puppy;
    const locked = p.isSSR && !ssrOpen;
    const active = state.puppyIndex === card.idx;
    const washed = state.unlockedIds.includes(p.id);
    const slot = assets.puppies[card.idx];

    ctx.save();
    ctx.fillStyle = active ? '#fff2d0' : (locked ? '#f3eae0' : '#fffdf8');
    ctx.strokeStyle = active ? '#d97824' : (locked ? '#c4b19d' : '#ddb48a');
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.beginPath(); ctx.roundRect(card.x, card.y, card.w, card.h, 24); ctx.fill(); ctx.stroke();

    const avSize = 114, avX = card.x + (card.w - avSize) * 0.5, avY = card.y + 16;
    ctx.fillStyle = locked ? '#e4d6c7' : '#fae8d4';
    ctx.beginPath(); ctx.roundRect(avX, avY, avSize, avSize, 20); ctx.fill();

    if (slot && slot.loaded && slot.img) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(avX + 2, avY + 2, avSize - 4, avSize - 4, 18); ctx.clip();
      if (locked) {
        ctx.filter = 'brightness(0.18) contrast(1.1)';
        ctx.drawImage(slot.img, avX + 4, avY + 4, avSize - 8, avSize - 8);
        ctx.filter = 'none';
      } else {
        const previewImg = washed ? slot.img : (slot.muddyLoaded && slot.muddyImg ? slot.muddyImg : slot.img);
        ctx.drawImage(previewImg, avX + 4, avY + 4, avSize - 8, avSize - 8);
      }
      ctx.restore();
    }

    if (locked) {
      drawRoundedPill(ctx, card.x + card.w * 0.5, avY + avSize * 0.5, 96, 30, 'rgba(92, 54, 24, 0.85)', '#ffe169', 2, false);
      app.drawFittedText(ctx, '隐藏 SSR', card.x + card.w * 0.5, avY + avSize * 0.5, 84, 18, { weight: '800', color: '#ffe885', maxSize: 15, minSize: 12 });
    } else if (washed) {
      drawRoundedPill(ctx, card.x + card.w - 48, card.y + 24, 72, 26, '#2ea279', '#fffdf8', 2, false);
      app.drawFittedText(ctx, '已洗净', card.x + card.w - 48, card.y + 24, 62, 16, { weight: '800', color: '#ffffff', maxSize: 13, minSize: 11 });
    } else if (active) {
      drawRoundedPill(ctx, card.x + card.w - 48, card.y + 24, 72, 26, '#e88b3a', '#fffdf8', 2, false);
      app.drawFittedText(ctx, '洗护中', card.x + card.w - 48, card.y + 24, 62, 16, { weight: '800', color: '#ffffff', maxSize: 13, minSize: 11 });
    }

    if (p.isSSR && !locked) {
      drawFourPointStar(ctx, card.x + 28, card.y + 26, 12, '#f5a623', 1);
    }

    app.drawFittedText(ctx, locked ? '神秘隐藏款' : `${p.name} · ${p.breed}`, card.x + card.w * 0.5, card.y + 154, card.w - 20, 26, {
      weight: '800', color: locked ? '#7c6a58' : '#6d3912', maxSize: 19, minSize: 14,
    });
    const subStr = locked
      ? `再洗净 ${Math.max(1, 2 - state.washedCount)} 只即可解锁`
      : p.story;
    app.drawFittedText(ctx, subStr, card.x + card.w * 0.5, card.y + 190, card.w - 22, 34, {
      weight: '700', color: locked ? '#9c6638' : '#9c6234', maxSize: 15, minSize: 12,
    });
    ctx.restore();
  }

  app.drawFittedText(ctx, '提示：洗净 2 只普通小狗自动解锁 SSR 皇冠星宝（双倍赏金！）', DESIGN_W * 0.5, modal.y + modal.h - 26, modal.w - 40, 22, {
    weight: '700', color: '#9a6232', maxSize: 15, minSize: 12,
  });
  ctx.restore();
}

function drawScentBar(ctx, app, scentBtns) {
  for (const sb of scentBtns) {
    const active = state.scentId === sb.id;
    const cx = sb.x + sb.w * 0.5, cy = sb.y + sb.h * 0.5;
    drawRoundedPill(ctx, cx, cy, sb.w, sb.h, active ? '#fff8e2' : 'rgba(255, 250, 242, 0.88)', active ? '#c96f1e' : '#c79a6c', active ? 3.2 : 2, active);
    ctx.save();
    ctx.fillStyle = sb.dot;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(sb.x + 25, cy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    app.drawFittedText(ctx, sb.name, sb.x + 92, cy, 102, 24, {
      weight: active ? '800' : '700', color: active ? '#73380e' : '#85522a', maxSize: 18, minSize: 13,
    });
  }
}

function drawToolDock(ctx, app, slots, bottomY) {
  const puppy = getCurrentPuppy();
  let tip = puppy.clumpKind === 'burr' ? '搓亮泥里金光挖宝！连搓蓄满触发超级爆发' : '搓亮泥里金光挖宝！连搓蓄满触发超级爆发';
  if (state.feverTimer > 0) tip = '超级泡泡大爆发！黄金大海绵 1.6x 横扫全场！';
  else if (state.phase === 'scrub' && state.stepPercent >= 74) tip = '快搓完啦！跟着黄圈搓，或点「花洒」';
  else if (state.phase === 'rinse') tip = state.hintSpot ? '把黄光圈里最后一点泡泡冲干净！' : `拖动花洒，把${getCurrentScent().shortName}珍珠泡全冲掉`;
  else if (state.phase === 'dry') tip = state.hintSpot ? '吹干黄光圈里的最后几颗小水珠！' : '左右拖动吹风机，吹出热气蓬松毛';
  else if (state.phase === 'comb') tip = '用 3D 气垫梳顺着炸毛一梳到底！';

  const tipY = bottomY - 76;
  const tipBg = state.feverTimer > 0 ? '#ffe896' : 'rgba(255, 250, 236, 0.94)';
  const tipBd = state.feverTimer > 0 ? '#e07a18' : '#b47842';
  if (state.phase !== 'scrub') {
    drawRoundedPill(ctx, DESIGN_W * 0.5, tipY, 520, 42, tipBg, tipBd, 2.2, false);
    app.drawFittedText(ctx, tip, DESIGN_W * 0.5, tipY, 486, 24, { weight: '700', color: '#723e16', maxSize: 18, minSize: 13 });
  } else {
    drawRoundedPill(ctx, DESIGN_W * 0.5, tipY + 4, 520, 38, tipBg, tipBd, 2.2, false);
    app.drawFittedText(ctx, tip, DESIGN_W * 0.5, tipY + 4, 486, 22, { weight: '700', color: '#723e16', maxSize: 17, minSize: 12 });
  }

  const stepOrder = { scrub: 0, rinse: 1, dry: 2, comb: 3 };
  const curIdx = stepOrder[state.phase] ?? 0;

  slots.forEach((slot, idx) => {
    const active = idx === curIdx;
    const done = idx < curIdx;
    const canEarlyTap = state.phase === 'scrub' && idx === 1 && state.stepPercent >= 74;
    const pulse = active || canEarlyTap ? 1 + Math.sin(state.time * 5.2) * 0.025 : 1;
    const cx = slot.x + slot.w * 0.5, cy = slot.y + slot.h * 0.5;

    ctx.save();
    ctx.translate(cx, cy); ctx.scale(pulse, pulse); ctx.translate(-cx, -cy);

    ctx.fillStyle = 'rgba(98, 52, 22, 0.22)';
    ctx.beginPath(); ctx.roundRect(slot.x, slot.y + 6, slot.w, slot.h, 22); ctx.fill();

    let bg = 'rgba(255, 249, 238, 0.90)', border = '#b98350', textCol = '#7b4822';
    if (active) {
      bg = ['#2ea279', '#3298d4', '#e87c49', '#c97e2c'][idx];
      border = '#fffdf7'; textCol = '#fffdf7';
    } else if (done) {
      bg = '#e4f6ec'; border = '#3ea87d'; textCol = '#257052';
    } else if (canEarlyTap) {
      bg = '#dff3ff'; border = '#3298d4'; textCol = '#1c6b9c';
    }

    ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = active ? 3.8 : 2.2;
    ctx.beginPath(); ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 22); ctx.fill(); ctx.stroke();

    const iconY = slot.y + 34;
    ctx.fillStyle = active ? 'rgba(255,255,255,0.26)' : 'rgba(255,244,224,0.85)';
    ctx.beginPath(); ctx.arc(cx, iconY, 23, 0, Math.PI * 2); ctx.fill();
    const tAsset = assets.tools[slot.toolKey];
    if (done) {
      ctx.strokeStyle = '#258c63'; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 9, iconY); ctx.lineTo(cx - 2, iconY + 7); ctx.lineTo(cx + 10, iconY - 7); ctx.stroke();
    } else if (tAsset && tAsset.loaded && tAsset.img) {
      ctx.drawImage(tAsset.img, cx - 21, iconY - 21, 42, 42);
    }

    const labelStr = done ? slot.label : (canEarlyTap ? '切花洒' : `${slot.step}.${slot.label}`);
    app.drawFittedText(ctx, labelStr, cx, slot.y + 73, slot.w - 14, 22, { weight: '800', color: textCol, maxSize: 18, minSize: 13 });
    ctx.restore();
  });
}

function drawCelebrateCard(ctx, app, bottomY, accBtns, gachaBtn, replayBtn, nextBtn) {
  const puppy = getCurrentPuppy();
  const scent = getCurrentScent();
  const nextCust = getNextCustomerInfo();
  const btnY = bottomY - 40;
  const cardW = 636, cardH = 486;
  const cardX = (DESIGN_W - cardW) * 0.5;
  const cardY = btnY - cardH - 18;

  ctx.save();
  ctx.fillStyle = 'rgba(104, 54, 24, 0.24)';
  ctx.beginPath(); ctx.roundRect(cardX, cardY + 10, cardW, cardH, 32); ctx.fill();

  ctx.fillStyle = 'rgba(255, 251, 240, 0.97)';
  ctx.strokeStyle = '#b47238'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(cardX, cardY, cardW, cardH, 32); ctx.fill(); ctx.stroke();

  // 顶部星级 + 段位 + 本局赚币
  const starY = cardY + 24;
  for (let i = 0; i < 3; i++) {
    const sx = DESIGN_W * 0.5 + (i - 1) * 40;
    const lit = i < state.gradeStars;
    drawFivePointStar(ctx, sx, starY, i === 1 ? 17 : 14, lit ? '#ffd23f' : '#e6dcc8', lit ? '#b86d14' : '#bfa98a');
  }

  drawRoundedPill(ctx, DESIGN_W * 0.5, cardY + 60, 412, 38, '#ffe69a', '#b66c22', 2.4, false);
  app.drawFittedText(ctx, `${state.gradeRank}级 · ${state.gradeTitle}`, DESIGN_W * 0.5, cardY + 60, 376, 26, {
    weight: '900', color: '#7a3b0e', maxSize: 21, minSize: 14,
  });

  const recStr = state.isNewRecord ? '新纪录!' : `最佳${state.bestSec.toFixed(1)}s`;
  app.drawFittedText(
    ctx,
    `${scent.adverb}${puppy.name} · ${state.durationSec.toFixed(1)}秒(${recStr}) · 本局 +${state.runCoins}币`,
    DESIGN_W * 0.5,
    cardY + 94,
    594,
    22,
    { weight: '700', color: '#9c5c26', maxSize: 17, minSize: 12 }
  );

  // 洗前 -> 洗后对比照
  const boxSize = 112;
  const leftX = DESIGN_W * 0.5 - boxSize - 34;
  const rightX = DESIGN_W * 0.5 + 34;
  const imgY = cardY + 110;
  drawCompareFrame(ctx, app, leftX, imgY, boxSize, getBeforeSnapCanvas(), '洗前小泥球', '#8c5a32', null);

  ctx.fillStyle = '#e88b3a';
  ctx.beginPath();
  ctx.moveTo(DESIGN_W * 0.5 - 16, imgY + boxSize * 0.5 - 9);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 - 9);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 - 18);
  ctx.lineTo(DESIGN_W * 0.5 + 20, imgY + boxSize * 0.5);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 + 18);
  ctx.lineTo(DESIGN_W * 0.5 + 2, imgY + boxSize * 0.5 + 9);
  ctx.lineTo(DESIGN_W * 0.5 - 16, imgY + boxSize * 0.5 + 9);
  ctx.closePath(); ctx.fill();

  const curImg = assets.puppies[state.puppyIndex] && assets.puppies[state.puppyIndex].img;
  drawCompareFrame(ctx, app, rightX, imgY, boxSize, curImg, `${scent.shortName}香香狗`, '#2ea279', puppy);

  // 配饰标题 + 高亮脉动「开配饰盲盒 (80币)」扭蛋按钮！
  app.drawFittedText(ctx, `换配饰(${state.ownedAccessories.length - 1}/7已收集)`, cardX + 150, cardY + 254, 240, 24, {
    weight: '800', color: '#7a4518', maxSize: 17, minSize: 13,
  });

  if (gachaBtn) {
    const canPull = state.coins >= GACHA_COST;
    const gcx = gachaBtn.x + gachaBtn.w * 0.5, gcy = gachaBtn.y + gachaBtn.h * 0.5;
    const gPulse = canPull ? 1 + Math.sin(state.time * 6.5) * 0.04 : 1;
    ctx.save();
    ctx.translate(gcx, gcy); ctx.scale(gPulse, gPulse); ctx.translate(-gcx, -gcy);
    drawRoundedPill(ctx, gcx, gcy, gachaBtn.w, gachaBtn.h, canPull ? '#ff7b3b' : '#f0e2ce', canPull ? '#fff4d4' : '#c7a47c', canPull ? 2.8 : 2, canPull);
    const gLabel = canPull ? `开稀有盲盒 (${GACHA_COST}币)` : `差${GACHA_COST - state.coins}币开盲盒`;
    app.drawFittedText(ctx, gLabel, gcx, gcy, gachaBtn.w - 18, 22, {
      weight: '900', color: canPull ? '#ffffff' : '#8a6038', maxSize: 16, minSize: 12,
    });
    ctx.restore();
  }

  // 8 款配饰 2×4 网格（未拥有显示盲盒锁标，已拥有直接换戴！）
  for (const ab of accBtns) {
    const owned = state.ownedAccessories.includes(ab.id);
    const sel = state.accessory === ab.id;
    const cx = ab.x + ab.w * 0.5, cy = ab.y + ab.h * 0.5;
    let fill = '#fff4db', stroke = '#cc945b', fg = '#734016';
    if (!owned) { fill = '#f2e8dc'; stroke = '#cab59c'; fg = '#998068'; }
    else if (sel) { fill = '#e88b3a'; stroke = '#7a3b0e'; fg = '#fffdf8'; }
    drawRoundedPill(ctx, cx, cy, ab.w, ab.h, fill, stroke, sel ? 3 : 2, false);
    const txt = owned
      ? (ab.rarity === 'SSR' ? `SSR·${ab.label}` : ab.label)
      : `盲盒·${ab.label}`;
    app.drawFittedText(ctx, txt, cx, cy, ab.w - 12, 22, {
      weight: sel ? '800' : '700', color: fg, maxSize: 15, minSize: 11,
    });
  }

  // 下一位脏狗客人排队悬赏预告条（直击“再来一只”冲动！）
  const teaserY = cardY + 394;
  drawRoundedPill(ctx, DESIGN_W * 0.5, teaserY, cardW - 44, 42, '#fff0cc', '#d98829', 2.4, false);
  app.drawFittedText(ctx, nextCust.teaser, DESIGN_W * 0.5, teaserY, cardW - 76, 24, {
    weight: '800', color: '#8a4410', maxSize: 16, minSize: 12,
  });

  // 底部进度提示：小狗图鉴 & SSR 解锁倒计时
  const ssrHint = isSSRUnlocked()
    ? `小狗图鉴 ${state.unlockedIds.length}/4 · 隐藏SSR皇冠星宝已解锁（双倍赏金）`
    : `小狗图鉴 ${state.unlockedIds.length}/4 · 再洗 ${Math.max(1, 2 - state.washedCount)} 只解锁隐藏SSR皇冠星宝`;
  app.drawFittedText(ctx, ssrHint, DESIGN_W * 0.5, cardY + cardH - 28, 588, 22, {
    weight: '700', color: '#7d4a22', maxSize: 16, minSize: 12,
  });
  ctx.restore();

  drawGlossyButton(ctx, app, replayBtn, '再洗一遍', '#e28b3b', '#fffaf0');
  const nextPulse = 1 + Math.sin(state.time * 5.2) * 0.022;
  const ncx = nextBtn.x + nextBtn.w * 0.5, ncy = nextBtn.y + nextBtn.h * 0.5;
  ctx.save();
  ctx.translate(ncx, ncy); ctx.scale(nextPulse, nextPulse); ctx.translate(-ncx, -ncy);
  drawGlossyButton(ctx, app, nextBtn, `接下一单 · 赚${nextCust.bounty}币`, '#2ea279', '#fffaf0');
  ctx.restore();
}

function drawCompareFrame(ctx, app, x, y, size, imgSource, caption, tagColor, puppyForAcc) {
  ctx.save();
  ctx.fillStyle = '#fae7d2'; ctx.strokeStyle = '#d49d6a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, size, size, 18); ctx.fill(); ctx.stroke();
  if (imgSource) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, size - 6, size - 6, 15); ctx.clip();
    ctx.drawImage(imgSource, x + 4, y + 4, size - 8, size - 8);
    if (puppyForAcc && state.accessory !== 'none') drawPuppyAccessory(ctx, x + 4, y + 4, size - 8, puppyForAcc, state.accessory);
    ctx.restore();
  }
  drawRoundedPill(ctx, x + size * 0.5, y + size - 12, 102, 23, tagColor, '#fffdf7', 2, false);
  app.drawFittedText(ctx, caption, x + size * 0.5, y + size - 12, 92, 16, {
    weight: '700', color: '#ffffff', maxSize: 13, minSize: 10,
  });
  ctx.restore();
}
