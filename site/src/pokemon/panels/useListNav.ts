import { useEffect, useRef, useState } from 'react';
import { useButtonPress, type Button, type Press } from '../useInput';

interface ListNavOptions {
  length: number;
  press: Press;
  onSelect?: (index: number) => void;
  onCancel: () => void;
  /** Extra buttons the panel wants to handle itself. */
  onButton?: (button: Button, index: number) => boolean;
}

/** Up/down cursor movement with A to select and B to back out. */
export function useListNav({ length, press, onSelect, onCancel, onButton }: ListNavOptions) {
  const [index, setIndex] = useState(0);
  const activeRef = useRef<HTMLElement | null>(null);

  useButtonPress(press, (button) => {
    if (onButton?.(button, index)) return;
    if (button === 'up') setIndex((i) => (i + length - 1) % length);
    else if (button === 'down') setIndex((i) => (i + 1) % length);
    else if (button === 'a') onSelect?.(index);
    else if (button === 'b' || button === 'start') onCancel();
  });

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  return { index, setIndex, activeRef };
}
