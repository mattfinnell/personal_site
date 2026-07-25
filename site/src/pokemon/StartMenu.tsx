import { useState } from 'react';
import { HUB_STATION_ID } from './transit';
import { useButtonPress, type Press } from './useInput';
import type { PanelId } from './types';
import styles from './StartMenu.module.scss';

interface MenuEntry {
  id: PanelId | 'exit';
  label: string;
  blurb: string;
  /** Set on the transit entry — the station page it opens straight to. */
  stationId?: string;
}

const ENTRIES: MenuEntry[] = [
  { id: 'trainer', label: 'TRAINER', blurb: 'Card, badges & stats' },
  { id: 'map', label: 'MAP', blurb: 'The whole region (M)' },
  { id: 'gymList', label: 'GYMS', blurb: 'Every town & venue' },
  { id: 'festivals', label: 'CIRCUIT', blurb: 'The big festivals' },
  { id: 'transit', label: 'TRAVEL', blurb: 'Ferry, rail, gondola & flights', stationId: HUB_STATION_ID },
  { id: 'work', label: 'WORK', blurb: 'What MATT builds' },
  { id: 'snow', label: 'SNOW', blurb: 'The hills, ranked' },
  { id: 'music', label: 'MUSIC', blurb: 'Producer / DJ set' },
  { id: 'links', label: 'LINKS', blurb: 'Reach out anywhere' },
  { id: 'exit', label: 'EXIT', blurb: 'Back to the map' },
];

interface StartMenuProps {
  press: Press;
  onOpen: (panel: PanelId, stationId?: string) => void;
  onClose: () => void;
}

export function StartMenu({ press, onOpen, onClose }: StartMenuProps) {
  const [index, setIndex] = useState(0);

  const choose = (i: number) => {
    const entry = ENTRIES[i];
    if (entry.id === 'exit') onClose();
    else onOpen(entry.id, entry.stationId);
  };

  useButtonPress(press, (button) => {
    if (button === 'up') setIndex((i) => (i + ENTRIES.length - 1) % ENTRIES.length);
    else if (button === 'down') setIndex((i) => (i + 1) % ENTRIES.length);
    else if (button === 'a') choose(index);
    else if (button === 'b' || button === 'start') onClose();
  });

  return (
    <div className={styles.menu}>
      <ul className={styles.list}>
        {ENTRIES.map((entry, i) => (
          <li key={entry.id}>
            <button
              type="button"
              className={i === index ? `${styles.item} ${styles.active}` : styles.item}
              onMouseEnter={() => setIndex(i)}
              onClick={() => choose(i)}
            >
              {entry.label}
            </button>
          </li>
        ))}
      </ul>
      <p className={styles.blurb}>{ENTRIES[index].blurb}</p>
    </div>
  );
}
