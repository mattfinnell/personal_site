/**
 * The world at a glance.
 *
 * The region map screen cannot descend the quadtree for 16 million tiles, so
 * the build emits one downsampled raster of the whole world — every 16th tile,
 * 256x256 — and the panel paints that to a canvas. It is a few KB, and it is
 * the only thing in the game that sees the entire world at once.
 */

import type { TileCode } from '../types';

export interface Minimap {
  size: number;
  /** World tiles per minimap pixel. */
  step: number;
  codes: TileCode[];
}

let cached: Minimap | null = null;
let loading: Promise<Minimap> | null = null;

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

export function loadMinimap(): Promise<Minimap> {
  if (cached) return Promise.resolve(cached);
  if (!loading) {
    loading = fetch(`${import.meta.env.BASE_URL}world/minimap.json`)
      .then((res) => res.json() as Promise<{ size: number; step: number; rle: string }>)
      .then((data) => {
        cached = { size: data.size, step: data.step, codes: decodeRle(data.rle, data.size * data.size) };
        return cached;
      });
  }
  return loading;
}

export function peekMinimap(): Minimap | null {
  return cached;
}
