import { PrankPayload } from '../types';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodePrankPayload(payload: PrankPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function decodePrankPayload(raw: string): PrankPayload | null {
  try {
    if (!raw || raw.length > 1600) return null;
    const bytes = base64UrlToBytes(raw);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;

    const from = cleanText(parsed.from, 16) || '你的好朋友';
    const msg = cleanText(parsed.msg, 80) || '已截图留证，不许反悔哦！';

    if (parsed.t === 'force_agree') {
      const promise = cleanText(parsed.promise, 36);
      if (!promise) return null;
      return { t: 'force_agree', from, promise, msg };
    }

    if (parsed.t === 'friend_quiz') {
      const q = cleanText(parsed.q, 50);
      const right = cleanText(parsed.right, 24);
      const wrong1 = cleanText(parsed.wrong1, 24);
      const wrong2 = cleanText(parsed.wrong2, 24);
      if (!q || !right || !wrong1 || !wrong2) return null;
      return { t: 'friend_quiz', from, q, right, wrong1, wrong2, msg };
    }

    return null;
  } catch {
    return null;
  }
}

export function getPrankFromUrl(): PrankPayload | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash || '';
  const match = hash.match(/[#&?]c=([A-Za-z0-9_-]+)/);
  if (match?.[1]) return decodePrankPayload(match[1]);
  const params = new URLSearchParams(window.location.search);
  const qVal = params.get('c');
  return qVal ? decodePrankPayload(qVal) : null;
}

export function buildPrankUrl(payload: PrankPayload): string {
  const code = encodePrankPayload(payload);
  return `${window.location.origin}${window.location.pathname}#c=${code}`;
}
