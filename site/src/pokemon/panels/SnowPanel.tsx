import { photos } from '../../data/photos';
import { GYMS } from '../gyms';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface PanelProps {
  press: Press;
  onClose: () => void;
}

/** The hills, pulled straight off the gym list so there's one source of truth. */
const HILLS = GYMS.filter((gym) => gym.days !== undefined).sort((a, b) => (b.days ?? 0) - (a.days ?? 0));

export function SnowPanel({ press, onClose }: PanelProps) {
  const { index, setIndex, activeRef } = useListNav({
    length: HILLS.length,
    press,
    onCancel: onClose,
  });

  const hill = HILLS[index];

  return (
    <PanelFrame title="THE HILLS" onClose={onClose}>
      <p className={styles.detailText}>
        All-mountain freestyle, PNW born. Trees, park, and everything in between.
      </p>

      <ul className={styles.list} style={{ marginTop: 5 }}>
        {HILLS.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              ref={i === index ? (el) => (activeRef.current = el) : undefined}
              className={i === index ? `${styles.row} ${styles.rowActive}` : styles.row}
              onMouseEnter={() => setIndex(i)}
              onClick={() => setIndex(i)}
            >
              {item.town}
              <span className={styles.rowMeta}>{item.type}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.detail}>
        <p className={styles.detailText}>{hill.intro}</p>
        <div className={styles.stat}>
          <span className={styles.statLabel}>DAYS/YR</span>
          <span className={styles.bar}>
            <span className={styles.barFill} style={{ width: `${hill.days ?? 0}%` }} />
          </span>
        </div>
      </div>

      <div className={styles.photoGrid}>
        {photos.map((photo) => (
          <div key={photo.id} className={styles.photo}>
            {photo.mtn}
          </div>
        ))}
      </div>
      <p className={styles.hint}>Photo slots — drop real shots in here later.</p>
    </PanelFrame>
  );
}
