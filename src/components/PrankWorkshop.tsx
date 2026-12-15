import React, { useState } from 'react';
import { PrankPayload, PrankTemplateType } from '../types';
import { buildPrankUrl } from '../utils/shareCodec';
import { Mascot } from './Mascots';
import { sound } from '../utils/sound';
import { ArrowLeft, Copy, Check, Play, Link2, Eye, Sparkles } from 'lucide-react';

interface PrankWorkshopProps {
  onBack: () => void;
  onPreview: (payload: PrankPayload) => void;
  /** 从预览返回工坊时恢复上次编辑的草稿 */
  initialPayload?: PrankPayload | null;
}

const PROMISE_PRESETS = [
  '今天下班请我喝一杯奶茶',
  '这周末请我吃一顿火锅',
  '承认我是全宇宙最聪明的人',
  '半夜请我吃一顿深夜烧烤',
];

export const PrankWorkshop: React.FC<PrankWorkshopProps> = ({
  onBack,
  onPreview,
  initialPayload,
}) => {
  const [tpl, setTpl] = useState<PrankTemplateType>(initialPayload?.t ?? 'force_agree');
  const [from, setFrom] = useState(initialPayload?.from ?? '你的好朋友');

  // 模板 1：点不掉的请客确认单（3 秒秒懂）
  const [promise, setPromise] = useState(
    initialPayload?.t === 'force_agree' ? initialPayload.promise : '今天下班请我喝一杯奶茶'
  );
  const [agreeMsg, setAgreeMsg] = useState(
    initialPayload?.t === 'force_agree' ? initialPayload.msg : '哈哈哈哈已截图留证，不许反悔哦！'
  );

  // 模板 2：三幻神默契审问
  const [quizQ, setQuizQ] = useState(
    initialPayload?.t === 'friend_quiz' ? initialPayload.q : '如果我半夜发消息喊你吃宵夜，你会？'
  );
  const [quizRight, setQuizRight] = useState(
    initialPayload?.t === 'friend_quiz' ? initialPayload.right : '秒回并自带黄桃罐头'
  );
  const [quizWrong1, setQuizWrong1] = useState(
    initialPayload?.t === 'friend_quiz' ? initialPayload.wrong1 : '已读不回假装睡着'
  );
  const [quizWrong2, setQuizWrong2] = useState(
    initialPayload?.t === 'friend_quiz' ? initialPayload.wrong2 : '劝我多喝热水早点睡'
  );
  const [quizMsg, setQuizMsg] = useState(
    initialPayload?.t === 'friend_quiz' ? initialPayload.msg : '审核通过！三幻神认证你是五星级铁哥们！'
  );

  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const buildCurrentPayload = (): PrankPayload => {
    const sender = from.trim().slice(0, 16) || '你的好朋友';
    if (tpl === 'force_agree') {
      return {
        t: 'force_agree',
        from: sender,
        promise: promise.trim().slice(0, 36) || '今天请我喝一杯奶茶',
        msg: agreeMsg.trim().slice(0, 80) || '已截图留证，不许反悔哦！',
      };
    }
    return {
      t: 'friend_quiz',
      from: sender,
      q: quizQ.trim().slice(0, 50) || '我们是什么关系？',
      right: quizRight.trim().slice(0, 24) || '天下第一铁哥们',
      wrong1: quizWrong1.trim().slice(0, 24) || '塑料网友',
      wrong2: quizWrong2.trim().slice(0, 24) || '外卖骑手与顾客',
      msg: quizMsg.trim().slice(0, 80) || '三幻神审核通过！',
    };
  };

  const handleGenerate = () => {
    sound.fanfare();
    const url = buildPrankUrl(buildCurrentPayload());
    setGeneratedUrl(url);
    setCopied(false);
  };

  const handleCopy = () => {
    if (!generatedUrl) return;
    sound.pop();
    navigator.clipboard
      ?.writeText(generatedUrl)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      })
      .catch(() => {});
  };

  const previewSender = from.trim() || '你的好朋友';
  const previewPromise = promise.trim() || '今天请我喝一杯奶茶';

  return (
    <div className="space-y-3.5 animate-pop-in">
      {/* 顶栏返回 */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            sound.pop();
            onBack();
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回</span>
        </button>
        <span className="text-[11px] font-semibold text-slate-400">纯前端生成 · 永久有效</span>
      </div>

      {/* 主表单卡片 */}
      <div className="app-card rounded-3xl p-4 space-y-4">
        <div>
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold mb-1.5">
            <Sparkles className="w-3 h-3" />
            <span>坑友工坊</span>
          </div>
          <h1 className="text-lg font-black text-slate-900">10 秒做个三幻神整活链接</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            填 2 句话直接生成链接发给微信/小红书好友，看看 TA 会怎么被三幻神拿捏～
          </p>
        </div>

        {/* 2 套傻瓜模板切换 */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              sound.pop();
              setTpl('force_agree');
              setGeneratedUrl(null);
            }}
            className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-center gap-2.5 ${
              tpl === 'force_agree'
                ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
                : 'bg-slate-50/70 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Mascot id="roo" mood="happy" size={46} />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900">点不掉的请客单</div>
              <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">点拒绝就被三幻神啃掉</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.pop();
              setTpl('friend_quiz');
              setGeneratedUrl(null);
            }}
            className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-center gap-2.5 ${
              tpl === 'friend_quiz'
                ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
                : 'bg-slate-50/70 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Mascot id="cow" mood="idle" size={46} />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900">三幻神默契考</div>
              <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">答错轮流被三只吐槽</div>
            </div>
          </button>
        </div>

        {/* 署名 */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700">你的署名（朋友会看到）</label>
          <input
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setGeneratedUrl(null);
            }}
            maxLength={16}
            placeholder="例如：你的好姐妹 / 小明"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-200 transition"
          />
        </div>

        {/* 模板 1 表单 */}
        {tpl === 'force_agree' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">想让 TA 答应的事（最多 36 字）</label>
              <input
                value={promise}
                onChange={(e) => {
                  setPromise(e.target.value);
                  setGeneratedUrl(null);
                }}
                maxLength={36}
                placeholder="例如：今天下班请我喝一杯奶茶"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-200 transition"
              />
              {/* 一键爆笑预设 */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {PROMISE_PRESETS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      sound.pop();
                      setPromise(item);
                      setGeneratedUrl(null);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                      promise === item
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : 'bg-white border-slate-200 text-slate-500 hover:border-amber-300'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">TA 被迫点同意后弹出的吐槽</label>
              <input
                value={agreeMsg}
                onChange={(e) => {
                  setAgreeMsg(e.target.value);
                  setGeneratedUrl(null);
                }}
                maxLength={80}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-200 transition"
              />
            </div>
          </div>
        )}

        {/* 模板 2 表单 */}
        {tpl === 'friend_quiz' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">考题（最多 50 字）</label>
              <input
                value={quizQ}
                onChange={(e) => {
                  setQuizQ(e.target.value);
                  setGeneratedUrl(null);
                }}
                maxLength={50}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-200 transition"
              />
            </div>
            <div className="space-y-2">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-emerald-700">正确选项</label>
                <input
                  value={quizRight}
                  onChange={(e) => {
                    setQuizRight(e.target.value);
                    setGeneratedUrl(null);
                  }}
                  maxLength={24}
                  className="w-full px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-300 text-xs font-bold text-emerald-950 outline-none focus:bg-white focus:ring-2 focus:ring-emerald-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500">离谱干扰项 1</label>
                  <input
                    value={quizWrong1}
                    onChange={(e) => {
                      setQuizWrong1(e.target.value);
                      setGeneratedUrl(null);
                    }}
                    maxLength={24}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-amber-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500">离谱干扰项 2</label>
                  <input
                    value={quizWrong2}
                    onChange={(e) => {
                      setQuizWrong2(e.target.value);
                      setGeneratedUrl(null);
                    }}
                    maxLength={24}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">答对后解锁的隐藏寄语</label>
              <input
                value={quizMsg}
                onChange={(e) => {
                  setQuizMsg(e.target.value);
                  setGeneratedUrl(null);
                }}
                maxLength={80}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-200 transition"
              />
            </div>
          </div>
        )}

        {/* 实时所见即所得「朋友视角预览卡」 */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              <span>朋友点开链接后会看到的画面（实时预览）</span>
            </span>
          </div>

          {tpl === 'force_agree' ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2.5 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Mascot id="roo" mood="idle" emote="sparkle" size={56} />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold text-amber-600">
                    来自「{previewSender}」的加急确认单
                  </div>
                  <div className="text-sm font-black text-slate-900 mt-0.5 break-words">
                    “{previewPromise}”
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <div className="py-2 rounded-xl bg-amber-300 text-slate-900 text-center text-xs font-extrabold">
                  爽快同意！
                </div>
                <div className="py-2 rounded-xl bg-slate-100 text-slate-500 text-center text-xs font-bold">
                  残忍拒绝（点了会被啃）
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-3 space-y-2 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Mascot id="cow" mood="idle" emote="question" size={54} />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold text-amber-600">
                    「{previewSender}」派牛来审问你
                  </div>
                  <div className="text-xs font-black text-slate-900 mt-0.5 break-words">
                    {quizQ.trim() || '考题预览...'}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold text-slate-600">
                <div className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 truncate">
                  {quizWrong1.trim() || '选项 1'}
                </div>
                <div className="px-2 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 truncate">
                  {quizRight.trim() || '正确选项'}
                </div>
                <div className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 truncate">
                  {quizWrong2.trim() || '选项 2'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={handleGenerate}
            className="flex-1 py-3 rounded-2xl app-btn-primary font-black text-sm cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Link2 className="w-4 h-4" />
            <span>生成专属链接</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.pop();
              onPreview(buildCurrentPayload());
            }}
            className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer inline-flex items-center justify-center gap-1.5 transition"
          >
            <Play className="w-4 h-4" />
            <span>先试玩</span>
          </button>
        </div>

        {/* 已生成链接框 */}
        {generatedUrl && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2.5 animate-pop-in">
            <div className="text-xs font-extrabold text-emerald-800">
              专属链接已生成！发给好友点开立刻生效：
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-[11px] font-mono text-slate-600 break-all max-h-20 overflow-y-auto">
              {generatedUrl}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-2.5 rounded-xl app-btn-green font-extrabold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '已复制链接！快去微信/小红书发给 TA' : '一键复制专属链接'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
