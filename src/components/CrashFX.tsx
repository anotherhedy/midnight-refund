import React from 'react';
import { MascotId, MascotMood } from '../types';
import { Mascot } from './Mascots';

export interface CrashPayload {
  id: number;
  mascot: MascotId | 'trio';
  mood?: MascotMood;
  caption: string;
  /**
   * - smash: 唯一真实手机钢化膜碎屏（含慢速定格滑落，留足反应时间）
   * - charge: 无碎屏的漫画速度线横冲直撞冲锋
   * - glitch: 客服系统 CPU 烧干过载蓝/故障屏
   */
  style?: 'smash' | 'charge' | 'glitch';
  /** 是否显示真实手机钢化膜碎屏（全游戏仅第 7 关开启） */
  crack?: boolean;
  /** 自定义持续时长（毫秒） */
  durationMs?: number;
}

interface CrashFXProps {
  event: CrashPayload | null;
}

/**
 * 全屏差异化喜剧演出覆层：
 * 1) 真实钢化膜碎屏（密集撞击白点 + 双层光学折射锯齿主裂纹 + 玻璃碎片多边形反光面，持续 2.1s 留足反应时间）
 * 2) 无碎屏横冲直撞冲锋（漫画速度线）
 * 3) 系统过载蓝屏故障（牛来 CPU 烧干专属）
 */
