import React, { useState } from 'react';
import { EndingType, GameProgress, MASCOT_DEX, TOTAL_LEVELS } from '../types';
import { Mascot } from './Mascots';
import { generateSharePosterDataUrl } from '../utils/sharePoster';
import { sound } from '../utils/sound';
import { Copy, Check, RotateCcw, Share2, ExternalLink, Award, Zap, ImageDown, X, Download } from 'lucide-react';

interface ReceiptEndingProps {
  ending: EndingType;
  progress: GameProgress;
  onOpenWorkshop: () => void;
  onReplayFinal: () => void;
  onRestartAll: () => void;
}

function formatSec(ms: number): string {
  const sec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m} 分 ${s} 秒` : `${s} 秒`;
}

export const ReceiptEnding: React.FC<ReceiptEndingProps> = ({
  ending,
  progress,
  onOpenWorkshop,
  onReplayFinal,
  onRestartAll,
}) => {
  const [copied, setCopied] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterLoading, setPosterLoading] = useState(false);
  const isAdopt = ending === 'adopt_all';
  const duration = formatSec((progress.finishedAt || Date.now()) - progress.startedAt);

  const shareText = isAdopt
    ? `我在《别拦我退款》没看底部小字协议一头中招，达成爆笑结局【默认勾选收服黄色三幻神】！耗时 ${duration}，¥38.80 没退成反把奶蛙、肥嘟嘟、牛来全领养回家了！\n在线试玩：${window.location.origin}${window.location.pathname}`
    : `我在《别拦我退款》识破了藏在补充协议第 6 条的默认霸王勾选，耗时 ${duration} 怒退 ¥38.80 反杀奶蛙、肥嘟嘟和牛来！\n在线试玩：${window.location.origin}${window.location.pathname}`;

  const handleGeneratePoster = async () => {
    sound.pop();
    setPosterLoading(true);
    try {
      const url = await generateSharePosterDataUrl({
        ending,
        progress,
        durationText: duration,
        playerName,
      });
      sound.fanfare();
      setPosterUrl(url);
    } catch {
      sound.buzz();
    } finally {
      setPosterLoading(false);
    }
  };

  const handleDownloadPoster = () => {
    if (!posterUrl) return;
    sound.pop();
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = isAdopt ? '别拦我退款-三幻神领养战绩.png' : '别拦我退款-维权战神战绩.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopy = () => {
    sound.pop();
    navigator.clipboard
      ?.writeText(shareText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <div className="space-y-3 py-0.5 animate-receipt">
      {/* 精致现代热敏纸回执单 */}
      <div className="relative drop-shadow-[0_12px_28px_rgba(15,23,42,0.10)]">
        <div className="bg-[#FFFDF9] text-slate-900 rounded-t-3xl border-x border-t border-slate-200/80 px-4 pt-4 pb-4">
          {/* 顶部徽章与标题 */}
          <div className="text-center space-y-1.5 pb-3 border-b border-dashed border-slate-300">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                isAdopt
                  ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                  : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>{isAdopt ? '隐藏结局 · 大师级收服回执' : '标准结局 · 维权成功回执单'}</span>
            </div>

            <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900">
              {isAdopt ? '中招啦！你收服了「黄色三幻神」！' : '避坑成功！全额退款 ¥38.80 已到账！'}
            </h1>
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 leading-relaxed">
              {isAdopt
                ? '没点开底部那行 10px 浅灰《补充协议》就急着点确认吧？第 6 条默认帮你勾了放弃退款改为领养三幻神——今晚开始你家冰箱归它们管了！'
                : '不仅一路拆台反杀三幻神，连藏在《补充协议》最底部的默认霸王勾选都被你火眼金睛取消掉了！真·维权战神！'}
            </p>
          </div>

          {/* 三幻神齐聚展示 */}
          <div className="py-3 border-b border-dashed border-slate-300">
            <div className="grid grid-cols-3 gap-2 text-center">
              {(
                [
                  { id: 'frog' as const, mood: isAdopt ? ('laugh' as const) : ('idle' as const), emote: 'sparkle' as const },
                  { id: 'roo' as const, mood: isAdopt ? ('happy' as const) : ('idle' as const), emote: 'sparkle' as const },
                  { id: 'cow' as const, mood: 'idle' as const, emote: isAdopt ? ('sparkle' as const) : ('dots' as const) },
                ] as const
              ).map((item) => {
                const info = MASCOT_DEX[item.id];
                return (
                  <div
                    key={item.id}
                    className="p-1.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex flex-col items-center"
                  >
                    <Mascot id={item.id} mood={item.mood} emote={item.emote} size={62} />
                    <span className="text-[10px] font-bold text-amber-600 mt-0.5">{info.dexNo}</span>
                    <span className="text-xs font-extrabold text-slate-800">{info.name}</span>
                  </div>
                );
              })}
            </div>
            <p className="text-center text-[11px] font-semibold text-amber-700 mt-2 leading-snug">
              {isAdopt
                ? `想真正拿回 ¥38.80？回第 ${TOTAL_LEVELS} 关点开按钮下方的浅灰《补充协议》，滑到底部取消第 6 条默认勾选！`
                : `三幻神图鉴已全亮（3/3）！回第 ${TOTAL_LEVELS} 关不取消默认勾选直接点退款，可触发爆笑领养结局～`}
            </p>
          </div>

          {/* 战绩明细 */}
          <div className="pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">通关耗时</span>
              <span className="font-bold text-slate-800 font-mono">{duration}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">拆台/互动次数</span>
              <span className="font-bold text-slate-800 font-mono">{progress.interactions} 次</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">查看小纸条提示</span>
              <span className="font-bold text-slate-800 font-mono">{progress.hintsUsed} 次</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">获得称号</span>
              <span className="font-extrabold text-amber-600">
                {isAdopt ? '三幻神驯兽大师' : '深夜售后反杀王'}
              </span>
            </div>
          </div>

          {/* 底部条码风 */}
          <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>LET-ME-REFUND · 00:01</span>
            <span>NO. 202612158848</span>
          </div>
        </div>
        {/* 锯齿底边 */}
        <div className="h-3.5 w-full receipt-edge-bottom" />
      </div>

      {/* 一键生成高清战绩分享图 */}
      <div className="app-card rounded-3xl p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-black text-slate-900">生成你的专属结案战绩海报</div>
          <span className="text-[10px] font-bold text-amber-600 whitespace-nowrap shrink-0">高清 PNG</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={14}
            placeholder="你的署名（选填）"
            className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:bg-white focus:border-amber-400"
          />
          <button
            type="button"
            disabled={posterLoading}
            onClick={handleGeneratePoster}
            className="px-3.5 py-2 rounded-xl app-btn-primary text-xs font-black whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
          >
            <ImageDown className="w-4 h-4 shrink-0" />
            <span>{posterLoading ? '生成中…' : '生成战绩图'}</span>
          </button>
        </div>
      </div>

      {/* 裂变入口：坑友工坊 */}
      <div className="rounded-3xl p-3.5 bg-gradient-to-br from-amber-300 via-amber-200 to-yellow-100 border border-amber-300/80 shadow-sm space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </span>
          <div className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
            被三幻神折腾完了？10 秒做张「点不掉的请客单」去坑朋友！
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sound.fanfare();
            onOpenWorkshop();
          }}
          className="w-full py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-amber-300 font-extrabold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
        >
          <Share2 className="w-4 h-4 shrink-0" />
          <span>去「坑友工坊」做整活链接 →</span>
        </button>
      </div>

      {/* 次级操作 */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="app-card py-2.5 px-2.5 rounded-2xl text-slate-800 hover:bg-slate-50 text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 transition"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-500 shrink-0" /> : <Copy className="w-4 h-4 text-slate-500 shrink-0" />}
          <span>{copied ? '已复制战绩' : '复制晒图战绩'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sound.pop();
            onReplayFinal();
          }}
          className="app-card py-2.5 px-2.5 rounded-2xl text-slate-800 hover:bg-slate-50 text-xs font-bold whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 transition"
        >
          <RotateCcw className="w-4 h-4 text-slate-500 shrink-0" />
          <span>看另一结局</span>
        </button>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 pt-1">
        <button
          type="button"
          onClick={onRestartAll}
          className="hover:text-slate-700 underline cursor-pointer"
        >
          清空进度重玩
        </button>
        <a
          href="https://gameorganize.hedyyy.cn/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-slate-700 underline"
        >
          <span>逛更多网页解谜</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* 高清战绩分享图预览与保存弹窗 */}
      {posterUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-pop-in"
          onClick={() => setPosterUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-3xl bg-white overflow-hidden shadow-2xl flex flex-col max-h-[90dvh]"
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-800">专属战绩分享图已生成</span>
              <button
                type="button"
                onClick={() => setPosterUrl(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="关闭预览"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-slate-900 overflow-y-auto flex justify-center">
              <img
                src={posterUrl}
                alt="别拦我退款战绩分享图"
                className="w-full max-w-[320px] h-auto rounded-2xl shadow-xl"
              />
            </div>
            <div className="p-3.5 bg-white border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={handleDownloadPoster}
                className="w-full py-3 rounded-2xl app-btn-green font-black text-sm cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>保存高清 PNG 图片</span>
              </button>
              <p className="text-[11px] text-center text-slate-400">
                手机微信/小红书内可直接长按上方图片保存相册并转发
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
