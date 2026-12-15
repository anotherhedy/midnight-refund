import React, { useEffect, useRef, useState } from 'react';
import { EmoteType } from '../types';
import { Mascot, PropIcon } from '../components/Mascots';
import { DraggableToken } from '../components/DraggableToken';
import { CrashPayload } from '../components/CrashFX';
import { sound } from '../utils/sound';
import {
  RefreshCw,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  BellRing,
  Star,
  AlertTriangle,
  Trash2,
  Send,
  ShieldAlert,
  Award,
  UtensilsCrossed,
  Soup,
  BadgeCheck,
  X,
  Play,
} from 'lucide-react';

export interface LevelCommonProps {
  onWin: () => void;
  onAction: () => void;
  nightMode: boolean;
  onToggleNight: () => void;
  /** 当玩家点击顶栏 00:01 状态栏时间时的递增信号 */
  clockTapTick: number;
  /** 剪影弹窗关闭后才正式触发开场小演出，防止被弹窗遮挡 */
  cutsceneReady?: boolean;
  /** 演出期间通知父级锁定全局操作 */
  onCutsceneChange?: (active: boolean) => void;
  /** 触发全屏三幻神撞碎屏幕/横冲直撞雷霆演出 */
  onTriggerCrash?: (payload: Omit<CrashPayload, 'id'>) => void;
}

/* ============================================================================
 * 第 1 关：卡死 99% 的退款进度
 * 真实外卖界面伪装：无明面道具，需展开【订单商品明细】翻出赠品黄桃罐头喂给奶蛙，
 * 再把奶蛙打嗝吐出的 1% 进度块亲手拖回进度条缺口补满 100%！
 * ============================================================================ */
