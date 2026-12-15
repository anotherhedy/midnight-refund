import React, { useEffect, useId, useRef, useState } from 'react';
import { EmoteType } from '../types';
import { Mascot } from '../components/Mascots';
import { LevelCommonProps } from './Level1To3';
import { sound } from '../utils/sound';
import {
  ShieldCheck,
  RefreshCw,
  ChevronsRight,
  CheckCircle2,
  Camera,
  Image as ImageIcon,
  Contrast,
  Eraser,
  AlertCircle,
  ChevronRight,
  Lock,
} from 'lucide-react';

/* ============================================================================
 * 通用工具：检测可选高清新素材是否已放入 public/assets/（放入后刷新自动生效）
 * ============================================================================ */
function useOptionalAsset(primarySrc: string, fallbackSrc: string): string {
  const [src, setSrc] = useState<string>(fallbackSrc);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (active) setSrc(primarySrc);
    };
    img.onerror = () => {
      if (active) setSrc(fallbackSrc);
    };
    img.src = primarySrc;
    return () => {
      active = false;
    };
  }, [primarySrc, fallbackSrc]);

  return src;
}

/* ============================================================================
 * 第 4 关：高仿真实滑块拼图验证（肥嘟嘟主场 · 真图标准拼图抠块 × 偷搬目标缺口）
 * 机制：
 * - 底图使用真实高清美食/外卖场景图，滑块拼图块采用经典拼图 SVG 轮廓 + 精准底图局部抠图；
 * - 玩家向右滑块推拼图，滑到 55% 会撞上蹲在中间的肥嘟嘟弹回；
 * - 右侧半透明标准拼图缺口为真·无痕伪装，可直接拖拽（或手机点选落位）搬到肥嘟嘟左侧，
 *   再轻滑底部滑块严丝合缝卡入缺口即可通过核验！
 * ============================================================================ */
const PUZZLE_PIECE_SIZE = 58; // 拼图块渲染盒尺寸（含凸耳）

