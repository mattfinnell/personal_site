import { useEffect, useState } from 'react';
import { Window } from './Window';
import { DesktopIcon } from './DesktopIcon';
import { Taskbar } from './Taskbar';
import { BootScreen } from './BootScreen';
import { useWindowManager } from './useWindowManager';
import { ICONS } from './desktopIcons';
import { renderWindowContent } from './windowRegistry';
import styles from './Desktop.module.scss';

export function Desktop() {
  const [booted, setBooted] = useState(false);
  const manager = useWindowManager();

  useEffect(() => {
    if (!booted) return;
    manager.open({ kind: 'readme', title: 'README.txt', icon: 'ph ph-file-text', width: 360, height: 280 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted]);

  if (!booted) {
    return <BootScreen onDone={() => setBooted(true)} />;
  }

  return (
    <div className={styles.desktop}>
      <div className={styles.icons}>
        {ICONS.map((icon) => (
          <DesktopIcon
            key={icon.id}
            icon={icon}
            onOpen={() =>
              manager.open({
                kind: icon.kind,
                title: icon.title,
                icon: icon.icon,
                width: icon.width,
                height: icon.height,
              })
            }
          />
        ))}
      </div>

      {manager.windows.map((win) => (
        <Window key={win.id} win={win} manager={manager}>
          {renderWindowContent(win, manager)}
        </Window>
      ))}

      <Taskbar windows={manager.windows} onFocus={manager.focus} />
    </div>
  );
}
