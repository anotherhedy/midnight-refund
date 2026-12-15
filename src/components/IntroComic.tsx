import React, { useEffect, useState } from 'react';
import { sound } from '../utils/sound';
import { ChevronRight, FastForward } from 'lucide-react';

interface IntroComicProps {
  onComplete: () => void;
}

interface ComicPanel {
  img: string;
  timeTag: string;
  sfx: string;
  sfxPos: string;
  sfxColor: string;
  caption: string;
  shake?: boolean;
  soundType: 'pop' | 'toggle' | 'chomp' | 'fanfare';
}

const PANELS: ComicPanel[] = [
  {
    img: './assets/comic1.webp',
    timeTag: '23:55 · 深夜摸鱼结束',
    sfx: '咕噜噜…',
    sfxPos: 'top-3 right-3',
    sfxColor: 'bg-amber-400 text-slate-900',
    caption: '熬夜加完班饿到眼冒金星，你抱着手机满脑子都是烤串、辣面和赠品黄桃罐头，果断下单 ¥38.80 豪华宵夜！（完全没注意桌边小奶蛙正暗中观察……）',
    soundType: 'pop',
  },
  {
    img: './assets/comic2.webp',
    timeTag: '23:59 · 门铃响了',
    sfx: '叮咚！目移 →',
    sfxPos: 'top-3 right-3',
    sfxColor: 'bg-yellow-300 text-slate-900',
    caption: '外卖居然四分钟就到了！推开门只见一个亮黄纸袋，一只戴头盔的肥嘟嘟黄袋鼠正心虚斜眼瞄你、光速开溜……',
    soundType: 'toggle',
  },
  {
    img: './assets/comic3.webp',
    timeTag: '00:00 · 拆袋瞬间',
    sfx: '嗝——！！',
    sfxPos: 'top-3 left-3',
    sfxColor: 'bg-rose-500 text-white',
    caption: '拆开纸袋当场傻眼：烤串和面被炫得一干二净，袋子里赫然钻出一只亮黄奶蛙正举着空碗冲你打饱嗝！',
    shake: true,
    soundType: 'chomp',
  },
  {
    img: './assets/comic4.webp',
    timeTag: '00:01 · 退钱战争打响',
    sfx: '休想退款！！',
    sfxPos: 'top-3 right-3',
    sfxColor: 'bg-amber-400 text-slate-900',
    caption: '气得立刻点开「申请全额退款」——手机屏瞬间金光炸裂，三只黄色抽象神兽一起钻出来把按钮拦死了！',
    shake: true,
    soundType: 'fanfare',
  },
];

export const IntroComic: React.FC<IntroComicProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const current = PANELS[step];
  const isLast = step === PANELS.length - 1;

  useEffect(() => {
    PANELS.forEach((p) => {
      const img = new Image();
      img.src = p.img;
    });
  }, []);

  useEffect(() => {
    if (current.soundType === 'pop') sound.pop();
    else if (current.soundType === 'toggle') sound.toggle();
    else if (current.soundType === 'chomp') sound.chomp();
    else sound.fanfare();
  }, [step, current.soundType]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (isLast) onComplete();
        else setStep((s) => s + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLast, onComplete]);

  const handleNext = () => {
    if (isLast) {
      sound.stamp();
      onComplete();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <div className="space-y-2.5 animate-pop-in">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">
          前情小漫画 · {step + 1} / {PANELS.length}
        </span>
        <button
          type="button"
          onClick={() => {
            sound.pop();
            onComplete();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-slate-600 hover:text-slate-900 text-xs font-semibold whitespace-nowrap border border-slate-200 cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5 shrink-0" />
          <span>跳过</span>
        </button>
      </div>

      <div
        key={step}
        onClick={handleNext}
        className={`app-card rounded-3xl overflow-hidden cursor-pointer select-none ${
          current.shake ? 'animate-comic-shake' : 'animate-pop-in'
        }`}
      >
        <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
          <img
            src={current.img}
            alt={current.timeTag}
            className="w-full h-full object-cover animate-ken-burns"
          />
          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-slate-950/75 backdrop-blur-xs text-amber-300 text-[10px] font-mono font-bold">
            {current.timeTag}
          </div>
          <div
            className={`absolute ${current.sfxPos} px-2.5 py-0.5 rounded-full text-xs font-black shadow-lg -rotate-3 animate-emote-pop ${current.sfxColor}`}
          >
            {current.sfx}
          </div>
        </div>

        <div className="p-3.5 space-y-2.5">
          <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed min-h-[2.6rem]">
            {current.caption}
          </p>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              {PANELS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`第 ${idx + 1} 格`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === step ? 'w-6 bg-amber-400' : idx < step ? 'w-2 bg-emerald-400' : 'w-2 bg-slate-200'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className={`px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap cursor-pointer inline-flex items-center gap-1 shrink-0 ${
                isLast ? 'app-btn-green' : 'app-btn-primary'
              }`}
            >
              <span>{isLast ? '忍不了了！申请退款' : '下一格'}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* 底部 4 格缩略条 */}
      <div className="grid grid-cols-4 gap-2">
        {PANELS.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setStep(idx)}
            className={`relative aspect-video rounded-xl overflow-hidden border-2 transition cursor-pointer ${
              idx === step
                ? 'border-amber-400 shadow-sm scale-[1.02]'
                : idx < step
                  ? 'border-transparent opacity-80 hover:opacity-100'
                  : 'border-transparent opacity-35 grayscale'
            }`}
          >
            <img src={p.img} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};
