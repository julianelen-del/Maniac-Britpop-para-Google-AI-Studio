import { useEffect, useState } from 'react';
import { CharacterId } from '../core/greybox/greyboxLogic';
import { PctPoint, SITCOM_RIG_SPECS } from './SitcomRigConfig';

export interface NormalizedPartImage {
  url: string;
  width: number;
  height: number;
  anchorX: number;
  anchorY: number;
  length: number;
}

export interface NormalizedFootImage {
  url: string;
  width: number;
  height: number;
  anchorX: number;
  anchorY: number;
  soleDrop: number;
  soleMinX: number;
  soleMaxX: number;
}

export interface ExtractedIdleLayers {
  aspect: number;
  fullUrl: string;
  bodyUrl: string;
  headUrl: string;
  leftLegUrl: string | null;
  rightLegUrl: string | null;
}

export interface ExtractedBackLayers {
  aspect: number;
  fullUrl: string;
  bodyUrl: string;
  headUrl: string;
  leftLegUrl: string | null;
  rightLegUrl: string | null;
}

export interface ExtractedWalkLayers {
  aspect: number;
  headUrl: string;
  torsoUrl: string;
  frontUpperArm: NormalizedPartImage | null;
  frontForearm: NormalizedPartImage | null;
  backUpperArm: NormalizedPartImage | null;
  backForearm: NormalizedPartImage | null;
  frontThigh: NormalizedPartImage;
  frontShin: NormalizedPartImage;
  frontFoot: NormalizedFootImage;
  backThigh: NormalizedPartImage;
  backShin: NormalizedPartImage;
  backFoot: NormalizedFootImage;
}

export interface ExtractedCharacterRig {
  idle: ExtractedIdleLayers;
  back: ExtractedBackLayers;
  walk: ExtractedWalkLayers;
}

const extractedRigCache = new Map<CharacterId, ExtractedCharacterRig>();
const pendingRigRequests = new Map<CharacterId, Promise<ExtractedCharacterRig | null>>();
const keyedSourceCache = new Map<string, HTMLCanvasElement>();

function isOuterBackgroundPixel(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return minC >= 224 && maxC - minC <= 30;
}

