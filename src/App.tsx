import React, { useEffect, useState } from 'react';
import {
  AppView,
  EmoteType,
  EndingType,
  GameProgress,
  MascotId,
  MascotMood,
  PrankPayload,
  TOTAL_LEVELS,
} from './types';
import { Mascot, CaptureBall } from './components/Mascots';
import { WhosThatOverlay } from './components/WhosThatOverlay';
import { IntroComic } from './components/IntroComic';
import { CrashFX, CrashPayload } from './components/CrashFX';
import { Level1, Level2, Level3 } from './levels/Level1To3';
import { Level4Slider, Level6Erase } from './levels/LevelNew';
import { Level4 as Level5Night, Level5 as Level7Popup, Level6 as Level8Final } from './levels/Level4To6';
import { ReceiptEnding } from './components/ReceiptEnding';
import { PrankWorkshop } from './components/PrankWorkshop';
import { PrankChallenge } from './components/PrankChallenge';
import { getPrankFromUrl } from './utils/shareCodec';
import { sound } from './utils/sound';
import { startAssetPreload } from './utils/preload';
import {
  Volume2,
  VolumeX,
  Lightbulb,
  Moon,
  Sun,
  RotateCcw,
  Share2,
  BookOpen,
  Wifi,
  Signal,
  ChevronRight,
} from 'lucide-react';

const SAVE_KEY = 'let_me_refund_save_v3';
const MUTE_KEY = 'let_me_refund_muted_v1';

/** 外卖售后真实流程步骤标题（零剧透，沉浸拟真） */
const LEVEL_STEP_LABELS: Record<number, string> = {
  1: '退款进度审核',
  2: '骑手协商确认',
  3: '客服判定复核',
  4: '账号安全核验',
  5: '骑手配送举证',
  6: '买家空袋举证',
  7: '极速退款通道',
  8: '深夜终审放行',
};

/** 两级渐进提示：第 1 级只给方向，第 2 级给完整解法，防卡关不剧透 */
const LEVEL_HINTS: Record<number, { nudge: string; answer: string }> = {
  1: {
    nudge: '看看「订单商品明细」里还藏着什么没吃完的东西？另外，奶蛙吐出来的碎片记得亲手装回进度条哦。',
    answer: '① 点开「订单商品明细」把【黄桃罐头】拖给奶蛙；② 把奶蛙吐出来的【+1%】拖到上方 99% 进度条上补满 100%。',
  },
  2: {
    nudge: '横幅左侧那颗金色角标星星可以抠下来补满五星；肥嘟嘟走后按钮被坐瘪了，点开横幅里的赞助广告看看有什么能打气的东西？',
    answer: '① 把营销横幅左侧角标的金色星星拖到骑手第 5 颗灰星上凑满 5.0；② 把掉出的五星奖章拖进右侧「骑手荣誉橱窗」引走肥嘟嘟；③ 点击横幅「去看看」打开 3 秒广告，把里面的【便携打气筒】顺出来，拖到压扁的按钮上吹鼓复原再点同意！',
  },
  3: {
    nudge: '置顶判定书里的关键字其实可以抠下来扔进左下角清空记录图标！缺的那个数字“0”，能不能从聊天记录里借一个？',
    answer: '① 把判定书里的【不】和【999】分别拖进聊天栏最左边的 🗑 图标；② 从牛来初始消息“运费 ¥0.00”里（往上滑可查看）抠出【0】填进天数空位，再点执行。',
  },
  4: {
    nudge: '拼图块被肥嘟嘟死死挡在中间过不去……既然拼图过不去，右边那个「目标缺口」本身能挪过来吗？',
    answer: '① 按住拼图右侧的半透明【目标缺口】把它拖到肥嘟嘟左边（手机端也可点一下缺口再点肥嘟嘟左侧空位）；② 再向右拉动底部滑块卡入缺口即可通过。',
  },
  5: {
    nudge: '拍摄时间明明是深夜 23:59:12，照片怎么是大白天？抬头看看 App 顶栏右上角有什么能把天变黑的开关。',
    answer: '点 App 顶栏右上角的 🌙 夜间模式图标切到黑夜，强光退去后把露馅的翘角假太阳贴纸往外扯掉（或手机连点两下撕下）。',
  },
  6: {
    nudge: '下方修图工具栏里有个「智能消除」笔刷！不仅假烤串能擦掉，点提交后冲进镜头里挡住画面的“路人”其实也能……',
    answer: '① 选中下方【智能消除】工具，用手指/鼠标涂抹照片里的烤串图露出空盒并点【提交举证照片】；② 等牛来冲进画面挡镜头后，再次切回【智能消除】把牛来本人也涂抹擦掉，再点提交。',
  },
  7: {
    nudge: '右上角 × 和“残忍放弃”全都是障眼法！如果这张弹窗本身遮住了后面的东西呢？',
    answer: '直接按住弹窗空白处往旁边拖开，点击弹窗背后藏着的红色【强制关闭流氓广告】按钮即可过关。',
  },
  8: {
    nudge: '3 件道具分别藏在审批单底下的 3 个折叠栏目里（考勤栏里的赞助广告好像能顺走展示样品？）；全部签字后，先别急着点确认退款，看看按钮下面那行极小的灰字！',
    answer: '① 展开赠品栏拿黄桃罐头给奶蛙；展开评价栏点满 5 星拿奖章给肥嘟嘟；展开考勤栏点开 5 秒赞助广告，直接把广告画面里的下班打卡机顺出来拖给牛来；② 点开按钮下方《极速退款服务补充协议》滑到底部第 6 条，取消默认勾选才能真正退钱（不取消则触发收服三幻神隐藏结局）。',
  },
};

