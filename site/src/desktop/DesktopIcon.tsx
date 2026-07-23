import type { IconDef } from './types';
import styles from './DesktopIcon.module.scss';

export function DesktopIcon({ icon, onOpen }: { icon: IconDef; onOpen: () => void }) {
  return (
    <button type="button" className={styles.icon} onDoubleClick={onOpen}>
      <span className={styles.glyph}>
        <i className={icon.icon} />
      </span>
      <span className={styles.label}>{icon.label}</span>
    </button>
  );
}
