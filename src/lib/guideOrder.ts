// Pure order helpers for the movable guide sections, extracted from
// pages/Guide.tsx so they can be unit-tested without rendering React.
// The storage key stays in Guide.tsx; these functions never touch storage.

/** Stored order is trusted only when it is a valid permutation of 0..n-1. */
export function validOrder(order: unknown, len: number): order is number[] {
  if (!Array.isArray(order) || order.length !== len) return false;
  const seen = new Set(order);
  return (
    seen.size === len &&
    order.every((v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < len)
  );
}

/** Swap the section at `from` one slot up (-1) or down (+1); null when impossible. */
export function moveNeighbor(order: number[], from: number, dir: -1 | 1): number[] | null {
  const pos = order.indexOf(from);
  const to = pos + dir;
  if (pos < 0 || to < 0 || to >= order.length) return null;
  const next = [...order];
  [next[pos], next[to]] = [next[to], next[pos]];
  return next;
}

/** Drag-and-drop: the dragged item takes the target's ORIGINAL slot;
 *  the others keep their relative order and shift over. */
export function applyDrop(order: number[], from: number, target: number): number[] {
  const next = order.filter((v) => v !== from);
  const at = Math.min(order.indexOf(target), next.length);
  next.splice(at, 0, from);
  return next;
}