/** 首页三幻神点戳反馈（严守零剧透红线：只做性格调侃，绝不提关卡谜底） */
const TITLE_POKE_QUOTES: Record<MascotId, { mood: MascotMood; emote: EmoteType; text: string }> = {
  frog: { mood: 'laugh', emote: 'burp', text: '奶蛙：“嗝~ 半夜戳一只吃饱了的圆团子，可是要负全责的哦！”' },
  roo: { mood: 'shock', emote: 'anger', text: '肥嘟嘟：“别乱戳！头盔戳歪了这单照样不退！”' },
  cow: { mood: 'shock', emote: 'dots', text: '牛来：“收到，您戳了牛来一下，已记录工单。”' },
};

const DEFAULT_PROGRESS = (): GameProgress => ({
  level: 1,
  maxLevel: 1,
  caught: [],
  seenIntroQuiz: [],
  startedAt: Date.now(),
  interactions: 0,
  hintsUsed: 0,
});

export const App: React.FC = () => {
  const [friendPrank, setFriendPrank] = useState<PrankPayload | null>(() => getPrankFromUrl());
  const [view, setView] = useState<AppView>(() => (getPrankFromUrl() ? 'friend_challenge' : 'title'));
  const [progress, setProgress] = useState<GameProgress>(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GameProgress;
        if (parsed && typeof parsed.level === 'number' && parsed.level >= 1 && parsed.level <= TOTAL_LEVELS) {
          return { ...parsed, maxLevel: Math.max(parsed.maxLevel ?? parsed.level, parsed.level) };
        }
      }
    } catch {
      /* ignore */
    }
    return DEFAULT_PROGRESS();
  });

  // 上班摸鱼友好：静音偏好持久化，避免刷新后突然发声
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(MUTE_KEY) === '1';
      sound.muted = saved;
      return saved;
    } catch {
      return false;
    }
  });

  const [nightMode, setNightMode] = useState(false);
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [clockTapTick, setClockTapTick] = useState(0);
  const [justCaught, setJustCaught] = useState<MascotId | null>(null);
  const [introQuizMascot, setIntroQuizMascot] = useState<MascotId | null>(null);
  const [titlePoked, setTitlePoked] = useState<MascotId | null>(null);
  const [previewFromWorkshop, setPreviewFromWorkshop] = useState(false);
  const [workshopDraft, setWorkshopDraft] = useState<PrankPayload | null>(null);
  const [cutsceneLocked, setCutsceneLocked] = useState(false);
  const [crashEvent, setCrashEvent] = useState<CrashPayload | null>(null);
  const crashTimerRef = React.useRef<number | null>(null);

  const triggerCrash = React.useCallback((payload: Omit<CrashPayload, 'id'>) => {
    if (crashTimerRef.current) window.clearTimeout(crashTimerRef.current);
    const dur = payload.durationMs ?? (payload.crack ? 2700 : 2500);
    if (payload.crack) {
      sound.crash();
    } else if (payload.style === 'glitch') {
      sound.buzz();
    } else {
      sound.stamp();
      sound.boing(0.88);
    }
    setCutsceneLocked(true);
    setCrashEvent({ ...payload, id: Date.now() + Math.random() });
    crashTimerRef.current = window.setTimeout(() => {
      setCrashEvent(null);
      setCutsceneLocked(false);
      crashTimerRef.current = null;
    }, dur);
  }, []);

  // 首屏挂载后按空闲分批预加载后续漫画与关卡 WebP 图片
  useEffect(() => {
    startAssetPreload();
  }, []);

  // 自动保存本地进度
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch {
      /* ignore */
    }
  }, [progress]);

  // 同步静音偏好
  useEffect(() => {
    sound.muted = muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [muted]);

  // 监听 URL hash 变化（支持好友整活链直达）
  useEffect(() => {
    const onHash = () => {
      const p = getPrankFromUrl();
      if (p) {
        setFriendPrank(p);
        setPreviewFromWorkshop(false);
        setView('friend_challenge');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // 第 1/2/3 关首次登场触发宝可梦“猜猜我是谁！”剪影彩蛋
  useEffect(() => {
    if (view !== 'playing') return;
    const debutMap: Record<number, MascotId> = { 1: 'frog', 2: 'roo', 3: 'cow' };
    const m = debutMap[progress.level];
    if (m && !progress.seenIntroQuiz.includes(m)) {
      setIntroQuizMascot(m);
    }
  }, [view, progress.level, progress.seenIntroQuiz]);

  const recordAction = () => {
    setProgress((p) => ({ ...p, interactions: p.interactions + 1 }));
  };

  const unlockMascot = (id: MascotId) => {
    setProgress((p) => {
      if (p.caught.includes(id)) return p;
      return { ...p, caught: [...p.caught, id] };
    });
    setJustCaught(id);
    setTimeout(() => setJustCaught(null), 900);
  };

  const handleAdvanceLevel = (nextLevel: number, caughtId?: MascotId) => {
    if (caughtId) unlockMascot(caughtId);
    setHintStep(0);
    setCutsceneLocked(false);
    if (nextLevel !== 5) setNightMode(false);
    setProgress((p) => ({
      ...p,
      level: nextLevel,
      maxLevel: Math.max(p.maxLevel ?? p.level, nextLevel),
    }));
  };

  const handleJumpLevel = (targetLevel: number) => {
    if (cutsceneLocked) return;
    const maxUnlocked = progress.maxLevel ?? progress.level;
    if (targetLevel > maxUnlocked || targetLevel === progress.level) return;
    sound.pop();
    setHintStep(0);
    setCutsceneLocked(false);
    if (targetLevel !== 5) setNightMode(false);
    setProgress((p) => ({ ...p, level: targetLevel }));
  };

  const handleFinishEnding = (ending: EndingType) => {
    setNightMode(false);
    setHintStep(0);
    setProgress((p) => ({
      ...p,
      maxLevel: TOTAL_LEVELS,
      caught: ['frog', 'roo', 'cow'],
      ending,
      finishedAt: Date.now(),
    }));
    setView('ending');
  };

  const handleRestartAll = () => {
    sound.pop();
    setNightMode(false);
    setHintStep(0);
    setProgress(DEFAULT_PROGRESS());
    setView('playing');
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.muted = next;
    if (!next) sound.pop();
  };

  const toggleHint = () => {
    sound.pop();
    if (hintStep === 0) {
      setProgress((p) => ({ ...p, hintsUsed: p.hintsUsed + 1 }));
      setHintStep(1);
    } else {
      setHintStep(0);
    }
  };

  const curHint = LEVEL_HINTS[progress.level];
  const maxUnlocked = progress.maxLevel ?? progress.level;
  const hasProgress =
    progress.level > 1 ||
    progress.caught.length > 0 ||
    progress.seenIntroQuiz.length > 0 ||
    Boolean(progress.ending);
  const cutsceneReady = view === 'playing' && !introQuizMascot;

  return (
    <div className="min-h-dvh sm:py-3 sm:px-4 bg-[#F5F6F8] sm:bg-[radial-gradient(ellipse_at_top,_#1e293b_0%,_#0f172a_55%,_#090d16_100%)] flex items-start justify-center">
      {/* 宝可梦“猜猜我是谁！”首次登场剪影弹窗 */}
      {introQuizMascot && (
        <WhosThatOverlay
          mascotId={introQuizMascot}
          onClose={() => {
            const doneId = introQuizMascot;
            setIntroQuizMascot(null);
            setProgress((p) =>
              p.seenIntroQuiz.includes(doneId)
                ? p
                : { ...p, seenIntroQuiz: [...p.seenIntroQuiz, doneId] }
            );
          }}
        />
      )}

      {/* 桌面端居中拟真手机画框 · 手机端全屏无缝贴合（一屏高度内完整展示，无需频繁上下滑） */}
      <div
        className={`relative w-full sm:max-w-[440px] min-h-dvh sm:min-h-[min(740px,calc(100dvh-24px))] sm:rounded-[34px] sm:shadow-[0_28px_80px_rgba(0,0,0,0.55)] sm:ring-1 sm:ring-white/15 sm:border-[5px] sm:border-slate-900 overflow-x-clip flex flex-col transition-colors duration-500 ${
          nightMode ? 'night-mode bg-[#111318] text-slate-100' : 'bg-[#F5F6F8] text-slate-900'
        } ${crashEvent ? 'animate-screen-quake' : ''}`}
      >
        {/* 全屏三幻神撞碎屏幕雷霆演出覆层 */}
        <CrashFX event={crashEvent} />
        {/* 拟真手机顶部状态栏（00:01 可点） */}
        <div
          className={`px-4 pt-1.5 pb-0.5 flex items-center justify-between text-[11px] font-bold select-none transition-colors ${
            nightMode
              ? 'bg-[#1d2433] text-slate-300'
              : view === 'playing'
                ? 'bg-[#FFD000] text-slate-900'
                : 'bg-white text-slate-800'
          }`}
        >
          <button
            type="button"
            disabled={cutsceneLocked}
            onClick={() => {
              if (view === 'playing' && !cutsceneLocked) {
                setClockTapTick((t) => t + 1);
              }
            }}
            className="font-mono tabular-nums-strict tracking-tight cursor-pointer hover:opacity-75 transition-opacity disabled:cursor-default"
            title="当前时间 00:01"
          >
            00:01
          </button>
          <div className="hidden sm:block w-20 h-4 rounded-full bg-slate-900/90" />
          <div className="flex items-center gap-1.5">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <span className="px-1.5 py-0.2 rounded-sm bg-rose-500 text-white text-[10px] font-mono font-black leading-4">
              11%
            </span>
          </div>
        </div>

        {/* 高仿外卖 App 顶栏 */}
        <header
          className={`sticky top-0 z-30 transition-colors backdrop-blur-md ${
            nightMode
              ? 'bg-[#1d2433]/95 border-b border-white/10'
              : view === 'playing'
                ? 'bg-[#FFD000]/95'
                : 'bg-white/95 border-b border-slate-100'
          }`}
        >
          <div className="px-3.5 py-1.5 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={cutsceneLocked}
              onClick={() => {
                if (cutsceneLocked) return;
                sound.pop();
                setView('title');
                setNightMode(false);
              }}
              className="flex items-center gap-2 text-left cursor-pointer group disabled:cursor-default min-w-0"
            >
              <span
                className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shadow-xs group-active:scale-95 transition shrink-0 ${
                  view === 'playing' && !nightMode
                    ? 'bg-slate-900 text-[#FFD000]'
                    : 'bg-gradient-to-b from-[#FFD426] to-[#FFC300] text-slate-900'
                }`}
              >
                退
              </span>
              <div className="min-w-0">
                <div className={`text-sm font-black leading-none truncate ${nightMode ? 'text-white' : 'text-slate-900'}`}>
                  别拦我退款
                </div>
                <div
                  className={`text-[10px] font-medium mt-0.5 truncate ${
                    nightMode ? 'text-slate-400' : view === 'playing' ? 'text-slate-800/75' : 'text-slate-400'
                  }`}
                >
                  深夜外卖维权中心
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              {view === 'playing' && (
                <>
                  <button
                    type="button"
                    disabled={cutsceneLocked}
                    onClick={() => {
                      if (cutsceneLocked) return;
                      sound.toggle();
                      setNightMode((n) => !n);
                    }}
                    className={`p-1.5 rounded-xl border cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0 ${
                      nightMode
                        ? 'bg-amber-400 text-slate-900 border-amber-300'
                        : 'bg-white/85 text-slate-800 border-slate-900/10 hover:bg-white'
                    }`}
                    aria-label="切换深夜模式"
                    title="切换深夜模式"
                  >
                    {nightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    disabled={cutsceneLocked}
                    onClick={toggleHint}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed ${
                      hintStep > 0
                        ? 'bg-slate-900 text-amber-300 border-slate-900'
                        : nightMode
                          ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                          : 'bg-white/85 text-slate-800 border-slate-900/10 hover:bg-white'
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    <span>提示</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={toggleMute}
                className={`p-1.5 rounded-xl border cursor-pointer transition shrink-0 ${
                  nightMode
                    ? 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                    : view === 'playing'
                      ? 'bg-white/85 text-slate-800 border-slate-900/10 hover:bg-white'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                aria-label={muted ? '取消静音' : '静音'}
                title={muted ? '已静音（点击开启音效）' : '静音'}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* 游玩态专属：标志性外卖亮黄头图渐隐带 + 极简原生步骤进度条 */}
        {view === 'playing' && (
          <div className="waimai-hero-band px-3.5 pt-1 pb-2.5 transition-colors duration-500">
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <div
                  className={`text-[10px] font-semibold font-mono truncate ${
                    nightMode ? 'text-slate-400' : 'text-slate-800/70'
                  }`}
                >
                  深夜炭火烧烤铺 · 202612158848
                </div>
                <div className={`text-base font-black tracking-tight mt-0.5 truncate ${nightMode ? 'text-white' : 'text-slate-900'}`}>
                  {LEVEL_STEP_LABELS[progress.level] || '退款维权中'}
                </div>
              </div>
              <div className={`text-right shrink-0 tabular-nums-strict leading-none ${nightMode ? 'text-amber-300' : 'text-slate-900'}`}>
                <span className="text-[11px] font-extrabold mr-0.5">¥</span>
                <span className="text-xl font-black tracking-tight">38</span>
                <span className="text-[11px] font-extrabold">.80</span>
              </div>
            </div>

            {/* 隐形极简进度条（可点击回跳已解锁关卡） + 三幻神迷你指示灯 */}
            <div className="mt-2 flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-0.5 shrink-0" role="navigation" aria-label="关卡进度">
                {Array.from({ length: TOTAL_LEVELS }, (_, idx) => {
                  const lv = idx + 1;
                  const active = lv === progress.level;
                  const unlocked = lv <= maxUnlocked;
                  return (
                    <button
                      key={lv}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => handleJumpLevel(lv)}
                      title={unlocked ? `第 ${lv} 关：${LEVEL_STEP_LABELS[lv]}` : `第 ${lv} 关（未解锁）`}
                      className={`h-1.5 rounded-full transition-all ${
                        active
                          ? nightMode
                            ? 'w-4 bg-amber-400'
                            : 'w-4 bg-slate-900'
                          : unlocked
                            ? nightMode
                              ? 'w-2 bg-amber-400/45 hover:bg-amber-300 cursor-pointer'
                              : 'w-2 bg-slate-900/35 hover:bg-slate-900/70 cursor-pointer'
                            : nightMode
                              ? 'w-1.5 bg-white/15 cursor-default'
                              : 'w-1.5 bg-slate-900/15 cursor-default'
                      }`}
                    />
                  );
                })}
                <span
                  className={`ml-1 text-[10px] font-bold font-mono tabular-nums-strict ${
                    nightMode ? 'text-slate-400' : 'text-slate-800/75'
                  }`}
                >
                  {progress.level}/{TOTAL_LEVELS}
                </span>
              </div>

              <div className="flex items-center gap-1 justify-end shrink-0">
                <CaptureBall caught={progress.caught.includes('frog')} label="奶蛙" justCaught={justCaught === 'frog'} />
                <CaptureBall caught={progress.caught.includes('roo')} label="肥嘟嘟" justCaught={justCaught === 'roo'} />
                <CaptureBall caught={progress.caught.includes('cow')} label="牛来" justCaught={justCaught === 'cow'} />
              </div>
            </div>
          </div>
        )}

        {/* 主内容区 */}
        <main className={`flex-1 px-3 pb-4 ${view === 'playing' ? '-mt-1' : 'py-3'}`}>
          {/* ================= 首页标题画面（彻底零剧透，单屏全显） ================= */}
          {view === 'title' && (
            <div className="space-y-3 animate-pop-in">
              <div className="app-card rounded-3xl p-4 text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 text-[11px] font-bold">
                  <span>10 分钟无惊吓 · 纯搞笑脑洞外卖解谜</span>
                </div>

                <div className="space-y-1">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                    别拦我退款！
                  </h1>
                  <p className="text-xs font-bold text-amber-600">
                    外卖退款，但全是黄东西
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed pt-0.5">
                    深夜 00:01，点了份 ¥38.80 的宵夜，拆开袋子却空空如也。
                    本想在软件里顺手退个钱，结果这个售后页面里赖着三只不太对劲的
                    <span className="font-bold text-slate-800">「黄色不明生物」</span>……
                  </p>
                </div>

                {/* 三幻神齐聚主视觉（可戳出表情差分与情绪符号） */}
                <div className="pt-2 pb-2 px-2 rounded-2xl bg-gradient-to-b from-amber-50/90 via-yellow-50/70 to-white border border-amber-200/60 space-y-1.5">
                  <div className="flex items-end justify-center gap-1">
                    {(['frog', 'roo', 'cow'] as const).map((id) => {
                      const poked = titlePoked === id;
                      const label = id === 'frog' ? '奶蛙' : id === 'roo' ? '肥嘟嘟' : '牛来';
                      return (
                        <div key={id} className="flex flex-col items-center">
                          <Mascot
                            id={id}
                            mood={poked ? TITLE_POKE_QUOTES[id].mood : 'idle'}
                            emote={poked ? TITLE_POKE_QUOTES[id].emote : null}
                            size={id === 'roo' ? 96 : 86}
                            onPoke={() => setTitlePoked(id)}
                          />
                          <span className="text-[11px] font-extrabold text-slate-700 mt-0.5">{label}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-[11px] font-semibold text-amber-800/90 min-h-[18px] px-1">
                    {titlePoked ? TITLE_POKE_QUOTES[titlePoked].text : '（点戳三只黄色家伙试试看～）'}
                  </div>
                </div>

                {/* 主按钮区 */}
                <div className="space-y-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      sound.fanfare();
                      if (progress.ending) {
                        setProgress(DEFAULT_PROGRESS());
                        setView('intro_comic');
                      } else if (progress.level === 1 && progress.seenIntroQuiz.length === 0) {
                        setView('intro_comic');
                      } else {
                        setView('playing');
                      }
                    }}
                    className="w-full py-3 rounded-2xl app-btn-primary font-black text-sm sm:text-base whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1"
                  >
                    <span>
                      {progress.level > 1 && !progress.ending
                        ? `继续维权（第 ${progress.level} / ${TOTAL_LEVELS} 关）`
                        : '马上开始退款维权'}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>

                  <div className={`grid gap-2 ${hasProgress ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    <button
                      type="button"
                      onClick={() => {
                        sound.pop();
                        setView('intro_comic');
                      }}
                      className="py-2 px-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1 transition"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>前情漫画</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sound.pop();
                        setView('workshop');
                      }}
                      className="py-2 px-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1 transition"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>坑友工坊</span>
                    </button>
                    {hasProgress && (
                      <button
                        type="button"
                        onClick={handleRestartAll}
                        className="py-2 px-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                        <span>重玩</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  电脑拖拽 &amp; 手机点选双支持 · 卡关点右上角提示
                </p>
              </div>
            </div>
          )}

          {/* ================= 4 格开场 3D 小漫画 ================= */}
          {view === 'intro_comic' && (
            <IntroComic
              onComplete={() => {
                setView('playing');
              }}
            />
          )}

          {/* ================= 8 关主线游玩区 ================= */}
          {view === 'playing' && (
            <div className="space-y-3">
              {/* 两级渐进提示小纸条 */}
              {hintStep > 0 && curHint && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2 animate-pop-in shadow-xs">
                  <div className="flex items-start gap-2 font-bold">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">
                      {hintStep === 1 ? `思路点拨：${curHint.nudge}` : `完整解法：${curHint.answer}`}
                    </span>
                  </div>
                  {hintStep === 1 && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          sound.pop();
                          setHintStep(2);
                        }}
                        className="text-[11px] font-bold text-amber-700 underline hover:text-amber-900 cursor-pointer"
                      >
                        还是卡住了？查看完整解法 →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 当前关卡（1..8）：演出锁定期间禁止交互 */}
              <div className={cutsceneLocked ? 'pointer-events-none select-none' : ''}>
                {progress.level === 1 && (
                  <Level1
                    onWin={() => handleAdvanceLevel(2, 'frog')}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
                {progress.level === 2 && (
                  <Level2
                    onWin={() => handleAdvanceLevel(3, 'roo')}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
                {progress.level === 3 && (
                  <Level3
                    onWin={() => handleAdvanceLevel(4, 'cow')}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
                {progress.level === 4 && (
                  <Level4Slider
                    onWin={() => handleAdvanceLevel(5)}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
                {progress.level === 5 && (
                  <Level5Night
                    onWin={() => handleAdvanceLevel(6)}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
                {progress.level === 6 && (
                  <Level6Erase
                    onWin={() => handleAdvanceLevel(7)}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
                {progress.level === 7 && (
                  <Level7Popup
                    onWin={() => handleAdvanceLevel(8)}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
                {progress.level === 8 && (
                  <Level8Final
                    onFinishEnding={handleFinishEnding}
                    onAction={recordAction}
                    nightMode={nightMode}
                    onToggleNight={() => setNightMode((n) => !n)}
                    clockTapTick={clockTapTick}
                    cutsceneReady={cutsceneReady}
                    onCutsceneChange={setCutsceneLocked}
                    onTriggerCrash={triggerCrash}
                  />
                )}
              </div>
            </div>
          )}

          {/* ================= 双结局热敏小票 ================= */}
          {view === 'ending' && (
            <ReceiptEnding
              ending={progress.ending || 'refund_win'}
              progress={progress}
              onOpenWorkshop={() => setView('workshop')}
              onReplayFinal={() => {
                setProgress((p) => ({ ...p, level: TOTAL_LEVELS, ending: undefined }));
                setView('playing');
              }}
              onRestartAll={handleRestartAll}
            />
          )}

          {/* ================= 坑友工坊 ================= */}
          {view === 'workshop' && (
            <PrankWorkshop
              initialPayload={workshopDraft}
              onBack={() => setView(progress.ending ? 'ending' : 'title')}
              onPreview={(payload) => {
                setWorkshopDraft(payload);
                setFriendPrank(payload);
                setPreviewFromWorkshop(true);
                setView('friend_challenge');
              }}
            />
          )}

          {/* ================= 好友专属链接挑战 ================= */}
          {view === 'friend_challenge' && friendPrank && (
            <PrankChallenge
              payload={friendPrank}
              onBackToWorkshop={
                previewFromWorkshop
                  ? () => {
                      setPreviewFromWorkshop(false);
                      setView('workshop');
                    }
                  : undefined
              }
              onPlayMainGame={() => {
                window.history.replaceState(null, '', window.location.pathname);
                setFriendPrank(null);
                setPreviewFromWorkshop(false);
                setProgress(DEFAULT_PROGRESS());
                setView('intro_comic');
              }}
              onMakeOwnPrank={() => {
                window.history.replaceState(null, '', window.location.pathname);
                setPreviewFromWorkshop(false);
                setView('workshop');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
