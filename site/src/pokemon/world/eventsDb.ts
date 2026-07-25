/**
 * The events database, client side.
 *
 * `scripts/build-world.ts` compiles `src/data/events.ts` into a denormalized
 * table at `public/world/events.json`, with each row already projected onto a
 * world tile and bucketed into a quadtree chunk. This module loads that table
 * once and builds the secondary indexes the panels query against: by id, by
 * category, by month, by tag, and by chunk.
 *
 * The spatial index is the quadtree itself. A radius query only scans the
 * chunks the radius touches, not the table — which is what keeps "what is near
 * me" cheap as the table grows.
 */

import {
  CHUNK,
  WORLD_CHUNKS,
  haversineKm,
  latToTileY,
  lonToTileX,
  tileMetres,
  type LatLon,
} from './geo';
import { quadkey } from './quadtree';
import type { EventCategory, WorldEvent } from '../../data/events';

/** A row as it exists in the built table: authored fields plus its placement. */
export interface EventRow extends WorldEvent {
  /** World tile the row is pinned to. */
  x: number;
  y: number;
  /** Quadkey of the chunk holding it. */
  key: string;
}

interface Db {
  rows: EventRow[];
  byId: Map<string, EventRow>;
  byChunk: Map<string, EventRow[]>;
  byCategory: Map<EventCategory, EventRow[]>;
  byMonth: Map<number, EventRow[]>;
  byTag: Map<string, EventRow[]>;
  byTile: Map<string, EventRow[]>;
}

let db: Db | null = null;
let loading: Promise<Db> | null = null;

function push<K, V>(map: Map<K, V[]>, key: K, value: V) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

function build(rows: EventRow[]): Db {
  const next: Db = {
    rows,
    byId: new Map(),
    byChunk: new Map(),
    byCategory: new Map(),
    byMonth: new Map(),
    byTag: new Map(),
    byTile: new Map(),
  };

  for (const row of rows) {
    next.byId.set(row.id, row);
    push(next.byChunk, row.key, row);
    push(next.byCategory, row.category, row);
    push(next.byTile, `${row.x},${row.y}`, row);
    // Empty months means year round, which should match any month query.
    const months = row.months.length ? row.months : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    for (const month of months) push(next.byMonth, month, row);
    for (const tag of row.tags ?? []) push(next.byTag, tag, row);
  }

  return next;
}

/** Loads and indexes the table. Safe to call repeatedly. */
export function loadEvents(): Promise<Db> {
  if (db) return Promise.resolve(db);
  if (!loading) {
    loading = fetch(`${import.meta.env.BASE_URL}world/events.json`)
      .then((res) => res.json() as Promise<{ rows: EventRow[] }>)
      .then((data) => {
        db = build(data.rows);
        return db;
      });
  }
  return loading;
}

export function isLoaded(): boolean {
  return db !== null;
}

/** Every row. Empty until `loadEvents` resolves. */
export function all(): EventRow[] {
  return db?.rows ?? [];
}

export function byId(id: string): EventRow | undefined {
  return db?.byId.get(id);
}

export function byCategory(category: EventCategory): EventRow[] {
  return db?.byCategory.get(category) ?? [];
}

/** Rows running in a given month, 1-12. Year-round rows match every month. */
export function byMonth(month: number): EventRow[] {
  return db?.byMonth.get(month) ?? [];
}

export function byTag(tag: string): EventRow[] {
  return db?.byTag.get(tag) ?? [];
}

/** Rows anchored inside a chunk — how the overworld knows what to signpost. */
export function inChunk(key: string): EventRow[] {
  return db?.byChunk.get(key) ?? [];
}

/** Rows standing on an exact tile, for step-on and talk-to interactions. */
export function atTile(x: number, y: number): EventRow[] {
  return db?.byTile.get(`${x},${y}`) ?? [];
}

/**
 * Rows within `km` of a point, nearest first.
 *
 * Scans only the chunks the radius overlaps. The chunk span is derived at the
 * query latitude, where Mercator tiles cover the least ground, so the box is
 * never too small — it over-scans near the poles rather than missing rows.
 */
export function near(origin: LatLon, km: number, limit = 20): Array<EventRow & { km: number }> {
  if (!db) return [];

  const kmPerTile = Math.max(tileMetres(origin.lat) / 1000, 0.001);
  // Capped: past a world's worth of chunks the scan would just revisit the
  // same buckets, and a radius that large wants the whole table anyway.
  const spanChunks = Math.min(
    WORLD_CHUNKS,
    Math.max(1, Math.ceil(km / kmPerTile / CHUNK)),
  );

  const originCx = Math.floor(lonToTileX(origin.lon) / CHUNK);
  const originCy = Math.floor(latToTileY(origin.lat) / CHUNK);

  const seen = new Set<string>();
  const hits: Array<EventRow & { km: number }> = [];

  for (let dy = -spanChunks; dy <= spanChunks; dy += 1) {
    const cy = originCy + dy;
    if (cy < 0 || cy >= WORLD_CHUNKS) continue;
    for (let dx = -spanChunks; dx <= spanChunks; dx += 1) {
      const cx = (((originCx + dx) % WORLD_CHUNKS) + WORLD_CHUNKS) % WORLD_CHUNKS;
      const key = quadkey(cx, cy);
      if (seen.has(key)) continue;
      seen.add(key);

      for (const row of db.byChunk.get(key) ?? []) {
        const d = haversineKm(origin, row);
        if (d <= km) hits.push({ ...row, km: d });
      }
    }
  }

  return hits.sort((a, b) => a.km - b.km).slice(0, limit);
}

/** Free-text match over name, place, tags and category. */
export function search(text: string, limit = 20): EventRow[] {
  if (!db) return [];
  const needle = text.trim().toLowerCase();
  if (!needle) return [];
  return db.rows
    .filter((row) =>
      [row.name, row.where, row.category, ...(row.tags ?? [])]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
    .slice(0, limit);
}
