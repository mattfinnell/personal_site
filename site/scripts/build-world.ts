/**
 * Builds the world.
 *
 * 1. Rasterize Natural Earth land polygons into a 4096x4096 landmask.
 * 2. Generate every chunk's tiles from that mask plus the terrain synthesizer.
 * 3. Collapse the quadtree — uniform regions (mostly open ocean) become single
 *    leaves and their chunk files are never written at all.
 * 4. Index the events database into the same quadtree.
 *
 * Output lands in `public/world/`, which Vite copies into the build as-is, so
 * the whole thing is a static site with no server behind it.
 *
 *   pnpm run build:world
 */

import { createRequire } from 'node:module';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';
import { EVENTS } from '../src/data/events';
import type { TileCode } from '../src/pokemon/types';
import {
  CHUNK,
  MAX_DEPTH,
  WORLD_CHUNKS,
  WORLD_TILES,
  latToTileY,
  lonToTileX,
} from '../src/pokemon/world/geo';
import { compress, quadkey } from '../src/pokemon/world/quadtree';
import { tileAt, uniformFill } from './terrain';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'public', 'world');

// Loaded through require so the script runs on Node 20, which does not take
// import attributes.
const land110m = createRequire(import.meta.url)('world-atlas/land-110m.json');

/** Bumped whenever the generator changes, so stale client caches are dropped. */
const VERSION = 1;

/** Edge of the minimap raster the region map screen draws. */
const MINIMAP = 256;
const MINIMAP_STEP = WORLD_TILES / MINIMAP;

/* --- 1. landmask ---------------------------------------------------------- */

/**
 * Even-odd scanline fill. Holes come free: a lake ring inside a continent ring
 * flips parity back to water without needing to be treated specially.
 */
function rasterizeLand(): Uint8Array {
  const mask = new Uint8Array(WORLD_TILES * WORLD_TILES);
  // The typing on world-atlas' JSON is loose; the shape is a known land layer.
  const geo = feature(land110m as never, (land110m as never as { objects: { land: unknown } }).objects.land) as {
    type: string;
    geometry?: { type: string; coordinates: number[][][] | number[][][][] };
    features?: Array<{ geometry: { type: string; coordinates: number[][][] | number[][][][] } }>;
  };

  const polygons: number[][][] = [];
  const collect = (g: { type: string; coordinates: number[][][] | number[][][][] }) => {
    if (g.type === 'Polygon') polygons.push(g.coordinates as number[][][]);
    else if (g.type === 'MultiPolygon') for (const p of g.coordinates as number[][][][]) polygons.push(p);
  };
  if (geo.features) for (const f of geo.features) collect(f.geometry);
  else if (geo.geometry) collect(geo.geometry);

  for (const rings of polygons) {
    // Project the whole polygon into tile space once.
    const projected = rings.map((ring) => ring.map(([lon, lat]) => [lonToTileX(lon), latToTileY(lat)]));

    let minY = Infinity;
    let maxY = -Infinity;
    for (const ring of projected) {
      for (const [, y] of ring) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }

    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(WORLD_TILES - 1, Math.ceil(maxY));

    for (let py = y0; py <= y1; py += 1) {
      const scan = py + 0.5;
      const crossings: number[] = [];

      for (const ring of projected) {
        for (let i = 0, n = ring.length; i < n; i += 1) {
          const [ax, ay] = ring[i];
          const [bx, by] = ring[(i + 1) % n];
          if (ay === by) continue;
          if (scan < Math.min(ay, by) || scan >= Math.max(ay, by)) continue;
          crossings.push(ax + ((scan - ay) / (by - ay)) * (bx - ax));
        }
      }

      if (crossings.length < 2) continue;
      crossings.sort((a, b) => a - b);

      const row = py * WORLD_TILES;
      for (let i = 0; i + 1 < crossings.length; i += 2) {
        const x0 = Math.max(0, Math.ceil(crossings[i] - 0.5));
        const x1 = Math.min(WORLD_TILES - 1, Math.floor(crossings[i + 1] - 0.5));
        for (let x = x0; x <= x1; x += 1) mask[row + x] = 1;
      }
    }
  }

  return mask;
}

/* --- 2. chunk generation -------------------------------------------------- */

/** Run-length encoding: `<code><count>` repeated. No tile code is a digit. */
function encodeRle(codes: TileCode[]): string {
  let out = '';
  let i = 0;
  while (i < codes.length) {
    const code = codes[i];
    let run = 1;
    while (i + run < codes.length && codes[i + run] === code) run += 1;
    out += code + run;
    i += run;
  }
  return out;
}

