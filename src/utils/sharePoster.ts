import { EndingType, GameProgress } from '../types';

export interface SharePosterInput {
  ending: EndingType;
  progress: GameProgress;
  durationText: string;
  playerName?: string;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let line = '';
  for (const ch of text) {
    const next = line + ch;
    if (ctx.measureText(next).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * 纯前端 Canvas 2D 高清战绩分享图生成器（750×1260 Retina 级，零外部库依赖）
 */
export async function generateSharePosterDataUrl(input: SharePosterInput): Promise<string> {
  const { ending, progress, durationText, playerName } = input;
  const isAdopt = ending === 'adopt_all';
  const signer = (playerName || '').trim().slice(0, 14) || '深夜维权打工人';

  const W = 750;
  const H = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const fontSans = '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif';

  // 1. 深夜外景背景渐变
  const outerGrad = ctx.createLinearGradient(0, 0, 0, H);
  outerGrad.addColorStop(0, '#0F172A');
  outerGrad.addColorStop(0.55, '#1E293B');
  outerGrad.addColorStop(1, '#0B1120');
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, W, H);

  // 背景氛围点缀光晕
  const glow = ctx.createRadialGradient(W * 0.5, 180, 20, W * 0.5, 220, 420);
  glow.addColorStop(0, 'rgba(255, 208, 0, 0.22)');
  glow.addColorStop(1, 'rgba(255, 208, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. 居中热敏纸结案回执大卡片
  const cardX = 44;
  const cardY = 44;
  const cardW = W - 88;
  const cardH = H - 108;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH - 18, 32);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.restore();

  // 热敏纸底部锯齿
  ctx.fillStyle = '#FFFDF9';
  const toothW = 22;
  const toothH = 16;
  const teethCount = Math.floor(cardW / toothW);
  const startToothX = cardX + (cardW - teethCount * toothW) / 2;
  const baseY = cardY + cardH - 22;
  ctx.beginPath();
  ctx.moveTo(cardX, baseY - 8);
  ctx.lineTo(startToothX, baseY - 8);
  for (let i = 0; i < teethCount; i++) {
    const tx = startToothX + i * toothW;
    ctx.lineTo(tx + toothW / 2, baseY + toothH);
    ctx.lineTo(tx + toothW, baseY - 2);
  }
  ctx.lineTo(cardX + cardW, baseY - 8);
  ctx.closePath();
  ctx.fill();

  // 3. 顶部标志性外卖亮黄头图带
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, 152, 32);
  ctx.clip();
  const heroGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + 152);
  heroGrad.addColorStop(0, '#FFD000');
  heroGrad.addColorStop(1, '#FFE46B');
  ctx.fillStyle = heroGrad;
  ctx.fillRect(cardX, cardY, cardW, 152);
  ctx.restore();

