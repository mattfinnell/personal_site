import { useEffect, useRef, useState } from 'react';
import { TEXT_SPEED_MS } from './constants';
import styles from './DialogBox.module.scss';

interface DialogBoxProps {
  pages: string[];
  /** Fires when the player advances past the last page. */
  onDone: () => void;
  /** Bumped by the parent when A is pressed. */
  advanceSignal: number;
}

export function DialogBox({ pages, onDone, advanceSignal }: DialogBoxProps) {
  const [page, setPage] = useState(0);
  const [chars, setChars] = useState(0);
  const text = pages[page] ?? '';
  const complete = chars >= text.length;
  const seenSignal = useRef(advanceSignal);

  useEffect(() => {
    setPage(0);
    setChars(0);
  }, [pages]);

  useEffect(() => {
    if (complete) return;
    const timer = setTimeout(() => setChars((c) => c + 1), TEXT_SPEED_MS);
    return () => clearTimeout(timer);
  }, [chars, complete]);

  useEffect(() => {
    if (advanceSignal === seenSignal.current) return;
    seenSignal.current = advanceSignal;

    // First press rushes the typewriter, second press turns the page.
    if (!complete) {
      setChars(text.length);
      return;
    }
    if (page + 1 < pages.length) {
      setPage(page + 1);
      setChars(0);
    } else {
      onDone();
    }
  }, [advanceSignal, complete, page, pages.length, text.length, onDone]);

  return (
    <div className={styles.box}>
      <p className={styles.text}>{text.slice(0, chars)}</p>
      {complete && <span className={styles.arrow} aria-hidden="true" />}
    </div>
  );
}
