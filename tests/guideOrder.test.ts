import { describe, expect, it } from 'vitest';
import { validOrder, moveNeighbor, applyDrop } from '../src/lib/guideOrder';

describe('validOrder', () => {
  it('accepts exact permutations of 0..n-1', () => {
    expect(validOrder([0, 1, 2], 3)).toBe(true);
    expect(validOrder([2, 0, 1], 3)).toBe(true);
    expect(validOrder([0], 1)).toBe(true);
  });

  it('rejects wrong length, duplicates, out-of-range and non-integers', () => {
    expect(validOrder([0, 1], 3)).toBe(false);
    expect(validOrder([0, 1, 2, 3], 3)).toBe(false);
    expect(validOrder([0, 0, 1], 3)).toBe(false);
    expect(validOrder([0, 1, 3], 3)).toBe(false);
    expect(validOrder([-1, 1, 2], 3)).toBe(false);
    expect(validOrder([0.5, 1, 2], 3)).toBe(false);
  });

  it('rejects non-arrays and null', () => {
    expect(validOrder(null, 3)).toBe(false);
    expect(validOrder('012', 3)).toBe(false);
    expect(validOrder({ 0: 0, 1: 1, 2: 2 }, 3)).toBe(false);
  });
});

describe('moveNeighbor', () => {
  const base = [0, 1, 2];

  it('swaps with the neighbour in the given direction', () => {
    expect(moveNeighbor(base, 0, 1)).toEqual([1, 0, 2]);
    expect(moveNeighbor(base, 1, -1)).toEqual([1, 0, 2]);
    expect(moveNeighbor(base, 2, -1)).toEqual([0, 2, 1]);
  });

  it('returns null at the boundaries and for unknown sections', () => {
    expect(moveNeighbor(base, 0, -1)).toBeNull();
    expect(moveNeighbor(base, 2, 1)).toBeNull();
    expect(moveNeighbor(base, 9, 1)).toBeNull();
  });

  it('does not mutate the input', () => {
    const input = [0, 1, 2];
    moveNeighbor(input, 0, 1);
    expect(input).toEqual([0, 1, 2]);
  });
});

describe('applyDrop', () => {
  it('moves the dragged section onto the target slot', () => {
    expect(applyDrop([0, 1, 2], 0, 2)).toEqual([1, 2, 0]);
    expect(applyDrop([0, 1, 2], 2, 0)).toEqual([2, 0, 1]);
    expect(applyDrop([3, 1, 2], 3, 1)).toEqual([1, 3, 2]);
  });

  it('is a no-op when dropping onto itself', () => {
    expect(applyDrop([0, 1, 2], 1, 1)).toEqual([0, 1, 2]);
  });
});