function main() {
  const started = Date.now();
  console.log('rasterizing land…');
  const mask = rasterizeLand();

  const land = {
    isLand: (x: number, y: number) => {
      if (y < 0 || y >= WORLD_TILES) return false;
      const wx = ((x % WORLD_TILES) + WORLD_TILES) % WORLD_TILES;
      return mask[y * WORLD_TILES + wx] === 1;
    },
  };

  let landTiles = 0;
  for (let i = 0; i < mask.length; i += 1) landTiles += mask[i];
  console.log(`  land: ${((landTiles / mask.length) * 100).toFixed(1)}% of the Mercator square`);

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, 'c'), { recursive: true });

  console.log('generating chunks…');

  /** Uniform fill per chunk, or undefined when the chunk has real detail. */
  const fills: Array<TileCode | undefined> = new Array(WORLD_CHUNKS * WORLD_CHUNKS);
  const minimap: TileCode[] = new Array(MINIMAP * MINIMAP).fill('~');
  const pending: Array<{ key: string; rle: string }> = [];

  for (let cy = 0; cy < WORLD_CHUNKS; cy += 1) {
    for (let cx = 0; cx < WORLD_CHUNKS; cx += 1) {
      const ox = cx * CHUNK;
      const oy = cy * CHUNK;

      // Open-ocean fast path: no land in or next to the chunk means the noise
      // fields never get consulted, which is most of the planet.
      let touchesLand = false;
      for (let y = oy - 1; y <= oy + CHUNK && !touchesLand; y += 1) {
        for (let x = ox - 1; x <= ox + CHUNK; x += 1) {
          if (land.isLand(x, y)) {
            touchesLand = true;
            break;
          }
        }
      }

      if (!touchesLand) {
        fills[cy * WORLD_CHUNKS + cx] = '~';
        continue;
      }

      const codes: TileCode[] = new Array(CHUNK * CHUNK);
      for (let y = 0; y < CHUNK; y += 1) {
        for (let x = 0; x < CHUNK; x += 1) {
          codes[y * CHUNK + x] = tileAt(ox + x, oy + y, land);
        }
      }

      // Sample into the minimap while the chunk is still in hand.
      for (let y = 0; y < CHUNK; y += MINIMAP_STEP) {
        for (let x = 0; x < CHUNK; x += MINIMAP_STEP) {
          const mx = (ox + x) / MINIMAP_STEP;
          const my = (oy + y) / MINIMAP_STEP;
          minimap[my * MINIMAP + mx] = codes[y * CHUNK + x];
        }
      }

      const fill = uniformFill(codes);
      fills[cy * WORLD_CHUNKS + cx] = fill;
      if (!fill) pending.push({ key: quadkey(cx, cy), rle: encodeRle(codes) });
    }
  }

  /* --- 3. compress ------------------------------------------------------- */

  const { root, chunks } = compress((cx, cy) => fills[cy * WORLD_CHUNKS + cx]);

  /* --- 4. events --------------------------------------------------------- */

  console.log('indexing events…');
  const byChunk = new Map<string, string[]>();
  const placed = EVENTS.map((event) => {
    let x = Math.floor(lonToTileX(event.lon));
    let y = Math.floor(latToTileY(event.lat));

    // Small islands can fall through a 110m coastline at this tile size. Snap
    // to the nearest land tile so an event never sits in open water.
    if (!land.isLand(x, y)) {
      let best: { x: number; y: number; d: number } | undefined;
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          if (!land.isLand(x + dx, y + dy)) continue;
          const d = dx * dx + dy * dy;
          if (!best || d < best.d) best = { x: x + dx, y: y + dy, d };
        }
      }
      if (best) {
        x = best.x;
        y = best.y;
      }
    }

    const key = quadkey(Math.floor(x / CHUNK), Math.floor(y / CHUNK));
    const list = byChunk.get(key);
    if (list) list.push(event.id);
    else byChunk.set(key, [event.id]);

    // Denormalized on purpose: the runtime queries this file and never imports
    // the authoring source, so the built DB is the only thing the game reads.
    return { ...event, x, y, key };
  });

  /* --- write ------------------------------------------------------------- */

  for (const { key, rle } of pending) {
    writeFileSync(
      join(OUT, 'c', `${key}.json`),
      JSON.stringify({ k: key, w: CHUNK, rle, e: byChunk.get(key) ?? [] }),
    );
  }

  writeFileSync(
    join(OUT, 'index.json'),
    JSON.stringify({ version: VERSION, depth: MAX_DEPTH, chunk: CHUNK, chunks, root }),
  );

  writeFileSync(
    join(OUT, 'minimap.json'),
    JSON.stringify({ version: VERSION, size: MINIMAP, step: MINIMAP_STEP, rle: encodeRle(minimap) }),
  );

  writeFileSync(
    join(OUT, 'events.json'),
    JSON.stringify({ version: VERSION, rows: placed }),
  );

  const indexBytes = JSON.stringify(root).length;
  console.log(
    `done in ${((Date.now() - started) / 1000).toFixed(1)}s\n` +
      `  chunks written: ${chunks} of ${WORLD_CHUNKS * WORLD_CHUNKS} (${(
        (1 - chunks / (WORLD_CHUNKS * WORLD_CHUNKS)) *
        100
      ).toFixed(1)}% collapsed)\n` +
      `  index: ${(indexBytes / 1024).toFixed(1)} KB\n` +
      `  events: ${placed.length} across ${byChunk.size} chunks`,
  );
}

main();
