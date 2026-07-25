import type { Gym } from '../gyms';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface GymPanelProps {
  gym: Gym;
  press: Press;
  onClose: () => void;
}

/** A town's page: the gym itself, plus the sub-gyms (venues) inside it. */
export function GymPanel({ gym, press, onClose }: GymPanelProps) {
  const { index, setIndex, activeRef } = useListNav({
    length: gym.subGyms.length,
    press,
    onCancel: onClose,
  });

  const sub = gym.subGyms[index];

  return (
    <PanelFrame title={`${gym.town} GYM`} onClose={onClose}>
      <div className={styles.gymHead}>
        <span className={styles.gymType}>{gym.type}</span>
        <span className={styles.gymBadge}>{gym.badge}</span>
      </div>
      <p className={styles.detailText}>{gym.intro}</p>

      <p className={styles.sectionLabel}>SUB-GYMS &middot; {gym.subGyms.length}</p>
      <ul className={styles.list}>
        {gym.subGyms.map((venue, i) => (
          <li key={venue.name}>
            <button
              type="button"
              ref={i === index ? (el) => (activeRef.current = el) : undefined}
              className={i === index ? `${styles.row} ${styles.rowActive}` : styles.row}
              onMouseEnter={() => setIndex(i)}
              onClick={() => setIndex(i)}
            >
              {venue.name}
              <span className={styles.rowMeta}>{venue.kind}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.detail}>
        <p className={styles.detailText}>{sub.note}</p>
      </div>
    </PanelFrame>
  );
}