export const Level4Slider: React.FC<LevelCommonProps> = ({
  onWin,
  onAction,
  nightMode,
  cutsceneReady = true,
  onCutsceneChange,
  onTriggerCrash,
}) => {
  const clipId = useId().replace(/:/g, '');
  const bbqSceneSrc = './assets/photo_bbq_real.webp';

  const scenes = [
    { name: '深夜炭火烧烤实景', img: bbqSceneSrc },
    { name: '深夜下单点餐现场', img: './assets/comic1.webp' },
    { name: '门口外卖送达实景', img: './assets/comic2.webp' },
  ];

  const [sceneIdx, setSceneIdx] = useState(0);
  // 拼图块左偏移百分比（4..80）
  const [piecePct, setPiecePct] = useState(4);
  // 目标缺口左偏移百分比（默认 75，在肥嘟嘟右边；搬到 <=34 即绕过肥嘟嘟）
  const [slotPct, setSlotPct] = useState(75);
  const [slotMovedLeft, setSlotMovedLeft] = useState(false);
  const [slotSelected, setSlotSelected] = useState(false);
  const [draggingSlot, setDraggingSlot] = useState(false);
  const [draggingSlider, setDraggingSlider] = useState(false);
  const [bounceAnim, setBounceAnim] = useState(false);
  const [verified, setVerified] = useState(false);
  const [statusMsg, setStatusMsg] = useState('正在加载安全拼图验证…');
  const [rooQuote, setRooQuote] = useState('安全验证加载中…');
  const [rooEmote, setRooEmote] = useState<EmoteType | null>(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const [canvasDim, setCanvasDim] = useState({ w: 360, h: 202 });
  // 开场小演出：拼图原本畅通 -> 肥嘟嘟从天而降砸进轨道正中央堵路，期间锁定交互
  const [introStage, setIntroStage] = useState<'wait' | 'dropping' | 'landed' | 'done'>('wait');
  const introPlayedRef = useRef(false);

  useEffect(() => {
    if (!cutsceneReady || introPlayedRef.current) return;
    introPlayedRef.current = true;
    let finished = false;
    onCutsceneChange?.(true);
    const t1 = window.setTimeout(() => {
      setIntroStage('dropping');
    }, 220);
    const t2 = window.setTimeout(() => {
      sound.stamp();
      sound.boing(0.88);
      setIntroStage('landed');
      setRooEmote('sparkle');
      setStatusMsg('向右拖动滑块，将拼图严丝合缝填入缺口完成安全验证');
      setRooQuote('系统风控升级啦！没通过人机滑块验证，别想继续点退款～');
    }, 560);
    const t3 = window.setTimeout(() => {
      finished = true;
      setIntroStage('done');
      onCutsceneChange?.(false);
    }, 1080);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      if (!finished) introPlayedRef.current = false;
      onCutsceneChange?.(false);
    };
  }, [cutsceneReady, onCutsceneChange]);

  const canvasRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slotDragRef = useRef<{ startX: number; origPct: number; moved: boolean } | null>(null);
  const sliderDragRef = useRef<{ startX: number; trackWidth: number } | null>(null);
  const latestPiecePctRef = useRef(piecePct);
  const latestSlotPctRef = useRef(slotPct);

  latestPiecePctRef.current = piecePct;
  latestSlotPctRef.current = slotPct;

  // 动态测量拼图底图真实像素尺寸，保证拼图块背景局部裁切与缺口 100% 精准对齐
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const syncSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasDim({ w: rect.width, h: rect.height });
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const currentScene = scenes[sceneIdx % scenes.length];
  const slotPixelX = (slotPct / 100) * canvasDim.w;
  const slotPixelY = (canvasDim.h - PUZZLE_PIECE_SIZE) / 2;

  const triggerRooBlock = () => {
    onAction();
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    setBounceAnim(true);
    setTimeout(() => setBounceAnim(false), 440);
    setPiecePct(4);
    setRooEmote('anger');
    if (nextAttempt === 2) {
      setStatusMsg('验证失败：肥嘟嘟开启泥头车冲锋，把滑块直接撞碎回弹！');
      setRooQuote('还敢撞我？！吃我一记肥嘟嘟泥头车横冲直撞！！');
      onTriggerCrash?.({
        mascot: 'roo',
        mood: 'shock',
        caption: '肥嘟嘟泥头车横冲直撞！！',
        style: 'charge',
        crack: false,
        durationMs: 2500,
      });
    } else {
      sound.boing(0.95);
      setStatusMsg('验证失败：拼图滑行至 55% 处撞上异常黄色物体，请重试');
      setRooQuote(
        nextAttempt === 1
          ? 'duang！我就在这儿蹲着乘凉，你的滑块过得来算我输！'
          : '说了过不来吧！头盔硬得很，撞八百次也纹丝不动～'
      );
    }
  };

  const commitSlotPosition = (nextPct: number) => {
    const clamped = Math.max(8, Math.min(80, nextPct));
    setSlotPct(clamped);
    if (clamped <= 34 && !slotMovedLeft) {
      onAction();
      sound.snap();
      setSlotMovedLeft(true);
      setSlotSelected(false);
      setRooEmote('bang');
      setRooQuote('喂！！谁允许你把验证缺口搬到我左边的？！这不合规矩啊！！');
      setStatusMsg('检测到目标缺口位置已变更，请拖动滑块完成拼图对齐');
    }
  };

  // 目标缺口：真·无痕伪装拖拽 + 手机点击落位双通道
  const handleSlotPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (verified) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    slotDragRef.current = {
      startX: e.clientX,
      origPct: latestSlotPctRef.current,
      moved: false,
    };
  };

  const handleSlotPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!slotDragRef.current || !canvasRef.current || verified) return;
    const dx = e.clientX - slotDragRef.current.startX;
    if (!slotDragRef.current.moved && Math.abs(dx) > 6) {
      slotDragRef.current.moved = true;
      setDraggingSlot(true);
      sound.pop();
    }
    if (slotDragRef.current.moved) {
      const rect = canvasRef.current.getBoundingClientRect();
      const deltaPct = (dx / Math.max(180, rect.width)) * 100;
      const next = Math.max(8, Math.min(80, slotDragRef.current.origPct + deltaPct));
      setSlotPct(next);
    }
  };

  const handleSlotPointerUp = () => {
    if (!slotDragRef.current) return;
    const wasDrag = slotDragRef.current.moved;
    slotDragRef.current = null;
    setDraggingSlot(false);
    if (wasDrag) {
      commitSlotPosition(latestSlotPctRef.current);
    } else {
      sound.pop();
      setSlotSelected((s) => !s);
    }
  };

  // 底部滑块轨道拖动
  const handleSliderDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (verified || !trackRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = trackRef.current.getBoundingClientRect();
    sliderDragRef.current = {
      startX: e.clientX,
      trackWidth: Math.max(180, rect.width - 52),
    };
    setDraggingSlider(true);
  };

  const handleSliderMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sliderDragRef.current || verified) return;
    const dx = e.clientX - sliderDragRef.current.startX;
    const ratio = Math.max(0, Math.min(1, dx / sliderDragRef.current.trackWidth));
    const nextPct = 4 + ratio * 76;

    // 滑到肥嘟嘟所在位置（>=39%）时被弹回
    if (nextPct >= 39) {
      sliderDragRef.current = null;
      setDraggingSlider(false);
      triggerRooBlock();
      return;
    }
    setPiecePct(nextPct);
  };

  const handleSliderUp = () => {
    if (!sliderDragRef.current || verified) return;
    sliderDragRef.current = null;
    setDraggingSlider(false);

    const p = latestPiecePctRef.current;
    const s = latestSlotPctRef.current;

    // 慷慨吸附容差：±7.5% 内严丝合缝卡入过关
    if (s <= 36 && Math.abs(p - s) <= 7.5) {
      onAction();
      sound.snap();
      setPiecePct(s);
      setVerified(true);
      setSlotSelected(false);
      setRooEmote('sweat');
      setStatusMsg('安全核验通过！耗时 0.8s（打败全国 99% 的黄袋鼠）');
      setRooQuote('不是吧？！这也算拼图对齐？！肥嘟嘟 CPU 当场宕机了……');
      setTimeout(() => sound.fanfare(), 160);
    } else {
      onAction();
      sound.buzz();
      setPiecePct(4);
      setStatusMsg(
        s <= 36
          ? '差一点没完全卡进缺口，再稍微对齐一下滑块位置！'
          : '验证未通过：拼图块尚未到达目标缺口'
      );
    }
  };

  const sliderKnobRatio = Math.max(0, Math.min(1, (piecePct - 4) / 76));

  return (
    <div className="space-y-2.5">
      {/* 标准拼图 SVG 裁剪路径定义（带顶部圆凸耳 + 右侧圆凸耳，高仿真实拼图验证码） */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id={`jigsaw-${clipId}`} clipPathUnits="objectBoundingBox">
            <path d="M 0.14 0.22 H 0.38 C 0.38 0.06, 0.62 0.06, 0.62 0.22 H 0.78 V 0.42 C 0.94 0.42, 0.94 0.66, 0.78 0.66 V 0.88 H 0.14 V 0.66 C 0.24 0.66, 0.24 0.46, 0.14 0.46 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* 高仿真实外卖安全中心拼图验证卡片 */}
      <div className="app-card rounded-2xl overflow-hidden">
        <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                verified ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 app-heading leading-tight truncate">
                安全验证 · 请完成下方拼图
              </h2>
              <div className="text-[10px] text-slate-400 truncate">
                为防止恶意刷单，申请 ¥38.80 退款前需核验身份
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 space-y-2">
          {/* 高清真实底图拼图舞台 */}
          <div
            ref={canvasRef}
            onClick={(e) => {
              if (!slotSelected || verified || !canvasRef.current) return;
              const rect = canvasRef.current.getBoundingClientRect();
              const clickPct = ((e.clientX - rect.left) / rect.width) * 100 - 8;
              if (clickPct <= 34) {
                commitSlotPosition(Math.max(12, Math.min(30, clickPct)));
              }
            }}
            className={`relative h-[162px] sm:h-[176px] w-full rounded-xl overflow-hidden bg-slate-900 select-none ring-1 ring-slate-900/10 ${
              introStage === 'landed' ? 'animate-comic-shake' : ''
            }`}
          >
            {/* 真实高清背景图 */}
            <img
              src={currentScene.img}
              alt={currentScene.name}
              draggable={false}
              className="w-full h-full object-cover pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/15 pointer-events-none" />

            {/* 手机单指点击落位柔和提示框 */}
            {slotSelected && !slotMovedLeft && !verified && (
              <div
                style={{ width: PUZZLE_PIECE_SIZE, height: PUZZLE_PIECE_SIZE }}
                className="absolute left-[18%] top-1/2 -translate-y-1/2 rounded-xl border-2 border-dashed border-amber-300 bg-amber-400/20 pointer-events-none animate-pulse z-20"
              />
            )}

            {/* 1. 标准拼图轮廓目标缺口（真·无痕伪装，支持拖/点搬到肥嘟嘟左侧） */}
            <div
              onPointerDown={handleSlotPointerDown}
              onPointerMove={handleSlotPointerMove}
              onPointerUp={handleSlotPointerUp}
              onPointerCancel={() => {
                slotDragRef.current = null;
                setDraggingSlot(false);
              }}
              style={{
                left: `${slotPct}%`,
                width: PUZZLE_PIECE_SIZE,
                height: PUZZLE_PIECE_SIZE,
                touchAction: 'none',
                transform: draggingSlot
                  ? 'translateY(-50%) scale(1.06) rotate(-3deg)'
                  : 'translateY(-50%)',
              }}
              className={`absolute top-1/2 z-20 transition-transform ${
                draggingSlot ? 'cursor-grabbing z-30 drop-shadow-xl' : 'cursor-default'
              }`}
              aria-label="拼图目标缺口"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                <path
                  d="M 14 22 H 38 C 38 6, 62 6, 62 22 H 78 V 42 C 94 42, 94 66, 78 66 V 88 H 14 V 66 C 24 66, 24 46, 14 46 Z"
                  fill={verified ? 'rgba(16, 185, 129, 0.25)' : 'rgba(15, 23, 42, 0.62)'}
                  stroke={
                    verified
                      ? '#34D399'
                      : draggingSlot || slotSelected
                        ? '#FBBF24'
                        : 'rgba(255, 255, 255, 0.65)'
                  }
                  strokeWidth={draggingSlot || slotSelected ? '3.5' : '2.2'}
                />
              </svg>
            </div>

            {/* 2. 从天而降蹲在轨道正中央死活不挪窝的肥嘟嘟 */}
            {introStage !== 'wait' && (
              <div
                className={`absolute left-[54%] top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 ${
                  bounceAnim ? 'animate-jiggle' : ''
                }`}
              >
                <div className={introStage === 'dropping' || introStage === 'landed' ? 'animate-slam-from-sky' : ''}>
                  <Mascot
                    id="roo"
                    mood={verified || slotMovedLeft ? 'shock' : 'idle'}
                    emote={rooEmote}
                    size={90}
                    onPoke={() => {
                      onAction();
                      setRooEmote('anger');
                      setRooQuote('戳我也没用！这个 C 位视野最好，我就要蹲在这儿！');
                    }}
                  />
                </div>
              </div>
            )}

            {/* 3. 高仿真实局部抠图滑块拼图块（与目标缺口画面严丝合缝匹配！） */}
            <div
              style={{
                left: `${piecePct}%`,
                width: PUZZLE_PIECE_SIZE,
                height: PUZZLE_PIECE_SIZE,
                transform: 'translateY(-50%)',
                filter: verified
                  ? 'drop-shadow(0 0 10px rgba(16,185,129,0.85))'
                  : 'drop-shadow(0 6px 12px rgba(0,0,0,0.55))',
              }}
              className={`absolute top-1/2 pointer-events-none z-20 transition-[left] ${
                draggingSlider ? 'duration-0' : 'duration-200'
              }`}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  clipPath: `url(#jigsaw-${clipId})`,
                  backgroundImage: `url(${currentScene.img})`,
                  backgroundSize: `${canvasDim.w}px ${canvasDim.h}px`,
                  backgroundPosition: `-${slotPixelX}px -${slotPixelY}px`,
                  backgroundRepeat: 'no-repeat',
                }}
              />
              {/* 细腻的高光描边轮廓 */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
                <path
                  d="M 14 22 H 38 C 38 6, 62 6, 62 22 H 78 V 42 C 94 42, 94 66, 78 66 V 88 H 14 V 66 C 24 66, 24 46, 14 46 Z"
                  fill="none"
                  stroke={verified ? '#6EE7B7' : 'rgba(255, 255, 255, 0.92)'}
                  strokeWidth="2.8"
                />
              </svg>
            </div>

            {/* 验证成功闪光横幅 */}
            {verified && (
              <div className="absolute inset-x-0 bottom-0 py-1.5 px-3 bg-emerald-500/95 text-white text-[11px] font-extrabold text-center animate-pop-in z-30">
                验证通过 · 耗时 0.8s（已绕过异常障碍物）
              </div>
            )}
          </div>

          {/* 拟真专业滑块轨道 */}
          <div
            ref={trackRef}
            className={`relative h-10 rounded-xl border select-none flex items-center overflow-hidden transition-colors ${
              verified
                ? 'bg-emerald-50 border-emerald-300'
                : nightMode
                  ? 'bg-white/5 border-white/15'
                  : 'bg-[#F3F4F6] border-slate-200/90'
            }`}
          >
            <div
              style={{ width: `calc(${sliderKnobRatio * 100}% + 24px)` }}
              className={`absolute inset-y-0 left-0 transition-[width] ${
                draggingSlider ? 'duration-0' : 'duration-200'
              } ${verified ? 'bg-emerald-400/25' : 'bg-[#FFD000]/35'}`}
            />

            <div className="w-full text-center text-xs font-medium text-slate-400 pointer-events-none z-10">
              {verified ? '验证成功' : '向右拖动滑块填充拼图'}
            </div>

            {/* 带三道防滑纹的真实验证滑块把手 */}
            <div
              onPointerDown={handleSliderDown}
              onPointerMove={handleSliderMove}
              onPointerUp={handleSliderUp}
              onPointerCancel={() => {
                sliderDragRef.current = null;
                setDraggingSlider(false);
              }}
              style={{
                left: `calc(${sliderKnobRatio * 100}% - ${sliderKnobRatio * 48}px)`,
                touchAction: 'none',
              }}
              className={`absolute top-0.5 bottom-0.5 w-12 rounded-[10px] flex items-center justify-center shadow-sm z-20 transition-[left] ${
                draggingSlider ? 'duration-0 scale-[0.97] cursor-grabbing' : 'duration-200 cursor-grab'
              } ${
                verified
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-amber-50/70'
              }`}
              aria-label="向右滑动拼图"
            >
              {verified ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <ChevronsRight className="w-4 h-4 text-slate-500" />
              )}
            </div>
          </div>

          {/* 拟真验证码底部细工具栏（刷新 + 安全加密角标） */}
          <div className="flex items-center justify-between pt-0.5 text-[11px] text-slate-400">
            <div className="inline-flex items-center gap-1">
              <Lock className="w-3 h-3 text-slate-400" />
              <span>安全验证由外卖风控中心提供</span>
            </div>
            {!verified && (
              <button
                type="button"
                onClick={() => {
                  onAction();
                  sound.pop();
                  const nextIdx = (sceneIdx + 1) % scenes.length;
                  setSceneIdx(nextIdx);
                  if (!slotMovedLeft) {
                    setSlotPct(72 + (nextIdx % 3) * 3);
                  }
                  setStatusMsg(`已刷新拼图：${scenes[nextIdx].name}`);
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg hover:bg-slate-100 text-slate-500 font-semibold whitespace-nowrap cursor-pointer transition"
              >
                <RefreshCw className="w-3 h-3 shrink-0" />
                <span>换一张</span>
              </button>
            )}
          </div>

          {/* 反馈提示条 */}
          <div
            className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold leading-snug ${
              verified
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-50 app-subsurface text-slate-600 border border-slate-100'
            }`}
          >
            {statusMsg}
          </div>

          {verified && (
            <button
              type="button"
              onClick={() => {
                sound.fanfare();
                onWin();
              }}
              className="w-full py-2.5 rounded-xl app-btn-green font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1 animate-pop-in"
            >
              <span>核验通过！下一步：配送举证</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* 肥嘟嘟吐槽条 */}
      <div className="app-card rounded-2xl px-3 py-2 flex items-start gap-2">
        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold whitespace-nowrap shrink-0">
          肥嘟嘟
        </span>
        <p className="text-[11px] sm:text-xs font-semibold text-slate-700 app-body leading-snug">{rooQuote}</p>
      </div>
    </div>
  );
};

/* ============================================================================
 * 第 6 关：买家拍照举证 · AI 路人消除（牛来主场 · 100% 静音摸鱼友好）
 * 节奏重构（彻底解决顺手误擦牛来问题）：
 * ① 阶段 1（poster）：画面被高清烤串照片遮盖，选中【智能消除】擦掉后，自动结束当前笔触并
 *    切回“原图”查看态，露出空盒并提示用户点击【提交举证照片】；
 * ② 阶段 2（ready_first_submit → cow_blocking）：当玩家满怀期待按下【提交举证照片】的瞬间，
 *    牛来突然滑步冲进画面正中央挡住空盒并驳回！给玩家充足的反应与喜剧反转乐趣；
 * ③ 阶段 3（cow_blocking → cow_cleared）：玩家再次主动选中【智能消除】笔刷把牛来当路人涂掉，
 *    触发 AI 扫光消除牛来，再次提交即过关！
 * ============================================================================ */
type PhotoTool = 'original' | 'bw' | 'erase';
type ErasePhase = 'poster' | 'ready_first_submit' | 'scanning_ambush' | 'cow_blocking' | 'cow_cleared' | 'approved';

export const Level6Erase: React.FC<LevelCommonProps> = ({
  onWin,
  onAction,
  nightMode,
  onCutsceneChange,
  onTriggerCrash,
}) => {
  const emptyBoxSrc = './assets/photo_empty_box.webp';
  const fakeBbqSrc = './assets/photo_bbq_real.webp';

  const [tool, setTool] = useState<PhotoTool>('original');
  const [phase, setPhase] = useState<ErasePhase>('poster');
  const [cowErasePct, setCowErasePct] = useState(0);
  const [scanFlash, setScanFlash] = useState(false);
  const [cowAmbushCutscene, setCowAmbushCutscene] = useState(false);
  const [cowEmote, setCowEmote] = useState<EmoteType>('dots');
  const [cowQuote, setCowQuote] = useState('收到，请上传清晰无遮挡的【空外卖盒】实拍举证照，AI 核验通过即放行。');
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  const posterCanvasRef = useRef<HTMLCanvasElement>(null);
  const cowMaskCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastSoundRef = useRef(0);
  const posterGridRef = useRef<Set<number>>(new Set());
  const cowGridRef = useRef<Set<number>>(new Set());
  const ambushTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      ambushTimersRef.current.forEach((id) => window.clearTimeout(id));
      onCutsceneChange?.(false);
    };
  }, [onCutsceneChange]);

  // 绘制阶段一的“真实烤串干扰图”到 Canvas（优先用真实烤串摄影图 photo_bbq_real.jpg，无则绘制写实风过渡图）
  useEffect(() => {
    const canvas = posterCanvasRef.current;
    if (!canvas || phase !== 'poster') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    const drawStampOverlay = () => {
      // 拟真商家水印条与红戳
      ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
      ctx.fillRect(0, 0, w, 28);
      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('深夜炭火烧烤铺 · 菜品实拍图', 12, 18);

      ctx.save();
      ctx.translate(w - 58, h - 38);
      ctx.rotate(-0.16);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('菜品完整', 0, -2);
      ctx.fillText('绝无少件', 0, 11);
      ctx.restore();
    };

    const drawFallbackBbq = () => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);

      // 暖色木质烧烤桌面背景
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.65);
      bg.addColorStop(0, '#5C2D16');
      bg.addColorStop(0.65, '#3B1B0E');
      bg.addColorStop(1, '#1E0E08');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 拟真不锈钢锡纸烤盘
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(30, 42, w - 60, h - 66, 18);
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.roundRect(38, 50, w - 76, h - 82, 13);
      ctx.fill();

      // 6 根油亮带炭火焦痕的羊肉串
      for (let i = 0; i < 6; i++) {
        const y = 68 + i * 22;
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(52, y);
        ctx.lineTo(w - 54, y);
        ctx.stroke();

        for (let m = 0; m < 5; m++) {
          const mx = 74 + m * 42 + (i % 2) * 5;
          const meatGrad = ctx.createLinearGradient(mx - 15, y - 8, mx + 15, y + 8);
          meatGrad.addColorStop(0, m % 2 === 0 ? '#7C2D12' : '#B45309');
          meatGrad.addColorStop(0.5, '#C2410C');
          meatGrad.addColorStop(1, '#451A03');
          ctx.fillStyle = meatGrad;
          ctx.beginPath();
          ctx.roundRect(mx - 16, y - 7, 32, 14, 6);
          ctx.fill();
          // 油光与孜然粒
          ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.fillRect(mx - 9, y - 4, 10, 2);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(mx - 4, y + 1, 2.5, 2.5);
          ctx.fillRect(mx + 6, y - 2, 2.5, 2);
        }
      }

      drawStampOverlay();
    };

    if (fakeBbqSrc) {
      const img = new Image();
      img.onload = () => {
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, w, h);
        // cover 等比居中绘制真图
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        drawStampOverlay();
      };
      img.onerror = drawFallbackBbq;
      img.src = fakeBbqSrc;
    } else {
      drawFallbackBbq();
    }
  }, [phase, fakeBbqSrc]);

  const playEraseTick = () => {
    const now = Date.now();
    if (now - lastSoundRef.current > 110) {
      lastSoundRef.current = now;
      sound.erase();
    }
  };

  // 阶段一：擦除假烤串照片 → 清空后强制抬笔并切回“原图”，等用户点【提交】再让牛来截胡！
  const erasePosterAt = (clientX: number, clientY: number, radius = 26) => {
    const canvas = posterCanvasRef.current;
    if (!canvas || phase !== 'poster') return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    playEraseTick();

    const cols = 10;
    const rows = 6;
    const gx = Math.floor((x / canvas.width) * cols);
    const gy = Math.floor((y / canvas.height) * rows);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
          posterGridRef.current.add(ny * cols + nx);
        }
      }
    }

    if (posterGridRef.current.size >= Math.floor(cols * rows * 0.58)) {
      onAction();
      sound.snap();
      // 关键：强制结束本次绘画并退回查看态，绝不会顺手把后面的牛来误擦掉！
      isDrawingRef.current = false;
      setTool('original');
      setPhase('ready_first_submit');
      setReviewNotice(null);
      setScanFlash(true);
      setTimeout(() => setScanFlash(false), 320);
      setCowQuote('烤串图好像不见了？请点击下方按钮正式提交空盒举证。');
    }
  };

  // 阶段三：把截胡闯进画面的牛来当“路人”AI 涂抹消除
  const eraseCowAt = (clientX: number, clientY: number, radius = 24) => {
    const canvas = cowMaskCanvasRef.current;
    if (!canvas || phase !== 'cow_blocking') return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const rx = x / canvas.width;
    const ry = y / canvas.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.36)';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    playEraseTick();

    if (rx >= 0.2 && rx <= 0.8 && ry >= 0.08 && ry <= 0.96) {
      const cols = 6;
      const rows = 5;
      const gx = Math.floor(((rx - 0.2) / 0.6) * cols);
      const gy = Math.floor(((ry - 0.08) / 0.88) * rows);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = gx + dx;
          const ny = gy + dy;
          if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
            cowGridRef.current.add(ny * cols + nx);
          }
        }
      }

      const pct = Math.min(100, Math.round((cowGridRef.current.size / (cols * rows)) * 100));
      setCowErasePct(pct);

      if (pct >= 18 && pct < 52) {
        setCowEmote('bang');
        setCowQuote('喂！！你拿智能消除笔涂我干嘛？！我是客服不是背景路人！！');
      } else if (pct >= 52 && pct < 80) {
        setCowEmote('sweat');
        setCowQuote('停手啊！！我半个身子都要变透明了——牛来要被 AI 删号了！！');
      } else if (pct >= 80) {
        onAction();
        sound.catchSuccess();
        isDrawingRef.current = false;
        setPhase('cow_cleared');
        setScanFlash(true);
        setTimeout(() => setScanFlash(false), 380);
        setReviewNotice(null);
        setCowQuote('（远处传来微弱回音：“妈——妈——”）');
      }
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool !== 'erase' || phase === 'approved') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    if (phase === 'poster') erasePosterAt(e.clientX, e.clientY, 30);
    else if (phase === 'cow_blocking') eraseCowAt(e.clientX, e.clientY, 28);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool !== 'erase' || phase === 'approved') return;
    if (phase === 'poster') erasePosterAt(e.clientX, e.clientY, 24);
    else if (phase === 'cow_blocking') eraseCowAt(e.clientX, e.clientY, 22);
  };

  const handleCanvasPointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleSubmitPhoto = () => {
    onAction();
    if (phase === 'cow_cleared') {
      sound.fanfare();
      setPhase('approved');
      setReviewNotice(null);
      return;
    }

    if (phase === 'ready_first_submit') {
      // 核心喜剧锁定演出：按下提交瞬间锁死操作 -> AI 扫描 -> 牛来带速度线横冲直撞冲进镜头挡住空盒！
      sound.pop();
      onCutsceneChange?.(true);
      setPhase('scanning_ambush');
      setReviewNotice('AI 正在扫描空餐盒照片…');
      const t1 = window.setTimeout(() => {
        sound.stamp();
        sound.boing(0.88);
        setCowAmbushCutscene(true);
        setPhase('cow_blocking');
        setCowEmote('dots');
        setReviewNotice('AI 复核驳回：提交瞬间画面正中出现无关人员遮挡空餐盒！');
        setCowQuote('哎呀真不巧，牛来刚好巡逻路过镜头正中间，主体被挡住了，驳回。');
      }, 420);
      const t2 = window.setTimeout(() => {
        setCowAmbushCutscene(false);
        onCutsceneChange?.(false);
      }, 1650);
      ambushTimersRef.current.push(t1, t2);
      return;
    }

    sound.buzz();
    if (phase === 'poster') {
      setCowEmote('dots');
      setReviewNotice(
        tool === 'bw'
          ? 'AI 复核驳回：黑白滤镜里的烤串依然是烤串，不符合空袋特征。'
          : 'AI 复核驳回：照片中识别到满盘炭烤羊肉串，判定外卖完好送达！'
      );
    } else if (phase === 'cow_blocking') {
      setCowEmote('dots');
      setReviewNotice('AI 复核驳回：画面正中仍有不明黄色人员遮挡空餐盒，请清理后再提交。');
    }
  };

  const cowOpacity = phase === 'cow_cleared' || phase === 'approved' ? 0 : Math.max(0.22, 1 - cowErasePct * 0.0085);
  const canUseEraseNow = tool === 'erase' && (phase === 'poster' || phase === 'cow_blocking');

  return (
    <div className="space-y-2.5">
      <div className="app-card rounded-2xl overflow-hidden">
        {/* 顶栏 */}
        <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                phase === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 app-heading leading-tight truncate">
                买家空餐盒举证照片
              </h2>
              <div className="text-[10px] text-slate-400 truncate">
                请提交清晰无遮挡的空外卖盒实拍图
              </div>
            </div>
          </div>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap shrink-0 ${
              phase === 'approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {phase === 'approved' ? 'AI 已核验' : '待复核'}
          </span>
        </div>

        <div className="p-3 space-y-2">
          {/* 拟真手机系统相册/举证修图舞台 */}
          <div
            className={`relative h-[168px] sm:h-[186px] w-full rounded-xl overflow-hidden bg-slate-950 select-none ring-1 ring-slate-900/10 ${
              tool === 'bw' ? 'grayscale' : ''
            } ${cowAmbushCutscene ? 'animate-comic-shake' : ''}`}
          >
            {/* 底层：真实的空餐盒实拍图 */}
            <img
              src={emptyBoxSrc}
              alt="空餐盒实拍"
              draggable={false}
              className="w-full h-full object-cover object-center pointer-events-none"
            />

            {/* 水印角标 */}
            <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-xs text-[10px] font-mono text-white/90 pointer-events-none z-20">
              00:01 · 空盒实拍举证
            </div>

            {canUseEraseNow && (
              <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-purple-600/90 text-white text-[10px] font-bold pointer-events-none z-30 animate-pop-in">
                智能消除笔刷就绪 · 涂抹擦除
              </div>
            )}

            {/* 阶段一遮挡：Canvas 高清烤串干扰图 */}
            {phase === 'poster' && (
              <canvas
                ref={posterCanvasRef}
                width={360}
                height={225}
                onPointerDown={handleCanvasPointerDown}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={handleCanvasPointerUp}
                onPointerCancel={handleCanvasPointerUp}
                style={{ touchAction: tool === 'erase' ? 'none' : 'auto' }}
                className={`absolute inset-0 w-full h-full z-10 ${
                  tool === 'erase' ? 'cursor-crosshair' : 'cursor-default'
                }`}
              />
            )}

            {/* 阶段二/三：提交瞬间牛来高速滑步冲进镜头中央挡住空盒（期间锁定操作） */}
            {phase === 'cow_blocking' && (
              <>
                <div
                  style={{ opacity: cowOpacity }}
                  className="absolute inset-0 z-10 flex items-end justify-center pb-1 pointer-events-none transition-opacity duration-150"
                >
                  <div className={cowAmbushCutscene ? 'animate-slide-ambush-right' : ''}>
                    <Mascot
                      id="cow"
                      mood={cowErasePct > 0 ? 'shock' : 'idle'}
                      emote={cowEmote}
                      size={134}
                    />
                  </div>
                </div>
                <canvas
                  ref={cowMaskCanvasRef}
                  width={360}
                  height={225}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  style={{ touchAction: tool === 'erase' ? 'none' : 'auto' }}
                  className={`absolute inset-0 w-full h-full z-20 ${
                    tool === 'erase' ? 'cursor-crosshair' : 'cursor-default'
                  }`}
                />
              </>
            )}

            {/* AI 扫描中提示遮罩 */}
            {phase === 'scanning_ambush' && (
              <div className="absolute inset-0 bg-emerald-500/15 backdrop-blur-[1px] z-30 flex items-center justify-center">
                <span className="px-3 py-1 rounded-full bg-slate-900/85 text-emerald-300 text-xs font-bold animate-pulse">
                  AI 正在检测空餐盒…
                </span>
              </div>
            )}

            {/* AI 消除成功瞬间的扫光闪白 */}
            {scanFlash && (
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/0 via-white/85 to-purple-400/0 z-40 pointer-events-none animate-pop-in" />
            )}

            {/* 底部状态条 */}
            {(phase === 'ready_first_submit' || phase === 'cow_cleared' || phase === 'approved') && (
              <div className="absolute inset-x-0 bottom-0 py-1.5 px-3 bg-emerald-600/90 text-white text-[11px] font-bold text-center z-20 animate-pop-in">
                {phase === 'approved'
                  ? 'AI 复核通过：画面极度干净，确认空袋！'
                  : phase === 'ready_first_submit'
                    ? '干扰图已清除 · 请点击下方按钮提交举证'
                    : 'AI 路人消除完成 · 空餐盒主体清晰无遮挡'}
              </div>
            )}
          </div>

          {/* 拟真手机修图小工具栏（3 项平等外观，零剧透） */}
          {phase !== 'approved' && (
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'original' as const, label: '原图', Icon: ImageIcon },
                  { id: 'bw' as const, label: '黑白滤镜', Icon: Contrast },
                  { id: 'erase' as const, label: '智能消除', Icon: Eraser },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = tool === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onAction();
                      sound.pop();
                      setTool(id);
                    }}
                    className={`py-2 px-1.5 rounded-xl border text-[11px] sm:text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer transition ${
                      active
                        ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                        : nightMode
                          ? 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 审核驳回反馈 */}
          {reviewNotice && phase !== 'approved' && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex items-start gap-2 animate-pop-in">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>{reviewNotice}</span>
            </div>
          )}

          {/* 提交举证 / 过关按钮 */}
          {phase !== 'approved' ? (
            <button
              type="button"
              disabled={phase === 'scanning_ambush'}
              onClick={handleSubmitPhoto}
              className={`w-full py-2.5 rounded-xl font-black text-xs sm:text-sm whitespace-nowrap cursor-pointer transition ${
                phase === 'cow_cleared' || phase === 'ready_first_submit'
                  ? 'app-btn-green animate-pop-in'
                  : 'app-btn-primary'
              }`}
            >
              {phase === 'scanning_ambush' ? 'AI 复核中…' : '提交举证照片'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sound.fanfare();
                onWin();
              }}
              className="w-full py-2.5 rounded-xl app-btn-green font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1 animate-pop-in"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>空袋铁证已入档！下一步 →</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* 牛来审批员状态卡 */}
      <div className="app-card rounded-2xl p-2.5 flex items-center gap-2.5">
        {phase !== 'cow_cleared' && phase !== 'approved' ? (
          <Mascot
            id="cow"
            mood={cowErasePct > 0 ? 'shock' : 'idle'}
            emote={cowEmote}
            size={52}
            onPoke={() => {
              onAction();
              setCowEmote('dots');
              setCowQuote('收到，请勿戳击审核员，请按要求上传清晰空盒照片。');
            }}
          />
        ) : (
          <div className="w-[52px] h-[52px] rounded-xl bg-slate-100 app-subsurface border border-dashed border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-400 shrink-0">
            已消除
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-bold text-slate-400">AI 举证审核员 · 牛来</div>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-700 app-body leading-snug mt-0.5">
            {cowQuote}
          </p>
        </div>
      </div>
    </div>
  );
};
