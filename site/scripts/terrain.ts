/**
 * Build-time terrain synthesis.
 *
 * Coastlines are real — they come from the Natural Earth land polygons that
 * `build-world.ts` rasterizes into a landmask. Everything inland is generated,
 * because a landmask is all the shipped dataset gives us: relief comes from
 * ridged noise, and biome comes from latitude crossed with a humidity field so
 * the climate bands break up into deserts and forests instead of reading as
 * stripes.
 *
 * All of it is deterministic — same input, same world, every build.
 */

import type { TileCode } from '../src/pokemon/types';
import { tileYToLat } from '../src/pokemon/world/geo';

/* --- noise ---------------------------------------------------------------- */

const SEED = 20260725;

/** Integer hash — cheap, stable across platforms, good enough for terrain. */
function hash(x: number, y: number, salt: number): number {
  let h = (x * 374761393 + y * 668265263 + salt * 1442695040 + SEED) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Value noise on a lattice of the given cell size. */
function valueNoise(x: number, y: number, cell: number, salt: number): number {
  const gx = x / cell;
  const gy = y / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = smooth(gx - x0);
  const fy = smooth(gy - y0);

  const a = hash(x0, y0, salt);
  const b = hash(x0 + 1, y0, salt);
  const c = hash(x0, y0 + 1, salt);
  const d = hash(x0 + 1, y0 + 1, salt);

  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Stacked octaves, normalised to 0..1. */
function fbm(x: number, y: number, cell: number, octaves: number, salt: number): number {
  let sum = 0;
  let amp = 1;
  let total = 0;
  let size = cell;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise(x, y, size, salt + i * 101) * amp;
    total += amp;
    amp *= 0.5;
    size /= 2;
  }
  return sum / total;
}

/** Ridged noise reads as mountain chains rather than rolling blobs. */
function ridged(x: number, y: number, cell: number, salt: number): number {
  let sum = 0;
  let amp = 1;
  let total = 0;
  let size = cell;
  for (let i = 0; i < 4; i += 1) {
    const n = 1 - Math.abs(valueNoise(x, y, size, salt + i * 331) * 2 - 1);
    sum += n * n * amp;
    total += amp;
    amp *= 0.5;
    size /= 2;
  }
  return sum / total;
}

/* --- terrain -------------------------------------------------------------- */

export interface LandSampler {
  /** True when the tile is on land. Handles wrap and out-of-bounds itself. */
  isLand: (x: number, y: number) => boolean;
}

/**
 * Height in 0..1. Ridges are pushed up where the continental mass field is
 * high, so ranges sit inland rather than running out into the sea.
 */
function elevation(x: number, y: number): number {
  const mass = fbm(x, y, 220, 3, 11);
  const chain = ridged(x, y, 130, 29);
  return chain * (0.35 + 0.75 * mass);
}

/** 0 = arid, 1 = wet. Breaks the latitude bands into real-looking climates. */
function humidity(x: number, y: number): number {
  return fbm(x, y, 190, 4, 71);
}

/**
 * Small-scale cover variation — which of two plausible tiles a biome puts
 * down. This has to be a coherent field rather than a per-tile hash, or the
 * boreal belt comes out as television static: ugly to look at, and it destroys
 * the run-length encoding the chunk files depend on.
 */
function cover(x: number, y: number): number {
  return fbm(x, y, 14, 2, 137);
}

/**
 * Latitude gives the base climate; the noise fields decide what actually grows.
 * Bands follow the real ones loosely: ice cap, boreal, temperate, the dry
 * horse-latitude belt around 15-33 degrees, then the tropics.
 */
function biome(absLat: number, wet: number, detail: number): TileCode {
  if (absLat > 72) return 'n';
  if (absLat > 60) return detail < 0.55 ? 'n' : '#';
  if (absLat > 45) return wet > 0.45 ? '#' : detail < 0.3 ? ',' : '.';
  if (absLat > 33) return wet > 0.58 ? '#' : detail < 0.35 ? '.' : ',';
  if (absLat > 14) {
    // The dry belt — deserts only where the humidity field agrees.
    if (wet < 0.42) return 'y';
    return wet > 0.62 ? '#' : '.';
  }
  return wet > 0.38 ? '#' : 'y';
}

/**
 * The tile code for one world tile. Ocean is decided by the landmask; land is
 * decided by height first (snow, rock) and biome second.
 */
export function tileAt(x: number, y: number, land: LandSampler): TileCode {
  if (!land.isLand(x, y)) return '~';

  const lat = tileYToLat(y + 0.5);
  const absLat = Math.abs(lat);

  // Coast: any land tile touching water gets a beach, minus the cold ones.
  const coastal =
    !land.isLand(x - 1, y) || !land.isLand(x + 1, y) || !land.isLand(x, y - 1) || !land.isLand(x, y + 1);
  if (coastal && absLat < 60 && hash(x, y, 7) < 0.75) return 'q';

  const height = elevation(x, y);
  const wet = humidity(x, y);
  const detail = cover(x, y);

  // Snowline drops as you go north — sea level is already frozen past ~72.
  const snowline = 0.74 - Math.max(0, absLat - 35) * 0.008;
  if (height > snowline) return 'n';
  // A summit band between the rock line and the permanent snow — tall
  // enough that its silhouette bleeds above the ridgeline around it.
  if (height > snowline - 0.06) return 'P';
  if (height > 0.6) return 'M';

  const code = biome(absLat, wet, detail);

  // A sparse scatter of flowers so the temperate belt is not one flat green.
  if (code === '.' && hash(x, y, 3) > 0.97) return 'f';
  return code;
}

/**
 * Fast path for the compressor: a chunk sitting entirely in open ocean is one
 * tile code, and the whole subtree under it can be thrown away.
 */
export function uniformFill(codes: TileCode[]): TileCode | undefined {
  const first = codes[0];
  for (let i = 1; i < codes.length; i += 1) if (codes[i] !== first) return undefined;
  return first;
}
