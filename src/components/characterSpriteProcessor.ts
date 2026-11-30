import { useEffect, useState } from 'react';

const processedSpriteCache = new Map<string, string>();
const processedFrameCache = new Map<string, string[]>();
const pendingSpriteRequests = new Map<string, Promise<string>>();
const pendingFrameRequests = new Map<string, Promise<string[]>>();

function isOuterBackgroundPixel(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return minC >= 224 && maxC - minC <= 30;
}

function keyOutOuterWhiteToCanvas(img: HTMLImageElement): HTMLCanvasElement | null {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  if (!width || !height) return null;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryPush = (idx: number) => {
    if (visited[idx]) return;
    const p = idx * 4;
    if (isOuterBackgroundPixel(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryPush(x);
    tryPush((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    tryPush(y * width);
    tryPush(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;

    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) tryPush(idx - 1);
    if (x < width - 1) tryPush(idx + 1);
    if (y > 0) tryPush(idx - width);
    if (y < height - 1) tryPush(idx + width);
  }

  // Soft 1px edge anti-aliasing where ink meets cleared white background
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (visited[idx]) continue;
      const touchesBg =
        visited[idx - 1] || visited[idx + 1] || visited[idx - width] || visited[idx + width];
      if (!touchesBg) continue;

      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      if (lum > 175 && maxC - minC <= 34) {
        data[p + 3] = Math.max(0, Math.min(255, Math.round((242 - lum) * 3.2)));
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

function sliceHorizontalFrames(sourceCanvas: HTMLCanvasElement): string[] {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d');
  if (!ctx) return [sourceCanvas.toDataURL('image/png')];

  const { data } = ctx.getImageData(0, 0, width, height);
  const colHasContent = new Uint8Array(width);
  for (let x = 0; x < width; x++) {
    let count = 0;
    for (let y = 0; y < height; y++) {
      if (data[(y * width + x) * 4 + 3] > 35) count++;
    }
    if (count > 3) colHasContent[x] = 1;
  }

  // Group into horizontal spans, tolerating tiny <=8px internal gaps
  const spans: Array<{ x0: number; x1: number }> = [];
  let inSpan = false;
  let start = 0;
  let gap = 0;
  for (let x = 0; x < width; x++) {
    if (colHasContent[x]) {
      if (!inSpan) {
        inSpan = true;
        start = x;
      }
      gap = 0;
    } else if (inSpan) {
      gap++;
      if (gap > 10) {
        spans.push({ x0: start, x1: x - gap });
        inSpan = false;
      }
    }
  }
  if (inSpan) {
    spans.push({ x0: start, x1: width - 1 - gap });
  }

  const validSpans = spans.filter((s) => s.x1 - s.x0 >= 48);
  if (validSpans.length === 0) {
    return [sourceCanvas.toDataURL('image/png')];
  }

  const croppedMeta = validSpans.map((span) => {
    let minY = height;
    let maxY = 0;
    for (let y = 0; y < height; y++) {
      for (let x = span.x0; x <= span.x1; x++) {
        if (data[(y * width + x) * 4 + 3] > 30) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const cropY = Math.max(0, minY - 2);
    const cropH = Math.max(1, Math.min(height - 1, maxY + 2) - cropY + 1);

    // Measure horizontal center-of-mass across head & upper shoulders (top 8%..34%)
    // so extending feet or gesturing hands never shift the character's spine left/right.
    const bandStart = Math.max(0, Math.round(minY + cropH * 0.08));
    const bandEnd = Math.min(height - 1, Math.round(minY + cropH * 0.34));
    let sumX = 0;
    let countX = 0;
    for (let y = bandStart; y <= bandEnd; y++) {
      for (let x = span.x0; x <= span.x1; x++) {
        if (data[(y * width + x) * 4 + 3] > 40) {
          sumX += x - span.x0;
          countX++;
        }
      }
    }
    const frameW = span.x1 - span.x0 + 1;
    const spineOffsetX = countX > 0 ? sumX / countX : frameW / 2;

    return {
      x: span.x0,
      y: cropY,
      w: frameW,
      h: cropH,
      spineOffsetX,
    };
  });

  const maxLeft = Math.max(...croppedMeta.map((m) => m.spineOffsetX));
  const maxRight = Math.max(...croppedMeta.map((m) => m.w - m.spineOffsetX));
  const maxH = Math.max(...croppedMeta.map((m) => m.h));
  const halfW = Math.ceil(Math.max(maxLeft, maxRight) * 1.05);
  const targetW = halfW * 2;
  const targetH = Math.ceil(maxH * 1.04);

  return croppedMeta.map((m) => {
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = targetW;
    frameCanvas.height = targetH;
    const fCtx = frameCanvas.getContext('2d');
    if (fCtx) {
      const dx = Math.round(halfW - m.spineOffsetX);
      const dy = targetH - m.h;
      fCtx.drawImage(sourceCanvas, m.x, m.y, m.w, m.h, dx, dy, m.w, m.h);
    }
    return frameCanvas.toDataURL('image/png');
  });
}

function loadProcessedSprite(src: string): Promise<string> {
  const cached = processedSpriteCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = pendingSpriteRequests.get(src);
  if (pending) return pending;

  const promise = new Promise<string>((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve(src);
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const canvas = keyOutOuterWhiteToCanvas(img);
        const result = canvas ? canvas.toDataURL('image/png') : src;
        processedSpriteCache.set(src, result);
        resolve(result);
      } catch {
        resolve(src);
      } finally {
        pendingSpriteRequests.delete(src);
      }
    };
    img.onerror = () => {
      pendingSpriteRequests.delete(src);
      resolve(src);
    };
    img.src = src;
  });

  pendingSpriteRequests.set(src, promise);
  return promise;
}

function loadProcessedFrames(src: string): Promise<string[]> {
  const cached = processedFrameCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = pendingFrameRequests.get(src);
  if (pending) return pending;

  const promise = new Promise<string[]>((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve([src]);
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const canvas = keyOutOuterWhiteToCanvas(img);
        const frames = canvas ? sliceHorizontalFrames(canvas) : [src];
        processedFrameCache.set(src, frames);
        resolve(frames);
      } catch {
        resolve([src]);
      } finally {
        pendingFrameRequests.delete(src);
      }
    };
    img.onerror = () => {
      pendingFrameRequests.delete(src);
      resolve([src]);
    };
    img.src = src;
  });

  pendingFrameRequests.set(src, promise);
  return promise;
}

export function useTransparentSpriteUrl(rawUrl: string | null): string | null {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(() => {
    if (!rawUrl) return null;
    return processedSpriteCache.get(rawUrl) ?? null;
  });

  useEffect(() => {
    if (!rawUrl) {
      setResolvedUrl(null);
      return;
    }
    const cached = processedSpriteCache.get(rawUrl);
    if (cached) {
      setResolvedUrl(cached);
      return;
    }
    let cancelled = false;
    loadProcessedSprite(rawUrl).then((processed) => {
      if (!cancelled) setResolvedUrl(processed);
    });
    return () => {
      cancelled = true;
    };
  }, [rawUrl]);

  return resolvedUrl;
}

export function useSpriteAnimationFrames(rawUrl: string | null): string[] {
  const [frames, setFrames] = useState<string[]>(() => {
    if (!rawUrl) return [];
    return processedFrameCache.get(rawUrl) ?? [];
  });

  useEffect(() => {
    if (!rawUrl) {
      setFrames([]);
      return;
    }
    const cached = processedFrameCache.get(rawUrl);
    if (cached) {
      setFrames(cached);
      return;
    }
    let cancelled = false;
    loadProcessedFrames(rawUrl).then((sliced) => {
      if (!cancelled) setFrames(sliced);
    });
    return () => {
      cancelled = true;
    };
  }, [rawUrl]);

  return frames;
}

export interface TrimmedRigPose {
  url: string;
  aspect: number;
}

const trimmedPoseCache = new Map<string, TrimmedRigPose[]>();
const pendingTrimmedRequests = new Map<string, Promise<TrimmedRigPose[]>>();

function sliceTightRigPoses(sourceCanvas: HTMLCanvasElement): TrimmedRigPose[] {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d');
  if (!ctx) return [{ url: sourceCanvas.toDataURL('image/png'), aspect: width / height }];

  const { data } = ctx.getImageData(0, 0, width, height);
  const colHasContent = new Uint8Array(width);
  for (let x = 0; x < width; x++) {
    let count = 0;
    for (let y = 0; y < height; y++) {
      if (data[(y * width + x) * 4 + 3] > 35) count++;
    }
    if (count > 3) colHasContent[x] = 1;
  }

  const spans: Array<{ x0: number; x1: number }> = [];
  let inSpan = false;
  let start = 0;
  let gap = 0;
  for (let x = 0; x < width; x++) {
    if (colHasContent[x]) {
      if (!inSpan) {
        inSpan = true;
        start = x;
      }
      gap = 0;
    } else if (inSpan) {
      gap++;
      if (gap > 10) {
        spans.push({ x0: start, x1: x - gap });
        inSpan = false;
      }
    }
  }
  if (inSpan) {
    spans.push({ x0: start, x1: width - 1 - gap });
  }

  const validSpans = spans.filter((s) => s.x1 - s.x0 >= 48);
  if (validSpans.length === 0) {
    return [{ url: sourceCanvas.toDataURL('image/png'), aspect: width / height }];
  }

  return validSpans.map((span) => {
    let minY = height;
    let maxY = 0;
    for (let y = 0; y < height; y++) {
      for (let x = span.x0; x <= span.x1; x++) {
        if (data[(y * width + x) * 4 + 3] > 30) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const cw = span.x1 - span.x0 + 1;
    const cy = Math.max(0, minY - 1);
    const ch = Math.max(1, Math.min(height - 1, maxY + 1) - cy + 1);
    const outCanvas = document.createElement('canvas');
    outCanvas.width = cw;
    outCanvas.height = ch;
    const outCtx = outCanvas.getContext('2d');
    if (outCtx) {
      outCtx.drawImage(sourceCanvas, span.x0, cy, cw, ch, 0, 0, cw, ch);
    }
    return {
      url: outCanvas.toDataURL('image/png'),
      aspect: cw / ch,
    };
  });
}

function loadTrimmedRigPoses(src: string): Promise<TrimmedRigPose[]> {
  const cached = trimmedPoseCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = pendingTrimmedRequests.get(src);
  if (pending) return pending;

  const promise = new Promise<TrimmedRigPose[]>((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve([]);
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const canvas = keyOutOuterWhiteToCanvas(img);
        const poses = canvas ? sliceTightRigPoses(canvas) : [];
        trimmedPoseCache.set(src, poses);
        resolve(poses);
      } catch {
        resolve([]);
      } finally {
        pendingTrimmedRequests.delete(src);
      }
    };
    img.onerror = () => {
      pendingTrimmedRequests.delete(src);
      resolve([]);
    };
    img.src = src;
  });

  pendingTrimmedRequests.set(src, promise);
  return promise;
}

export function useTrimmedRigPose(
  rawUrl: string | null,
  slotIndex: number,
): TrimmedRigPose | null {
  const [pose, setPose] = useState<TrimmedRigPose | null>(() => {
    if (!rawUrl) return null;
    const cached = trimmedPoseCache.get(rawUrl);
    return cached ? cached[slotIndex] ?? cached[0] ?? null : null;
  });

  useEffect(() => {
    if (!rawUrl) {
      setPose(null);
      return;
    }
    const cached = trimmedPoseCache.get(rawUrl);
    if (cached) {
      setPose(cached[slotIndex] ?? cached[0] ?? null);
      return;
    }
    let cancelled = false;
    loadTrimmedRigPoses(rawUrl).then((poses) => {
      if (!cancelled) {
        setPose(poses[slotIndex] ?? poses[0] ?? null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [rawUrl, slotIndex]);

  return pose;
}

