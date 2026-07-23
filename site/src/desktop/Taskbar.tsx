import { useEffect, useState } from 'react';
import type { WindowInstance } from './types';
import styles from './Taskbar.module.scss';

export function Taskbar({ windows, onFocus }: { windows: WindowInstance[]; onFocus: (id: string) => void }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <div className={styles.taskbar}>
      <div className={styles.startArea}>
        <i className="ph-fill ph-mountains" />
        MATT-OS
      </div>
      <div className={styles.tabs}>
        {windows.map((w) => (
          <button key={w.id} type="button" className={styles.tab} onClick={() => onFocus(w.id)}>
            <i className={w.icon} />
            {w.title}
          </button>
        ))}
      </div>
      <div className={styles.clock}>{time}</div>
    </div>
  );
}
