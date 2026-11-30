import { ROOM_WIDTH, Vec2, WalkBounds } from '../greybox/greyboxLogic';

export function computeDepthScale(
  y: number,
  walkBounds: WalkBounds,
  minScale = 0.88,
  maxScale = 1.08,
): number {
  if (walkBounds.height <= 0) return 1.0;
  const t = Math.min(Math.max((y - walkBounds.y) / walkBounds.height, 0), 1);
  return Number((minScale + (maxScale - minScale) * t).toFixed(4));
}

export function computeCameraOffsetX(
  focusX: number,
  sceneWidth: number,
  viewportWidth = ROOM_WIDTH,
): number {
  if (sceneWidth <= viewportWidth) return 0;
  const desired = focusX - viewportWidth / 2;
  return Math.round(Math.min(Math.max(desired, 0), sceneWidth - viewportWidth));
}

export function sortRenderablesByDepth<T extends { position: Vec2 }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.position.y - b.position.y);
}
