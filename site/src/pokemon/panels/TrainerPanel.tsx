import { FESTIVALS } from '../festivals';
import { GYMS } from '../gyms';
import { PixelSprite } from '../PixelSprite';
import { HERO } from '../sprites';
import { useButtonPress, type Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import styles from './Panels.module.scss';

interface PanelProps {
  press: Press;
  onClose: () => void;
  /** Steps taken this session — the closest thing we have to playtime. */
  steps: number;
  visited: string[];
}

const CARD_ROWS: Array<[string, string]> = [
  ['CLASS', 'FULLSTACK ENGINEER'],
  ['REGION', 'PACIFIC NORTHWEST'],
  ['NOW', 'FOUNDER @ SAGE WELLNESS'],
  ['PREV', 'SWE @ META'],
];

/** "SEA TO SKY BADGE" -> "SEA" */
const badgeCode = (badge: string) => badge.split(' ')[0].slice(0, 3);

export function TrainerPanel({ press, onClose, steps, visited }: PanelProps) {
  useButtonPress(press, (button) => {
    if (button === 'b' || button === 'start' || button === 'a') onClose();
  });

  return (
    <PanelFrame title="TRAINER CARD" onClose={onClose}>
      <div className={styles.card}>
        <div className={styles.cardTop}>
          <span>IDNo. 01235</span>
          <PixelSprite rows={HERO.down[0]} />
        </div>
        <h2 className={styles.cardName}>MATT FINNELL</h2>
        <div className={styles.cardRows}>
          {CARD_ROWS.map(([label, value]) => (
            <div key={label} className={styles.cardRow}>
              <span>{label}</span>
              <span>{value}</span>
            </div>
          ))}
          <div className={styles.cardRow}>
            <span>BADGES</span>
            <span>
              {visited.length} / {GYMS.length}
            </span>
          </div>
          <div className={styles.cardRow}>
            <span>CIRCUIT</span>
            <span>{FESTIVALS.filter((f) => f.id !== 'tbd').length} MAJORS</span>
          </div>
          <div className={styles.cardRow}>
            <span>STEPS</span>
            <span>{steps}</span>
          </div>
        </div>

        <div className={styles.badges}>
          {GYMS.map((gym) => (
            <span
              key={gym.id}
              className={visited.includes(gym.id) ? styles.badge : `${styles.badge} ${styles.badgeEmpty}`}
              title={`${gym.town} — ${gym.badge}`}
            >
              {badgeCode(gym.badge)}
            </span>
          ))}
        </div>
      </div>

      <p className={styles.hint}>
        Building things, chasing snow, playing records. Three routes up the same mountain. Walk into a
        town&apos;s gym to earn its badge.
      </p>
    </PanelFrame>
  );
}
