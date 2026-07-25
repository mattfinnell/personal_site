import type { ReactNode } from 'react';
import styles from './Panels.module.scss';

interface PanelFrameProps {
  title: string;
  hint?: string;
  children: ReactNode;
  onClose: () => void;
}

/** Full-screen GBA menu page: title bar, scrollable body, control hint. */
export function PanelFrame({ title, hint = 'B: BACK', children, onClose }: PanelFrameProps) {
  return (
    <div className={styles.panel}>
      <header className={styles.titleBar}>
        <span>{title}</span>
        <button type="button" className={styles.closeBtn} onClick={onClose}>
          {hint}
        </button>
      </header>
      <div className={styles.body}>{children}</div>
    </div>
  );
}