  // 顶部 Logo 方块
  drawRoundedRect(ctx, cardX + 34, cardY + 34, 62, 62, 16);
  ctx.fillStyle = '#18181B';
  ctx.fill();
  ctx.fillStyle = '#FFD000';
  ctx.font = `900 34px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('退', cardX + 65, cardY + 66);

  // 顶部标题与单号
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#18181B';
  ctx.font = `900 32px ${fontSans}`;
  ctx.fillText('别拦我退款！', cardX + 112, cardY + 64);

  ctx.fillStyle = 'rgba(24, 24, 27, 0.72)';
  ctx.font = `600 18px ${fontSans}`;
  ctx.fillText('深夜外卖售后维权 · 8 关结案回执单', cardX + 112, cardY + 94);

  ctx.fillStyle = 'rgba(24, 24, 27, 0.55)';
  ctx.font = `700 16px monospace`;
  ctx.fillText('NO. 202612158848 · 00:01', cardX + 34, cardY + 132);

  // 4. 结局徽章 + 主标题 + 印章
  const badgeY = cardY + 188;
  drawRoundedRect(ctx, cardX + 34, badgeY, isAdopt ? 260 : 246, 38, 19);
  ctx.fillStyle = isAdopt ? '#FEF3C7' : '#ECFDF5';
  ctx.fill();
  ctx.strokeStyle = isAdopt ? '#F59E0B' : '#10B981';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = isAdopt ? '#B45309' : '#047857';
  ctx.font = `800 18px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isAdopt ? '隐藏反转结局 · 领养达成' : '标准真结局 · 全额避坑',
    cardX + 34 + (isAdopt ? 130 : 123),
    badgeY + 25
  );

  // 右侧倾斜印章
  ctx.save();
  ctx.translate(cardX + cardW - 102, badgeY + 54);
  ctx.rotate(-0.16);
  drawRoundedRect(ctx, -72, -32, 144, 64, 12);
  ctx.strokeStyle = isAdopt ? 'rgba(239, 68, 68, 0.85)' : 'rgba(16, 185, 129, 0.88)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = isAdopt ? '#DC2626' : '#059669';
  ctx.font = `900 22px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(isAdopt ? '大冤种认证' : '维权战神', 0, -2);
  ctx.font = `700 14px ${fontSans}`;
  ctx.fillText(isAdopt ? '三幻神已签收' : '¥38.80 到账', 0, 20);
  ctx.restore();

  // 主标题
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = `900 34px ${fontSans}`;
  ctx.fillText(
    isAdopt ? '中招啦！领养了黄色三幻神！' : '避坑成功！怒退 ¥38.80！',
    cardX + 34,
    badgeY + 86
  );

  ctx.fillStyle = '#64748B';
  ctx.font = `600 20px ${fontSans}`;
  ctx.fillText(`维权人：${signer}`, cardX + 34, badgeY + 122);

  // 5. 三幻神高清透明立绘合影舞台
  const stageX = cardX + 34;
  const stageY = badgeY + 146;
  const stageW = cardW - 68;
  const stageH = 278;

  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 24);
  const stageGrad = ctx.createLinearGradient(stageX, stageY, stageX, stageY + stageH);
  stageGrad.addColorStop(0, '#FFFBEB');
  stageGrad.addColorStop(1, '#FEF3C7');
  ctx.fillStyle = stageGrad;
  ctx.fill();
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 2;
  ctx.stroke();

  const [frogImg, rooImg, cowImg] = await Promise.all([
    loadImage(isAdopt ? './assets/frog_laugh.webp' : './assets/frog_eat.webp'),
    loadImage(isAdopt ? './assets/roo_happy.webp' : './assets/roo_shock.webp'),
    loadImage(isAdopt ? './assets/cow_idle.webp' : './assets/cow_shock.webp'),
  ]);

  const drawMascotSlot = (
    img: HTMLImageElement | null,
    cx: number,
    size: number,
    dexNo: string,
    name: string
  ) => {
    if (img) {
      const ratio = Math.min(size / img.width, size / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, cx - dw / 2, stageY + 18 + (size - dh) / 2, dw, dh);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D97706';
    ctx.font = `800 15px monospace`;
    ctx.fillText(dexNo, cx, stageY + stageH - 42);
    ctx.fillStyle = '#1E293B';
    ctx.font = `900 20px ${fontSans}`;
    ctx.fillText(name, cx, stageY + stageH - 16);
  };

  drawMascotSlot(frogImg, stageX + stageW * 0.19, 178, '#001', '奶蛙');
  drawMascotSlot(rooImg, stageX + stageW * 0.5, 192, '#002', '肥嘟嘟');
  drawMascotSlot(cowImg, stageX + stageW * 0.81, 178, '#003', '牛来');

  // 6. 核心战绩 3 宫格
  const statY = stageY + stageH + 28;
  const gap = 16;
  const colW = (stageW - gap * 2) / 3;
  const stats = [
    { label: '通关耗时', value: durationText, color: '#0F172A' },
    { label: '拆台互动', value: `${progress.interactions} 次`, color: '#D97706' },
    {
      label: '小纸条提示',
      value: progress.hintsUsed === 0 ? '0 次' : `${progress.hintsUsed} 次`,
      color: progress.hintsUsed === 0 ? '#059669' : '#0F172A',
    },
  ];

  stats.forEach((s, idx) => {
    const sx = stageX + idx * (colW + gap);
    drawRoundedRect(ctx, sx, statY, colW, 108, 20);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 17px ${fontSans}`;
    ctx.fillText(s.label, sx + colW / 2, statY + 38);

    ctx.fillStyle = s.color;
    ctx.font = `900 26px ${fontSans}`;
    ctx.fillText(s.value, sx + colW / 2, statY + 80);
  });

  // 7. 专属称号 + 0提示勋章 + 搞笑评语
  const commentY = statY + 132;
  drawRoundedRect(ctx, stageX, commentY, stageW, 134, 20);
  ctx.fillStyle = isAdopt ? '#FFF7ED' : '#F0FDF4';
  ctx.fill();
  ctx.strokeStyle = isAdopt ? '#FED7AA' : '#BBF7D0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = isAdopt ? '#C2410C' : '#047857';
  ctx.font = `900 22px ${fontSans}`;
  const titleBadge =
    progress.hintsUsed === 0
      ? `${isAdopt ? '三幻神驯兽大师' : '深夜售后反杀王'}  ·  0提示纯血野路子`
      : isAdopt
        ? '获得称号：三幻神驯兽大师'
        : '获得称号：深夜售后反杀王';
  ctx.fillText(titleBadge, stageX + 24, commentY + 40);

  ctx.fillStyle = '#475569';
  ctx.font = `600 19px ${fontSans}`;
  const quoteText = isAdopt
    ? '一路拆穿 8 关套路，却没翻开最底部的《补充协议》第 6 条默认勾选——今晚起三只黄东西全归你包吃包住！'
    : '8 关一路拆台反杀奶蛙、肥嘟嘟、牛来，连藏在《补充协议》第 6 条的默认霸王勾选都没逃过你的火眼金睛！';
  const lines = wrapTextLines(ctx, quoteText, stageW - 48);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, stageX + 24, commentY + 78 + i * 30);
  });

  // 8. 底部虚线 + 逼真热敏纸条形码 + 导流标语
  const footY = commentY + 162;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stageX, footY);
  ctx.lineTo(stageX + stageW, footY);
  ctx.stroke();
  ctx.restore();

  // 模拟条形码
  const barY = footY + 22;
  const barH = 44;
  let bx = stageX + 18;
  const pattern = [4, 2, 6, 3, 2, 5, 2, 3, 7, 2, 4, 3, 2, 6, 3, 4, 2, 5, 3, 2, 6, 2, 4, 3, 5, 2, 3, 4, 2, 6];
  ctx.fillStyle = '#1E293B';
  pattern.forEach((w, i) => {
    if (i % 2 === 0) {
      ctx.fillRect(bx, barY, w * 2.2, barH);
    }
    bx += w * 2.6;
  });

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F172A';
  ctx.font = `900 22px ${fontSans}`;
  ctx.fillText('来试试你能几分钟退回 ¥38.80？', stageX + stageW - 8, barY + 20);
  ctx.fillStyle = '#64748B';
  ctx.font = `600 17px monospace`;
  ctx.fillText('《别拦我退款》 · 8 关全通关战绩', stageX + stageW - 8, barY + 46);

  return canvas.toDataURL('image/png');
}
