/**
 * Lazy chunk loading.
 *
 * The client holds the quadtree index (~43 KB) and nothing else. As the player
 * walks, the store descends the tree for the chunk under them and the ring
 * around them:
 *
 *   - a uniform leaf is synthesized on the spot — the open ocean never costs a
 *     request, which is most of the world;
 *   - a detail leaf is fetched once, cached, and evicted LRU when the player
 *     has walked far enough away that it is cold.
 *
 * Lookups are synchronous. A tile in a chunk that has not arrived reports as
 * unloaded, and the player simply cannot step into it yet — which is why the
 * prefetch ring is wider than the camera.
 */

import { CHUNK, WORLD_CHUNKS, WORLD_TILES, clampY } from './geo';
import { descend, quadkey, type QuadNode, type WorldIndex } from './quadtree';
import type { TileCode } from '../types';

/** Chunks kept resident. At 4096 tiles each this is a few MB at most. */
const CACHE_LIMIT = 96;

export interface Chunk {
  key: string;
  cx: number;
  cy: number;
  /** Per-tile codes, or null when the chunk is a synthesized uniform region. */
  codes: TileCode[] | null;
  /** Set instead of `codes` for uniform regions. */
  fill?: TileCode;
  /** Event ids anchored inside this chunk. */
  events: string[];
}

const base = `${import.meta.env.BASE_URL}world/`;

let index: WorldIndex | null = null;
let indexPromise: Promise<WorldIndex> | null = null;

const cache = new Map<string, Chunk>();
const inFlight = new Map<string, Promise<void>>();
const failed = new Set<string>();
const listeners = new Set<() => void>();

/** Bumped whenever a chunk lands, so React can re-read the world. */
let version = 0;

function notify() {
  version += 1;
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getVersion(): number {
  return version;
}

export function isReady(): boolean {
  return index !== null;
}

/** Loads the quadtree index. Safe to call repeatedly. */
export function loadIndex(): Promise<WorldIndex> {
  if (index) return Promise.resolve(index);
  if (!indexPromise) {
    indexPromise = fetch(`${base}index.json`)
      .then((res) => res.json() as Promise<WorldIndex>)
      .then((loaded) => {
        index = loaded;
        notify();
        return loaded;
      });
  }
  return indexPromise;
}

/** Longitude wraps; latitude does not. */
export function normalizeChunk(cx: number, cy: number): { cx: number; cy: number } | undefined {
  if (cy < 0 || cy >= WORLD_CHUNKS) return undefined;
  return { cx: ((cx % WORLD_CHUNKS) + WORLD_CHUNKS) % WORLD_CHUNKS, cy };
}

/** RLE from the build script: `<code><count>` repeated. */
function decodeRle(rle: string, length: number): TileCode[] {
  const codes: TileCode[] = new Array(length);
  let at = 0;
  let i = 0;
  while (i < rle.length && at < length) {
    const code = rle[i] as TileCode;
    i += 1;
    let run = 0;
    while (i < rle.length && rle[i] >= '0' && rle[i] <= '9') {
      run = run * 10 + (rle.charCodeAt(i) - 48);
      i += 1;
    }
    for (let n = 0; n < run && at < length; n += 1) {
      codes[at] = code;
      at += 1;
    }
  }
  return codes;
}

function touch(chunk: Chunk) {
  // Map preserves insertion order, so re-inserting moves it to the back.
  cache.delete(chunk.key);
  cache.set(chunk.key, chunk);
}

function evict() {
  while (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next();
    if (oldest.done) break;
    cache.delete(oldest.value);
  }
}

function fetchChunk(key: string, cx: number, cy: number) {
  if (inFlight.has(key) || failed.has(key)) return;

  const promise = fetch(`${base}c/${key}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`chunk ${key}: ${res.status}`);
      return res.json() as Promise<{ rle: string; w: number; e?: string[] }>;
    })
    .then((data) => {
      cache.set(key, {
        key,
        cx,
        cy,
        codes: decodeRle(data.rle, data.w * data.w),
        events: data.e ?? [],
      });
      evict();
      notify();
    })
    .catch(() => {
      // A missing chunk should not wedge the game — it reads as unloaded and
      // the player is held at its edge.
      failed.add(key);
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
}

/**
 * The chunk covering a chunk-grid coordinate, or undefined while it is still
 * in flight. Kicks off the fetch on a miss.
 */
export function getChunk(cxRaw: number, cyRaw: number): Chunk | undefined {
  if (!index) return undefined;
  const norm = normalizeChunk(cxRaw, cyRaw);
  if (!norm) return undefined;
  const { cx, cy } = norm;

  const key = quadkey(cx, cy);
  const hit = cache.get(key);
  if (hit) {
    touch(hit);
    return hit;
  }

  const { node } = descend(index.root as QuadNode, cx, cy);

  if (node.k === 'u') {
    // Uniform region: no request, no per-tile storage.
    const chunk: Chunk = { key, cx, cy, codes: null, fill: node.fill, events: [] };
    cache.set(key, chunk);
    evict();
    return chunk;
  }

  fetchChunk(key, cx, cy);
  return undefined;
}

/** Warm the ring around a chunk so walking does not stall at a chunk seam. */
export function prefetch(cx: number, cy: number, radius = 2) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      getChunk(cx + dx, cy + dy);
    }
  }
}

/** Tile code at a world tile, or undefined when its chunk has not loaded. */
export function worldTileAt(x: number, y: number): TileCode | undefined {
  if (y < 0 || y >= WORLD_TILES) return undefined;
  const wx = ((x % WORLD_TILES) + WORLD_TILES) % WORLD_TILES;
  const chunk = getChunk(Math.floor(wx / CHUNK), Math.floor(y / CHUNK));
  if (!chunk) return undefined;
  if (chunk.codes === null) return chunk.fill;
  return chunk.codes[(y % CHUNK) * CHUNK + (wx % CHUNK)];
}

/** Chunk coordinate containing a world tile. */
export function chunkOf(x: number, y: number): { cx: number; cy: number } {
  const wx = ((x % WORLD_TILES) + WORLD_TILES) % WORLD_TILES;
  return { cx: Math.floor(wx / CHUNK), cy: Math.floor(clampY(y) / CHUNK) };
}

/** For the debug/status readout: how much of the world is resident. */
export function stats() {
  let detail = 0;
  for (const chunk of cache.values()) if (chunk.codes) detail += 1;
  return { cached: cache.size, detail, inFlight: inFlight.size, version };
}
