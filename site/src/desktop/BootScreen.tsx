import { useEffect, useState } from 'react';
import styles from './BootScreen.module.scss';

const LINES = [
  "MATT-OS (c) 2026 Finnell Industries",
  '',
  'MFINNELL-DDR   A000X2M12   F2C5AE0',
  '',
  'Memory test        : 65535kb OK',
  "Device name        : Matt's Computer",
  'Number of drives   : 2',
  '',
  'Detecting PRIMARY drive (WORK)....... SUCCESS',
  'Detecting EXTERNAL drive (SNOW)...... SUCCESS',
  '',
  'Loading audio drivers................ OK',
  'Loading render pipeline.............. OK',
  '',
  'Initializing OS....................... SUCCESS',
];

export function BootScreen({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (visible >= LINES.length) {
      const timeout = setTimeout(onDone, 600);
      return () => clearTimeout(timeout);
    }
    const timeout = setTimeout(() => setVisible((v) => v + 1), 90);
    return () => clearTimeout(timeout);
  }, [visible, onDone]);

  return (
    <button type="button" className={styles.boot} onClick={() => visible >= LINES.length && onDone()}>
      <pre className={styles.text}>
        {LINES.slice(0, visible).map((line, i) => (
          <span key={i}>
            {line}
            {'\n'}
          </span>
        ))}
        <span className={styles.cursor}>_</span>
      </pre>
    </button>
  );
}