function keyOutOuterWhite(img: HTMLImageElement): HTMLCanvasElement | null {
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

function loadKeyedSource(src: string): Promise<HTMLCanvasElement | null> {
  const cached = keyedSourceCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      try {
        const canvas = keyOutOuterWhite(img);
        if (canvas) keyedSourceCache.set(src, canvas);
        resolve(canvas);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function extractSlotCanvas(
  sourceCanvas: HTMLCanvasElement,
  slotIndex: number,
  sharedVerticalBounds?: { minY: number; maxY: number },
): HTMLCanvasElement {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d');
  if (!ctx) return sourceCanvas;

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
  if (inSpan) spans.push({ x0: start, x1: width - 1 - gap });

  const valid = spans.filter((s) => s.x1 - s.x0 >= 48);
  const chosen = valid[slotIndex] ?? valid[0];
  if (!chosen) return sourceCanvas;

  let minY = sharedVerticalBounds ? sharedVerticalBounds.minY : height;
  let maxY = sharedVerticalBounds ? sharedVerticalBounds.maxY : 0;
  if (!sharedVerticalBounds) {
    for (let y = 0; y < height; y++) {
      for (let x = chosen.x0; x <= chosen.x1; x++) {
        if (data[(y * width + x) * 4 + 3] > 30) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  const cw = chosen.x1 - chosen.x0 + 1;
  const cy = Math.max(0, minY - 1);
  const ch = Math.max(1, Math.min(height - 1, maxY + 1) - cy + 1);
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    oCtx.drawImage(sourceCanvas, chosen.x0, cy, cw, ch, 0, 0, cw, ch);
  }
  return out;
}

function measureSheetVerticalBounds(sourceCanvas: HTMLCanvasElement): { minY: number; maxY: number } {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d');
  if (!ctx) return { minY: 0, maxY: height - 1 };
  const { data } = ctx.getImageData(0, 0, width, height);
  let minY = height;
  let maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 30) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return maxY >= minY ? { minY, maxY } : { minY: 0, maxY: height - 1 };
}

function sampleMedianInteriorColor(
  slotCanvas: HTMLCanvasElement,
  pctX: number,
  pctY: number,
  radiusPx = 8,
): string {
  const ctx = slotCanvas.getContext('2d');
  if (!ctx) return '#2d2d34';
  const w = slotCanvas.width;
  const h = slotCanvas.height;
  const cx = Math.round((pctX / 100) * w);
  const cy = Math.round((pctY / 100) * h);
  const x0 = Math.max(0, cx - radiusPx);
  const y0 = Math.max(0, cy - radiusPx);
  const x1 = Math.min(w - 1, cx + radiusPx);
  const y1 = Math.min(h - 1, cy + radiusPx);
  const { data } = ctx.getImageData(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (lum < 34) continue;
    rs.push(data[i]);
    gs.push(data[i + 1]);
    bs.push(data[i + 2]);
  }
  if (rs.length === 0) return '#2d2d34';
  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const mid = Math.floor(rs.length / 2);
  return `rgb(${rs[mid]}, ${gs[mid]}, ${bs[mid]})`;
}

interface JointCapSpec {
  pct: PctPoint;
  radiusPctW: number;
  inkBorder?: boolean;
  sampleOffsetPct?: [number, number];
}

interface RoundCapClip {
  center: PctPoint;
  radiusPctW: number;
}

function renderMaskedPartCanvas(
  slotCanvas: HTMLCanvasElement,
  poly: PctPoint[],
  caps: JointCapSpec[] = [],
  featherPx = 1.5,
  roundBottomCap?: RoundCapClip,
  roundTopCap?: RoundCapClip,
): HTMLCanvasElement {
  const w = slotCanvas.width;
  const h = slotCanvas.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx || poly.length < 3) {
    if (ctx) ctx.drawImage(slotCanvas, 0, 0);
    return out;
  }

  for (const cap of caps) {
    const sx = cap.pct[0] + (cap.sampleOffsetPct?.[0] ?? 0);
    const sy = cap.pct[1] + (cap.sampleOffsetPct?.[1] ?? 0);
    const fillCol = sampleMedianInteriorColor(slotCanvas, sx, sy, 8);
    const cx = (cap.pct[0] / 100) * w;
    const cy = (cap.pct[1] / 100) * h;
    const r = (cap.radiusPctW / 100) * w;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = fillCol;
    ctx.fill();
    if (cap.inkBorder) {
      ctx.lineWidth = Math.max(1.2, w * 0.0085);
      ctx.strokeStyle = 'rgba(20, 17, 20, 0.9)';
      ctx.stroke();
    }
    ctx.restore();
  }

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mCtx = maskCanvas.getContext('2d');
  if (mCtx) {
    mCtx.save();
    if (featherPx > 0) {
      mCtx.filter = `blur(${featherPx}px)`;
    }
    mCtx.fillStyle = '#ffffff';
    mCtx.beginPath();
    poly.forEach(([px, py], i) => {
      const ux = (px / 100) * w;
      const uy = (py / 100) * h;
      if (i === 0) mCtx.moveTo(ux, uy);
      else mCtx.lineTo(ux, uy);
    });
    mCtx.closePath();
    mCtx.fill();
    mCtx.restore();

    if (roundBottomCap) {
      const rCx = (roundBottomCap.center[0] / 100) * w;
      const rCy = (roundBottomCap.center[1] / 100) * h;
      const rPx = (roundBottomCap.radiusPctW / 100) * w;
      mCtx.save();
      mCtx.globalCompositeOperation = 'destination-in';
      mCtx.fillStyle = '#ffffff';
      mCtx.beginPath();
      mCtx.rect(0, 0, w, rCy);
      mCtx.arc(rCx, rCy, rPx, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.restore();
    }

    if (roundTopCap) {
      const rCx = (roundTopCap.center[0] / 100) * w;
      const rCy = (roundTopCap.center[1] / 100) * h;
      const rPx = (roundTopCap.radiusPctW / 100) * w;
      mCtx.save();
      mCtx.globalCompositeOperation = 'destination-in';
      mCtx.fillStyle = '#ffffff';
      mCtx.beginPath();
      mCtx.rect(0, rCy, w, h - rCy);
      mCtx.arc(rCx, rCy, rPx, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.restore();
    }

    const partCanvas = document.createElement('canvas');
    partCanvas.width = w;
    partCanvas.height = h;
    const pCtx = partCanvas.getContext('2d');
    if (pCtx) {
      pCtx.drawImage(slotCanvas, 0, 0);
      pCtx.globalCompositeOperation = 'destination-in';
      pCtx.drawImage(maskCanvas, 0, 0);
      ctx.drawImage(partCanvas, 0, 0);
    }
  }

  return out;
}

function extractFeatheredPart(
  slotCanvas: HTMLCanvasElement,
  poly: PctPoint[],
  caps: JointCapSpec[] = [],
  featherPx = 1.6,
): string {
  return renderMaskedPartCanvas(slotCanvas, poly, caps, featherPx).toDataURL('image/png');
}

function findAlphaBounds(canvas: HTMLCanvasElement): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const w = canvas.width;
  const h = canvas.height;
  const { data } = ctx.getImageData(0, 0, w, h);
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return null;
  return { minX, minY, maxX, maxY };
}

function applyBrightnessFilter(srcCanvas: HTMLCanvasElement, brightness: number): HTMLCanvasElement {
  if (Math.abs(brightness - 1) < 0.001) return srcCanvas;
  const out = document.createElement('canvas');
  out.width = srcCanvas.width;
  out.height = srcCanvas.height;
  const ctx = out.getContext('2d');
  if (!ctx) return srcCanvas;
  ctx.filter = `brightness(${brightness})`;
  ctx.drawImage(srcCanvas, 0, 0);
  return out;
}

/**
 * Extracts a limb segment (upper arm, forearm, thigh, shin), rotates it so the
 * line from `pivotA` to `pivotB` points dead straight down (0°), and returns a
 * tight canvas anchored at `pivotA` in SVG `walkH` units.
 */
function extractNormalizedSegment(
  slotCanvas: HTMLCanvasElement,
  poly: PctPoint[],
  pivotA: PctPoint,
  pivotB: PctPoint,
  caps: JointCapSpec[],
  featherPx: number,
  unitScale: number,
  roundBottomCap?: RoundCapClip,
): { canvas: HTMLCanvasElement; part: NormalizedPartImage } {
  const masked = renderMaskedPartCanvas(slotCanvas, poly, caps, featherPx, roundBottomCap);
  const w = masked.width;
  const h = masked.height;
  const ax = (pivotA[0] / 100) * w;
  const ay = (pivotA[1] / 100) * h;
  const bx = (pivotB[0] / 100) * w;
  const by = (pivotB[1] / 100) * h;

  const dx = bx - ax;
  const dy = by - ay;
  const lenPx = Math.hypot(dx, dy);
  // Rotate vector (dx, dy) onto straight down (0, +lenPx)
  const rotRad = Math.atan2(dx, dy);

  const bounds = findAlphaBounds(masked) ?? {
    minX: Math.max(0, Math.floor(Math.min(ax, bx) - 10)),
    minY: Math.max(0, Math.floor(Math.min(ay, by) - 10)),
    maxX: Math.min(w - 1, Math.ceil(Math.max(ax, bx) + 10)),
    maxY: Math.min(h - 1, Math.ceil(Math.max(ay, by) + 10)),
  };

  const corners = [
    [bounds.minX - ax, bounds.minY - ay],
    [bounds.maxX + 1 - ax, bounds.minY - ay],
    [bounds.minX - ax, bounds.maxY + 1 - ay],
    [bounds.maxX + 1 - ax, bounds.maxY + 1 - ay],
  ];
  const cos = Math.cos(rotRad);
  const sin = Math.sin(rotRad);
  let rMinX = Infinity;
  let rMaxX = -Infinity;
  let rMinY = Infinity;
  let rMaxY = -Infinity;
  for (const [cx, cy] of corners) {
    const rx = cx * cos - cy * sin;
    const ry = cx * sin + cy * cos;
    if (rx < rMinX) rMinX = rx;
    if (rx > rMaxX) rMaxX = rx;
    if (ry < rMinY) rMinY = ry;
    if (ry > rMaxY) rMaxY = ry;
  }

  const pad = 2;
  const outMinX = Math.floor(rMinX) - pad;
  const outMaxX = Math.ceil(rMaxX) + pad;
  const outMinY = Math.floor(rMinY) - pad;
  const outMaxY = Math.ceil(rMaxY) + pad;
  const outW = Math.max(4, outMaxX - outMinX);
  const outH = Math.max(4, outMaxY - outMinY);
  const anchorXPx = -outMinX;
  const anchorYPx = -outMinY;

  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    oCtx.save();
    oCtx.translate(anchorXPx, anchorYPx);
    oCtx.rotate(rotRad);
    oCtx.translate(-ax, -ay);
    oCtx.drawImage(masked, 0, 0);
    oCtx.restore();
  }

  return {
    canvas: out,
    part: {
      url: out.toDataURL('image/png'),
      width: outW * unitScale,
      height: outH * unitScale,
      anchorX: anchorXPx * unitScale,
      anchorY: anchorYPx * unitScale,
      length: lenPx * unitScale,
    },
  };
}

/**
 * Extracts a flat upright foot/shoe from the idle pose, anchored at `anklePivot`
 * with exact sole measurements directly from the painted shoe pixels.
 */
function extractNormalizedFoot(
  slotCanvas: HTMLCanvasElement,
  poly: PctPoint[],
  anklePivot: PctPoint,
  soleYPct: number,
  caps: JointCapSpec[],
  featherPx: number,
  unitScale: number,
  roundTopCap?: RoundCapClip,
): { canvas: HTMLCanvasElement; foot: NormalizedFootImage } {
  const masked = renderMaskedPartCanvas(
    slotCanvas,
    poly,
    caps,
    featherPx,
    undefined,
    roundTopCap,
  );
  const w = masked.width;
  const h = masked.height;
  const ax = (anklePivot[0] / 100) * w;
  const ay = (anklePivot[1] / 100) * h;

  const bounds = findAlphaBounds(masked) ?? {
    minX: Math.max(0, Math.floor(ax - 12)),
    minY: Math.max(0, Math.floor(ay - 6)),
    maxX: Math.min(w - 1, Math.ceil(ax + 16)),
    maxY: Math.min(h - 1, Math.ceil((soleYPct / 100) * h)),
  };

  const pad = 2;
  const cropX0 = Math.max(0, bounds.minX - pad);
  const cropY0 = Math.max(0, Math.min(bounds.minY, Math.floor(ay - 6)) - pad);
  const cropX1 = Math.min(w, bounds.maxX + 1 + pad);
  const cropY1 = Math.min(h, bounds.maxY + 1 + pad);
  const outW = Math.max(4, cropX1 - cropX0);
  const outH = Math.max(4, cropY1 - cropY0);

  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    oCtx.drawImage(masked, cropX0, cropY0, outW, outH, 0, 0, outW, outH);
  }

  const anchorXPx = ax - cropX0;
  const anchorYPx = ay - cropY0;
  // Measure actual bottom sole pixels (bottom 15% of foot height) for pin-sharp ground locking
  const shoeHeightPx = Math.max(1, bounds.maxY - bounds.minY);
  const soleBandY = Math.max(bounds.minY, Math.round(bounds.maxY - shoeHeightPx * 0.14));
  let soleMinXPx = bounds.minX;
  let soleMaxXPx = bounds.maxX;
  const mCtx = masked.getContext('2d');
  if (mCtx) {
    const { data } = mCtx.getImageData(0, 0, w, h);
    let sMin = w;
    let sMax = -1;
    for (let y = soleBandY; y <= bounds.maxY; y++) {
      for (let x = bounds.minX; x <= bounds.maxX; x++) {
        if (data[(y * w + x) * 4 + 3] > 60) {
          if (x < sMin) sMin = x;
          if (x > sMax) sMax = x;
        }
      }
    }
    if (sMax >= sMin) {
      soleMinXPx = sMin;
      soleMaxXPx = sMax;
    }
  }

  const actualMaxY = Math.max(bounds.maxY, (soleYPct / 100) * h);
  return {
    canvas: out,
    foot: {
      url: out.toDataURL('image/png'),
      width: outW * unitScale,
      height: outH * unitScale,
      anchorX: anchorXPx * unitScale,
      anchorY: anchorYPx * unitScale,
      soleDrop: Math.max(4, actualMaxY - ay) * unitScale,
      soleMinX: (soleMinXPx - ax) * unitScale,
      soleMaxX: (soleMaxXPx - ax) * unitScale,
    },
  };
}

function buildLegDonorCanvas(
  idleSlot: HTMLCanvasElement,
  targetHeight: number,
  flipHorizontal: boolean,
): HTMLCanvasElement {
  const scaleFactor = targetHeight / Math.max(1, idleSlot.height);
  const donorW = Math.max(8, Math.round(idleSlot.width * scaleFactor));
  const donorH = Math.max(8, targetHeight);
  const donor = document.createElement('canvas');
  donor.width = donorW;
  donor.height = donorH;
  const ctx = donor.getContext('2d');
  if (ctx) {
    ctx.save();
    if (flipHorizontal) {
      ctx.translate(donorW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(idleSlot, 0, 0, donorW, donorH);
    ctx.restore();
  }
  return donor;
}

function extractBodyMinusRegions(
  slotCanvas: HTMLCanvasElement,
  erasePolys: PctPoint[][],
  featherPx = 2.0,
): string {
  const w = slotCanvas.width;
  const h = slotCanvas.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return slotCanvas.toDataURL('image/png');

  ctx.drawImage(slotCanvas, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  if (featherPx > 0) {
    ctx.filter = `blur(${featherPx}px)`;
  }
  ctx.fillStyle = '#ffffff';
  for (const poly of erasePolys) {
    if (poly.length < 3) continue;
    ctx.beginPath();
    poly.forEach(([px, py], i) => {
      const ux = (px / 100) * w;
      const uy = (py / 100) * h;
      if (i === 0) ctx.moveTo(ux, uy);
      else ctx.lineTo(ux, uy);
    });
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  return out.toDataURL('image/png');
}

function buildPortraitSplitLayers(
  slotCanvas: HTMLCanvasElement,
  headClip: PctPoint[],
  headPivot: PctPoint,
  legSplit?: import('./SitcomRigConfig').PortraitLegSplitSpec,
): { bodyUrl: string; headUrl: string; leftLegUrl: string | null; rightLegUrl: string | null } {
  const headErasePoly: PctPoint[] = headClip.map(([px, py], idx) =>
    idx >= 2 ? [px, Math.max(0, py - 2.2)] : [px, py],
  );
  const erasePolys: PctPoint[][] = [headErasePoly];
  let leftLegUrl: string | null = null;
  let rightLegUrl: string | null = null;

  if (legSplit) {
    const pushDown = (poly: PctPoint[]): PctPoint[] =>
      poly.map(([px, py]) => [px, py < legSplit.waistCutY + 3 ? Math.max(py, legSplit.waistCutY) : py]);
    erasePolys.push(pushDown(legSplit.leftLegClip), pushDown(legSplit.rightLegClip));
    leftLegUrl = extractFeatheredPart(
      slotCanvas,
      legSplit.leftLegClip,
      [{ pct: [legSplit.leftHipX, legSplit.hipY + 2.2], radiusPctW: 7.4, sampleOffsetPct: [0, 6] }],
      1.0,
    );
    rightLegUrl = extractFeatheredPart(
      slotCanvas,
      legSplit.rightLegClip,
      [{ pct: [legSplit.rightHipX, legSplit.hipY + 2.2], radiusPctW: 7.4, sampleOffsetPct: [0, 6] }],
      1.0,
    );
  }

  const bodyUrl = extractBodyMinusRegions(slotCanvas, erasePolys, 1.8);
  const headUrl = extractFeatheredPart(
    slotCanvas,
    headClip,
    [{ pct: headPivot, radiusPctW: 6.0, sampleOffsetPct: [0, -2.5] }],
    2.2,
  );
  return { bodyUrl, headUrl, leftLegUrl, rightLegUrl };
}

async function buildCharacterRig(charId: CharacterId): Promise<ExtractedCharacterRig | null> {
  const spec = SITCOM_RIG_SPECS[charId];
  const legSpec = spec.walk.legSource;
  const footSpec = legSpec.footOverride;
  const legSourceUrl = legSpec.sourceUrl ?? spec.idle.sourceUrl;
  const footSourceUrl = footSpec?.sourceUrl ?? legSourceUrl;

  const [idleSrcCanvas, backSrcCanvas, walkSrcCanvas, legSrcCanvas, footSrcCanvas] = await Promise.all([
    loadKeyedSource(spec.idle.sourceUrl),
    loadKeyedSource(spec.back.sourceUrl),
    loadKeyedSource(spec.walk.sourceUrl),
    loadKeyedSource(legSourceUrl),
    loadKeyedSource(footSourceUrl),
  ]);
  if (!idleSrcCanvas || !backSrcCanvas || !walkSrcCanvas || !legSrcCanvas || !footSrcCanvas) {
    return null;
  }

  const idleSlot = extractSlotCanvas(idleSrcCanvas, spec.idle.slotIndex);
  const backSlot = extractSlotCanvas(backSrcCanvas, spec.back.slotIndex);
  const walkSlot =
    spec.idle.sourceUrl === spec.walk.sourceUrl && spec.idle.slotIndex === spec.walk.slotIndex
      ? idleSlot
      : extractSlotCanvas(walkSrcCanvas, spec.walk.slotIndex);
  const legSlotIndex = legSpec.slotIndex ?? spec.idle.slotIndex;
  const legSlot =
    legSourceUrl === spec.walk.sourceUrl && legSlotIndex === spec.walk.slotIndex
      ? walkSlot
      : legSourceUrl === spec.idle.sourceUrl && legSlotIndex === spec.idle.slotIndex
        ? idleSlot
        : extractSlotCanvas(legSrcCanvas, legSlotIndex);
  const footSlotIndex = footSpec?.slotIndex ?? legSlotIndex;
  const footSlot =
    footSourceUrl === legSourceUrl && footSlotIndex === legSlotIndex
      ? legSlot
      : extractSlotCanvas(footSrcCanvas, footSlotIndex);

  const idleAspect = idleSlot.width / idleSlot.height;
  const backAspect = backSlot.width / backSlot.height;
  const walkAspect = walkSlot.width / walkSlot.height;

  const idleFullUrl = idleSlot.toDataURL('image/png');
  const idleParts = buildPortraitSplitLayers(
    idleSlot,
    spec.idle.headClip,
    spec.idle.headPivot,
    spec.idle.legSplit,
  );

  const backFullUrl = backSlot.toDataURL('image/png');
  const backParts = buildPortraitSplitLayers(
    backSlot,
    spec.back.headClip,
    spec.back.headPivot,
    spec.back.legSplit,
  );

  const wSpec = spec.walk;
  const unitScale = wSpec.rigHeight / Math.max(1, walkSlot.height);

  const headUrl = extractFeatheredPart(
    walkSlot,
    wSpec.headClip,
    [{ pct: wSpec.headPivot, radiusPctW: 6.0, sampleOffsetPct: [0, -2.5] }],
    2.0,
  );

  const torsoCaps: JointCapSpec[] = [];
  if (!wSpec.armsAttached) {
    torsoCaps.push(
      { pct: wSpec.frontArmPivot, radiusPctW: 4.4, sampleOffsetPct: [4, 2] },
      { pct: wSpec.backArmPivot, radiusPctW: 4.0, sampleOffsetPct: [-4, 2] },
    );
  }
  const torsoUrl = extractFeatheredPart(walkSlot, wSpec.torsoClip, torsoCaps, 0.85);

  const frontUpperArm =
    !wSpec.armsAttached && wSpec.frontUpperArmClip.length >= 3
      ? extractNormalizedSegment(
          walkSlot,
          wSpec.frontUpperArmClip,
          wSpec.frontArmPivot,
          wSpec.frontElbowPivot,
          [
            { pct: wSpec.frontArmPivot, radiusPctW: 4.1, sampleOffsetPct: [-2, 4] },
            { pct: wSpec.frontElbowPivot, radiusPctW: 4.4, sampleOffsetPct: [2, -3] },
          ],
          1.4,
          unitScale,
        ).part
      : null;

  const frontForearm =
    !wSpec.armsAttached && wSpec.frontForearmClip.length >= 3
      ? extractNormalizedSegment(
          walkSlot,
          wSpec.frontForearmClip,
          wSpec.frontElbowPivot,
          wSpec.frontWristPivot,
          [{ pct: wSpec.frontElbowPivot, radiusPctW: 4.4, inkBorder: true, sampleOffsetPct: [0, 3] }],
          1.4,
          unitScale,
        ).part
      : null;

  const backUpperArm =
    !wSpec.armsAttached && wSpec.backUpperArmClip.length >= 3
      ? extractNormalizedSegment(
          walkSlot,
          wSpec.backUpperArmClip,
          wSpec.backArmPivot,
          wSpec.backElbowPivot,
          [
            { pct: wSpec.backArmPivot, radiusPctW: 4.0, sampleOffsetPct: [2, 4] },
            { pct: wSpec.backElbowPivot, radiusPctW: 4.2, sampleOffsetPct: [-2, -3] },
          ],
          1.4,
          unitScale,
        ).part
      : null;

  const backForearm =
    !wSpec.armsAttached && wSpec.backForearmClip.length >= 3
      ? extractNormalizedSegment(
          walkSlot,
          wSpec.backForearmClip,
          wSpec.backElbowPivot,
          wSpec.backWristPivot,
          [{ pct: wSpec.backElbowPivot, radiusPctW: 4.5, inkBorder: true, sampleOffsetPct: [0, 3] }],
          1.4,
          unitScale,
        ).part
      : null;

  // Build ONE clean straight-leg donor so both legs are 100.00% geometrically
  // identical and match the walk torso proportions!
  const flipLegX = Boolean(legSpec.flipHorizontal);
  const legDonor = buildLegDonorCanvas(legSlot, walkSlot.height, flipLegX);
  const mapLegPt = (p: PctPoint): PctPoint => [flipLegX ? 100 - p[0] : p[0], p[1]];
  const mapLegPoly = (poly: PctPoint[]): PctPoint[] => poly.map(mapLegPt);
  const mapLegOffset = (off: [number, number]): [number, number] => [
    flipLegX ? -off[0] : off[0],
    off[1],
  ];

  const legHip = mapLegPt(legSpec.hipPivot);
  const legKnee = mapLegPt(legSpec.kneePivot);
  const legAnkle = mapLegPt(legSpec.anklePivot);
  const kneeR = legSpec.kneeRadiusPctW ?? 6.2;
  const shinAnkleR = legSpec.ankleRadiusPctW ?? 5.2;

  const frontThighRes = extractNormalizedSegment(
    legDonor,
    mapLegPoly(legSpec.thighClip),
    legHip,
    legKnee,
    [
      { pct: legHip, radiusPctW: 8.2, sampleOffsetPct: mapLegOffset([0, 6]) },
      { pct: legKnee, radiusPctW: kneeR * 0.88, sampleOffsetPct: mapLegOffset([0, -4]) },
    ],
    1.1,
    unitScale,
    { center: legKnee, radiusPctW: kneeR },
  );
  const frontShinRes = extractNormalizedSegment(
    legDonor,
    mapLegPoly(legSpec.shinClip),
    legKnee,
    legAnkle,
    [
      { pct: legKnee, radiusPctW: kneeR * 0.96, inkBorder: true, sampleOffsetPct: mapLegOffset([0, 4]) },
      { pct: legAnkle, radiusPctW: shinAnkleR * 0.9, sampleOffsetPct: mapLegOffset([0, -3]) },
    ],
    1.0,
    unitScale,
    { center: legAnkle, radiusPctW: shinAnkleR },
  );

  const flipFootX = Boolean(footSpec?.flipHorizontal ?? legSpec.flipHorizontal);
  const footDonor =
    footSlot === legSlot && flipFootX === flipLegX
      ? legDonor
      : buildLegDonorCanvas(footSlot, walkSlot.height, flipFootX);
  const mapFootPt = (p: PctPoint): PctPoint => [flipFootX ? 100 - p[0] : p[0], p[1]];
  const mapFootPoly = (poly: PctPoint[]): PctPoint[] => poly.map(mapFootPt);
  const mapFootOffset = (off: [number, number]): [number, number] => [
    flipFootX ? -off[0] : off[0],
    off[1],
  ];
  const footAnkle = mapFootPt(footSpec?.anklePivot ?? legSpec.anklePivot);
  const footSoleY = footSpec?.soleY ?? legSpec.soleY;
  const footPoly = mapFootPoly(footSpec?.footClip ?? legSpec.footClip);
  const footAnkleR = footSpec?.ankleRadiusPctW ?? shinAnkleR;

  const frontFootRes = extractNormalizedFoot(
    footDonor,
    footPoly,
    footAnkle,
    footSoleY,
    [{ pct: footAnkle, radiusPctW: footAnkleR * 0.86, sampleOffsetPct: mapFootOffset([0, 3.2]) }],
    1.0,
    unitScale,
    { center: footAnkle, radiusPctW: footAnkleR },
  );

  // Clone identical geometry for back leg with gentle depth shading (0.86 brightness)
  const backLegBrightness = 0.86;
  const backThigh: NormalizedPartImage = {
    ...frontThighRes.part,
    url: applyBrightnessFilter(frontThighRes.canvas, backLegBrightness).toDataURL('image/png'),
  };
  const backShin: NormalizedPartImage = {
    ...frontShinRes.part,
    url: applyBrightnessFilter(frontShinRes.canvas, backLegBrightness).toDataURL('image/png'),
  };
  const backFoot: NormalizedFootImage = {
    ...frontFootRes.foot,
    url: applyBrightnessFilter(frontFootRes.canvas, backLegBrightness).toDataURL('image/png'),
  };

  const result: ExtractedCharacterRig = {
    idle: {
      aspect: idleAspect,
      fullUrl: idleFullUrl,
      bodyUrl: idleParts.bodyUrl,
      headUrl: idleParts.headUrl,
      leftLegUrl: idleParts.leftLegUrl,
      rightLegUrl: idleParts.rightLegUrl,
    },
    back: {
      aspect: backAspect,
      fullUrl: backFullUrl,
      bodyUrl: backParts.bodyUrl,
      headUrl: backParts.headUrl,
      leftLegUrl: backParts.leftLegUrl,
      rightLegUrl: backParts.rightLegUrl,
    },
    walk: {
      aspect: walkAspect,
      headUrl,
      torsoUrl,
      frontUpperArm,
      frontForearm,
      backUpperArm,
      backForearm,
      frontThigh: frontThighRes.part,
      frontShin: frontShinRes.part,
      frontFoot: frontFootRes.foot,
      backThigh,
      backShin,
      backFoot,
    },
  };

  extractedRigCache.set(charId, result);
  return result;
}

export function useExtractedSitcomRig(charId: CharacterId): ExtractedCharacterRig | null {
  const [rig, setRig] = useState<ExtractedCharacterRig | null>(
    () => extractedRigCache.get(charId) ?? null,
  );

  useEffect(() => {
    const cached = extractedRigCache.get(charId);
    if (cached) {
      setRig(cached);
      return;
    }

    let pending = pendingRigRequests.get(charId);
    if (!pending) {
      pending = buildCharacterRig(charId).finally(() => {
        pendingRigRequests.delete(charId);
      });
      pendingRigRequests.set(charId, pending);
    }

    let cancelled = false;
    pending.then((built) => {
      if (!cancelled && built) setRig(built);
    });
    return () => {
      cancelled = true;
    };
  }, [charId]);

  return rig;
}

export interface ExtractedNpcSprite {
  aspect: number;
  bodyUrl: string;
  headUrl: string;
}

const extractedNpcCache = new Map<string, ExtractedNpcSprite>();
const pendingNpcRequests = new Map<string, Promise<ExtractedNpcSprite | null>>();

async function buildNpcSprite(
  npcId: string,
  sourceUrl: string,
  slotIndex: number,
  headClip: PctPoint[],
  headPivot: PctPoint,
): Promise<ExtractedNpcSprite | null> {
  const srcCanvas = await loadKeyedSource(sourceUrl);
  if (!srcCanvas) return null;
  const slot = extractSlotCanvas(srcCanvas, slotIndex);
  const aspect = slot.width / Math.max(1, slot.height);
  const headErasePoly: PctPoint[] = headClip.map(([px, py], idx) =>
    idx >= 2 ? [px, Math.max(0, py - 2.0)] : [px, py],
  );
  const bodyUrl = extractBodyMinusRegions(slot, [headErasePoly], 2.0);
  const headUrl = extractFeatheredPart(
    slot,
    headClip,
    [{ pct: headPivot, radiusPctW: 5.8, sampleOffsetPct: [0, -2.5] }],
    2.0,
  );
  const built = { aspect, bodyUrl, headUrl };
  extractedNpcCache.set(npcId, built);
  return built;
}

export function useExtractedNpcSprite(
  npcId: string,
  sourceUrl: string | null,
  slotIndex: number,
  headClip: PctPoint[],
  headPivot: PctPoint,
): ExtractedNpcSprite | null {
  const [sprite, setSprite] = useState<ExtractedNpcSprite | null>(
    () => extractedNpcCache.get(npcId) ?? null,
  );

  useEffect(() => {
    if (!sourceUrl) return;
    const cached = extractedNpcCache.get(npcId);
    if (cached) {
      setSprite(cached);
      return;
    }

    let pending = pendingNpcRequests.get(npcId);
    if (!pending) {
      pending = buildNpcSprite(npcId, sourceUrl, slotIndex, headClip, headPivot).finally(() => {
        pendingNpcRequests.delete(npcId);
      });
      pendingNpcRequests.set(npcId, pending);
    }

    let cancelled = false;
    pending.then((built) => {
      if (!cancelled && built) setSprite(built);
    });
    return () => {
      cancelled = true;
    };
  }, [npcId, sourceUrl, slotIndex, headClip, headPivot]);

  return sprite;
}

export interface ExtractedSheetSlot {
  url: string;
  aspect: number;
}

const extractedSheetSlotsCache = new Map<string, ExtractedSheetSlot[]>();
const pendingSheetSlotRequests = new Map<string, Promise<ExtractedSheetSlot[]>>();

async function buildSheetSlots(
  sourceUrl: string,
  slotCount: number,
  alignBaseline = false,
): Promise<ExtractedSheetSlot[]> {
  const srcCanvas = await loadKeyedSource(sourceUrl);
  if (!srcCanvas) return [];
  const sharedBounds = alignBaseline ? measureSheetVerticalBounds(srcCanvas) : undefined;
  const slots: ExtractedSheetSlot[] = [];
  for (let i = 0; i < slotCount; i++) {
    const slotCanvas = extractSlotCanvas(srcCanvas, i, sharedBounds);
    slots.push({
      url: slotCanvas.toDataURL('image/png'),
      aspect: slotCanvas.width / Math.max(1, slotCanvas.height),
    });
  }
  extractedSheetSlotsCache.set(`${sourceUrl}:${slotCount}:${alignBaseline ? 1 : 0}`, slots);
  return slots;
}

export function useExtractedSheetSlots(
  sourceUrl: string | null,
  slotCount: number,
  alignBaseline = false,
): ExtractedSheetSlot[] {
  const cacheKey = sourceUrl ? `${sourceUrl}:${slotCount}:${alignBaseline ? 1 : 0}` : '';
  const [slots, setSlots] = useState<ExtractedSheetSlot[]>(
    () => (cacheKey ? extractedSheetSlotsCache.get(cacheKey) ?? [] : []),
  );

  useEffect(() => {
    if (!sourceUrl || !cacheKey) return;
    const cached = extractedSheetSlotsCache.get(cacheKey);
    if (cached) {
      setSlots(cached);
      return;
    }

    let pending = pendingSheetSlotRequests.get(cacheKey);
    if (!pending) {
      pending = buildSheetSlots(sourceUrl, slotCount, alignBaseline).finally(() => {
        pendingSheetSlotRequests.delete(cacheKey);
      });
      pendingSheetSlotRequests.set(cacheKey, pending);
    }

    let cancelled = false;
    pending.then((built) => {
      if (!cancelled && built.length > 0) setSlots(built);
    });
    return () => {
      cancelled = true;
    };
  }, [sourceUrl, slotCount, alignBaseline, cacheKey]);

  return slots;
}

