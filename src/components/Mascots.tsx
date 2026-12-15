import React, { useEffect, useRef, useState } from 'react';
import { EmoteType, MascotId, MascotMood, PropId } from '../types';
import { sound } from '../utils/sound';

interface MascotProps {
  id: MascotId;
  mood?: MascotMood;
  emote?: EmoteType | null;
  size?: number;
  silhouette?: boolean;
  talking?: boolean;
  className?: string;
  onPoke?: () => void;
  bellyBadge?: string;
}

function resolveSpriteSrc(id: MascotId, mood: MascotMood): string {
  if (id === 'frog') {
    if (mood === 'eat') return './assets/frog_eat.webp';
    if (mood === 'laugh' || mood === 'happy') return './assets/frog_laugh.webp';
    return './assets/frog_idle.webp';
  }
  if (id === 'roo') {
    if (mood === 'happy' || mood === 'laugh') return './assets/roo_happy.webp';
    if (mood === 'shock') return './assets/roo_shock.webp';
    return './assets/roo_sit.webp';
  }
  // cow
  if (mood === 'shock') return './assets/cow_shock.webp';
  return './assets/cow_idle.webp';
}

const MASCOT_ALT: Record<MascotId, string> = {
  frog: '奶蛙',
  roo: '肥嘟嘟黄袋鼠',
  cow: '牛来小黄牛',
};

/** 精致矢量漫画情绪符号系统（参考《逆转裁判》《动物森友会》） */
export const EmoteFX: React.FC<{ type: EmoteType; compact?: boolean }> = ({ type, compact = false }) => {
  if (type === 'bang') {
    return (
      <div className="pointer-events-none select-none animate-emote-pop">
        <svg viewBox="0 0 48 48" className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} drop-shadow-md`}>
          <path
            d="M20 6 L28 6 L26 29 L22 29 Z"
            fill="#FF4D4F"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="38" r="4.5" fill="#FF4D4F" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M20 6 L28 6 L26 29 L22 29 Z" fill="#FF4D4F" />
          <circle cx="24" cy="38" r="4.5" fill="#FF4D4F" />
        </svg>
      </div>
    );
  }
  if (type === 'question') {
    return (
      <div className="pointer-events-none select-none animate-emote-pop">
        <svg viewBox="0 0 48 48" className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} drop-shadow-md`}>
          <text
            x="24"
            y="38"
            textAnchor="middle"
            fontSize="38"
            fontWeight="900"
            fill="#3B82F6"
            stroke="#FFFFFF"
            strokeWidth="6"
            paintOrder="stroke"
          >
            ?
          </text>
        </svg>
      </div>
    );
  }
  if (type === 'anger') {
    return (
      <div className="pointer-events-none select-none animate-emote-anger">
        <svg viewBox="0 0 48 48" className={`${compact ? 'w-6 h-6' : 'w-8 h-8'} drop-shadow-md`}>
          <g fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20 Q20 20 20 12" />
            <path d="M36 20 Q28 20 28 12" />
            <path d="M12 28 Q20 28 20 36" />
            <path d="M36 28 Q28 28 28 36" />
          </g>
          <g fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20 Q20 20 20 12" />
            <path d="M36 20 Q28 20 28 12" />
            <path d="M12 28 Q20 28 20 36" />
            <path d="M36 28 Q28 28 28 36" />
          </g>
        </svg>
      </div>
    );
  }
  if (type === 'sweat') {
    return (
      <div className="pointer-events-none select-none animate-emote-sweat">
        <svg viewBox="0 0 40 48" className={`${compact ? 'w-5 h-6' : 'w-7 h-8'} drop-shadow-md`}>
          <path
            d="M20 5 C20 5 32 22 32 31 C32 38 26.6 43 20 43 C13.4 43 8 38 8 31 C8 22 20 5 20 5 Z"
            fill="#38BDF8"
            stroke="#FFFFFF"
            strokeWidth="3.5"
          />
          <ellipse cx="15" cy="29" rx="2.5" ry="5" fill="#FFFFFF" opacity="0.8" transform="rotate(-14 15 29)" />
        </svg>
      </div>
    );
  }
  if (type === 'sparkle') {
    return (
      <div className="pointer-events-none select-none animate-emote-pop">
        <svg viewBox="0 0 56 56" className={`${compact ? 'w-7 h-7' : 'w-9 h-9'} drop-shadow-md`}>
          <path
            d="M26 6 L30 20 L44 24 L30 28 L26 42 L22 28 L8 24 L22 20 Z"
            fill="#FACC15"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M44 34 L46 40 L52 42 L46 44 L44 50 L42 44 L36 42 L42 40 Z"
            fill="#FB923C"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }
  if (type === 'burp') {
    return (
      <div
        className={`pointer-events-none select-none animate-emote-float rounded-full bg-white text-slate-800 font-black shadow-md border border-amber-200 whitespace-nowrap ${
          compact ? 'px-1.5 py-[2px] text-[10px] leading-none' : 'px-2 py-0.5 text-xs'
        }`}
      >
        嗝~
      </div>
    );
  }
  // dots
  return (
    <div
      className={`pointer-events-none select-none animate-emote-pop rounded-full bg-white/95 text-slate-500 font-black shadow-md border border-slate-200 whitespace-nowrap leading-none ${
        compact ? 'px-1.5 py-[2px] text-[9px] tracking-normal' : 'px-2 py-0.5 text-[11px] tracking-wider'
      }`}
    >
      ···
    </div>
  );
};

