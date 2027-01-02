// Gliding the agents list to a new scroll position. Herdr's ScrollHandle only jumps, so the list
// jumps and every row starts shifted back to where it was on screen, then eases home natively.

export const SLIDE = 400; // ms

// Where scroll_to_item leaves the list: the smallest move that shows row "at" whole.
export function reveal(rows, at, offset, viewport) {
  const total = rows.reduce((sum, r) => sum + r.h, 0);
  const top = rows.slice(0, at).reduce((sum, r) => sum + r.h, 0);
  const now = Math.max(0, Math.min(offset, total - viewport));
  if (top < now) return top;
  return Math.max(now, top + rows[at].h - viewport);
}

// The native "ease-in-out", CSS's cubic-bezier(0.42, 0, 0.58, 1).
export function easeInOut(t) {
  if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1;
  let lo = 0, hi = 1, s = t;
  for (let i = 0; i < 20; i++) {
    s = (lo + hi) / 2;
    if (3 * (1 - s) ** 2 * s * 0.42 + 3 * (1 - s) * s * s * 0.58 + s ** 3 < t) lo = s; else hi = s;
  }
  return 3 * (1 - s) * s * s + s ** 3;
}

// How far row "key" still is from home; "at" is when it set off, null before that.
export function drift({ from, at }, key, now) {
  const start = from?.get(key) ?? 0;
  return at == null ? start : start * (1 - easeInOut((now - at) / SLIDE));
}

// Each row's starting shift: where it is on screen now less where it will be. A new row moves with the scroll.
export function slide(prev, next, now) {
  const seen = new Map();
  let y = -prev.offset;
  for (const r of prev.rows) { seen.set(r.key, y + drift(prev, r.key, now)); y += r.h; }
  const from = new Map();
  y = -next.offset;
  for (const r of next.rows) { from.set(r.key, seen.has(r.key) ? seen.get(r.key) - y : next.offset - prev.offset); y += r.h; }
  return from;
}
