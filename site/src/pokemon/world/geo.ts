/**
 * The world is the real Earth in Web Mercator, cut into game tiles.
 *
 * Mercator is chosen over equirectangular for one reason: it is square, so a
 * quadtree lands on it exactly — every node is a square region and every
 * subdivision is a clean halving in both axes. That is the same scheme slippy
 * map tiles use, so a quadtree address here *is* a quadkey.
 *
 * Scale: the world is 4096 tiles across, so one tile is ~9.8 km at the
 * equator. The hand-drawn PNW map that this replaced ran ~15 km/tile, so a
 * walk across the region still takes about as long as it used to.
 */

/** Tiles along one edge of a chunk. Chunks are the unit of lazy loading. */
export const CHUNK = 64;

/** Quadtree depth at which nodes stop being regions and become chunks. */
export const MAX_DEPTH = 6;

/** Chunks along one edge of the world: 64. */
export const WORLD_CHUNKS = 1 << MAX_DEPTH;

/** Tiles along one edge of the world: 4096. */
export const WORLD_TILES = CHUNK * WORLD_CHUNKS;

/** Mercator blows up at the poles, so it is cut where slippy maps cut it. */
export const MAX_LAT = 85.0511287798066;

export interface LatLon {
  lat: number;
  lon: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

/** Longitude to a fractional world tile X. */
export function lonToTileX(lon: number): number {
  return ((lon + 180) / 360) * WORLD_TILES;
}

/** Latitude to a fractional world tile Y, clamped to the Mercator cutoff. */
export function latToTileY(lat: number): number {
  const phi = (clamp(lat, -MAX_LAT, MAX_LAT) * Math.PI) / 180;
  const merc = Math.log(Math.tan(phi) + 1 / Math.cos(phi));
  return (1 - merc / Math.PI) * 0.5 * WORLD_TILES;
}

export function tileXToLon(x: number): number {
  return (x / WORLD_TILES) * 360 - 180;
}

export function tileYToLat(y: number): number {
  const merc = (1 - (2 * y) / WORLD_TILES) * Math.PI;
  return (Math.atan(Math.sinh(merc)) * 180) / Math.PI;
}

/** Whole tile the given coordinate falls inside. */
export function toTile({ lat, lon }: LatLon): { x: number; y: number } {
  return { x: Math.floor(lonToTileX(lon)), y: Math.floor(latToTileY(lat)) };
}

/** Centre of a whole tile, as a real-world coordinate. */
export function toLatLon(x: number, y: number): LatLon {
  return { lat: tileYToLat(y + 0.5), lon: tileXToLon(x + 0.5) };
}

/**
 * Ground distance one tile covers at this latitude. Mercator stretches as you
 * go north, so a tile in Svalbard is a much smaller piece of ground than a
 * tile on the equator.
 */
export function tileMetres(lat: number): number {
  return ((2 * Math.PI * 6378137) / WORLD_TILES) * Math.cos((lat * Math.PI) / 180);
}

/** Great-circle distance in km — used by the events DB for radius queries. */
export function haversineKm(a: LatLon, b: LatLon): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(s));
}

/** X wraps at the antimeridian; Y is clamped, since there is nothing past a pole. */
export function wrapX(x: number): number {
  return ((x % WORLD_TILES) + WORLD_TILES) % WORLD_TILES;
}

export function clampY(y: number): number {
  return clamp(y, 0, WORLD_TILES - 1);
}
