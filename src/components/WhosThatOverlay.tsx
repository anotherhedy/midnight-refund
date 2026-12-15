import React, { useMemo, useState } from 'react';
import { MascotId, MASCOT_DEX } from '../types';
import { Mascot } from './Mascots';
import { sound } from '../utils/sound';

interface WhosThatOverlayProps {
  mascotId: MascotId;
  onClose: () => void;
}

/** 宝可梦经典“猜猜我是谁！”剪影揭晓（采用真·三幻神透明底纯黑剪影） */
export const WhosThatOverlay: React.FC<WhosThatOverlayProps> = ({ mascotId, onClose }) => {
  const info = MASCOT_DEX[mascotId];
  const [revealed, setRevealed] = useState(false);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);

  const options = useMemo(() => {
    const arr = [info.name, info.fakeOptions[0], info.fakeOptions[1]];
    const shift = mascotId === 'frog' ? 1 : mascotId === 'roo' ? 2 : 0;
    return [...arr.slice(shift), ...arr.slice(0, shift)];
  }, [info, mascotId]);

  const handleChoose = (opt: string) => {
    if (revealed) return;
    if (opt === info.name) {
      sound.fanfare();
      setWrongMsg(null);
      setRevealed(true);
    } else {
      sound.buzz();
      setWrongMsg(`才不是「${opt}」呢！再仔细瞅瞅这轮廓！`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="relative w-full max-w-[390px] rounded-3xl overflow-hidden bg-white shadow-2xl animate-pop-in">
        <div className="relative h-56 overflow-hidden flex flex-col items-center justify-center whos-that-bg">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-600/20 via-transparent to-blue-950/55" />
          <div className="relative z-10 flex flex-col items-center">
            <span className="px-3 py-0.5 rounded-full text-xs font-black tracking-wider bg-amber-300 text-slate-900 mb-2 shadow">
              {revealed ? `图鉴登录 ${info.dexNo}` : '猜猜我是谁？！'}
            </span>
            <div
              onClick={() => {
                if (!revealed) {
                  sound.fanfare();
                  setRevealed(true);
                }
              }}
              className="cursor-pointer transition-transform hover:scale-105"
              title={revealed ? undefined : '点击直接揭晓'}
            >
              <Mascot
                id={mascotId}
                mood={revealed ? (mascotId === 'frog' ? 'laugh' : 'idle') : 'idle'}
                emote={revealed ? 'sparkle' : null}
                size={150}
                silhouette={!revealed}
              />
            </div>
          </div>
        </div>

        <div className="p-5 bg-white text-slate-900 space-y-3">
          {!revealed ? (
            <>
              <p className="text-center text-sm font-bold text-slate-700">
                野生的黄色不明生物拦住了你的退款单！它是——
              </p>
              <div className="space-y-2">
                {options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChoose(opt)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-amber-50 text-slate-800 font-bold text-sm border border-slate-200 hover:border-amber-300 transition cursor-pointer text-left flex items-center justify-between"
                  >
                    <span>{opt}</span>
                    <span className="text-xs text-slate-400">选它 →</span>
                  </button>
                ))}
              </div>
              {wrongMsg && (
                <p className="text-center text-xs font-bold text-rose-500 animate-pop-in">{wrongMsg}</p>
              )}
            </>
          ) : (
            <div className="space-y-3 text-center animate-pop-in">
              <div className="text-lg font-black text-slate-900">
                答对了！是【{info.name}】！
              </div>
              <div className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                {info.alias} · {info.trait}
              </div>
              <p className="text-sm text-slate-600">{info.quote}</p>
              <button
                type="button"
                onClick={() => {
                  sound.pop();
                  onClose();
                }}
                className="w-full py-3 rounded-2xl app-btn-primary font-black text-sm cursor-pointer"
              >
                迎战！把我的 38 块 8 拿回来 →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
