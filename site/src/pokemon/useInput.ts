import { useEffect, useRef } from 'react';
import type { Dir } from './types';

export type Button = Dir | 'a' | 'b' | 'start' | 'map';

const KEY_MAP: Record<string, Button> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
  z: 'a',
  Enter: 'a',
  ' ': 'a',
  x: 'b',
  Backspace: 'b',
  Escape: 'start',
  m: 'map',
};

function resolve(e: KeyboardEvent): Button | undefined {
  return KEY_MAP[e.key] ?? KEY_MAP[e.key.toLowerCase()];
}

export const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

/** A button press stamped with a sequence number so repeats still fire. */
export interface Press {
  button: Button;
  seq: number;
}

/** Runs `handler` whenever a new press arrives — used by menus and panels. */
export function useButtonPress(press: Press, handler: (button: Button) => void) {
  const seen = useRef(press.seq);
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (press.seq === seen.current) return;
    seen.current = press.seq;
    handlerRef.current(press.button);
  }, [press]);
}

export function isDir(button: Button): button is Dir {
  return (DIRS as string[]).includes(button);
}

/**
 * Held directions live in a ref (the walk loop polls them each frame) while
 * discrete presses go to `onPress` (menus and dialogs are edge-triggered).
 */
export function useInput(onPress: (button: Button) => void) {
  const held = useRef<Button[]>([]);
  const pressRef = useRef(onPress);
  pressRef.current = onPress;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const button = resolve(e);
      if (!button) return;
      e.preventDefault();
      if (!e.repeat && !held.current.includes(button)) held.current.push(button);
      pressRef.current(button);
    };

    const up = (e: KeyboardEvent) => {
      const button = resolve(e);
      if (!button) return;
      held.current = held.current.filter((b) => b !== button);
    };

    const blur = () => {
      held.current = [];
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  const press = (button: Button) => {
    if (!held.current.includes(button)) held.current.push(button);
    pressRef.current(button);
  };

  const release = (button: Button) => {
    held.current = held.current.filter((b) => b !== button);
  };

  /** Most recently pressed direction still being held, Emerald-style. */
  const heldDir = (): Dir | undefined => {
    for (let i = held.current.length - 1; i >= 0; i -= 1) {
      const button = held.current[i];
      if (isDir(button)) return button;
    }
    return undefined;
  };

  return { heldDir, press, release };
}
