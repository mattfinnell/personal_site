/**
 * Event rows, as things standing in the overworld.
 *
 * Every row in the events DB is pinned to a world tile, so walking to that
 * tile finds it. They behave like signposts: solid, and they talk when you
 * press A at them. That is the whole point of putting the DB in the quadtree —
 * you can travel to an entry instead of only reading it in a menu.
 */

import { atTile, type EventRow } from './eventsDb';
import type { MapObject } from '../types';

const CATEGORY_LABEL: Record<EventRow['category'], string> = {
  festival: 'FESTIVAL',
  sport: 'EVENT',
  venue: 'VENUE',
  mountain: 'MOUNTAIN',
};

function toObject(row: EventRow): MapObject {
  return {
    id: `event-${row.id}`,
    x: row.x,
    y: row.y,
    trigger: 'talk',
    label: row.name,
    pages: [
      `${row.name}\n${CATEGORY_LABEL[row.category]}`,
      `${row.where}\n${row.when}`,
      row.note,
    ],
  };
}

/** The event standing on a tile, if the DB has loaded and one is there. */
export function objectAt(x: number, y: number): MapObject | undefined {
  const rows = atTile(x, y);
  return rows.length ? toObject(rows[0]) : undefined;
}