export const Level1: React.FC<LevelCommonProps> = ({
  onWin,
  onAction,
  cutsceneReady = true,
  onCutsceneChange,
  onTriggerCrash,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [orderExpanded, setOrderExpanded] = useState(false);
  const [bellyRevealed, setBellyRevealed] = useState(false);
  const [fed, setFed] = useState(false);
  const [filled100, setFilled100] = useState(false);
  const [barGlitch, setBarGlitch] = useState(false);
  const [urgeCount, setUrgeCount] = useState(0);
  const [emote, setEmote] = useState<EmoteType | null>(null);
  const [statusTip, setStatusTip] = useState('系统正在飞速核验退款申请…');
  const [frogQuote, setFrogQuote] = useState('路过的黄色团子一枚，什么也不知道哦～');
  const [itemNotice, setItemNotice] = useState<string | null>(null);
  // 开场锁定小演出：进度条飙升到 99% -> 末尾一小块飞落 -> 奶蛙张嘴一口吞掉！
  const [introStage, setIntroStage] = useState<'wait' | 'rise' | 'gulp' | 'done'>('wait');
  const introPlayedRef = useRef(false);

  useEffect(() => {
    if (!cutsceneReady || introPlayedRef.current) return;
    introPlayedRef.current = true;
    let finished = false;
    onCutsceneChange?.(true);
    setIntroStage('rise');
    const t1 = window.setTimeout(() => {
      sound.chomp();
      setIntroStage('gulp');
      setEmote('burp');
    }, 420);
    const t2 = window.setTimeout(() => {
      finished = true;
      setIntroStage('done');
      setStatusTip('系统正在核验退款申请，请耐心等待…');
      onCutsceneChange?.(false);
    }, 1150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (!finished) introPlayedRef.current = false;
      onCutsceneChange?.(false);
    };
  }, [cutsceneReady, onCutsceneChange]);

  const isAimingFrog = (hoverZone === 'frog' || selected === 'peach') && !fed;
  const isAimingBar = (hoverZone === 'progress_bar' || selected === 'one_percent') && fed && !filled100;

  const feedFrog = () => {
    if (fed) return;
    onAction();
    sound.chomp();
    setFed(true);
    setBellyRevealed(false);
    setSelected(null);
    setHoverZone(null);
    setEmote('burp');
    setFrogQuote('啊呜！黄桃罐头真甜——嗝！（啪嗒吐出一块小零件）');
    setStatusTip('咦？奶蛙吐出了什么东西？进度条好像还是 99%…');
  };

  const completeBar = () => {
    if (!fed || filled100) return;
    onAction();
    sound.catchSuccess();
    setFilled100(true);
    setSelected(null);
    setHoverZone(null);
    setEmote('sparkle');
    setFrogQuote('呜哇被装回去了！图鉴解锁 #001 奶蛙！');
    setStatusTip('退款进度已满 100%，极速审核通过！');
  };

  return (
    <div className="space-y-2.5">
      {/* 拟真退款进度主卡片 */}
      <div className="app-card rounded-2xl p-3 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-medium text-slate-400 truncate">深夜炭火烧烤铺 · 单号 202612158848</div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 app-heading mt-0.5 truncate">
              {filled100 ? '极速退款审核通过' : '正在为您申请全额退款'}
            </h2>
          </div>
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 whitespace-nowrap ${
              filled100 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-700'
            }`}
          >
            ¥38.80
          </span>
        </div>

        {/* 退款进度条（缺口可接收奶蛙吐出的 1%） */}
        <div
          data-drop-zone="progress_bar"
          onClick={() => {
            if (selected === 'one_percent') completeBar();
          }}
          className={`p-2 -mx-2 rounded-xl transition-all ${
            isAimingBar ? 'bg-emerald-50 ring-2 ring-emerald-400 cursor-pointer' : ''
          }`}
        >
          <div className="flex justify-between text-xs font-bold mb-1">
            <span className="text-slate-500">{filled100 ? '审核完成' : '当前审核进度'}</span>
            <span className={filled100 ? 'text-emerald-600 font-black' : 'text-amber-600 font-black font-mono'}>
              {filled100
                ? '100%'
                : introStage === 'wait'
                  ? '12%'
                  : introStage === 'rise'
                    ? '99.9%'
                    : barGlitch
                      ? '98.9%'
                      : '99%'}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden flex items-center">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                filled100
                  ? 'bg-emerald-500 w-full'
                  : introStage === 'wait'
                    ? 'bg-amber-400 w-[12%]'
                    : introStage === 'rise'
                      ? 'bg-amber-400 w-[98%]'
                      : barGlitch
                        ? 'bg-gradient-to-r from-amber-300 to-amber-400 w-[86%]'
                        : 'bg-gradient-to-r from-amber-300 to-amber-400 w-[91%]'
              }`}
            />
          </div>
          {/* 拟真外卖退款 3 节点进度轴 */}
          <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-slate-400 gap-1">
            <span className="inline-flex items-center gap-1 text-emerald-600 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              提交申请 00:01
            </span>
            <span className={`inline-flex items-center gap-1 whitespace-nowrap ${filled100 ? 'text-emerald-600' : 'text-amber-600'}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${filled100 ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              平台极速核验
            </span>
            <span className={`inline-flex items-center gap-1 whitespace-nowrap ${filled100 ? 'text-emerald-600' : 'text-slate-300'}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${filled100 ? 'bg-emerald-500' : 'bg-slate-200'}`} />
              原路退回
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1.5 leading-snug">{statusTip}</p>
        </div>

        {/* 常规外卖操作按钮（连点 3 下加急催办触发奶蛙暴走长停留横冲直撞！） */}
        {!filled100 && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onAction();
                sound.buzz();
                setBarGlitch(true);
                setTimeout(() => setBarGlitch(false), 380);
                setEmote('question');
                setStatusTip('刷新失败：进度条抖回 98.9% 又倔强地弹回 99% 了。');
                if (!fed) setFrogQuote('别刷啦，进度条卡住的时候刷八百遍也没用哦～');
              }}
              className={`py-2 px-2.5 rounded-xl bg-slate-50 app-subsurface hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                urgeCount >= 3 ? 'rotate-2 translate-y-0.5' : ''
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>刷新进度</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onAction();
                const nextUrge = urgeCount + 1;
                setUrgeCount(nextUrge);
                setBellyRevealed(true);
                if (nextUrge === 3 && !fed) {
                  setEmote('anger');
                  setStatusTip('奶蛙被你连催 3 下彻底惹毛了！气鼓鼓一头把刷新按钮顶歪了！');
                  setFrogQuote('催催催！都说了在消化，再催本团子真冲出来了！！');
                  onTriggerCrash?.({
                    mascot: 'frog',
                    mood: 'eat',
                    caption: '别催了！！奶蛙气鼓鼓横冲直撞！！',
                    style: 'charge',
                    crack: false,
                    durationMs: 2500,
                  });
                } else if (nextUrge === 2 && !fed) {
                  sound.boing(1.1);
                  setEmote('anger');
                  setStatusTip('加急催办 x2！（肚子里的东西好像晃了一下，再催它要急眼了…）');
                  setFrogQuote('喂！别再狂点催办了，再催本团子真的要生气冲过来了哦！');
                } else {
                  sound.pop();
                  setEmote('burp');
                  setStatusTip('加急催办已发送（下面好像传来一声清脆的饱嗝…）');
                  if (!fed) setFrogQuote('唔——嗝！大半夜催什么催，吃撑了走不动道！');
                }
              }}
              className="py-2 px-2.5 rounded-xl bg-slate-50 app-subsurface hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <BellRing className="w-3.5 h-3.5 shrink-0" />
              <span>加急催办</span>
            </button>
          </div>
        )}

        {/* 折叠订单商品明细：黄桃罐头自然藏在折叠列表里 */}
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onAction();
              sound.pop();
              setOrderExpanded((v) => !v);
            }}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-600 hover:text-slate-900 py-0.5 cursor-pointer"
          >
            <span>订单商品明细（共 3 件）</span>
            {orderExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>

          {orderExpanded && (
            <div className="mt-1.5 space-y-1.5 pt-1.5 border-t border-slate-100 animate-pop-in">
              <div
                onClick={() => {
                  onAction();
                  sound.buzz();
                  setItemNotice('袋子里只剩 6 根舔干净的竹签，拿不出肉了。');
                }}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-50 app-subsurface text-xs cursor-pointer hover:bg-slate-100 transition"
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-200/70 border border-slate-200 flex flex-col items-center justify-center text-slate-400 shrink-0 relative overflow-hidden">
                    <UtensilsCrossed className="w-3.5 h-3.5 opacity-70" />
                    <span className="text-[9px] font-bold">已空</span>
                  </div>
                  <div>
                    <div className="font-bold text-slate-400 line-through">炭烤羊肉串 ×6</div>
                    <div className="text-[10px] text-slate-400">微辣多孜然 · 已被偷吃</div>
                  </div>
                </div>
                <span className="font-mono tabular-nums-strict text-slate-400">¥24.00</span>
              </div>

              <div
                onClick={() => {
                  onAction();
                  sound.buzz();
                  setItemNotice('葱油拌面连汤都不剩一滴，拿不走。');
                }}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-50 app-subsurface text-xs cursor-pointer hover:bg-slate-100 transition"
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-200/70 border border-slate-200 flex flex-col items-center justify-center text-slate-400 shrink-0">
                    <Soup className="w-3.5 h-3.5 opacity-70" />
                    <span className="text-[9px] font-bold">已空</span>
                  </div>
                  <div>
                    <div className="font-bold text-slate-400 line-through">深夜葱油辣拌面 ×1</div>
                    <div className="text-[10px] text-slate-400">加葱加辣 · 已被炫光</div>
                  </div>
                </div>
                <span className="font-mono tabular-nums-strict text-slate-400">¥14.80</span>
              </div>

              {/* 赠品：黄桃罐头（伪装成普通商品行，不发光不写“可拖走”） */}
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-50 text-xs">
                <div className="flex items-center gap-2">
                  {!fed ? (
                    <DraggableToken
                      id="peach"
                      stealth
                      selectedId={selected}
                      onSelect={setSelected}
                      onHoverZoneChange={setHoverZone}
                      onDropOnZone={(z) => {
                        if (z === 'frog') feedFrog();
                      }}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-2xs">
                        <PropIcon id="peach" size={36} />
                      </div>
                    </DraggableToken>
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-slate-100 border border-dashed border-slate-200 flex items-center justify-center text-[10px] text-slate-400">
                      空了
                    </div>
                  )}
                  <div>
                    <div className={`font-bold ${fed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      玻璃罐黄桃罐头 ×1
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {fed ? '刚被某只黄团子炫光' : '满 30 赠品 · 未拆封'}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-emerald-600 font-bold">¥0.00</span>
              </div>

              {itemNotice && (
                <div className="text-[11px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                  {itemNotice}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 底部售后保障栏：奶蛙蹲在旁边装无辜 */}
      <div
        data-drop-zone="frog"
        onClick={() => {
          if (selected === 'peach') feedFrog();
        }}
        className={`app-card rounded-2xl p-3 transition-all ${
          isAimingFrog ? 'ring-2 ring-amber-400 bg-amber-50/60 cursor-pointer' : ''
        }`}
      >
        <div className="flex items-center gap-2.5 relative">
          {/* 开场演出：一小块亮黄进度碎片从进度条飞进奶蛙嘴里 */}
          {introStage === 'gulp' && (
            <span className="absolute left-14 top-3 w-5 h-3 rounded-full bg-amber-400 shadow-md z-30 pointer-events-none animate-percent-drop" />
          )}
          <Mascot
            id="frog"
            mood={
              introStage === 'gulp'
                ? 'eat'
                : filled100 || fed
                  ? 'laugh'
                  : isAimingFrog
                    ? 'eat'
                    : 'idle'
            }
            emote={
              introStage === 'gulp'
                ? 'burp'
                : filled100
                  ? 'sparkle'
                  : fed
                    ? 'burp'
                    : isAimingFrog
                      ? 'sparkle'
                      : emote
            }
            size={96}
            bellyBadge={!fed && bellyRevealed ? '1%' : undefined}
            onPoke={() => {
              onAction();
              if (!fed) {
                setBellyRevealed(true);
                setEmote('anger');
                setFrogQuote('别戳我圆滚滚的肚子！……刚才那顿好像还缺点甜滋滋的饭后甜品。');
              } else if (!filled100) {
                setEmote('burp');
                setFrogQuote('东西掉旁边了，别赖我头上哦！');
              }
            }}
          />
          <div className="flex-1 space-y-1.5 min-w-0">
            <div className="text-[10px] font-bold text-slate-400">平台极速退款保障</div>
            <div className="p-2.5 rounded-2xl rounded-tl-sm bg-slate-50 text-[11px] sm:text-xs font-semibold text-slate-700 leading-relaxed">
              {frogQuote}
            </div>

            {/* 奶蛙吐出来的 1% 实体方块，需亲手补回进度条 */}
            {fed && !filled100 && (
              <div className="pt-0.5 flex items-center gap-2 animate-pop-in">
                <DraggableToken
                  id="one_percent"
                  selectedId={selected}
                  onSelect={setSelected}
                  onHoverZoneChange={setHoverZone}
                  onDropOnZone={(z) => {
                    if (z === 'progress_bar') completeBar();
                  }}
                >
                  <span className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-900 text-xs font-black shadow-sm border border-amber-500 whitespace-nowrap">
                    +1%
                  </span>
                </DraggableToken>
                <span className="text-[11px] text-slate-400">刚吐出来的进度碎片</span>
              </div>
            )}
          </div>
        </div>

        {filled100 && (
          <button
            type="button"
            onClick={() => {
              sound.fanfare();
              onWin();
            }}
            className="mt-2.5 w-full py-2.5 rounded-xl app-btn-green font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 animate-pop-in"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>审核通过！下一步：骑手确认</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 第 2 关：肥嘟嘟从天而降坐扁同意按钮
 * 唯一解谜链：
 * ① 抠下营销横幅左侧角标金星（无痕伪装）补满骑手 5.0 评分 → 掉出五星好评奖章；
 * ② 把奖章放进右侧骑手荣誉橱窗引走肥嘟嘟；
 * ③ 按钮被坐成漏气纸片徒手弹不起来 → 点开营销横幅看 3 秒广告，顺走广告里的【便携打气筒】，
 *    拖到压扁按钮上将其吹鼓复原再点同意过关！
 * ============================================================================ */
export const Level2: React.FC<LevelCommonProps> = ({
  onWin,
  onAction,
  cutsceneReady = true,
  onCutsceneChange,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [adOpen, setAdOpen] = useState(false);
  const [adCountdown, setAdCountdown] = useState(3);
  const [pumpStolen, setPumpStolen] = useState(false);
  const [adToast, setAdToast] = useState<string | null>(null);
  const [starCompleted, setStarCompleted] = useState(false);
  const [lured, setLured] = useState(false);
  const [inflated, setInflated] = useState(false);
  const [inflatingAnim, setInflatingAnim] = useState(false);
  const [emote, setEmote] = useState<EmoteType | null>(null);
  const [rooQuote, setRooQuote] = useState('骑手协商通道已就绪，请点击下方同意退款…');
  const [flatBtnMsg, setFlatBtnMsg] = useState<string | null>(null);
  // 开场小演出：完好无损的绿按钮 -> 肥嘟嘟从天而降 -> 轰一声一屁股坐扁！期间锁定操作
  const [introStage, setIntroStage] = useState<'wait' | 'dropping' | 'crushed' | 'done'>('wait');
  const introPlayedRef = useRef(false);

  // 福利广告 3 秒倒计时
  useEffect(() => {
    if (!adOpen || adCountdown <= 0) return;
    const t = window.setTimeout(() => setAdCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [adOpen, adCountdown]);

  useEffect(() => {
    if (!cutsceneReady || introPlayedRef.current) return;
    introPlayedRef.current = true;
    let finished = false;
    onCutsceneChange?.(true);
    const t1 = window.setTimeout(() => {
      setIntroStage('dropping');
    }, 240);
    const t2 = window.setTimeout(() => {
      sound.stamp();
      sound.boing(0.8);
      setIntroStage('crushed');
      setEmote('sparkle');
      setRooQuote('你胆子真是肥嘟嘟的！我就差一颗星满五星好评，没凑齐我绝不挪屁股！');
    }, 580);
    const t3 = window.setTimeout(() => {
      finished = true;
      setIntroStage('done');
      onCutsceneChange?.(false);
    }, 1220);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      if (!finished) introPlayedRef.current = false;
      onCutsceneChange?.(false);
    };
  }, [cutsceneReady, onCutsceneChange]);

  const isButtonCrushed = introStage === 'crushed' || introStage === 'done';
  const isAimingFifthStar = (hoverZone === 'fifth_star' || selected === 'loose_star') && !starCompleted;
  const isAimingShelf = (hoverZone === 'honor_shelf' || selected === 'five_star_medal') && starCompleted && !lured;
  const isAimingFlatBtn = (hoverZone === 'flat_button' || selected === 'air_pump') && lured && !inflated;

  const completeFiveStars = () => {
    if (starCompleted) return;
    onAction();
    sound.fanfare();
    setStarCompleted(true);
    setSelected(null);
    setHoverZone(null);
    setEmote('sparkle');
    setRooQuote('哇靠真满 5.0 分了？！奖章都掉出来了！那可是本骑手的最高荣誉！');
  };

  const lureRoo = () => {
    if (!starCompleted || lured) return;
    onAction();
    sound.catchSuccess();
    setLured(true);
    setSelected(null);
    setHoverZone(null);
    setEmote('sparkle');
    setRooQuote('哇哦！！闪闪发光的五星好评奖章！！这单随便你啦我先领奖去～');
  };

  // 用广告里顺来的便携打气筒给压扁按钮吹鼓！
  const inflateWithPump = () => {
    if (!lured || inflated || inflatingAnim) return;
    onAction();
    setSelected(null);
    setHoverZone(null);
    setFlatBtnMsg(null);
    setInflatingAnim(true);
    sound.boing(1.0);
    window.setTimeout(() => sound.boing(1.22), 180);
    window.setTimeout(() => {
      sound.boing(1.45);
      sound.fanfare();
      setInflatingAnim(false);
      setInflated(true);
    }, 380);
  };

  return (
    <div className="space-y-2.5">
      {/* 骑手资料卡（4.9 分，第 5 颗星是空的） */}
      <div className="app-card rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-300/80 overflow-hidden flex items-center justify-center shrink-0">
              <img src="./assets/roo_sit.webp" alt="骑手头像" className="w-8 h-8 object-contain" draggable={false} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-xs sm:text-sm font-extrabold text-slate-900 app-heading truncate">专送骑手 · 肥嘟嘟</span>
                <BadgeCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              </div>
              <div className="flex items-center gap-0.5 mt-0.5 flex-wrap">
                {[0, 1, 2, 3].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
                {/* 第 5 颗空心星接收区（伪装成普通灰星） */}
                <div
                  data-drop-zone="fifth_star"
                  onClick={() => {
                    if (selected === 'loose_star') completeFiveStars();
                    else if (!starCompleted) {
                      onAction();
                      sound.buzz();
                      setEmote('question');
                      setRooQuote('直接点亮不了！系统锁评价了，没法凭空给我打星哦～');
                    }
                  }}
                  className={`inline-flex items-center justify-center p-0.5 rounded-md transition-all cursor-pointer ${
                    isAimingFifthStar ? 'bg-amber-100 ring-2 ring-amber-400 scale-125' : ''
                  }`}
                >
                  <Star
                    className={`w-3.5 h-3.5 transition-colors ${
                      starCompleted ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </div>
                <span className="ml-1 text-[11px] font-black font-mono text-amber-600">
                  {starCompleted ? '5.0' : '4.9'}
                </span>
                <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-bold whitespace-nowrap">
                  准时率 12%
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onAction();
              sound.buzz();
              setEmote('anger');
              setRooQuote('举报没用！头盔防举报！不给我凑满五星好评免谈！');
            }}
            className="px-2 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 text-[11px] font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
          >
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span>举报骑手</span>
          </button>
        </div>

        {/* 凑满 5 星后掉落的高清五星好评奖章 */}
        {starCompleted && !lured && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 animate-pop-in">
            <div className="text-xs font-bold text-amber-700">
              达成 5.0 满分！掉落了一枚五星奖章
            </div>
            <DraggableToken
              id="five_star_medal"
              selectedId={selected}
              onSelect={setSelected}
              onHoverZoneChange={setHoverZone}
              onDropOnZone={(z) => {
                if (z === 'honor_shelf') lureRoo();
              }}
            >
              <div className="p-1 rounded-xl bg-amber-50 border border-amber-200">
                <PropIcon id="star" size={40} />
              </div>
            </DraggableToken>
          </div>
        )}

        {/* 从广告里顺出来的便携打气筒（拖或点给压扁按钮充气复原！） */}
        {pumpStolen && !inflated && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 animate-pop-in">
            <div className="text-xs font-bold text-sky-700">
              从广告里顺出来的便携打气筒
            </div>
            <DraggableToken
              id="air_pump"
              selectedId={selected}
              onSelect={setSelected}
              onHoverZoneChange={setHoverZone}
              onDropOnZone={(z) => {
                if (z === 'flat_button') inflateWithPump();
              }}
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shadow-xs">
                <svg viewBox="0 0 48 48" className="w-8 h-8">
                  <rect x="14" y="6" width="20" height="5" rx="2.5" fill="#1E293B" />
                  <rect x="22" y="11" width="4" height="9" fill="#94A3B8" />
                  <rect x="17" y="19" width="14" height="20" rx="4" fill="#FACC15" stroke="#1E293B" strokeWidth="2.4" />
                  <rect x="11" y="38" width="26" height="4.5" rx="2.2" fill="#1E293B" />
                  <path d="M31 33 Q40 33 40 24" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="40" cy="22" r="2.2" fill="#EF4444" />
                </svg>
              </div>
            </DraggableToken>
          </div>
        )}

        {/* 外卖 App 营销广告横幅：左侧角标金星仍为唯一无痕抠星点；点横幅打开 3 秒广告可顺走便携打气筒！ */}
        {!inflated && (
          <div
            onClick={() => {
              onAction();
              sound.pop();
              setAdCountdown(3);
              setAdToast(null);
              setAdOpen(true);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100/70 hover:to-orange-100/70 border border-amber-200/70 flex items-center justify-between gap-2 cursor-pointer transition"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              {!starCompleted ? (
                <DraggableToken
                  id="loose_star"
                  stealth
                  stopClickPropagation
                  selectedId={selected}
                  onSelect={setSelected}
                  onHoverZoneChange={setHoverZone}
                  onDropOnZone={(z) => {
                    if (z === 'fifth_star') completeFiveStars();
                  }}
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-amber-100/80 shrink-0">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  </span>
                </DraggableToken>
              ) : (
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-amber-100/50 shrink-0">
                  <Play className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                </span>
              )}
              <span className="text-[11px] font-bold text-slate-700 truncate">
                精选商家好物 · 便携打气筒立减 1 元
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0 whitespace-nowrap">
              <span className="px-1 py-0.2 rounded bg-black/5 text-[9px] text-slate-400 font-medium">广告</span>
              <span className="text-[10px] font-semibold text-amber-600">去看看 ›</span>
            </div>
          </div>
        )}
      </div>

      {/* 骑手嘴硬发言 */}
      <div className="app-card rounded-2xl px-3 py-2 flex items-start gap-2">
        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold whitespace-nowrap shrink-0">
          肥嘟嘟
        </span>
        <p className="text-[11px] sm:text-xs font-semibold text-slate-700 leading-snug">{rooQuote}</p>
      </div>

      {/* 主区域：左（肥嘟嘟从天而降坐扁按钮）+ 右（普通外观骑手荣誉橱窗） */}
      <div className="grid grid-cols-2 gap-2.5">
        <div
          data-drop-zone="flat_button"
          onClick={() => {
            if (selected === 'air_pump' && lured && !inflated) {
              inflateWithPump();
            }
          }}
          className={`app-card rounded-2xl p-3 flex flex-col items-center justify-end min-h-[168px] gap-1.5 overflow-hidden relative transition-all ${
            introStage === 'crushed' ? 'animate-comic-shake' : ''
          } ${isAimingFlatBtn ? 'ring-2 ring-sky-400 bg-sky-50/50 cursor-pointer' : ''}`}
        >
          {!lured && introStage !== 'wait' && (
            <div className={`-mb-3 z-10 ${introStage === 'dropping' || introStage === 'crushed' ? 'animate-slam-from-sky' : ''}`}>
              <Mascot
                id="roo"
                mood={isAimingShelf ? 'happy' : 'idle'}
                emote={isAimingShelf ? 'sparkle' : emote}
                size={104}
                onPoke={() => {
                  onAction();
                  setEmote('anger');
                  setRooQuote('别戳我肚皮！duang~ 凑齐五星好评前我绝不起来！');
                }}
              />
            </div>
          )}

          {lured && !inflated && (
            <div className="text-[11px] font-bold text-slate-500 text-center mb-1 animate-pop-in leading-snug">
              {inflatingAnim
                ? '哧——噗！疯狂打气中…'
                : flatBtnMsg || '按钮被坐成漏气纸片了…'}
            </div>
          )}

          <button
            type="button"
            disabled={!lured || introStage !== 'done'}
            onClick={() => {
              onAction();
              if (!inflated) {
                if (selected === 'air_pump') {
                  inflateWithPump();
                } else {
                  sound.buzz();
                  setFlatBtnMsg('彻底坐瘪漏气了，光靠手戳弹不起来！');
                }
              } else {
                sound.fanfare();
                onWin();
              }
            }}
            className={`w-full rounded-xl font-bold whitespace-nowrap transition-all duration-300 ${
              !isButtonCrushed
                ? 'py-3 app-btn-green text-xs sm:text-sm'
                : !lured
                  ? 'h-3.5 bg-emerald-500/45 text-[8px] text-white overflow-hidden cursor-not-allowed'
                  : inflatingAnim
                    ? 'h-9 bg-emerald-400 text-xs text-white shadow-md animate-jiggle'
                    : !inflated
                      ? 'h-4 bg-emerald-400/80 text-[9px] text-white cursor-pointer shadow-xs'
                      : 'py-3 app-btn-green text-xs sm:text-sm cursor-pointer animate-jiggle'
            }`}
          >
            {!isButtonCrushed
              ? '同意退款 ¥38.80'
              : !lured
                ? '同意退款'
                : inflatingAnim
                  ? '打气膨胀中…'
                  : !inflated
                    ? '同意退款（已坐瘪）'
                    : '同意退款 →'}
          </button>
        </div>

        {/* 右侧骑手荣誉橱窗 */}
        <div
          data-drop-zone="honor_shelf"
          onClick={() => {
            if (selected === 'five_star_medal') lureRoo();
          }}
          className={`app-card rounded-2xl p-3 flex flex-col items-center justify-center min-h-[168px] gap-1.5 transition-all ${
            isAimingShelf ? 'ring-2 ring-amber-400 bg-amber-50/70 cursor-pointer' : ''
          }`}
        >
          {!lured ? (
            <>
              <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-300">
                <Award className="w-5 h-5" />
              </div>
              <div className="text-xs font-extrabold text-slate-700 whitespace-nowrap">骑手荣誉橱窗</div>
              <div className="text-[10px] text-slate-400 text-center leading-snug">
                本月五星奖章陈列位<br />（空置中）
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 animate-pop-in">
              <Mascot id="roo" mood="happy" emote="sparkle" size={102} />
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold whitespace-nowrap">
                抱着五星美滋滋
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 高仿真实手机电商「百亿补贴」插屏广告：可直接把主图里的金属便携打气筒顺出来！ */}
      {adOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-pop-in"
          onClick={() => setAdOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[366px] rounded-2xl bg-white overflow-hidden shadow-2xl border border-white/15"
          >
            {/* 拟真电商商品主图广告区 */}
            <div className="relative h-[248px] bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E1B4B] overflow-hidden flex flex-col items-center justify-center p-4 select-none">
              {/* 摄影棚柔光背景 */}
              <div
                className="absolute inset-0 opacity-60 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, rgba(56,189,248,0.28) 0%, rgba(250,204,21,0.12) 40%, transparent 72%)',
                }}
              />

              {/* 左上角真实手机广告标识 + 右上角圆形跳过倒计时 */}
              <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20">
                <span className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-xs text-[10px] text-white/80 font-medium border border-white/10">
                  广告 | 商业推广
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sound.pop();
                    setAdOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 hover:bg-black/75 text-white text-[11px] font-semibold border border-white/15 cursor-pointer"
                >
                  <span>{adCountdown > 0 ? `跳过 ${adCountdown}s` : '关闭广告'}</span>
                  <X className="w-3 h-3" />
                </button>
              </div>

              {/* 左下角百亿补贴大促角标 + 右下角销量水印 */}
              <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-gradient-to-r from-[#FF2E4D] to-[#FF6A00] text-white text-[10px] font-black shadow-xs z-20">
                百亿补贴 · 骑手专享
              </div>
              <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/45 text-white/75 text-[10px] font-medium z-20">
                已售 10万+
              </div>

              {/* 商品主视觉：精致金属渐变打气筒（点击顺走后露出逼真透明棋盘格抠空缺口！） */}
              <div className="relative z-10 flex flex-col items-center">
                {!pumpStolen ? (
                  <button
                    type="button"
                    onClick={() => {
                      onAction();
                      sound.snap();
                      setPumpStolen(true);
                      setAdToast('商品主图异常：展示中的便携打气筒已被顺走！');
                    }}
                    className="relative p-3 rounded-2xl transition-transform active:scale-90 cursor-default"
                    aria-label="广告主图里的便携打气筒"
                  >
                    <svg viewBox="0 0 120 120" className="w-36 h-36 drop-shadow-[0_14px_20px_rgba(0,0,0,0.55)]">
                      <defs>
                        <linearGradient id="pumpBody" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#F59E0B" />
                          <stop offset="38%" stopColor="#FDE047" />
                          <stop offset="72%" stopColor="#EAB308" />
                          <stop offset="100%" stopColor="#B45309" />
                        </linearGradient>
                        <linearGradient id="metalRod" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#64748B" />
                          <stop offset="45%" stopColor="#F8FAFC" />
                          <stop offset="100%" stopColor="#475569" />
                        </linearGradient>
                      </defs>
                      {/* 地面投影 */}
                      <ellipse cx="56" cy="108" rx="34" ry="5" fill="rgba(0,0,0,0.45)" />
                      {/* T型防滑握柄 */}
                      <rect x="28" y="14" width="52" height="11" rx="5.5" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
                      <rect x="33" y="17" width="42" height="2.5" rx="1.2" fill="#64748B" opacity="0.7" />
                      {/* 金属活塞杆 */}
                      <rect x="50" y="25" width="8" height="20" fill="url(#metalRod)" />
                      {/* 顶盖金属环 */}
                      <rect x="39" y="42" width="30" height="7" rx="3" fill="#334155" />
                      {/* 亮黄金属打气筒身 */}
                      <rect x="41" y="49" width="26" height="51" rx="5" fill="url(#pumpBody)" stroke="#78350F" strokeWidth="1.6" />
                      {/* 高光条纹 */}
                      <rect x="47" y="53" width="4" height="43" rx="2" fill="#FFFFFF" opacity="0.45" />
                      {/* 迷你圆形气压表盘 */}
                      <circle cx="54" cy="70" r="8" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.6" />
                      <circle cx="54" cy="70" r="5.5" fill="#FFFFFF" />
                      <path d="M54 70 L57.5 66.5" stroke="#EF4444" strokeWidth="1.6" strokeLinecap="round" />
                      {/* 黑色脚踏底座 */}
                      <rect x="26" y="99" width="56" height="8" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
                      {/* 黑色高压软管与红色气嘴 */}
                      <path d="M67 93 C88 93 96 76 92 52 C90 43 96 36 102 36" fill="none" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
                      <path d="M67 93 C88 93 96 76 92 52 C90 43 96 36 102 36" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3 4" />
                      <rect x="99" y="31" width="9" height="10" rx="2.5" fill="#EF4444" />
                    </svg>
                  </button>
                ) : (
                  <div className="w-32 h-32 rounded-2xl checkerboard-empty border-2 border-dashed border-slate-400 flex flex-col items-center justify-center gap-1 shadow-inner animate-pop-in">
                    <span className="px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold">
                      主图图层被抠空
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">打气筒已失窃</span>
                  </div>
                )}
              </div>
            </div>

            {/* 拟真电商底部商品信息与下单导流区 */}
            <div className="p-4 bg-white space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs font-extrabold text-[#FF2E4D]">券后</span>
                  <span className="text-2xl font-black text-[#FF2E4D] font-mono tabular-nums-strict">¥19.9</span>
                  <span className="text-xs text-slate-400 line-through font-mono">¥199</span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-[#FF2E4D] text-[10px] font-bold">
                  满200减180
                </span>
              </div>

              <div className="text-xs font-bold text-slate-800 leading-snug">
                【德国精工同款】外卖骑手专用高压便携打气筒 · 自行车/电动车/压扁物体通用
              </div>

              {adToast && (
                <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-600 animate-pop-in">
                  {adToast}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  onAction();
                  if (pumpStolen) {
                    sound.pop();
                    setAdOpen(false);
                  } else if (adCountdown > 0) {
                    sound.buzz();
                    setAdToast(`广告展示中（${adCountdown}s 后可关闭），请勿误点跳转商城！`);
                  } else {
                    sound.buzz();
                    setAdToast('券已领完！原价 ¥199 太贵了，咱是来退 ¥38.80 的可别花钱买～');
                  }
                }}
                className={`w-full py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition ${
                  pumpStolen
                    ? 'app-btn-green'
                    : 'bg-gradient-to-r from-[#FF4D4F] to-[#FF7A00] text-white shadow-sm'
                }`}
              >
                {pumpStolen
                  ? '带着打气筒返回 →'
                  : '跳转商城立即抢购 ›'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 第 3 关：牛来在线客服聊天室改霸王条款
 * 突破机制：协议里的“不”和“999”伪装成普通加粗文字（不发光不剧透），
 * 拖进聊天栏伪装的 🗑 清空记录图标删掉后，需从自己聊天发送的“0”或运费“¥0.00”里
 * 借一个“0”填进天数空位，改写为“予全额退款，等待 0 个工作日”！
 * ============================================================================ */
interface ChatMsg {
  id: number;
  sender: 'cow' | 'me';
  text: string;
  time: string;
  pinned?: boolean;
  hasZeroToken?: boolean;
}

export const Level3: React.FC<LevelCommonProps> = ({
  onWin,
  onAction,
  cutsceneReady = true,
  onCutsceneChange,
  onTriggerCrash,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [removedNo, setRemovedNo] = useState(false);
  const [removed999, setRemoved999] = useState(false);
  const [insertedZero, setInsertedZero] = useState(false);
  const [cowEmote, setCowEmote] = useState<EmoteType>('dots');
  const [inputVal, setInputVal] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);
  // 开场小演出：牛来“啪、啪”两声把“不”和“999”拍进判定书锁定生效！
  const [introStage, setIntroStage] = useState<'wait' | 'stamp_no' | 'stamp_999' | 'done'>('wait');
  const introPlayedRef = useRef(false);

  useEffect(() => {
    if (!cutsceneReady || introPlayedRef.current) return;
    introPlayedRef.current = true;
    let finished = false;
    onCutsceneChange?.(true);
    const t1 = window.setTimeout(() => {
      sound.stamp();
      setIntroStage('stamp_no');
    }, 280);
    const t2 = window.setTimeout(() => {
      sound.stamp();
      setIntroStage('stamp_999');
    }, 700);
    const t3 = window.setTimeout(() => {
      finished = true;
      setIntroStage('done');
      onCutsceneChange?.(false);
    }, 1180);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      if (!finished) introPlayedRef.current = false;
      onCutsceneChange?.(false);
    };
  }, [cutsceneReady, onCutsceneChange]);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 1,
      sender: 'cow',
      text: '收到，牛来已接管本单。平台判定白纸黑字，无法修改。',
      time: '00:01',
      pinned: true,
    },
    {
      id: 2,
      sender: 'cow',
      text: '注：本单免配送费（运费 ¥0.00），不计入退款争议。',
      time: '00:01',
      pinned: true,
      hasZeroToken: true,
    },
  ]);

  const allFixed = removedNo && removed999 && insertedZero;

  // 每次新增聊天消息自动平滑滚到底部，但保留全部历史消息（初始含 ¥0.00 的系统记录永不丢失！）
  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length]);

  const pushMsg = (sender: 'cow' | 'me', text: string, hasZeroToken = false) => {
    setMessages((prev) => {
      const pinned = prev.filter((m) => m.pinned);
      const rest = prev.filter((m) => !m.pinned);
      const nextRest = [
        ...rest.slice(-28),
        { id: Date.now() + Math.random(), sender, text, time: '00:01', hasZeroToken },
      ];
      return [...pinned, ...nextRest];
    });
  };

  const handleTrashDrop = (tokenId: string) => {
    onAction();
    setHoverZone(null);
    if (tokenId === 'word_no' && !removedNo) {
      sound.trash();
      setRemovedNo(true);
      setSelected(null);
      setCowEmote('sweat');
      pushMsg('cow', '喂，你怎么把判定书里的“不”字扔进清空记录了？！反正还要等 999 天。');
    } else if (tokenId === 'word_999' && !removed999) {
      sound.trash();
      setRemoved999(true);
      setSelected(null);
      setCowEmote('question');
      pushMsg('cow', '你把 999 扔了也没用，天数空着系统报错，必须填个数字进去。');
    }
  };

  const handleFillZero = () => {
    if (!removed999 || insertedZero) return;
    onAction();
    setInsertedZero(true);
    setSelected(null);
    setHoverZone(null);
    if (removedNo) {
      sound.catchSuccess();
      setCowEmote('bang');
      pushMsg('cow', '0 个工作日立刻全额退款？！牛来 CPU 烧干了！！');
      onTriggerCrash?.({
        mascot: 'cow',
        mood: 'shock',
        caption: '0 天退款指令溢出 · 牛来系统过载蓝屏！',
        style: 'glitch',
        crack: false,
        durationMs: 2500,
      });
    } else {
      sound.pop();
      setCowEmote('sweat');
      pushMsg('cow', '虽然变成了 0 个工作日……但上面还写着“不”予退款呢。');
    }
  };

  const handleSendChat = (customText?: string) => {
    const raw = (customText ?? inputVal).trim();
    if (!raw) return;
    onAction();
    sound.pop();
    pushMsg('me', raw, false);
    if (!customText) setInputVal('');

    setTimeout(() => {
      if (raw.includes('差评') || raw.includes('投诉') || raw.includes('报警')) {
        setCowEmote('sweat');
        pushMsg('cow', '收到，已帮您转接“投诉受理专线”（前方排队 9999 人）。');
      } else if (raw.includes('老板')) {
        setCowEmote('dots');
        pushMsg('cow', '收到，老板正和奶蛙一起吃您的烤串呢，暂时不便接听。');
      } else if (raw.includes('人工')) {
        setCowEmote('dots');
        pushMsg('cow', '收到，牛来就是人工，前方排队 999 人。');
      } else {
        setCowEmote('dots');
        pushMsg('cow', '收到，已记录您的诉求，系统仍按上方判定书执行。');
      }
    }, 260);
  };

  const handleTryExecute = () => {
    onAction();
    if (allFixed) {
      sound.fanfare();
      onWin();
      return;
    }
    sound.buzz();
    if (!removedNo && !removed999) {
      setCowEmote('dots');
      pushMsg('cow', '执行结果：按判定书“不予退款”，驳回。');
    } else if (removed999 && !insertedZero) {
      setCowEmote('question');
      pushMsg('cow', '系统报错：等待天数不能为空！必须填一个数字才能执行。');
    } else if (!removedNo) {
      setCowEmote('sweat');
      pushMsg('cow', '执行结果：虽然 0 天处理，但还是“不”予退款哦。');
    } else {
      setCowEmote('dots');
      pushMsg('cow', '已批准退款，但需等待 999 个工作日（约 4 年后到账）。');
    }
  };

  return (
    <div className="space-y-2.5">
      {/* 置顶《售后判定书》：开场牛来啪啪盖入“不”和“999”，平时伪装成普通文字 */}
      <div className={`app-card rounded-2xl p-3 space-y-2 ${introStage === 'stamp_999' ? 'animate-comic-shake' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
            <span>置顶 · 平台售后判定书</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
            {introStage === 'wait' ? '核验生成中…' : '已盖章生效'}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 app-subsurface border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-700 leading-7 flex flex-wrap items-center">
          <span>经核实，本订单</span>
          {introStage !== 'wait' && (!removedNo ? (
            <DraggableToken
              id="word_no"
              stealth
              selectedId={selected}
              onSelect={setSelected}
              onHoverZoneChange={setHoverZone}
              onDropOnZone={(z) => {
                if (z === 'trash') handleTrashDrop('word_no');
              }}
            >
              <span
                className={`text-xs sm:text-sm font-medium text-slate-700 app-body px-0.5 ${
                  introStage === 'stamp_no' ? 'animate-stamp-drop text-rose-600 font-black' : ''
                }`}
              >
                不
              </span>
            </DraggableToken>
          ) : (
            <span className="px-1.5 py-0.5 mx-0.5 rounded bg-emerald-50 text-emerald-700 font-black text-xs">
              （已生效）
            </span>
          ))}
          <span>予全额退款，审核需等待</span>
          {introStage === 'wait' || introStage === 'stamp_no' ? (
            <span className="text-xs sm:text-sm font-medium text-emerald-600 px-1 tabular-nums-strict">0</span>
          ) : !removed999 ? (
            <DraggableToken
              id="word_999"
              stealth
              selectedId={selected}
              onSelect={setSelected}
              onHoverZoneChange={setHoverZone}
              onDropOnZone={(z) => {
                if (z === 'trash') handleTrashDrop('word_999');
              }}
            >
              <span
                className={`text-xs sm:text-sm font-medium text-slate-700 app-body px-0.5 tabular-nums-strict ${
                  introStage === 'stamp_999' ? 'animate-stamp-drop text-rose-600 font-black' : ''
                }`}
              >
                999
              </span>
            </DraggableToken>
          ) : insertedZero ? (
            <span className="px-2 py-0.5 mx-0.5 rounded bg-emerald-500 text-white font-black font-mono">0</span>
          ) : (
            <span
              data-drop-zone="zero_slot"
              onClick={() => {
                if (selected === 'token_zero') handleFillZero();
              }}
              className={`inline-flex items-center justify-center min-w-[30px] h-6 mx-1 px-2 rounded-lg border-2 border-dashed font-mono text-xs font-bold transition-all ${
                hoverZone === 'zero_slot' || selected === 'token_zero'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 cursor-pointer scale-105'
                  : 'border-slate-300 bg-white text-slate-400'
              }`}
            >
              ?
            </span>
          )}
          <span>个工作日到账。</span>
        </div>

        <button
          type="button"
          onClick={handleTryExecute}
          className={`w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap cursor-pointer transition ${
            allFixed
              ? 'app-btn-green animate-pop-in'
              : 'bg-slate-900 hover:bg-slate-800 text-white'
          }`}
        >
          {allFixed ? '0 天立刻退款！下一步 →' : '按当前判定书执行退款'}
        </button>
      </div>

      {/* 高仿在线客服聊天室（牛来主审） */}
      <div className="app-card rounded-2xl p-3 space-y-2">
        <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
          <Mascot
            id="cow"
            mood={allFixed ? 'shock' : 'idle'}
            emote={cowEmote}
            size={54}
            onPoke={() => {
              onAction();
              setCowEmote('dots');
              pushMsg('cow', '收到，请勿戳击牛来。');
            }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900 app-heading truncate">专属人工客服 · 牛来</span>
              <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">工单 #CS8848</span>
            </div>
            <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>当前在线 · 极速复读服务中</span>
            </div>
          </div>
        </div>

        {/* 聊天记录区：保留完整记录可上下滚动，初始“运费 ¥0.00”永不消失绝不卡关 */}
        <div ref={chatScrollRef} className="space-y-2 max-h-[136px] overflow-y-auto pr-1">
          <div className="text-center text-[10px] text-slate-400 font-mono py-0.5">今天 00:01</div>
          {messages.map((m) => (
            <div key={m.id} className={`flex items-end gap-1.5 ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              {m.sender === 'cow' && (
                <div className="w-6 h-6 rounded-full bg-amber-50 border border-amber-200/80 overflow-hidden flex items-center justify-center shrink-0">
                  <img src="./assets/cow_idle.webp" alt="" className="w-5 h-5 object-contain" draggable={false} />
                </div>
              )}
              <div
                className={`max-w-[80%] px-2.5 py-1.5 rounded-2xl text-xs font-medium leading-relaxed ${
                  m.sender === 'me'
                    ? 'bg-[#FFD000] text-slate-900 rounded-br-sm shadow-2xs'
                    : 'bg-slate-100 app-subsurface text-slate-700 rounded-bl-sm'
                }`}
              >
                {m.hasZeroToken && removed999 && !insertedZero ? (() => {
                  const idx = m.text.search(/[0零]/);
                  if (idx === -1) return m.text;
                  const before = m.text.slice(0, idx);
                  const after = m.text.slice(idx + 1);
                  return (
                    <span className="inline">
                      {before && <span>{before}</span>}
                      <DraggableToken
                        id="token_zero"
                        stealth
                        selectedId={selected}
                        onSelect={setSelected}
                        onHoverZoneChange={setHoverZone}
                        onDropOnZone={(z) => {
                          if (z === 'zero_slot') handleFillZero();
                        }}
                      >
                        <span className="text-xs font-medium leading-relaxed">
                          0
                        </span>
                      </DraggableToken>
                      {after && <span>{after}</span>}
                    </span>
                  );
                })() : (
                  m.text
                )}
              </div>
              <span className="text-[9px] text-slate-300 font-mono shrink-0">{m.time}</span>
            </div>
          ))}
        </div>

        {/* 快捷回复胶囊 */}
        <div className="flex flex-wrap gap-1.5">
          {['我要全额退款', '转真人工', '999 天太久了'].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleSendChat(q)}
              className="px-2.5 py-1 rounded-full bg-slate-50 hover:bg-amber-50 border border-slate-200 text-[11px] font-semibold text-slate-600 whitespace-nowrap cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* 底部聊天输入栏：最左侧 🗑 伪装成普通“清空记录”图标，实为垃圾桶！ */}
        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            data-drop-zone="trash"
            title="清空聊天记录"
            onClick={() => {
              if (selected === 'word_no' || selected === 'word_999') {
                handleTrashDrop(selected);
              } else {
                onAction();
                sound.pop();
                pushMsg('cow', '系统规定：纠纷处理期间聊天证据不可清空。');
              }
            }}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
              hoverZone === 'trash'
                ? 'bg-rose-500 text-white border-rose-500 scale-110 animate-trash-wobble'
                : selected === 'word_no' || selected === 'word_999'
                  ? 'bg-rose-50 text-rose-600 border-rose-300 ring-2 ring-rose-200'
                  : 'bg-slate-50 text-slate-400 border-slate-200 hover:text-slate-600'
            }`}
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <input
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendChat();
            }}
            placeholder="发消息给牛来客服…"
            maxLength={30}
            className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-amber-400"
          />

          <button
            type="button"
            onClick={() => handleSendChat()}
            className="p-2.5 rounded-xl app-btn-primary cursor-pointer shrink-0"
            aria-label="发送"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
