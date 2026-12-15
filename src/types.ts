export type MascotId = 'frog' | 'roo' | 'cow';

export type MascotMood = 'idle' | 'eat' | 'laugh' | 'happy' | 'shock';

export type EmoteType = 'bang' | 'question' | 'anger' | 'sweat' | 'sparkle' | 'dots' | 'burp';

export type PropId = 'peach' | 'trash' | 'star' | 'clock' | 'sun_sticker';

export type EndingType = 'refund_win' | 'adopt_all';

export type AppView = 'title' | 'intro_comic' | 'playing' | 'ending' | 'workshop' | 'friend_challenge';

export const TOTAL_LEVELS = 8;

export interface GameProgress {
  level: number; // 1..8
  /** 已解锁到达过的最高关卡（支持顶部进度条自由回看重玩） */
  maxLevel?: number;
  caught: MascotId[];
  seenIntroQuiz: MascotId[];
  startedAt: number;
  finishedAt?: number;
  interactions: number;
  hintsUsed: number;
  ending?: EndingType;
}

/** 新版 2 套极简傻瓜式坑友模板（纯前端 URL 编码，零后端） */
export type PrankTemplateType = 'force_agree' | 'friend_quiz';

export interface ForceAgreePrank {
  t: 'force_agree';
  from: string;
  /** 想让 TA 答应的事，例如：请我喝一杯奶茶 */
  promise: string;
  /** 点同意后弹出的截图吐槽 */
  msg: string;
}

export interface FriendQuizPrank {
  t: 'friend_quiz';
  from: string;
  q: string;
  right: string;
  wrong1: string;
  wrong2: string;
  msg: string;
}

export type PrankPayload = ForceAgreePrank | FriendQuizPrank;

export interface MascotInfo {
  id: MascotId;
  dexNo: string;
  name: string;
  alias: string;
  trait: string;
  quote: string;
  fakeOptions: [string, string];
}

export const MASCOT_DEX: Record<MascotId, MascotInfo> = {
  frog: {
    id: 'frog',
    dexNo: '#001',
    name: '奶蛙',
    alias: '圆滚滚黄色团子',
    trait: '亮黄 Q 弹圆团子 · 淡绿眼圈 · 深夜最爱蹭吃蹭喝的神秘萌物',
    quote: '“嗝——大半夜还不睡觉，点宵夜也不分我一口？”',
    fakeOptions: ['被捏圆的皮卡丘', '长了脚的柠檬布丁'],
  },
  roo: {
    id: 'roo',
    dexNo: '#002',
    name: '肥嘟嘟',
    alias: '摸鱼外卖黄袋鼠',
    trait: '大棕鼻头 · 亮黄头盔露双耳 · 极其看重好评的倔强骑手',
    quote: '“你胆子真是肥嘟嘟的，这单我说什么也不退！”',
    fakeOptions: ['吃胖的杰尼龟', '戴头盔的大花生'],
  },
  cow: {
    id: 'cow',
    dexNo: '#003',
    name: '牛来',
    alias: '麻木死鱼眼客服',
    trait: '直立小黄牛 · 半睁死鱼眼 · 永远按流程办事的深夜值班员',
    quote: '“收到，牛来正在为您核实，请保持手机畅通。”',
    fakeOptions: ['迷路的肯泰罗', '穿黄色秋衣的牛魔王'],
  },
};
