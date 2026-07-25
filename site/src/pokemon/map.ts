/**
 * The game's view of the world.
 *
 * Everything the overworld asks about a tile comes through here, and there are
 * three layers behind it, checked in order:
 *
 *   1. the hand-authored home region (`world/region.ts`),
 *   2. the generated world, streamed in by chunk (`world/chunkStore.ts`),
 *   3. nothing — the chunk has not arrived yet, and the tile reads as unloaded.
 *
 * Unloaded is deliberately not walkable. Walking to the edge of what has
 * loaded stops you for the moment it takes the next chunk to land, rather than
 * dropping you into a hole.
 */

import { objectAt as eventObjectAt } from './world/eventObjects';
import { worldTileAt } from './world/chunkStore';
import { FLIGHT_OBJECTS, REGION_OBJECTS, REGION_START, STATION_POS, inRegion, regionTileAt } from './world/region';
import { GYMS } from './gyms';
import { toLocal } from './world/region';
import type { Dir, MapObject, TileCode } from './types';

export { WORLD_TILES, CHUNK, WORLD_CHUNKS } from './world/geo';
export { STATION_POS };

const WALKABLE = new Set<TileCode>(['.', ',', 'f', 'y', '=', 'H', 'u', 'n', 'b', 'D', 'q', 'd']);

export const PLAYER_START = REGION_START;

/** Authored objects, keyed by world tile — the region's, plus every transit gate. */
const AUTHORED_OBJECT_AT = new Map<string, MapObject>();
for (const obj of REGION_OBJECTS) AUTHORED_OBJECT_AT.set(`${obj.x},${obj.y}`, obj);
for (const obj of FLIGHT_OBJECTS) AUTHORED_OBJECT_AT.set(`${obj.x},${obj.y}`, obj);

/** The authored objects that need a sprite drawn for them. */
export const OBJECTS: MapObject[] = [...REGION_OBJECTS, ...FLIGHT_OBJECTS];

/**
 * Tile code at a world coordinate, or undefined when its chunk has not loaded.
 */
export function tileAt(x: number, y: number): TileCode | undefined {
  return regionTileAt(x, y) ?? worldTileAt(x, y);
}

/** Tile code for rendering, where unloaded has to draw as something. */
export function tileAtOr(x: number, y: number, fallback: TileCode): TileCode {
  return tileAt(x, y) ?? fallback;
}

export function objectAt(x: number, y: number): MapObject | undefined {
  return AUTHORED_OBJECT_AT.get(`${x},${y}`) ?? eventObjectAt(x, y);
}

export function isWalkable(x: number, y: number): boolean {
  const obj = objectAt(x, y);
  if (obj && obj.trigger === 'talk') return false;
  const tile = tileAt(x, y);
  return tile !== undefined && WALKABLE.has(tile);
}

/** Open water — dry land moves through `isWalkable`, this is the swim check. */
export function isWater(x: number, y: number): boolean {
  return tileAt(x, y) === '~';
}

/**
 * Ledges are one-way: you can only hop them heading south, clearing the ledge
 * tile itself and landing on the tile past it.
 */
export function canHopLedge(ledgeX: number, ledgeY: number, dir: Dir): boolean {
  return dir === 'down' && tileAt(ledgeX, ledgeY) === 'L' && isWalkable(ledgeX, ledgeY + 1);
}

/** Town whose centre the player is standing near, for the location banner. */
export function regionAt(worldX: number, worldY: number): string | undefined {
  if (!inRegion(worldX, worldY)) return undefined;
  const { x, y } = toLocal(worldX, worldY);
  for (const gym of GYMS) {
    if (Math.abs(gym.door.x - x) <= 5 && Math.abs(gym.door.y - y) <= 5) return gym.region;
  }
  return undefined;
}
