import type { ReactNode } from 'react';
import { Rnd } from 'react-rnd';
import type { WindowInstance } from './types';
import type { WindowManager } from './useWindowManager';
import styles from './Window.module.scss';

interface Props {
  win: WindowInstance;
  manager: WindowManager;
  children: ReactNode;
}

export function Window({ win, manager, children }: Props) {
  return (
    <Rnd
      size={{ width: win.width, height: win.height }}
      position={{ x: win.x, y: win.y }}
      minWidth={240}
      minHeight={160}
      bounds="parent"
      dragHandleClassName="win-titlebar"
      style={{ zIndex: win.z }}
      onDragStop={(_e, d) => manager.move(win.id, d.x, d.y)}
      onResizeStop={(_e, _dir, ref, _delta, pos) =>
        manager.resize(win.id, ref.offsetWidth, ref.offsetHeight, pos.x, pos.y)
      }
      onMouseDown={() => manager.focus(win.id)}
    >
      <div className={styles.window}>
        <div className={`${styles.titlebar} win-titlebar`}>
          <span className={styles.titleLeft}>
            <i className={win.icon} />
            {win.title}
          </span>
          <button
            type="button"
            className={styles.closeBtn}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => manager.close(win.id)}
            aria-label={`Close ${win.title}`}
          >
            <i className="ph ph-x" />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </Rnd>
  );
}
