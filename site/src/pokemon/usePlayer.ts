import { useEffect, useRef, useState } from 'react';
import { HOP_MS, STEP_MS, TILE, TURN_MS } from './constants';
import { canHopLedge, isWalkable, PLAYER_START } from './map';
import type { Dir, PlayerState } from './types';

const DELTA: Record<Dir, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function stepFrom(x: number, y: number, dir: Dir) {
  return { x: x + DELTA[dir].x, y: y + DELTA[dir].y };
}

interface Motion {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  progress: number;
  duration: number;
  hop: boolean;
}

interface UsePlayerOptions {
  /** Movement only runs while this returns true — menus and dialogs freeze it. */
  canWalk: () => boolean;
  heldDir: () => Dir | undefined;
  /** Fired once the player settles on a new tile. */
  onLand: (x: number, y: number) => void;
}

export function usePlayer({ canWalk, heldDir, onLand }: UsePlayerOptions) {
  const [state, setState] = useState<PlayerState>({
    x: PLAYER_START.x,
    y: PLAYER_START.y,
    dir: 'down',
    offsetX: 0,
    offsetY: 0,
    frame: 0,
    moving: false,
    hopping: false,
    arc: 0,
  });

  const rendered = useRef<PlayerState>(state);
  const pos = useRef<{ x: number; y: number; dir: Dir }>({
    x: PLAYER_START.x,
    y: PLAYER_START.y,
    dir: 'down',
  });
  const motion = useRef<Motion | null>(null);
  const turnTimer = useRef(0);
  const stepParity = useRef(0);
  const optsRef = useRef({ canWalk, heldDir, onLand });
  optsRef.current = { canWalk, heldDir, onLand };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const startStep = (dir: Dir) => {
      const { x, y } = pos.current;
      const next = stepFrom(x, y, dir);

      if (canHopLedge(next.x, next.y, dir)) {
        motion.current = {
          fromX: x,
          fromY: y,
          toX: next.x,
          toY: next.y + 1,
          progress: 0,
          duration: HOP_MS,
          hop: true,
        };
        return;
      }
      if (!isWalkable(next.x, next.y)) return;
      motion.current = {
        fromX: x,
        fromY: y,
        toX: next.x,
        toY: next.y,
        progress: 0,
        duration: STEP_MS,
        hop: false,
      };
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(now - last, 64);
      last = now;

      const active = optsRef.current.canWalk();
      const m = motion.current;

      if (m) {
        m.progress += dt / m.duration;
        if (m.progress >= 1) {
          pos.current.x = m.toX;
          pos.current.y = m.toY;
          motion.current = null;
          stepParity.current = 1 - stepParity.current;
          optsRef.current.onLand(m.toX, m.toY);
        }
      } else if (active) {
        const dir = optsRef.current.heldDir();
        if (!dir) {
          turnTimer.current = 0;
        } else if (pos.current.dir !== dir) {
          pos.current.dir = dir;
          turnTimer.current = TURN_MS;
        } else if (turnTimer.current > 0) {
          turnTimer.current -= dt;
        } else {
          startStep(dir);
        }
      }

      const live = motion.current;
      const p = live ? Math.min(live.progress, 1) : 0;
      const dx = live ? (live.toX - live.fromX) * TILE * p : 0;
      const dy = live ? (live.toY - live.fromY) * TILE * p : 0;
      const arc = live?.hop ? -Math.sin(Math.PI * p) * 10 : 0;

      const next: PlayerState = {
        x: live ? live.fromX : pos.current.x,
        y: live ? live.fromY : pos.current.y,
        dir: pos.current.dir,
        offsetX: dx,
        offsetY: dy + arc,
        frame: live ? (p < 0.5 ? 1 + stepParity.current : 0) : 0,
        moving: Boolean(live),
        hopping: Boolean(live?.hop),
        arc,
      };

      // Idle frames are identical — skip the render rather than churn 60fps.
      const prev = rendered.current;
      if (
        prev.x !== next.x ||
        prev.y !== next.y ||
        prev.dir !== next.dir ||
        prev.offsetX !== next.offsetX ||
        prev.offsetY !== next.offsetY ||
        prev.frame !== next.frame ||
        prev.moving !== next.moving
      ) {
        rendered.current = next;
        setState(next);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /** Tile the player is currently facing — what A interacts with. */
  const facingTile = () => stepFrom(pos.current.x, pos.current.y, pos.current.dir);

  const currentTile = () => ({ x: pos.current.x, y: pos.current.y });

  return { state, facingTile, currentTile };
}
