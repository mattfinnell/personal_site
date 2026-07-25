/**
 * The real-world anchor the hand-authored home region is pinned to.
 *
 * One local region tile is exactly one world tile, so a straight lat/lon
 * projection through here is enough to place every authored town at the
 * spot that is really that distance and bearing from Seattle — the region
 * is small enough, and far enough from the poles, that Mercator's distortion
 * barely moves within it.
 *
 * Split out from `region.ts` so `gyms.ts` can project each town's real
 * coordinate into a door position without importing the region grid (which
 * itself imports `gyms.ts`, for the door-carving loop).
 */

import { latToTileY, lonToTileX } from './geo';

export const REGION_W = 52;
export const REGION_H = 98;

/** Real Seattle, and the authored tile that stands for it. */
const SEATTLE = { lat: 47.6062, lon: -122.3321 };
const SEATTLE_LOCAL = { x: 18, y: 52 };

/** World tile the region's local (0,0) sits on. */
export const ORIGIN = {
  x: Math.round(lonToTileX(SEATTLE.lon)) - SEATTLE_LOCAL.x,
  y: Math.round(latToTileY(SEATTLE.lat)) - SEATTLE_LOCAL.y,
} as const;

export function toWorld(x: number, y: number) {
  return { x: x + ORIGIN.x, y: y + ORIGIN.y };
}

export function toLocal(x: number, y: number) {
  return { x: x - ORIGIN.x, y: y - ORIGIN.y };
}

/** Real lat/lon projected straight to a local region tile. */
export function localOf(lat: number, lon: number): { x: number; y: number } {
  return toLocal(Math.round(lonToTileX(lon)), Math.round(latToTileY(lat)));
}
