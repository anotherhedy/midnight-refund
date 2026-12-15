const PRELOAD_QUEUE = [
  './assets/comic1.webp',
  './assets/comic2.webp',
  './assets/comic3.webp',
  './assets/comic4.webp',
  './assets/frog_eat.webp',
  './assets/frog_laugh.webp',
  './assets/roo_happy.webp',
  './assets/roo_shock.webp',
  './assets/cow_shock.webp',
  './assets/prop_peach.webp',
  './assets/prop_star.webp',
  './assets/prop_trash.webp',
  './assets/prop_clock.webp',
  './assets/prop_sun_day.webp',
  './assets/prop_sun_sticker.webp',
  './assets/photo_bbq_real.webp',
  './assets/photo_empty_box.webp',
];

let started = false;

/**
 * 首屏渲染完成后，在浏览器空闲时段按小批次静默预热后续漫画与关卡 WebP 资源，
 * 避免国内跨境网络下进入漫画或切关时出现图片等待卡顿。
 */
export function startAssetPreload(): void {
  if (started || typeof window === 'undefined') return;
  started = true;

  let idx = 0;
  const loadBatch = () => {
    const batch = PRELOAD_QUEUE.slice(idx, idx + 3);
    idx += 3;
    for (const src of batch) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    }
    if (idx < PRELOAD_QUEUE.length) {
      window.setTimeout(scheduleNext, 180);
    }
  };

  const scheduleNext = () => {
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void }).requestIdleCallback;
    if (ric) ric(loadBatch, { timeout: 1200 });
    else window.setTimeout(loadBatch, 120);
  };

  window.setTimeout(scheduleNext, 350);
}
