import { useEffect, useState } from "react";

export type CoverTone = {
  base: string;
  dark: string;
  light: string;
  ratio: number;
};

const cache = new Map<string, CoverTone>();
const pending = new Map<string, Promise<CoverTone | null>>();

const SAMPLE_WIDTH = 48;

function clamp(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function mix([r, g, b]: number[], target: number, amount: number) {
  return `rgb(${clamp(r + (target - r) * amount)}, ${clamp(g + (target - g) * amount)}, ${clamp(
    b + (target - b) * amount
  )})`;
}

/**
 * يقرأ اللون السائد من الحافة اليمنى للغلاف (جهة الكعب في الكتب العربية).
 * التجميع في سلال لونية بدل المتوسط حتى لا يتحوّل الخط/الزخرفة إلى لون باهت.
 */
export type CoverEdge = "right" | "left";

function extract(img: HTMLImageElement, edge: CoverEdge): CoverTone | null {
  const ratio = img.naturalWidth / img.naturalHeight;
  const w = SAMPLE_WIDTH;
  const h = Math.max(1, Math.round(w / ratio));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);

  const stripW = Math.max(2, Math.round(w * 0.07));
  const y0 = Math.round(h * 0.06);
  const y1 = Math.max(y0 + 1, Math.round(h * 0.94));

  let data: Uint8ClampedArray;
  try {
    const x = edge === "right" ? w - stripW : 0;
    data = ctx.getImageData(x, y0, stripW, y1 - y0).data;
  } catch {
    return null;
  }

  const buckets = new Map<number, [number, number, number, number]>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const acc = buckets.get(key);
    if (acc) {
      acc[0] += r;
      acc[1] += g;
      acc[2] += b;
      acc[3] += 1;
    } else {
      buckets.set(key, [r, g, b, 1]);
    }
  }

  let best: [number, number, number, number] | null = null;
  let bestScore = -1;
  for (const acc of buckets.values()) {
    const r = acc[0] / acc[3];
    const g = acc[1] / acc[3];
    const b = acc[2] / acc[3];
    const max = Math.max(r, g, b);
    const saturation = max === 0 ? 0 : (max - Math.min(r, g, b)) / max;
    const score = acc[3] * (0.35 + saturation);
    if (score > bestScore) {
      bestScore = score;
      best = acc;
    }
  }
  if (!best) return null;

  const rgb = [best[0] / best[3], best[1] / best[3], best[2] / best[3]];
  return {
    base: mix(rgb, 0, 0.04),
    dark: mix(rgb, 0, 0.42),
    light: mix(rgb, 255, 0.22),
    ratio,
  };
}

function toneKey(src: string, edge: CoverEdge) {
  return `${src}::${edge}`;
}

function afterIdle(task: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(task, { timeout: 1500 });
  else setTimeout(task, 200);
}

function load(src: string, edge: CoverEdge): Promise<CoverTone | null> {
  const key = toneKey(src, edge);
  const existing = pending.get(key);
  if (existing) return existing;

  const job = new Promise<CoverTone | null>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      // قراءة الألوان عمل ثانوي: يُؤجَّل حتى يفرغ المتصفح حتى لا يبطئ ظهور الصفحة
      afterIdle(() => {
        const tone = extract(img, edge);
        if (tone) cache.set(key, tone);
        resolve(tone);
      });
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  pending.set(key, job);
  return job;
}

export function useCoverTone(src: string | null, edge: CoverEdge = "right"): CoverTone | null {
  const key = src ? toneKey(src, edge) : null;
  const [loaded, setLoaded] = useState<{ key: string; tone: CoverTone | null } | null>(null);

  useEffect(() => {
    if (!src || !key || cache.has(key)) return;
    let alive = true;
    load(src, edge).then((tone) => {
      if (alive) setLoaded({ key, tone });
    });
    return () => {
      alive = false;
    };
  }, [src, edge, key]);

  if (!key) return null;
  return cache.get(key) ?? (loaded?.key === key ? loaded.tone : null);
}
