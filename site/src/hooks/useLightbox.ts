import { useCallback, useEffect, useState } from 'react';

export function useLightbox(count: number) {
  const [index, setIndex] = useState<number | null>(null);

  const open = useCallback((i: number) => setIndex(i), []);
  const close = useCallback(() => setIndex(null), []);
  const shift = useCallback(
    (dir: 1 | -1) => {
      setIndex((current) => {
        if (current === null) return current;
        return ((current + dir) % count + count) % count;
      });
    },
    [count],
  );

  useEffect(() => {
    if (index === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') shift(1);
      else if (e.key === 'ArrowLeft') shift(-1);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [index, close, shift]);

  return { index, open, close, shift };
}
