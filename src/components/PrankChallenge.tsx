import React, { useMemo, useState } from 'react';
import { EmoteType, MascotId, MascotMood, PrankPayload } from '../types';
import { Mascot } from './Mascots';
import { sound } from '../utils/sound';
import { Sparkles, Share2, PlayCircle, CheckCircle2, Stamp, ArrowLeft } from 'lucide-react';

interface PrankChallengeProps {
  payload: PrankPayload;
  onPlayMainGame: () => void;
  onMakeOwnPrank: () => void;
  /** 从坑友工坊点击“预览”进入时提供返回按钮 */
  onBackToWorkshop?: () => void;
}

function formatNowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export const PrankChallenge: React.FC<PrankChallengeProps> = ({
  payload,
  onPlayMainGame,
  onMakeOwnPrank,
  onBackToWorkshop,
}) => {
  // 模板 1：点不掉的请客确认单（0=初始, 1=肥嘟嘟撞歪, 2=奶蛙咬掉一半, 3=牛来全改成同意）
  const [rejectStage, setRejectStage] = useState<0 | 1 | 2 | 3>(0);
  const [signedTime, setSignedTime] = useState<string | null>(null);

  // 模板 2：三幻神默契考
  const [wrongCount, setWrongCount] = useState(0);
  const [quizCleared, setQuizCleared] = useState(false);

  // 稳定打乱默契考选项
  const quizOptions = useMemo(() => {
    if (payload.t !== 'friend_quiz') return [];
    const seed = (payload.q.length + payload.right.length) % 3;
    const raw = [payload.right, payload.wrong1, payload.wrong2];
    if (seed === 0) return [raw[1], raw[0], raw[2]];
    if (seed === 1) return [raw[2], raw[1], raw[0]];
    return [raw[0], raw[2], raw[1]];
  }, [payload]);

  const handleRejectClick = () => {
    if (rejectStage === 0) {
      sound.boing();
      setRejectStage(1);
    } else if (rejectStage === 1) {
      sound.chomp();
      setRejectStage(2);
    } else if (rejectStage === 2) {
      sound.buzz();
      setRejectStage(3);
    } else {
      handleAgreeClick();
    }
  };

  const handleAgreeClick = () => {
    sound.stamp();
    setTimeout(() => sound.fanfare(), 160);
    setSignedTime(formatNowStamp());
  };

  // 计算模板 1 当前出场的幻神与情绪
  const forceActor: { id: MascotId; mood: MascotMood; emote: EmoteType | null; line: string } =
    rejectStage === 0
      ? {
          id: 'roo',
          mood: 'idle',
          emote: 'sparkle',
          line: `「${payload.from}」派我加急送来这份确认单，请立刻表态！`,
        }
      : rejectStage === 1
        ? {
            id: 'roo',
            mood: 'shock',
            emote: 'anger',
            line: '喂！你胆子真是肥嘟嘟的！拒绝按钮我一屁股给你撞歪！',
          }
        : rejectStage === 2
          ? {
              id: 'frog',
              mood: 'eat',
              emote: 'burp',
              line: '啊呜！拒绝按钮真脆，我替你咬掉一半啦——嗝！',
            }
          : {
              id: 'cow',
              mood: 'idle',
              emote: 'dots',
              line: '收到，牛来已为您驳回拒绝申请。现在两个按钮都是同意。',
            };

  // 计算模板 2 当前出场的幻神与情绪
  const quizActor: { id: MascotId; mood: MascotMood; emote: EmoteType | null; line: string } =
    wrongCount === 0
      ? {
          id: 'cow',
          mood: 'idle',
          emote: 'question',
          line: `收到，牛来客服正在核实您与「${payload.from}」的友谊含金量，请作答：`,
        }
      : wrongCount % 3 === 1
        ? {
            id: 'frog',
            mood: 'laugh',
            emote: 'question',
            line: '噗哈哈哈答错了！你俩真是好朋友吗？再选一次！',
          }
        : wrongCount % 3 === 2
          ? {
              id: 'roo',
              mood: 'shock',
              emote: 'anger',
              line: '这都能选错？！肥嘟嘟都要看不下去了，快选对的！',
            }
          : {
              id: 'cow',
              mood: 'idle',
              emote: 'dots',
              line: '收到，您已连续答错，正在重新为您排队审核友谊（第 999 位）。',
            };

  const isDone = (payload.t === 'force_agree' && Boolean(signedTime)) || (payload.t === 'friend_quiz' && quizCleared);

  return (
    <div className="space-y-4 animate-pop-in">
      {/* 从坑友工坊预览进入时显示顶部返回栏 */}
      {onBackToWorkshop && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-slate-900 text-white shadow-xs">
          <button
            type="button"
            onClick={() => {
              sound.pop();
              onBackToWorkshop();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 hover:text-amber-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回坑友工坊</span>
          </button>
          <span className="text-[11px] font-semibold text-slate-300">朋友视角预览中</span>
        </div>
      )}

      {/* ==================== 模板 1：点不掉的请客确认单 ==================== */}
      {payload.t === 'force_agree' && !signedTime && (
        <div className="app-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
              来自「{payload.from}」的加急确认单
            </span>
            <span className="text-[11px] font-mono text-rose-500 font-bold">待签收</span>
          </div>

          {/* 破壁出场的幻神 */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70">
            <Mascot id={forceActor.id} mood={forceActor.mood} emote={forceActor.emote} size={94} talking />
            <div className="flex-1 bg-white rounded-2xl rounded-tl-sm p-3 border border-slate-100 shadow-xs text-xs font-bold text-slate-800 leading-relaxed">
              {forceActor.line}
            </div>
          </div>

          {/* 契约正文 */}
          <div className="rounded-2xl bg-[#FFFDF9] border border-dashed border-amber-300 p-4 text-center space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-400">本人郑重承诺：</div>
            <div className="text-lg font-black text-slate-900 leading-snug break-words">
              “{payload.promise}”
            </div>
          </div>

          {/* 双按钮演出区 */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAgreeClick}
              className={`py-3.5 px-4 rounded-2xl app-btn-primary font-black text-sm cursor-pointer transition-all ${
                rejectStage === 0
                  ? 'flex-1'
                  : rejectStage === 1
                    ? 'flex-[1.35]'
                    : rejectStage === 2
                      ? 'flex-[2.2] text-base'
                      : 'flex-1'
              }`}
            >
              爽快同意！
            </button>

            <button
              type="button"
              onClick={handleRejectClick}
              className={`rounded-2xl font-bold cursor-pointer transition-all duration-300 ${
                rejectStage === 0
                  ? 'flex-1 py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm'
                  : rejectStage === 1
                    ? 'w-28 py-3 px-2 bg-slate-100 text-slate-500 text-xs rotate-6 translate-y-1 border border-rose-200'
                    : rejectStage === 2
                      ? 'w-16 py-2 px-1.5 bg-rose-50 text-rose-400 text-[10px] -rotate-12 border border-dashed border-rose-300'
                      : 'flex-1 py-3.5 px-4 app-btn-green font-black text-sm animate-pop-in'
              }`}
            >
              {rejectStage === 0
                ? '残忍拒绝'
                : rejectStage === 1
                  ? '歪掉的拒绝'
                  : rejectStage === 2
                    ? '拒…?'
                    : '也爽快同意！'}
            </button>
          </div>
        </div>
      )}

      {/* ==================== 模板 1 完成：带时间戳《已同意契约小票》 ==================== */}
      {payload.t === 'force_agree' && signedTime && (
        <div className="space-y-4 animate-receipt">
          <div className="relative drop-shadow-[0_12px_26px_rgba(15,23,42,0.10)]">
            <div className="bg-[#FFFDF9] rounded-t-3xl border-x border-t border-slate-200/80 px-5 pt-6 pb-6 space-y-4 relative overflow-hidden">
              {/* 红色契约盖章 */}
              <div className="absolute top-4 right-4 rotate-12 border-2 border-rose-500/80 text-rose-500 rounded-xl px-2.5 py-1 text-[11px] font-black inline-flex items-center gap-1 opacity-90">
                <Stamp className="w-3.5 h-3.5" />
                <span>已签收 · 不可反悔</span>
              </div>

              <div className="space-y-1 pb-3 border-b border-dashed border-slate-300">
                <div className="text-[11px] font-bold text-emerald-600 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>电子契约生效回执</span>
                </div>
                <h2 className="text-lg font-black text-slate-900">契约已成立！快截图保存！</h2>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-center space-y-1">
                <div className="text-[11px] font-semibold text-amber-700">承诺内容</div>
                <div className="text-base font-black text-slate-900">“{payload.promise}”</div>
              </div>

              <div className="flex justify-center gap-2 py-1">
                <Mascot id="frog" mood="laugh" emote="sparkle" size={72} />
                <Mascot id="roo" mood="happy" size={72} />
                <Mascot id="cow" mood="idle" emote="dots" size={72} />
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900 text-amber-200 text-xs font-bold leading-relaxed text-center">
                {payload.from} 留给你的话：“{payload.msg}”
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>签署时间</span>
                  <span className="text-slate-600 font-bold">{signedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span>公证神兽</span>
                  <span>奶蛙 / 肥嘟嘟 / 牛来</span>
                </div>
              </div>
            </div>
            <div className="h-3.5 w-full receipt-edge-bottom" />
          </div>
        </div>
      )}

      {/* ==================== 模板 2：三幻神默契审问 ==================== */}
      {payload.t === 'friend_quiz' && !quizCleared && (
        <div className="app-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
              来自「{payload.from}」的默契审问
            </span>
            <span className="text-[11px] font-bold text-slate-400">三幻神监考</span>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70">
            <Mascot id={quizActor.id} mood={quizActor.mood} emote={quizActor.emote} size={92} talking />
            <div className="flex-1 bg-white rounded-2xl rounded-tl-sm p-3 border border-slate-100 shadow-xs text-xs font-bold text-slate-800 leading-relaxed">
              {quizActor.line}
            </div>
          </div>

          <div className="text-base font-black text-slate-900 leading-snug">{payload.q}</div>

          <div className="space-y-2">
            {quizOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (opt === payload.right) {
                    sound.fanfare();
                    setQuizCleared(true);
                  } else {
                    sound.buzz();
                    setWrongCount((c) => c + 1);
                  }
                }}
                className="w-full py-3 px-4 rounded-2xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-slate-800 text-sm font-bold text-left transition cursor-pointer active:scale-[0.985]"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ==================== 模板 2 完成：解锁好友寄语 ==================== */}
      {payload.t === 'friend_quiz' && quizCleared && (
        <div className="app-card rounded-3xl p-5 space-y-4 text-center animate-pop-in">
          <div className="flex justify-center gap-2">
            <Mascot id="frog" mood="laugh" emote="sparkle" size={76} />
            <Mascot id="roo" mood="happy" size={76} />
            <Mascot id="cow" mood="idle" emote="sparkle" size={76} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>默契审核通过！解锁「{payload.from}」的隐藏寄语</span>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-base font-black text-slate-900">
            “{payload.msg}”
          </div>
        </div>
      )}

      {/* ==================== 破关/签署后强导流 CTA ==================== */}
      {isDone && (
        <div className="grid grid-cols-1 gap-2.5 animate-pop-in">
          <button
            type="button"
            onClick={() => {
              sound.fanfare();
              onPlayMainGame();
            }}
            className="w-full py-3.5 px-4 rounded-2xl app-btn-primary font-black text-sm cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <PlayCircle className="w-4 h-4" />
            <span>我也去玩《别拦我退钱！》完整 6 关 →</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.pop();
              onMakeOwnPrank();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-extrabold text-sm cursor-pointer inline-flex items-center justify-center gap-2 transition"
          >
            <Share2 className="w-4 h-4" />
            <span>反坑回去（10 秒做一张回敬 TA）</span>
          </button>
        </div>
      )}

      <p className="text-center text-[11px] text-slate-400 px-2">
        本整活单由你的好友通过纯前端链接自定义生成，不存储任何隐私数据
      </p>
    </div>
  );
};
