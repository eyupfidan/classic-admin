import { clamp } from './utils.js';

/** The largest centered area with the given ratio (width / height); the whole picture without one. */
export function fitRatio(width, height, ratio) {
  if (!ratio) return { x: 0, y: 0, width, height };
  const w = Math.min(width, height * ratio);
  const h = w / ratio;
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
}

/**
 * Moves an edge or corner of a rectangle. `handle` is made of n, s, e and w, or `move`.
 * The result stays inside the bounds and keeps the ratio, which is only possible for corners.
 */
export function dragCrop(rect, handle, dx, dy, bounds, ratio) {
  if (handle === 'move') {
    return { ...rect, x: clamp(rect.x + dx, 0, bounds.width - rect.width), y: clamp(rect.y + dy, 0, bounds.height - rect.height) };
  }
  let left = rect.x;
  let top = rect.y;
  let right = rect.x + rect.width;
  let bottom = rect.y + rect.height;
  const least = Math.min(10, bounds.width, bounds.height);
  if (handle.includes('w')) left = clamp(left + dx, 0, right - least);
  if (handle.includes('e')) right = clamp(right + dx, left + least, bounds.width);
  if (handle.includes('n')) top = clamp(top + dy, 0, bottom - least);
  if (handle.includes('s')) bottom = clamp(bottom + dy, top + least, bounds.height);
  if (ratio && handle.length === 2) {
    const roomX = handle.includes('w') ? right : bounds.width - left;
    const roomY = handle.includes('n') ? bottom : bounds.height - top;
    const width = Math.min(Math.max(right - left, (bottom - top) * ratio), roomX, roomY * ratio);
    if (handle.includes('w')) left = right - width;
    else right = left + width;
    if (handle.includes('n')) top = bottom - width / ratio;
    else bottom = top + width / ratio;
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** Whole pixels inside the bounds. */
export function roundCrop(rect, bounds) {
  const x = clamp(Math.round(rect.x), 0, bounds.width - 1);
  const y = clamp(Math.round(rect.y), 0, bounds.height - 1);
  return { x, y, width: clamp(Math.round(rect.width), 1, bounds.width - x), height: clamp(Math.round(rect.height), 1, bounds.height - y) };
}
