import { useCallback, useRef, useState } from 'react';
import type { WindowInstance } from './types';

let idCounter = 0;
const nextId = () => `w-${++idCounter}`;

const CASCADE_STEP = 28;
const CASCADE_SLOTS = 6;

interface OpenOptions {
  kind: string;
  title: string;
  icon: string;
  width: number;
  height: number;
  payload?: Record<string, unknown>;
}

export function useWindowManager() {
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const zCounter = useRef(1);
  const cascadeCounter = useRef(0);

  const focus = useCallback((id: string) => {
    setWindows((prev) => {
      const topZ = prev.reduce((max, w) => Math.max(max, w.z), 0);
      const current = prev.find((w) => w.id === id);
      if (!current || current.z === topZ) return prev;
      zCounter.current = topZ + 1;
      return prev.map((w) => (w.id === id ? { ...w, z: zCounter.current } : w));
    });
  }, []);

  const open = useCallback((opts: OpenOptions) => {
    setWindows((prev) => {
      const existing = !opts.payload ? prev.find((w) => w.kind === opts.kind) : undefined;
      if (existing) {
        const topZ = prev.reduce((max, w) => Math.max(max, w.z), 0);
        zCounter.current = topZ + 1;
        return prev.map((w) => (w.id === existing.id ? { ...w, z: zCounter.current } : w));
      }

      const slot = cascadeCounter.current % CASCADE_SLOTS;
      cascadeCounter.current += 1;
      zCounter.current += 1;

      const next: WindowInstance = {
        id: nextId(),
        kind: opts.kind,
        title: opts.title,
        icon: opts.icon,
        x: 140 + slot * CASCADE_STEP,
        y: 70 + slot * CASCADE_STEP,
        width: opts.width,
        height: opts.height,
        z: zCounter.current,
        payload: opts.payload,
      };
      return [...prev, next];
    });
  }, []);

  const close = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const move = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }, []);

  const resize = useCallback((id: string, width: number, height: number, x: number, y: number) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, width, height, x, y } : w)));
  }, []);

  return { windows, open, close, focus, move, resize };
}

export type WindowManager = ReturnType<typeof useWindowManager>;
