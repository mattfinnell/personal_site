/**
 * Binds the streaming world to React.
 *
 * Loads the quadtree index once and keeps a ring of chunks warm around the
 * player, re-rendering whenever a chunk lands. The prefetch only fires when
 * the player crosses into a new chunk, so a normal walk does no work at all
 * between seams.
 *
 * The events DB is lazier still: a chunk file already lists the venue ids
 * pinned inside it (that is how the build indexes them in the first place),
 * so the full events table — names, descriptions, tags — is only fetched the
 * first time a loaded chunk actually has a venue in it, or a panel that
 * searches across all of them (the map, the festival list) asks directly.
 * Most of a walk touches no venue chunk at all, so most sessions never pay
 * for it.
 */

import { useEffect, useState } from 'react';
import { chunkOf, getChunk, getVersion, isReady, loadIndex, prefetch, subscribe } from './chunkStore';
import { isLoaded, loadEvents } from './eventsDb';

/** Chunks of prefetch beyond the one the player stands in. */
export const RING = 2;

export function useWorld(player: { x: number; y: number }) {
  const [version, setVersion] = useState(getVersion());
  const [eventsReady, setEventsReady] = useState(isLoaded);

  const { cx, cy } = chunkOf(player.x, player.y);

  useEffect(() => {
    const unsubscribe = subscribe(() => setVersion(getVersion()));
    loadIndex();
    return unsubscribe;
  }, []);

  // Runs when the player crosses a chunk boundary, and again as chunks land —
  // `prefetch` is idempotent, so the cascade settles once the ring is warm.
  useEffect(() => {
    if (!isReady()) return;
    prefetch(cx, cy, RING);
  }, [cx, cy, version]);

  // Only reach for the events table once a chunk we actually loaded turns
  // out to have a venue pinned inside it.
  useEffect(() => {
    if (isLoaded()) return;
    let hasVenue = false;
    for (let dy = -RING; dy <= RING && !hasVenue; dy += 1) {
      for (let dx = -RING; dx <= RING; dx += 1) {
        const chunk = getChunk(cx + dx, cy + dy);
        if (chunk && chunk.events.length > 0) {
          hasVenue = true;
          break;
        }
      }
    }
    if (hasVenue) loadEvents().then(() => setEventsReady(true));
  }, [cx, cy, version]);

  return { version, ready: isReady(), eventsReady };
}
