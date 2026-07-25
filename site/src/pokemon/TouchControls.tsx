import type { Button } from './useInput';
import styles from './TouchControls.module.scss';

interface TouchControlsProps {
  onPress: (button: Button) => void;
  onRelease: (button: Button) => void;
}

/** Held D-pad + tapped face buttons, so the map is playable on a phone. */
export function TouchControls({ onPress, onRelease }: TouchControlsProps) {
  const hold = (button: Button) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      onPress(button);
    },
    onPointerUp: () => onRelease(button),
    onPointerLeave: () => onRelease(button),
    onPointerCancel: () => onRelease(button),
  });

  const tap = (button: Button) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      onPress(button);
      onRelease(button);
    },
  });

  return (
    <div className={styles.controls}>
      <div className={styles.dpad}>
        <button type="button" className={styles.up} aria-label="Up" {...hold('up')} />
        <button type="button" className={styles.left} aria-label="Left" {...hold('left')} />
        <button type="button" className={styles.center} aria-hidden="true" tabIndex={-1} />
        <button type="button" className={styles.right} aria-label="Right" {...hold('right')} />
        <button type="button" className={styles.down} aria-label="Down" {...hold('down')} />
      </div>

      <div className={styles.face}>
        <button type="button" className={styles.b} aria-label="B" {...tap('b')}>
          B
        </button>
        <button type="button" className={styles.a} aria-label="A" {...tap('a')}>
          A
        </button>
      </div>

      <div className={styles.sysRow}>
        <button type="button" className={styles.sysBtn} aria-label="Start" {...tap('start')}>
          START
        </button>
        <button type="button" className={styles.sysBtn} aria-label="Map" {...tap('map')}>
          MAP
        </button>
      </div>
    </div>
  );
}
