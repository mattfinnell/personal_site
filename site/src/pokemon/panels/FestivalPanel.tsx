import { FESTIVALS } from '../festivals';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface PanelProps {
  press: Press;
  onClose: () => void;
}

/** The Elite Four: the majors, home region first. */
export function FestivalPanel({ press, onClose }: PanelProps) {
  const { index, setIndex, activeRef } = useListNav({
    length: FESTIVALS.length,
    press,
    onCancel: onClose,
  });

  const fest = FESTIVALS[index];

  return (
    <PanelFrame title="FESTIVAL CIRCUIT" onClose={onClose}>
      <p className={styles.detailText}>
        Badges get you around the region. These are the majors — one drive east, the rest a flight.
      </p>

      <ul className={styles.list} style={{ marginTop: 5 }}>
        {FESTIVALS.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              ref={i === index ? (el) => (activeRef.current = el) : undefined}
              className={i === index ? `${styles.row} ${styles.rowActive}` : styles.row}
              onMouseEnter={() => setIndex(i)}
              onClick={() => setIndex(i)}
            >
              {item.name}
              <span className={styles.rowMeta}>
                {item.where} &middot; {item.when}
                {item.onMap ? ' · ON MAP' : ''}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.detail}>
        <p className={styles.detailText}>{fest.note}</p>
        <p className={styles.hint}>
          {fest.onMap
            ? 'Take I-90 east over the crest, then south to the river.'
            : 'Out of region — no map tile, just a flight and a wristband.'}
        </p>
      </div>
    </PanelFrame>
  );
}
