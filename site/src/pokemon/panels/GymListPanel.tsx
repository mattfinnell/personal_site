import { GYMS } from '../gyms';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface GymListPanelProps {
  press: Press;
  /** Gym ids whose doors the player has actually walked through. */
  visited: string[];
  onClose: () => void;
}

/** The region checklist — every town, and whether its badge is earned. */
export function GymListPanel({ press, visited, onClose }: GymListPanelProps) {
  const { index, setIndex, activeRef } = useListNav({
    length: GYMS.length,
    press,
    onCancel: onClose,
  });

  const gym = GYMS[index];
  const earned = visited.includes(gym.id);

  return (
    <PanelFrame title={`GYMS  ${visited.length}/${GYMS.length}`} onClose={onClose}>
      <ul className={styles.list}>
        {GYMS.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              ref={i === index ? (el) => (activeRef.current = el) : undefined}
              className={i === index ? `${styles.row} ${styles.rowActive}` : styles.row}
              onMouseEnter={() => setIndex(i)}
              onClick={() => setIndex(i)}
            >
              {visited.includes(item.id) ? '● ' : '○ '}
              {item.town}
              <span className={styles.rowMeta}>
                {item.subGyms.length} venue(s) &middot; {item.badge}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.detail}>
        <p className={styles.detailText}>{gym.intro}</p>
        <p className={styles.hint}>
          {earned ? `BADGE EARNED: ${gym.badge}` : 'Walk in the door to earn the badge.'}
        </p>
      </div>
    </PanelFrame>
  );
}
