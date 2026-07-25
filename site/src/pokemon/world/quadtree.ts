/**
 * The world's index is a compressed quadtree over the Mercator square.
 *
 * Only ~29% of Earth is land, and the open ocean is the same tile all the way
 * down. So the tree is collapsed bottom-up: any four siblings that are all the
 * same uniform fill become a single leaf. The mid-Pacific ends up as a handful
 * of shallow nodes instead of thousands of chunks, and the client never
 * requests a chunk file for water it can generate itself.
 *
 * Node addresses are quadkeys — the standard slippy-map digit string, one
 * digit per level, 0=NW 1=NE 2=SW 3=SE.
 */

import { MAX_DEPTH, WORLD_CHUNKS } from './geo';
import type { TileCode } from '../types';

/** A region that is one tile code all the way down — synthesized, never fetched. */
export interface UniformLeaf {
  k: 'u';
  fill: TileCode;
}

/** A depth-MAX_DEPTH chunk with real per-tile detail, fetched by quadkey. */
export interface ChunkLeaf {
  k: 'c';
}

/** An interior node, children in quadkey digit order: NW, NE, SW, SE. */
export interface Branch {
  k: 'b';
  c: [QuadNode, QuadNode, QuadNode, QuadNode];
}

export type QuadNode = UniformLeaf | ChunkLeaf | Branch;

export interface WorldIndex {
  /** Bumped when the generator changes, so stale caches are not reused. */
  version: number;
  depth: number;
  chunk: number;
  root: QuadNode;
  /** How many detail chunks exist — purely for reporting. */
  chunks: number;
}

/** Quadkey for a chunk-grid coordinate at MAX_DEPTH. */
export function quadkey(cx: number, cy: number, depth = MAX_DEPTH): string {
  let key = '';
  for (let level = depth; level > 0; level -= 1) {
    const bit = 1 << (level - 1);
    key += String((cx & bit ? 1 : 0) + (cy & bit ? 2 : 0));
  }
  return key;
}

/** Inverse of `quadkey` — the chunk-grid coordinate a key addresses. */
export function fromQuadkey(key: string): { cx: number; cy: number; depth: number } {
  let cx = 0;
  let cy = 0;
  for (const digit of key) {
    cx <<= 1;
    cy <<= 1;
    const d = Number(digit);
    if (d & 1) cx |= 1;
    if (d & 2) cy |= 1;
  }
  return { cx, cy, depth: key.length };
}

export interface Descent {
  node: UniformLeaf | ChunkLeaf;
  /** Depth the walk stopped at — less than MAX_DEPTH means a collapsed region. */
  depth: number;
  /** Quadkey of the node that was landed on. */
  key: string;
}

/**
 * Walk from the root toward a chunk coordinate, stopping at the first leaf.
 * A uniform leaf found at depth 3 means that whole 1/64th of the world is one
 * tile code, and everything below it was collapsed away at build time.
 */
export function descend(root: QuadNode, cx: number, cy: number): Descent {
  let node = root;
  let key = '';

  for (let depth = 0; depth < MAX_DEPTH; depth += 1) {
    if (node.k !== 'b') return { node, depth, key };
    const bit = 1 << (MAX_DEPTH - depth - 1);
    const digit = (cx & bit ? 1 : 0) + (cy & bit ? 2 : 0);
    key += String(digit);
    node = node.c[digit];
  }

  // Reaching the bottom means a real chunk (a branch here would be malformed).
  return { node: node.k === 'b' ? { k: 'c' } : node, depth: MAX_DEPTH, key };
}

/**
 * Collapse a fully-built tree bottom-up. `uniformFill` reports the single tile
 * code a chunk is made of, or undefined when it has detail worth keeping.
 */
export function compress(
  uniformFill: (cx: number, cy: number) => TileCode | undefined,
): { root: QuadNode; chunks: number } {
  let chunks = 0;

  const build = (cx: number, cy: number, depth: number): QuadNode => {
    if (depth === MAX_DEPTH) {
      const fill = uniformFill(cx, cy);
      if (fill) return { k: 'u', fill };
      chunks += 1;
      return { k: 'c' };
    }

    const step = 1 << (MAX_DEPTH - depth - 1);
    const c: QuadNode[] = [
      build(cx, cy, depth + 1),
      build(cx + step, cy, depth + 1),
      build(cx, cy + step, depth + 1),
      build(cx + step, cy + step, depth + 1),
    ];

    const first = c[0];
    if (first.k === 'u' && c.every((child) => child.k === 'u' && child.fill === first.fill)) {
      return first;
    }
    return { k: 'b', c: c as Branch['c'] };
  };

  return { root: build(0, 0, 0), chunks };
}

/** Every chunk coordinate the tree kept detail for. */
export function detailChunks(root: QuadNode): Array<{ cx: number; cy: number; key: string }> {
  const out: Array<{ cx: number; cy: number; key: string }> = [];
  for (let cy = 0; cy < WORLD_CHUNKS; cy += 1) {
    for (let cx = 0; cx < WORLD_CHUNKS; cx += 1) {
      if (descend(root, cx, cy).node.k === 'c') out.push({ cx, cy, key: quadkey(cx, cy) });
    }
  }
  return out;
}
