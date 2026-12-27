// Feed 推荐流场景：刷到就能直接点/滑小狗搓泥，点「接着洗」无缝带进度进入详情页
import { DESIGN_W } from '../safe-layout.js';
import {
  state,
  getCurrentPuppy,
  scrubAtDesignPoint,
  resetPointerState,
  drawBathroomStage,
  drawChunkyTitle,
  drawRoundedPill,
  drawGlossyButton,
  drawFourPointStar,
} from '../puppy-core.js';

function hitRect(p, r) {
  return !!r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function createScene() {
  let app = null;
  let enterBtn = null;
  let headerTopY = 175;
  let scrubbingFeed = false;

  function layout() {
    if (!app) return;
    const box = app.box;
    headerTopY = Math.max(210, box.top + 36);
    // 严格避开抖音底部标题区和右侧互动栏
    enterBtn = app.placeCenteredHitbox({
      width: 348,
      height: 88,
      preferredY: Math.min(box.bottom - 102, 1110),
    });
  }

  return {
    mount(a) {
      app = a;
      scrubbingFeed = false;
      layout();
    },
    onLayout() {
      layout();
    },
    unmount() {
      scrubbingFeed = false;
      resetPointerState();
    },
    update() {},
    onPointer(type, p) {
      if (!app) return;
      if (type === 'pointerdown') {
        if (hitRect(p, enterBtn)) {
          app.vibrate();
          app.enterDetail();
          return;
        }
        // 在可交互安全区内，直接搓小狗！
        if (app.isPointInteractive(p, 8)) {
          scrubbingFeed = true;
          state.pointerDown = true;
          scrubAtDesignPoint(p.x, p.y, true, app);
          app.invalidate();
        }
      } else if (type === 'pointermove') {
        if (scrubbingFeed && state.pointerDown) {
          scrubAtDesignPoint(p.x, p.y, false, app);
          app.invalidate();
        }
      } else if (type === 'pointerup' || type === 'pointercancel') {
        scrubbingFeed = false;
        resetPointerState();
        app.invalidate();
      }
    },
    render(ctx) {
      if (!app) return;
      app.applyDesignTransform(ctx);

      // 完整阳光暖色浴室 + 浴缸 + 3D小狗 + 实时泥层 + 前景泡沫
      drawBathroomStage(ctx, app, { showGuideSponge: true, stageYOffset: 0 });

      // 顶部标题与动态提示胶囊
      const titleY = headerTopY + 34;
      drawChunkyTitle(ctx, app.font, '搓泥小狗', DESIGN_W * 0.5, titleY, 80);
      drawFourPointStar(ctx, DESIGN_W * 0.5 - 194, titleY - 18, 14, '#ffe169', 0.95);
      drawFourPointStar(ctx, DESIGN_W * 0.5 + 194, titleY - 12, 12, '#fff5b8', 0.95);

      const puppy = getCurrentPuppy();
      const subText = state.hasTouched
        ? `${puppy.name}已搓净 ${state.displayPercent}% · 进全屏接着洗`
        : '点一下小狗，帮它搓掉泥巴';
      drawRoundedPill(ctx, DESIGN_W * 0.5, titleY + 70, 420, 50, 'rgba(255, 240, 190, 0.96)', '#9a5a24', 3, true);
      app.drawFittedText(ctx, subText, DESIGN_W * 0.5, titleY + 70, 380, 34, {
        weight: '700',
        color: '#6e3a12',
        maxSize: 23,
        minSize: 15,
      });

      // 底部主入口按钮（未搓时「开始搓泥洗澡」，搓过后「接着洗干净」无缝衔接进度）
      if (enterBtn) {
        const pulse = state.hasTouched ? 1 + Math.sin(state.time * 5.2) * 0.025 : 1;
        const cx = enterBtn.x + enterBtn.w * 0.5;
        const cy = enterBtn.y + enterBtn.h * 0.5;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(pulse, pulse);
        ctx.translate(-cx, -cy);
        const btnLabel = state.phase === 'celebrate'
          ? '洗下一只小狗'
          : (state.hasTouched ? '接着洗干净' : '开始搓泥洗澡');
        drawGlossyButton(ctx, app, enterBtn, btnLabel, '#2ea279', '#fffaf0');
        ctx.restore();
      }
    },
  };
}
