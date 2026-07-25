import { useButtonPress, type Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import styles from './Panels.module.scss';

interface PanelProps {
  press: Press;
  onClose: () => void;
}

const SOUNDCLOUD = 'https://soundcloud.com/mattfinnell';
const EQ_BARS = [0, 0.18, 0.36, 0.12, 0.28, 0.05, 0.22, 0.4];

export function MusicPanel({ press, onClose }: PanelProps) {
  useButtonPress(press, (button) => {
    if (button === 'a') window.open(SOUNDCLOUD, '_blank', 'noopener');
    else if (button === 'b' || button === 'start') onClose();
  });

  return (
    <PanelFrame title="THE STUDIO" onClose={onClose}>
      <p className={styles.detailText}>
        Producer &amp; DJ after hours. Making tracks and playing them out — hosting events with the WHITE
        RABBIT GROUP and keeping a steady stream of new material on SOUNDCLOUD.
      </p>

      <div className={styles.eq} aria-hidden="true">
        {EQ_BARS.map((delay, i) => (
          <span key={i} className={styles.eqBar} style={{ animationDelay: `${delay}s` }} />
        ))}
      </div>

      <div className={styles.detail}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>LOW END</span>
          <span className={styles.bar}>
            <span className={styles.barFill} style={{ width: '96%' }} />
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>SET LEN</span>
          <span className={styles.bar}>
            <span className={styles.barFill} style={{ width: '78%' }} />
          </span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>RESTRAINT</span>
          <span className={styles.bar}>
            <span className={styles.barFill} style={{ width: '18%' }} />
          </span>
        </div>
      </div>

      <a className={styles.link} href={SOUNDCLOUD} target="_blank" rel="noopener">
        A: OPEN SOUNDCLOUD
      </a>
    </PanelFrame>
  );
}