export const CrashFX: React.FC<CrashFXProps> = ({ event }) => {
  if (!event) return null;

  const isCrack = Boolean(event.crack);
  const style = event.style || (isCrack ? 'smash' : 'charge');

  // === 模式 3：牛来 CPU 过载系统故障蓝屏 ===
  if (style === 'glitch') {
    return (
      <div
        key={event.id}
        className="absolute inset-0 z-50 overflow-hidden pointer-events-auto flex flex-col items-center justify-center p-6 select-none bg-[#0B3B8C]/92 backdrop-blur-[2px] text-white"
        aria-live="polite"
      >
        <div className="w-full max-w-[320px] space-y-4 animate-glitch-flicker text-left font-mono">
          <div className="text-4xl font-black tracking-tight">:(</div>
          <div className="text-xs leading-relaxed text-sky-100">
            NIULAI_SERVICE_EXCEPTION (0x00000999)
            <br />
            检测到非法 0 工作日全额退款指令，客服牛来 CPU 温度 128℃，正在强制重启…
          </div>
          <div className="flex items-center justify-center py-2">
            <Mascot id="cow" mood="shock" emote="bang" size={146} />
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white/15 border border-white/25 text-center text-xs font-sans font-extrabold text-amber-300">
            {event.caption}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      key={event.id}
      className="absolute inset-0 z-50 overflow-hidden pointer-events-auto flex flex-col items-center justify-center select-none"
      aria-live="polite"
    >
      {/* 暗化背景层（碎屏时更通透，方便看清玻璃裂纹细节） */}
      <div className={`absolute inset-0 ${isCrack ? 'bg-slate-950/18' : 'bg-slate-950/28 backdrop-blur-[1px]'}`} />

      {/* 冲锋速度线（仅 charge 模式或无碎屏庆祝） */}
      {!isCrack && <div className="absolute -inset-16 crash-speedlines pointer-events-none" />}

      {/* 以假乱真的手机钢化膜碎屏矢量层（密集碎白撞击芯 + 光学双折射折线 + 碎片亮面反光） */}
      {isCrack && (
        <svg
          viewBox="0 0 400 780"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none animate-crack-pop"
        >
          <defs>
            <radialGradient id="impactCore" cx="50%" cy="44%" r="16%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="28%" stopColor="#E0F2FE" stopOpacity="0.55" />
              <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="shardGlintA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="shardGlintB" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* 碎片角度偏移产生的真实玻璃反光多边形面 */}
          <polygon points="205,342 152,258 214,228" fill="url(#shardGlintA)" />
          <polygon points="205,342 292,286 322,368" fill="url(#shardGlintB)" />
          <polygon points="205,342 118,412 178,468" fill="url(#shardGlintA)" />
          <polygon points="205,342 268,452 344,492 318,370" fill="url(#shardGlintB)" />
          <polygon points="152,258 76,178 134,126 214,228" fill="url(#shardGlintB)" />
          <polygon points="214,228 286,120 364,196 292,286" fill="url(#shardGlintA)" />

          {/* 撞击中心碎白玻璃应力光晕 */}
          <circle cx="205" cy="342" r="78" fill="url(#impactCore)" />

          {/* 层 1：深色折射暗阴影裂纹（偏移 1.2px 制造玻璃厚度与真实折射） */}
          <g
            transform="translate(1.2, 1.2)"
            stroke="rgba(15, 23, 42, 0.62)"
            strokeWidth="2.1"
            fill="none"
            strokeLinejoin="miter"
            strokeLinecap="round"
          >
            {/* 14 条带折角的放射主裂纹 */}
            <path d="M205 342 L176 295 L152 258 L112 214 L76 178 L22 118 L0 86" />
            <path d="M205 342 L198 284 L214 228 L204 162 L236 86 L252 0" />
            <path d="M205 342 L242 298 L292 286 L340 242 L364 196 L400 148" />
            <path d="M205 342 L262 338 L322 368 L368 362 L400 388" />
            <path d="M205 342 L246 392 L268 452 L318 524 L344 598 L384 712 L400 780" />
            <path d="M205 342 L196 408 L178 468 L188 548 L156 648 L138 780" />
            <path d="M205 342 L154 378 L118 412 L68 474 L24 522 L0 562" />
            <path d="M205 342 L144 334 L88 312 L34 326 L0 314" />
            <path d="M205 342 L162 292 L134 126 L112 32 L106 0" />
            <path d="M205 342 L248 272 L286 120 L328 24 L346 0" />
            <path d="M205 342 L274 376 L344 492 L400 546" />
            <path d="M205 342 L148 432 L88 576 L46 692 L18 780" />
            {/* 二级分叉细裂纹 */}
            <path d="M152 258 L92 268 L18 248" strokeWidth="1.3" />
            <path d="M292 286 L348 314 L400 302" strokeWidth="1.3" />
            <path d="M268 452 L224 512 L248 618" strokeWidth="1.3" />
            <path d="M118 412 L62 396 L0 416" strokeWidth="1.3" />
            {/* 不规则蛛网同心环 */}
            <path d="M176 295 L198 284 L242 298 L262 338 L246 392 L196 408 L154 378 L144 334 Z" strokeWidth="1.5" />
            <path d="M152 258 L214 228 L292 286 L322 368 L268 452 L178 468 L118 412 L88 312 Z" strokeWidth="1.2" />
            <path d="M112 214 L204 162 L286 120 M340 242 L368 362 L344 492 M188 548 L88 576 L68 474" strokeWidth="0.95" opacity="0.75" />
          </g>

          {/* 层 2：极锐利纯白高光玻璃边缘 */}
          <g
            stroke="rgba(255, 255, 255, 0.94)"
            strokeWidth="1.35"
            fill="none"
            strokeLinejoin="miter"
            strokeLinecap="round"
          >
            <path d="M205 342 L176 295 L152 258 L112 214 L76 178 L22 118 L0 86" />
            <path d="M205 342 L198 284 L214 228 L204 162 L236 86 L252 0" />
            <path d="M205 342 L242 298 L292 286 L340 242 L364 196 L400 148" />
            <path d="M205 342 L262 338 L322 368 L368 362 L400 388" />
            <path d="M205 342 L246 392 L268 452 L318 524 L344 598 L384 712 L400 780" />
            <path d="M205 342 L196 408 L178 468 L188 548 L156 648 L138 780" />
            <path d="M205 342 L154 378 L118 412 L68 474 L24 522 L0 562" />
            <path d="M205 342 L144 334 L88 312 L34 326 L0 314" />
            <path d="M205 342 L162 292 L134 126 L112 32 L106 0" />
            <path d="M205 342 L248 272 L286 120 L328 24 L346 0" />
            <path d="M205 342 L274 376 L344 492 L400 546" />
            <path d="M205 342 L148 432 L88 576 L46 692 L18 780" />
            <path d="M152 258 L92 268 L18 248" strokeWidth="0.9" />
            <path d="M292 286 L348 314 L400 302" strokeWidth="0.9" />
            <path d="M268 452 L224 512 L248 618" strokeWidth="0.9" />
            <path d="M118 412 L62 396 L0 416" strokeWidth="0.9" />
            <path d="M176 295 L198 284 L242 298 L262 338 L246 392 L196 408 L154 378 L144 334 Z" strokeWidth="1.05" />
            <path d="M152 258 L214 228 L292 286 L322 368 L268 452 L178 468 L118 412 L88 312 Z" strokeWidth="0.85" opacity="0.85" />
          </g>

          {/* 层 3：撞击中心碎白微裂核（最关键的真实碎屏特征！） */}
          <g stroke="#FFFFFF" strokeWidth="1.6" opacity="0.95">
            <path d="M196 334 L215 351 M214 332 L195 352 M205 325 L205 359 M188 342 L222 342" />
            <polygon points="199,336 211,339 208,349 197,346" fill="#FFFFFF" opacity="0.9" />
            <polygon points="187,326 196,331 190,338" fill="#FFFFFF" opacity="0.72" />
            <polygon points="216,348 225,355 214,358" fill="#FFFFFF" opacity="0.68" />
          </g>
        </svg>
      )}

      {/* 撞屏/冲锋主角 */}
      <div
        className={`relative z-10 flex flex-col items-center gap-3 ${
          style === 'charge' ? 'animate-charge-across' : 'animate-face-smash'
        }`}
      >
        {event.mascot === 'trio' ? (
          <div className="flex items-end justify-center -space-x-4 drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]">
            <Mascot id="frog" mood="laugh" emote="bang" size={146} />
            <Mascot id="roo" mood="happy" emote="sparkle" size={166} />
            <Mascot id="cow" mood="shock" emote="bang" size={148} />
          </div>
        ) : (
          <div className="drop-shadow-[0_20px_32px_rgba(0,0,0,0.45)]">
            <Mascot
              id={event.mascot}
              mood={event.mood || (event.mascot === 'frog' ? 'eat' : event.mascot === 'roo' ? 'shock' : 'shock')}
              emote="bang"
              size={206}
            />
          </div>
        )}

        <div className="px-5 py-2 rounded-2xl bg-[#FFD000] text-slate-950 font-black text-base tracking-tight border-[3px] border-slate-950 shadow-[0_6px_0_#0f172a] -rotate-2">
          {event.caption}
        </div>
      </div>
    </div>
  );
};
