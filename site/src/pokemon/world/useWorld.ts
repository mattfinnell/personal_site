/**
 * Binds the streaming world to React.
 *
 * Loads the quadtree index and the events DB once, keeps a ring of chunks warm
 * around the player, and re-renders whenever a chunk lands. The prefetch only
 * fires when the player crosses into a new chunk, so a normal walk does no
 * work at all between seams.
 */

import { useEffect, useState } from 'react';
import { chunkOf, getVersion, isReady, loadIndex, prefetch, subscribe } from './chunkStore';
import { isLoaded, loadEvents } from './eventsDb';

/** Chunks of prefetch beyond the one the player stands in. */
const RING = 2;

export function useWorld(player: { x: number; y: number }) {
  const [version, setVersion] = useState(getVersion());
  const [eventsReady, setEventsReady] = useState(isLoaded);

  const { cx, cy } = chunkOf(player.x, player.y);

  useEffect(() => {
    const unsubscribe = subscribe(() => setVersion(getVersion()));
    loadIndex();
    loadEvents().then(() => setEventsReady(true));
    return unsubscribe;
  }, []);

  // Runs when the player crosses a chunk boundary, and again as chunks land —
  // `prefetch` is idempotent, so the cascade settles once the ring is warm.
  useEffect(() => {
    if (!isReady()) return;
    prefetch(cx, cy, RING);
  }, [cx, cy, version]);

  return { version, ready: isReady(), eventsReady };
}