export const Mascot: React.FC<MascotProps> = ({
  id,
  mood = 'idle',
  emote = null,
  size = 132,
  silhouette = false,
  talking = false,
  className = '',
  onPoke,
  bellyBadge,
}) => {
  const [jiggling, setJiggling] = useState(false);
  const [popping, setPopping] = useState(false);
  const prevMoodRef = useRef<MascotMood>(mood);

  // 每次表情差分切换时自动播放弹性跃动（参考《逆转裁判》切图手感）
  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      setPopping(false);
      window.requestAnimationFrame(() => setPopping(true));
    }
  }, [mood]);

  const handleClick = () => {
    if (silhouette || !onPoke) return;
    setJiggling(false);
    window.requestAnimationFrame(() => setJiggling(true));
    sound.boing();
    onPoke();
  };

  const src = resolveSpriteSrc(id, mood);

  const animClass = silhouette
    ? ''
    : jiggling
      ? 'animate-jiggle'
      : popping
        ? 'animate-sprite-pop'
        : talking
          ? 'animate-talk-bob'
          : 'animate-breathe';

  return (
    <div
      role={onPoke ? 'button' : undefined}
      tabIndex={onPoke ? 0 : undefined}
      onClick={handleClick}
      onAnimationEnd={() => {
        setJiggling(false);
        setPopping(false);
      }}
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${
        onPoke && !silhouette ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {!silhouette && (
        <div
          aria-hidden="true"
          className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[56%] h-[9%] rounded-full bg-slate-900/12 pointer-events-none"
        />
      )}
      <img
        src={src}
        alt={MASCOT_ALT[id]}
        draggable={false}
        style={
          silhouette
            ? { filter: 'brightness(0) contrast(1.25)' }
            : undefined
        }
        className={`relative w-full h-full object-contain pointer-events-none select-none will-change-transform ${animClass}`}
      />

      {/* 奶蛙肚子上的 1% 徽章 */}
      {bellyBadge && !silhouette && (
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[22%] px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 font-black shadow-md border-2 border-white pointer-events-none animate-pulse"
          style={{ fontSize: Math.max(11, Math.round(size * 0.12)) }}
        >
          {bellyBadge}
        </div>
      )}

      {/* 右上角程序驱动的漫画情绪符号（向外偏移，避免小尺寸下遮挡面部） */}
      {emote && !silhouette && (
        <div
          className={`absolute z-20 pointer-events-none ${
            size <= 76
              ? 'top-0 right-0 translate-x-[34%] -translate-y-[24%]'
              : '-top-1 -right-1 translate-x-[20%] -translate-y-[20%]'
          }`}
        >
          <EmoteFX type={emote} compact={size <= 76} />
        </div>
      )}
    </div>
  );
};

const PROP_IMG: Record<PropId, string> = {
  peach: './assets/prop_peach.webp',
  trash: './assets/prop_trash.webp',
  star: './assets/prop_star.webp',
  clock: './assets/prop_clock.webp',
  sun_sticker: './assets/prop_sun_sticker.webp',
};

const PROP_ALT: Record<PropId, string> = {
  peach: '黄桃罐头',
  trash: '翻盖垃圾桶',
  star: '五星好评奖章',
  clock: '准点下班打卡机',
  sun_sticker: '假太阳贴纸',
};

/** 一眼认出的高清 3D 实物透明道具图 */
export const PropIcon: React.FC<{
  id: PropId;
  size?: number;
  className?: string;
}> = ({ id, size = 60, className = '' }) => (
  <img
    src={PROP_IMG[id]}
    alt={PROP_ALT[id]}
    draggable={false}
    style={{
      width: size,
      height: size,
    }}
    className={`object-contain pointer-events-none select-none shrink-0 ${className}`}
  />
);

/** 顶部精致小图鉴收容球指示灯 */
export const CaptureBall: React.FC<{
  caught: boolean;
  label: string;
  justCaught?: boolean;
}> = ({ caught, label, justCaught }) => (
  <div
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0 transition-all ${
      caught
        ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
        : 'bg-slate-200/70 text-slate-400'
    } ${justCaught ? 'animate-ball-wobble' : ''}`}
    title={caught ? `已收服：${label}` : `未解锁：${label}`}
  >
    <svg viewBox="0 0 24 24" className="w-3 h-3 shrink-0">
      <circle cx="12" cy="12" r="10" fill={caught ? '#FFC300' : '#CBD5E1'} stroke="#334155" strokeWidth="2" />
      <path d="M2 12 A10 10 0 0 0 22 12 Z" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
      <line x1="2" y1="12" x2="22" y2="12" stroke="#334155" strokeWidth="2" />
      <circle cx="12" cy="12" r="3" fill={caught ? '#EF4444' : '#94A3B8'} stroke="#334155" strokeWidth="1.6" />
    </svg>
    <span>{caught ? label : '?'}</span>
  </div>
);
