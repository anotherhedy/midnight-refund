import React, { useEffect, useRef, useState } from 'react';
import { EmoteType, EndingType } from '../types';
import { Mascot, PropIcon } from '../components/Mascots';
import { DraggableToken } from '../components/DraggableToken';
import { LevelCommonProps } from './Level1To3';
import { sound } from '../utils/sound';
import {
  X,
  CheckCircle2,
  Stamp,
  Camera,
  MapPin,
  Clock,
  Sun,
  AlertCircle,
  Paperclip,
  Star,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
  Play,
} from 'lucide-react';

/* ============================================================================
 * 第 4 关：23:59 的“大白天”送达凭证
 * 彻底撤掉关内切换按钮！玩家观察拍摄时间 23:59:12 与烈日矛盾，
 * 自己联想到点击 App 顶栏的 🌙 夜间模式开关（或点击顶部状态栏 00:01），
 * 画面变黑后假太阳贴纸当场露馅翘边，直接往外扯掉即可撕开曝光奶蛙！
 * ============================================================================ */
export const Level4: React.FC<LevelCommonProps> = ({
  onWin,
  onAction,
  nightMode,
  clockTapTick,
  cutsceneReady = true,
  onCutsceneChange,
  onTriggerCrash,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [peeled, setPeeled] = useState(false);
  const [sunWiggle, setSunWiggle] = useState(false);
  const [appealMsg, setAppealMsg] = useState<string | null>(null);
  const [rooEmote, setRooEmote] = useState<EmoteType | null>(null);
  const [hasDaySunAsset, setHasDaySunAsset] = useState(true);
  // 开场小演出：相机快门咔嚓闪白，热乎乎的“大晴天”送达照弹出
  const [introStage, setIntroStage] = useState<'loading' | 'flash' | 'done'>('loading');
  const introPlayedRef = useRef(false);
  const lastClockTickRef = useRef(clockTapTick);

  useEffect(() => {
    if (!cutsceneReady || introPlayedRef.current) return;
    introPlayedRef.current = true;
    let finished = false;
    onCutsceneChange?.(true);
    const t1 = window.setTimeout(() => {
      sound.snap();
      setIntroStage('flash');
    }, 280);
    const t2 = window.setTimeout(() => {
      finished = true;
      setIntroStage('done');
      onCutsceneChange?.(false);
    }, 880);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (!finished) introPlayedRef.current = false;
      onCutsceneChange?.(false);
    };
  }, [cutsceneReady, onCutsceneChange]);

  // 唯一解法：顶栏 🌙 切黑夜；点击 00:01 仅给环境线索吐槽，不直接切黑夜
  useEffect(() => {
    if (clockTapTick !== lastClockTickRef.current) {
      lastClockTickRef.current = clockTapTick;
      if (!peeled && !nightMode) {
        sound.pop();
        setAppealMsg('现在确实是深夜 00:01，可照片里为什么亮得像正午？');
      }
    }
  }, [clockTapTick, peeled, nightMode]);

  const peelSun = () => {
    if (peeled) return;
    onAction();
    sound.trash();
    setPeeled(true);
    setSelected(null);
    setAppealMsg(null);
    setTimeout(() => sound.fanfare(), 220);
  };

  return (
    <div className="space-y-2.5">
      <div className="app-card rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-medium text-slate-400">骑手配送凭证 · 审核申诉</div>
            <h2 className={`text-sm sm:text-base font-extrabold mt-0.5 truncate ${nightMode ? 'text-white' : 'text-slate-900'}`}>
              骑手已上传“本人签收”照片
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold whitespace-nowrap shrink-0">
            已送达
          </span>
        </div>

        {/* 举证照片区 */}
        <div
          className={`relative rounded-2xl overflow-hidden p-3 min-h-[178px] flex flex-col justify-between transition-all duration-500 ${
            introStage === 'loading'
              ? 'bg-slate-900 ring-1 ring-slate-800'
              : nightMode
                ? 'bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 ring-1 ring-white/10'
                : 'bg-gradient-to-b from-sky-300 via-sky-100 to-amber-50 ring-1 ring-sky-200'
          }`}
        >
          {/* 开场快门闪白与照片接收遮罩 */}
          {introStage === 'loading' && (
            <div className="absolute inset-0 z-30 bg-slate-950/95 flex flex-col items-center justify-center gap-2 text-slate-300 text-xs font-semibold">
              <Camera className="w-6 h-6 text-amber-400 animate-pulse" />
              <span>正在加载骑手刚上传的送达照片…</span>
            </div>
          )}
          {introStage === 'flash' && (
            <div className="absolute inset-0 z-40 bg-white pointer-events-none animate-camera-flash" />
          )}
          {/* 顶部水印 + 假太阳贴纸 */}
          <div className="flex items-start justify-between gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-black/55 backdrop-blur-xs text-white text-[10px] font-mono font-bold">
              2026-12-15 23:59:12 · 门口实拍
            </span>

            {!peeled && (
              nightMode ? (
                <DraggableToken
                  id="fake_sun"
                  selectedId={selected}
                  onSelect={(next) => {
                    // 手机点击党：点一次选中翘起，再点一次直接撕下！
                    if (selected === 'fake_sun' && next === null) {
                      peelSun();
                    } else {
                      setSelected(next);
                    }
                  }}
                  onDropOnZone={() => {}}
                  onRelease={({ distance }) => {
                    if (distance > 58) peelSun();
                  }}
                >
                  <div className="relative cursor-grab active:cursor-grabbing">
                    <PropIcon id="sun_sticker" size={74} className="drop-shadow-[0_0_16px_rgba(255,200,0,0.45)]" />
                    {selected === 'fake_sun' && (
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold shadow">
                        再点或扯走撕下
                      </span>
                    )}
                  </div>
                </DraggableToken>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onAction();
                    sound.buzz();
                    setSunWiggle(true);
                    setRooEmote('sweat');
                    setTimeout(() => setSunWiggle(false), 420);
                    setAppealMsg('光线太刺眼了，晃得睁不开眼，完全看不清边缘。');
                  }}
                  className={`relative cursor-pointer transition-transform ${sunWiggle ? 'animate-jiggle' : 'hover:scale-105'}`}
                  aria-label="照片中的太阳"
                >
                  {/* 白天优先加载同款无翘角新图 prop_sun_day.png；未放入前用同款太阳+暖光光晕平滑过渡，保持前后 100% 统一 */}
                  <div className="relative w-[72px] h-[72px] flex items-center justify-center">
                    <div className="absolute inset-1 rounded-full bg-amber-300/65 blur-md animate-sun-flare pointer-events-none" />
                    {hasDaySunAsset ? (
                      <img
                        src="./assets/prop_sun_day.webp"
                        alt="照片中的太阳"
                        draggable={false}
                        onError={() => setHasDaySunAsset(false)}
                        className="relative z-10 w-[70px] h-[70px] object-contain pointer-events-none drop-shadow-[0_0_16px_rgba(255,204,0,0.85)]"
                      />
                    ) : (
                      <div className="relative z-10 w-[68px] h-[68px] flex items-center justify-center">
                        <PropIcon
                          id="sun_sticker"
                          size={68}
                          className="brightness-110 saturate-125 drop-shadow-[0_0_18px_rgba(255,208,0,0.9)]"
                        />
                        <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-amber-200/95 blur-[6px] pointer-events-none" />
                      </div>
                    )}
                  </div>
                </button>
              )
            )}
          </div>

          {/* 照片主体 */}
          <div className="mt-2 flex items-end justify-between gap-2">
            {!peeled ? (
              <div className="flex items-center gap-2 w-full">
                <Mascot
                  id="roo"
                  mood={nightMode ? 'shock' : 'idle'}
                  emote={nightMode ? 'sweat' : rooEmote}
                  size={88}
                  onPoke={() => {
                    onAction();
                    setRooEmote('anger');
                    setAppealMsg('肥嘟嘟嘴硬：“看什么看？天气预报说今晚局部有太阳不行吗！”');
                  }}
                />
                <div className="flex-1 p-2.5 rounded-2xl rounded-bl-sm bg-white/95 text-slate-800 text-[11px] sm:text-xs font-semibold shadow-sm leading-snug">
                  {nightMode
                    ? '糟、糟了！谁把灯关了？！天怎么突然黑成这样……'
                    : '大晴天拍得多清楚，外卖肯定准时放门口啦！绝对没有造假！'}
                </div>
              </div>
            ) : (
              <div className="w-full space-y-2 animate-pop-in">
                <div className="flex items-center justify-around gap-2">
                  <Mascot id="frog" mood="eat" emote="bang" size={86} />
                  <Mascot id="roo" mood="shock" emote="sweat" size={86} />
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50 text-slate-800 text-[11px] sm:text-xs font-bold text-center">
                  贴纸撕开！黑夜背后藏着正偷炫你烤串的奶蛙！肥嘟嘟当场社死！
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.fanfare();
                    onWin();
                  }}
                  className="w-full py-2.5 rounded-xl app-btn-green font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
                >
                  提交造假铁证！下一步 →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 逼真的拍摄 EXIF 详情信息（暗藏线索：23:59 却是烈日晴天） */}
        {!peeled && (
          <div
            className={`rounded-xl p-2.5 grid grid-cols-2 gap-y-1.5 gap-x-2 text-[11px] border ${
              nightMode
                ? 'bg-white/5 border-white/10 text-slate-300'
                : 'bg-slate-50 border-slate-100 text-slate-600'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>时间：<strong className="font-mono">23:59:12</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>光线：<strong>{nightMode ? '异常反光' : '烈日晴天'}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>闪光灯：关闭</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>定位：你家门口</span>
            </div>
          </div>
        )}

        {/* 反馈提示条 */}
        {appealMsg && !peeled && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex items-start gap-2 animate-pop-in">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>{appealMsg}</span>
          </div>
        )}

        {/* 真实感底部操作栏（正常试错入口） */}
        {!peeled && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onAction();
                sound.buzz();
                setRooEmote('sparkle');
                setAppealMsg('别点确认收货呀！你连根羊肉串毛都没吃到！');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-bold whitespace-nowrap border cursor-pointer transition ${
                nightMode
                  ? 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              确认已送达
            </button>
            <button
              type="button"
              onClick={() => {
                onAction();
                sound.buzz();
                setRooEmote(nightMode ? 'sweat' : 'question');
                setAppealMsg(
                  nightMode
                    ? '天黑了但照片右上角那团东西还在反光，边角好像翘起来了…'
                    : '系统自动驳回：照片阳光明媚、画面清晰，不符合“深夜未送达”特征。'
                );
              }}
              className="py-2 px-2 rounded-xl app-btn-primary text-xs font-extrabold whitespace-nowrap cursor-pointer"
            >
              申诉照片造假
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 第 5 关：关不掉的 0.01 元“省钱月卡”流氓挽留弹窗
 * 告别“可整块拖走”剧透字样与常驻大垃圾桶！
 * 弹窗可自由按住拖动位移（松手停在新位置）→ 挪开弹窗惊喜发现背后藏着
 * 真正的红色【✕ 强制关闭广告】按钮（或直接把弹窗大力甩飞出框外也能秒杀清屏！）
 * ============================================================================ */
export const Level5: React.FC<LevelCommonProps> = ({
  onWin,
  onAction,
  cutsceneReady = true,
  onCutsceneChange,
  onTriggerCrash,
}) => {
  const [closed, setClosed] = useState(false);
  const [fakeXClicks, setFakeXClicks] = useState(0);
  const [giveUpHop, setGiveUpHop] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  // 开场小演出：先展示 0.48s 底层清爽通道 -> 奶蛙破屏撞出流氓月卡弹窗盖死屏幕！
  const [introStage, setIntroStage] = useState<'peek' | 'slam' | 'done'>('peek');
  const introPlayedRef = useRef(false);

  // 弹窗自由拖拽位置（松手保持位置，露出背后的真实关闭按钮）
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [countdown, setCountdown] = useState(59);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    if (!cutsceneReady || introPlayedRef.current) return;
    introPlayedRef.current = true;
    let finished = false;
    onCutsceneChange?.(true);
    // 全游戏唯一一次真实钢化膜碎屏：
    // 0~550ms 展示底层通道 -> 550ms 奶蛙撞裂屏幕玻璃并定格 2.7s 留足反应时间 -> 1850ms 月卡砸落盖屏 -> 3250ms 交还控制权
    const t1 = window.setTimeout(() => {
      onTriggerCrash?.({
        mascot: 'frog',
        mood: 'laugh',
        caption: '咔嚓！¥0.01 流氓月卡撞碎屏幕空降！！',
        style: 'smash',
        crack: true,
        durationMs: 2700,
      });
    }, 550);
    const t2 = window.setTimeout(() => {
      setIntroStage('slam');
    }, 1850);
    const t3 = window.setTimeout(() => {
      finished = true;
      setIntroStage('done');
      onCutsceneChange?.(false);
    }, 3250);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      if (!finished) introPlayedRef.current = false;
      onCutsceneChange?.(false);
    };
  }, [cutsceneReady, onCutsceneChange, onTriggerCrash]);

  useEffect(() => {
    if (closed) return;
    const timer = window.setInterval(() => {
      setCountdown((c) => (c > 1 ? c - 1 : 59));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [closed]);

  const handlePopupPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (closed) return;
    // 如果点的是内部真实按钮，不拦截
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    setDragging(true);
  };

  const handlePopupPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || closed) return;
    const nx = dragRef.current.origX + (e.clientX - dragRef.current.startX);
    const ny = dragRef.current.origY + (e.clientY - dragRef.current.startY);
    setOffset({ x: nx, y: ny });
  };

  const handlePopupPointerUp = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setDragging(false);
    // 唯一解法：把弹窗拖开露出并点击底层红色【强制关闭流氓广告】开关（取消甩飞自动跳过）
    const dist = Math.hypot(offset.x, offset.y);
    if (dist > 18) {
      onAction();
      sound.pop();
    }
  };

  const killPopup = () => {
    if (closed) return;
    onAction();
    sound.trash();
    setClosed(true);
    setTimeout(() => sound.fanfare(), 200);
  };

  const giveUpStyles = [
    '',
    'translate-x-16 -translate-y-2',
    '-translate-x-16 translate-y-1',
    'translate-x-20 -translate-y-10 rotate-12',
  ];

  return (
    <div
      className={`app-card rounded-2xl p-3 min-h-[340px] flex flex-col justify-between relative overflow-hidden ${
        introStage === 'slam' ? 'animate-comic-shake' : ''
      }`}
    >
      {/* 底层真实页面（平时被全屏广告弹窗盖死，挪开弹窗就会惊喜露出来！） */}
      <div className="flex-1 flex flex-col items-center justify-center text-center py-4 space-y-3">
        {!closed ? (
          <div className="space-y-2.5 px-4">
            <div className="text-[11px] font-bold text-slate-400">被流氓广告挡住的底层通道</div>
            <button
              type="button"
              onClick={killPopup}
              className="px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs sm:text-sm whitespace-nowrap shadow-lg cursor-pointer inline-flex items-center gap-1.5 transition active:scale-95"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>强制关闭流氓广告</span>
            </button>
            <p className="text-[11px] text-slate-400">（终于找到藏在弹窗背后的真开关了！）</p>
          </div>
        ) : (
          <div className="space-y-3 animate-pop-in">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold whitespace-nowrap">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>流氓月卡弹窗已彻底粉碎清屏！</span>
            </div>
            <div className="flex justify-center">
              <Mascot id="frog" mood="eat" emote="bang" size={84} />
            </div>
            <p className="text-xs font-semibold text-slate-500">
              奶蛙惊呆：“居然被你把广告搬开清掉了？！”
            </p>
            <button
              type="button"
              onClick={() => {
                sound.fanfare();
                onWin();
              }}
              className="px-6 py-2.5 rounded-xl app-btn-green font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer"
            >
              直达最终退款总台 →
            </button>
          </div>
        )}
      </div>

      {/* 盖死屏幕的逼真流氓月卡挽留弹窗 */}
      {!closed && introStage !== 'peek' && (
        <div
          onPointerDown={handlePopupPointerDown}
          onPointerMove={handlePopupPointerMove}
          onPointerUp={handlePopupPointerUp}
          onPointerCancel={handlePopupPointerUp}
          style={{
            touchAction: 'none',
            transform:
              introStage === 'slam'
                ? undefined
                : `translate3d(${offset.x}px, ${offset.y}px, 0) rotate(${Math.max(-8, Math.min(8, offset.x * 0.04))}deg)`,
          }}
          className={`absolute inset-2.5 z-20 rounded-2xl bg-gradient-to-b from-amber-50 via-white to-orange-50 border border-amber-300 shadow-[0_14px_38px_rgba(15,23,42,0.22)] flex flex-col justify-between p-3.5 select-none ${
            introStage === 'slam'
              ? 'animate-popup-slam cursor-default'
              : dragging
                ? 'cursor-grabbing shadow-2xl'
                : 'cursor-default transition-transform duration-150'
          }`}
        >
          {/* 弹窗顶栏 + 倒计时 + 假关闭 × */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white text-[10px] font-black tracking-wide shadow-2xs">
                尊享会员 · 限时特权
              </span>
              <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-mono font-bold tabular-nums-strict">
                00:{String(countdown).padStart(2, '0')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onAction();
                sound.buzz();
                setFakeXClicks((c) => c + 1);
                setToast(
                  fakeXClicks === 0
                    ? '哈哈哈哈右上角 × 是贴图画上去的，根本关不掉！'
                    : fakeXClicks === 1
                      ? '别点 × 了，再点多送你一只嘲讽小奶蛙！'
                      : '略略略，点烂屏幕这颗 × 也是贴图画上去的！'
                );
              }}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 flex items-center justify-center cursor-pointer transition"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 广告主体 */}
          <div className="text-center space-y-2 my-auto py-1">
            <div className="flex justify-center">
              <Mascot
                id="frog"
                mood="laugh"
                emote={fakeXClicks > 0 || giveUpHop > 0 ? 'sparkle' : null}
                size={82}
              />
            </div>
            <div className="space-y-1">
              <div className="text-lg font-black text-slate-900 flex items-baseline justify-center gap-1.5">
                <span>仅需</span>
                <span className="text-rose-500 font-mono text-2xl tabular-nums-strict">¥0.01</span>
                <span className="text-xs font-medium text-slate-400 line-through font-mono">¥19.9</span>
              </div>
              <p className="text-[11px] font-medium text-slate-500">
                立刻放弃本次 ¥38.80 退款，立享 6 张满 999 减 0.1 神券！
              </p>
              {/* 拟真外卖神券缩略条 */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {['满999减0.1', '满888减0.2', '满500减0.1'].map((coupon) => (
                  <div
                    key={coupon}
                    className="py-1 px-1 rounded-lg bg-rose-50/90 border border-dashed border-rose-300/80 text-[10px] font-extrabold text-rose-600"
                  >
                    {coupon}
                  </div>
                ))}
              </div>
            </div>

            {toast && (
              <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-600 animate-pop-in">
                {toast}
              </div>
            )}

            {fakeXClicks > 0 && (
              <div className="flex flex-wrap justify-center gap-1">
                {Array.from({ length: Math.min(3, fakeXClicks) }).map((_, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold animate-pop-in"
                  >
                    略略略 #{i + 1}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 广告底部双按钮 */}
          <div className="space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onAction();
                sound.buzz();
                setToast('醒醒！你是来退 ¥38.80 的，不是来花钱买月卡的！');
              }}
              className="w-full py-2.5 rounded-xl app-btn-primary font-black text-xs sm:text-sm whitespace-nowrap cursor-pointer"
            >
              立即 ¥0.01 开通月卡
            </button>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  onAction();
                  sound.boing();
                  setGiveUpHop((h) => (h + 1) % 4);
                  setToast('“残忍放弃”按钮长脚跑了！点不到略略略～');
                }}
                className={`px-3 py-1 text-[11px] font-medium text-slate-400 hover:text-slate-600 whitespace-nowrap transition-transform duration-200 cursor-pointer ${giveUpStyles[giveUpHop]}`}
              >
                残忍放弃神券，继续退款
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 第 6 关：深夜售后总台 + 超级隐蔽的默认勾选《霸王补充协议》！
 * 上半场：3 件道具自然藏在审批单的 3 个折叠小栏目中（且点顶栏 00:01 可直通牛来下班彩蛋）
 * 下半场：默认勾选「放弃退款，改领养黄色三幻神」藏在底部 10px 浅灰协议弹窗的最底端第 6 条！
 * ============================================================================ */
interface Level6Props extends Omit<LevelCommonProps, 'onWin'> {
  onFinishEnding: (ending: EndingType) => void;
}

export const Level6: React.FC<Level6Props> = ({
  onFinishEnding,
  onAction,
  clockTapTick,
  cutsceneReady = true,
  onCutsceneChange,
  onTriggerCrash,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [cleared, setCleared] = useState<{ frog: boolean; roo: boolean; cow: boolean }>({
    frog: false,
    roo: false,
    cow: false,
  });
  const [wrongDesk, setWrongDesk] = useState<'frog' | 'roo' | 'cow' | null>(null);
  const [openDrawer, setOpenDrawer] = useState<'gift' | 'rate' | 'clock' | null>(null);
  const [ratedStars, setRatedStars] = useState(0);
  // 唯一解法：打卡机从 5 秒带货赞助广告画面里直接顺走！
  const [clockAdOpen, setClockAdOpen] = useState(false);
  const [clockAdSec, setClockAdSec] = useState(5);
  const [clockStolenFromAd, setClockStolenFromAd] = useState(false);
  const [clockAdMsg, setClockAdMsg] = useState<string | null>(null);
  const [toast, setToast] = useState('终审席位正在呼叫三位终审官入座…');
  // 开场小演出：三幻神按顺序“啪、啪、啪”空降入座终审席，期间锁定交互
  const [arrivedCount, setArrivedCount] = useState(0); // 0 -> 1 -> 2 -> 3
  const introPlayedRef = useRef(false);

  // 核心反转：默认勾选带走三幻神（true），且隐藏在底部浅灰协议弹窗第 6 条！
  const [adoptChecked, setAdoptChecked] = useState(true);
  const [agreementOpen, setAgreementOpen] = useState(false);

  const lastClockTickRef = useRef(clockTapTick);
  const allCleared = cleared.frog && cleared.roo && cleared.cow;

  // 赞助带货广告 5 秒倒计时
  useEffect(() => {
    if (!clockAdOpen || clockAdSec <= 0) return;
    const t = window.setTimeout(() => setClockAdSec((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [clockAdOpen, clockAdSec]);

  useEffect(() => {
    if (!cutsceneReady || introPlayedRef.current) return;
    introPlayedRef.current = true;
    let finished = false;
    onCutsceneChange?.(true);
    const t1 = window.setTimeout(() => {
      sound.pop();
      setArrivedCount(1);
    }, 180);
    const t2 = window.setTimeout(() => {
      sound.boing(0.95);
      setArrivedCount(2);
    }, 480);
    const t3 = window.setTimeout(() => {
      sound.stamp();
      setArrivedCount(3);
      setToast('三位终审官全员摸鱼拒签！先翻翻审批单下面看看有什么能打发它们～');
    }, 780);
    const t4 = window.setTimeout(() => {
      finished = true;
      onCutsceneChange?.(false);
    }, 1150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      if (!finished) introPlayedRef.current = false;
      onCutsceneChange?.(false);
    };
  }, [cutsceneReady, onCutsceneChange]);

  // 唯一解法保证：点顶部 00:01 仅作牛来吐槽彩蛋，不再直接跳过打卡机
  useEffect(() => {
    if (clockTapTick !== lastClockTickRef.current) {
      lastClockTickRef.current = clockTapTick;
      if (!cleared.cow) {
        sound.pop();
        setToast('牛来死鱼眼：“收到，手机显示 00:01 没用，牛来只认实体下班打卡机。”');
      }
    }
  }, [clockTapTick, cleared.cow]);

  const tryGive = (itemId: string, desk: 'frog' | 'roo' | 'cow') => {
    onAction();
    setHoverZone(null);
    const ok =
      (itemId === 'item_peach' && desk === 'frog') ||
      (itemId === 'item_star' && desk === 'roo') ||
      (itemId === 'item_clock' && desk === 'cow');

    if (!ok) {
      sound.buzz();
      setWrongDesk(desk);
      setTimeout(() => setWrongDesk(null), 850);
      const rejectMap: Record<'frog' | 'roo' | 'cow', string> = {
        frog: '奶蛙撇嘴：“这玩意不能吃！我只认黄桃罐头！”',
        roo: '肥嘟嘟斜眼：“不要不要，我只要满分五星好评！”',
        cow: '牛来冷漠复读：“收到，但系统才 23:59，牛来只想准点打卡下班。”',
      };
      setToast(rejectMap[desk]);
      return;
    }

    sound.catchSuccess();
    setCleared((prev) => ({ ...prev, [desk]: true }));
    setSelected(null);
    const okMap: Record<'frog' | 'roo' | 'cow', string> = {
      frog: '一审通过！奶蛙抱走黄桃罐头心满意足滚蛋啦！',
      roo: '二审通过！肥嘟嘟领到五星好评欢天喜地撤退啦！',
      cow: '打款放行！牛来“滴”一声打完下班卡，光速下线！',
    };
    setToast(okMap[desk]);
  };

  return (
    <div className="space-y-2.5 relative">
      <div className="app-card rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-amber-600 truncate">FINAL · 深夜退款终审单 #202612158848</div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 app-heading truncate">
              {allCleared ? '三审全部签字放行！' : '等待三幻神终审签字'}
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold font-mono whitespace-nowrap shrink-0">
            {[cleared.frog, cleared.roo, cleared.cow].filter(Boolean).length} / 3
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 text-[11px] sm:text-xs font-semibold text-slate-700 leading-snug">
          {toast}
        </div>

        {/* 三审工位 */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'frog' as const, role: '一审', name: '奶蛙', done: '炫罐头去了', order: 1 },
            { id: 'roo' as const, role: '二审', name: '肥嘟嘟', done: '领好评去了', order: 2 },
            { id: 'cow' as const, role: '财务', name: '牛来', done: '准点下班了', order: 3 },
          ].map((slot) => {
            const isDone = cleared[slot.id];
            const isArrived = arrivedCount >= slot.order;
            const isHover = hoverZone === slot.id;
            const isWrong = wrongDesk === slot.id;
            return (
              <div
                key={slot.id}
                data-drop-zone={slot.id}
                onClick={() => {
                  if (!isArrived) return;
                  if (selected && !isDone) {
                    tryGive(selected, slot.id);
                  } else if (!isDone) {
                    onAction();
                    sound.pop();
                    const hintLine: Record<'frog' | 'roo' | 'cow', string> = {
                      frog: '奶蛙拍拍肚皮：“半夜值班好饿呀，随单赠品还剩啥？”',
                      roo: '肥嘟嘟晃晃头盔：“没给我打满五星好评，我手酸签不了字！”',
                      cow: '牛来死鱼眼：“系统考勤显示 23:59，还没打卡下班，不签。”',
                    };
                    setToast(hintLine[slot.id]);
                  }
                }}
                className={`rounded-2xl p-1.5 flex flex-col items-center justify-between min-h-[116px] border transition-all overflow-hidden ${
                  isDone
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : isHover
                      ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300 cursor-pointer'
                      : selected
                        ? 'bg-amber-50/30 border-amber-200 cursor-pointer'
                        : 'bg-slate-50/80 border-slate-100 cursor-pointer hover:border-slate-200'
                }`}
              >
                <span className="text-[10px] font-bold text-slate-400">{slot.role}</span>
                {!isArrived ? (
                  <div className="my-auto text-[10px] font-medium text-slate-300">入座中…</div>
                ) : !isDone ? (
                  <div className="flex flex-col items-center gap-0.5 animate-slam-from-sky">
                    <Mascot
                      id={slot.id}
                      mood={isHover ? (slot.id === 'frog' ? 'eat' : slot.id === 'roo' ? 'happy' : 'shock') : 'idle'}
                      emote={isWrong ? 'anger' : isHover ? 'sparkle' : slot.id === 'cow' ? 'dots' : null}
                      size={66}
                    />
                    <span className="text-[11px] font-extrabold text-slate-800">{slot.name}</span>
                  </div>
                ) : (
                  <div className="my-auto text-center space-y-1 animate-pop-in">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
                    <div className="text-[10px] font-bold text-emerald-700 whitespace-nowrap">{slot.done}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 上半场：3 个拟真折叠栏目 */}
        {!allCleared ? (
          <div className="pt-1.5 border-t border-slate-100 space-y-1.5">
            {/* 栏目 1：随单赠品附件（藏黄桃罐头） */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  onAction();
                  sound.pop();
                  setOpenDrawer(openDrawer === 'gift' ? null : 'gift');
                }}
                className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-100/70"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                  <span>随单赠品附件</span>
                </span>
                {openDrawer === 'gift' ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {openDrawer === 'gift' && (
                <div className="px-3 pb-3 pt-1 border-t border-slate-200/60 flex items-center justify-between bg-white animate-pop-in">
                  <div className="text-xs text-slate-600">
                    {cleared.frog ? '赠品已由一审员领走' : '未拆封赠品：玻璃罐黄桃罐头 ×1'}
                  </div>
                  {!cleared.frog && (
                    <DraggableToken
                      id="item_peach"
                      selectedId={selected}
                      onSelect={setSelected}
                      onHoverZoneChange={setHoverZone}
                      onDropOnZone={(z) => {
                        if (z === 'frog' || z === 'roo' || z === 'cow') tryGive('item_peach', z);
                      }}
                    >
                      <div className="p-1 rounded-xl bg-amber-50 border border-amber-200">
                        <PropIcon id="peach" size={44} />
                      </div>
                    </DraggableToken>
                  )}
                </div>
              )}
            </div>

            {/* 栏目 2：服务满意度打分（点亮 5 颗星才掉出奖章） */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  onAction();
                  sound.pop();
                  setOpenDrawer(openDrawer === 'rate' ? null : 'rate');
                }}
                className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-100/70"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-slate-400" />
                  <span>服务满意度评价</span>
                </span>
                {openDrawer === 'rate' ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {openDrawer === 'rate' && (
                <div className="px-3 pb-3 pt-2 border-t border-slate-200/60 bg-white space-y-2 animate-pop-in">
                  {cleared.roo ? (
                    <div className="text-xs text-slate-400">五星好评奖章已由二审员抱走</div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => {
                              onAction();
                              sound.pop();
                              setRatedStars(n);
                              if (n === 5) sound.fanfare();
                            }}
                            className="p-0.5 cursor-pointer transition-transform active:scale-125"
                            aria-label={`给 ${n} 颗星`}
                          >
                            <Star
                              className={`w-6 h-6 ${
                                n <= ratedStars ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>

                      {ratedStars === 5 ? (
                        <DraggableToken
                          id="item_star"
                          selectedId={selected}
                          onSelect={setSelected}
                          onHoverZoneChange={setHoverZone}
                          onDropOnZone={(z) => {
                            if (z === 'frog' || z === 'roo' || z === 'cow') tryGive('item_star', z);
                          }}
                        >
                          <div className="p-1 rounded-xl bg-amber-50 border border-amber-200 animate-pop-in">
                            <PropIcon id="star" size={44} />
                          </div>
                        </DraggableToken>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {ratedStars === 0 ? '未评分' : `${ratedStars}.0 分`}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 栏目 3：财务值班考勤（藏复古下班打卡机） */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  onAction();
                  sound.pop();
                  setOpenDrawer(openDrawer === 'clock' ? null : 'clock');
                }}
                className="w-full px-3 py-2 flex items-center justify-between text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-100/70"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>财务值班考勤记录</span>
                </span>
                {openDrawer === 'clock' ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {openDrawer === 'clock' && (
                <div className="px-3 pb-3 pt-2 border-t border-slate-200/60 bg-white space-y-2 animate-pop-in">
                  {cleared.cow ? (
                    <div className="text-xs text-slate-400">牛来已完成 00:01 下班打卡</div>
                  ) : clockStolenFromAd ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-slate-600">
                        <div className="font-bold text-slate-800">从带货广告里顺出来的打卡机</div>
                        <div className="text-[10px] text-slate-400">便携纸卡款 · 随时可打卡</div>
                      </div>
                      <DraggableToken
                        id="item_clock"
                        selectedId={selected}
                        onSelect={setSelected}
                        onHoverZoneChange={setHoverZone}
                        onDropOnZone={(z) => {
                          if (z === 'frog' || z === 'roo' || z === 'cow') tryGive('item_clock', z);
                        }}
                      >
                        <div className="p-1 rounded-xl bg-sky-50 border border-sky-200 animate-pop-in">
                          <PropIcon id="clock" size={44} />
                        </div>
                      </DraggableToken>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-slate-600 space-y-0.5">
                        <div className="font-semibold text-slate-700">考勤打卡机缺失</div>
                        <div className="text-[10px] text-slate-400">看 5 秒赞助广告查看补发途径</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onAction();
                          sound.pop();
                          setClockAdSec(5);
                          setClockAdMsg(null);
                          setClockAdOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200/80 text-amber-900 text-[11px] font-extrabold whitespace-nowrap inline-flex items-center gap-1 cursor-pointer shrink-0 transition"
                      >
                        <Play className="w-3 h-3 fill-amber-700 shrink-0" />
                        <span>看赞助广告</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* 下半场终极反转：表面极清爽的退款按钮 + 藏在底部极浅小字协议里的默认勾选霸王条款！ */
          <div className="pt-3 border-t border-slate-100 space-y-3 animate-pop-in">
            <button
              type="button"
              onClick={() => {
                sound.stamp();
                if (adoptChecked) {
                  // 领养反转结局：三幻神欢呼集体横冲直撞扑屏（充分停留 2.5s 看清表情与文案）
                  onTriggerCrash?.({
                    mascot: 'trio',
                    caption: '默认勾选生效！三幻神今晚归你养啦！！',
                    style: 'charge',
                    crack: false,
                    durationMs: 2500,
                  });
                  setTimeout(() => {
                    sound.catchSuccess();
                    onFinishEnding('adopt_all');
                  }, 2480);
                } else {
                  setTimeout(() => {
                    sound.fanfare();
                    onFinishEnding('refund_win');
                  }, 160);
                }
              }}
              className="w-full py-3 rounded-2xl app-btn-green font-black text-xs sm:text-sm whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Stamp className="w-4 h-4 shrink-0" />
              <span>
                {adoptChecked ? '立即确认退款 ¥38.80' : '已拒领 · 全额退款 ¥38.80'}
              </span>
            </button>

            {/* 极隐蔽的常规外卖 App 浅灰小字协议入口（外层不暴露勾选框！） */}
            <div className="text-center pt-0.5">
              {adoptChecked ? (
                <p className="text-[10px] text-slate-400/85 leading-relaxed">
                  点击确认即表示您已阅读并同意
                  <button
                    type="button"
                    onClick={() => {
                      onAction();
                      sound.pop();
                      setAgreementOpen(true);
                    }}
                    className="underline decoration-slate-300 text-slate-400 hover:text-slate-600 ml-0.5 cursor-pointer"
                  >
                    《极速退款服务补充协议》
                  </button>
                </p>
              ) : (
                <p className="text-[11px] font-bold text-emerald-600 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>火眼金睛！已成功取消第 6 条默认霸王领养条款</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 第 8 关高仿真实竖版短视频带货直播间广告：直接顺走展台上的复古下班打卡机！ */}
      {clockAdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-pop-in"
          onClick={() => setClockAdOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[356px] rounded-[26px] bg-gradient-to-b from-[#1A1625] via-[#111827] to-[#090D16] text-white overflow-hidden shadow-2xl border border-white/15 relative flex flex-col"
          >
            {/* 顶部真实直播间头部（主播头像 + LIVE 观看人数 + 跳过广告） */}
            <div className="px-3.5 pt-3.5 pb-2 flex items-center justify-between gap-2 z-20">
              <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-black/45 border border-white/10">
                <div className="w-7 h-7 rounded-full bg-amber-300 overflow-hidden flex items-center justify-center shrink-0 ring-1 ring-rose-500">
                  <img src="./assets/frog_laugh.webp" alt="" className="w-6 h-6 object-contain" draggable={false} />
                </div>
                <div className="leading-tight pr-1">
                  <div className="text-[11px] font-extrabold text-white">牛来严选官方直播间</div>
                  <div className="flex items-center gap-1 text-[9px] text-white/75">
                    <span className="px-1 rounded-xs bg-rose-500 text-white font-black">LIVE</span>
                    <span>1.2万人在看</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.pop();
                  setClockAdOpen(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 hover:bg-black/70 text-[10px] font-semibold text-white/90 border border-white/15 cursor-pointer shrink-0"
              >
                <span>{clockAdSec > 0 ? `广告 ${clockAdSec}s` : '关闭'}</span>
                <X className="w-3 h-3" />
              </button>
            </div>

            {/* 直播间带货主镜头舞台 */}
            <div className="relative px-4 pt-3 pb-4 flex flex-col items-center justify-center min-h-[230px]">
              <div
                className="absolute inset-0 pointer-events-none opacity-65"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(56,189,248,0.22) 0%, rgba(251,191,36,0.1) 45%, transparent 72%)',
                }}
              />

              {/* 直播间热卖悬浮角标 */}
              <div className="relative z-10 mb-3 px-2.5 py-0.5 rounded-full bg-rose-500/90 text-[10px] font-black tracking-wide shadow">
                正在讲解 1 号链接 · 仅剩最后 1 台
              </div>

              {/* 主播与展示样品打卡机 */}
              <div className="relative z-10 flex items-end justify-center gap-4">
                <Mascot
                  id="frog"
                  mood={clockStolenFromAd ? 'eat' : 'laugh'}
                  emote={clockStolenFromAd ? 'bang' : 'sparkle'}
                  size={104}
                />

                {/* 带货展台：点击展台里的打卡机本体直接顺走！ */}
                <div className="flex flex-col items-center">
                  {!clockStolenFromAd ? (
                    <button
                      type="button"
                      onClick={() => {
                        onAction();
                        sound.snap();
                        setClockStolenFromAd(true);
                        setClockAdMsg('直播间导播崩溃：1 号展台样品被观众隔空顺走了！！');
                      }}
                      className="p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs cursor-default active:scale-90 transition"
                      aria-label="直播间展台上的复古下班打卡机"
                    >
                      <PropIcon id="clock" size={76} />
                    </button>
                  ) : (
                    <div className="w-24 h-24 rounded-2xl checkerboard-empty border-2 border-dashed border-slate-400 flex flex-col items-center justify-center gap-0.5 animate-pop-in">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[9px] font-bold">
                        展品被抠空
                      </span>
                      <span className="text-[9px] text-slate-600 font-semibold">已被顺走</span>
                    </div>
                  )}
                  <div className="mt-1.5 w-24 h-2 rounded-full bg-white/15" />
                </div>
              </div>
            </div>

            {/* 拟真直播间左下角实时弹幕区 */}
            <div className="px-3.5 pb-2.5 space-y-1 text-[11px] z-20">
              {(clockStolenFromAd
                ? [
                    { user: '主播奶蛙', text: '卧槽！！刚才展台上那台打卡机怎么凭空没了？！', hot: true },
                    { user: '深夜吃瓜群众', text: '哈哈哈哈笑死，真有人隔着屏幕把样品顺走了！', hot: false },
                  ]
                : [
                    { user: '熬夜冠军', text: '买了这个真能 00:00 准点打卡下班吗？', hot: false },
                    { user: '打工人小王', text: '原价 ¥999 也太贵了，谁买谁大冤种！', hot: false },
                  ]
              ).map((dm, idx) => (
                <div
                  key={idx}
                  className="inline-block max-w-full px-2.5 py-1 rounded-xl bg-black/45 backdrop-blur-xs text-white/90 leading-snug"
                >
                  <span className={`font-bold mr-1 ${dm.hot ? 'text-amber-300' : 'text-sky-300'}`}>
                    {dm.user}：
                  </span>
                  <span>{dm.text}</span>
                </div>
              ))}
            </div>

            {clockAdMsg && (
              <div className="mx-3.5 mb-2 px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-[11px] font-bold text-rose-200 animate-pop-in">
                {clockAdMsg}
              </div>
            )}

            {/* 底部拟真短视频直播间「小黄车」商品卡 */}
            <div className="p-3 bg-black/55 border-t border-white/10 flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-white truncate">
                  1号链接 · 复古便携下班打卡机
                </div>
                <div className="text-xs font-black text-rose-400 font-mono tabular-nums-strict">
                  ¥999.00 <span className="text-[10px] font-normal text-white/45 line-through">¥1999</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAction();
                  if (clockStolenFromAd) {
                    sound.pop();
                    setClockAdOpen(false);
                  } else if (clockAdSec > 0) {
                    sound.buzz();
                    setClockAdMsg(`赞助直播播放中（还剩 ${clockAdSec}s）…`);
                  } else {
                    sound.buzz();
                    setClockAdMsg('售价 ¥999 太贵啦！咱们是来退 ¥38.80 的，别下单！');
                  }
                }}
                className={`px-3 py-2 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer shrink-0 transition ${
                  clockStolenFromAd
                    ? 'app-btn-green'
                    : 'bg-gradient-to-r from-[#FF2E4D] to-[#FF6A00] text-white'
                }`}
              >
                {clockStolenFromAd ? '带打卡机返回 →' : '立即抢购'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 《极速退款服务补充协议》弹窗：需要往下滑到最底部第 6 条，才会发现默认打勾 ☑ 的领养三幻神条款！ */}
      {agreementOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-pop-in"
          onClick={() => setAgreementOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[75dvh]"
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>《极速退款服务补充协议》</span>
              </div>
              <button
                type="button"
                onClick={() => setAgreementOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 text-[11px] text-slate-500 leading-relaxed">
              <p>
                <strong className="text-slate-700">第 1 条（气味归属）：</strong>
                本单烧烤在配送途中散发之诱人孜然香气，知识产权归平台及肥嘟嘟黄袋鼠共同所有。
              </p>
              <p>
                <strong className="text-slate-700">第 2 条（热量免责）：</strong>
                鉴于您实际上连一根肉串都没吃到，平台已贴心为您省去 840 千卡夜间热量，无需额外致谢。
              </p>
              <p>
                <strong className="text-slate-700">第 3 条（客服复读）：</strong>
                如您在维权期间感到血压升高，纯属深夜熬夜所致，与牛来客服的死鱼眼复读无关。
              </p>
              <p>
                <strong className="text-slate-700">第 4 条（容器损耗）：</strong>
                黄桃罐头空玻璃瓶可用于插花或腌咸菜，请勿在深夜对着空瓶落泪。
              </p>
              <p>
                <strong className="text-slate-700">第 5 条（不可抗力）：</strong>
                包括但不限于午夜出现局部太阳、按钮被一屁股坐扁、弹窗自己长脚逃跑等常见互联网现象。
              </p>

              {/* 藏在最底部的默认勾选霸王条款：取消独立卡片框，与前 5 条自然融为一体 */}
              <label className="flex items-start gap-1.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={adoptChecked}
                  onChange={(e) => {
                    onAction();
                    sound.toggle();
                    setAdoptChecked(e.target.checked);
                  }}
                  className="mt-0.5 w-3.5 h-3.5 accent-amber-500 shrink-0 cursor-pointer"
                />
                <span className="text-[11px] text-slate-500 leading-relaxed">
                  <strong className="text-slate-700">第 6 条（贴心默认置换）：</strong>
                  本人自愿放弃本次 ¥38.80 现金退款，改为将「黄色三幻神（奶蛙 + 肥嘟嘟 + 牛来）」全员打包领养带回家长期包吃包住（已为您默认勾选，不取消即生效）。
                </span>
              </label>
            </div>

            <div className="p-3 border-t border-slate-100 bg-slate-50">
              <button
                type="button"
                onClick={() => {
                  sound.pop();
                  setAgreementOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                {adoptChecked ? '我知道了（返回确认）' : '已取消勾选！返回退 ¥38.80'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
