import { aboutLinks } from '../../data/links';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface PanelProps {
  press: Press;
  onClose: () => void;
}

export function LinksPanel({ press, onClose }: PanelProps) {
  const { index, setIndex, activeRef } = useListNav({
    length: aboutLinks.length,
    press,
    onCancel: onClose,
    onSelect: (i) => window.open(aboutLinks[i].href, '_blank', 'noopener'),
  });

  return (
    <PanelFrame title="CONTACT CENTER" onClose={onClose}>
      <p className={styles.detailText}>
        Always up for a good engineering problem, a powder day, or a late set. Pick a channel:
      </p>
      <ul className={styles.list} style={{ marginTop: 5 }}>
        {aboutLinks.map((link, i) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener"
              ref={i === index ? (el) => (activeRef.current = el) : undefined}
              className={i === index ? `${styles.row} ${styles.rowActive}` : styles.row}
              onMouseEnter={() => setIndex(i)}
              style={{ textDecoration: 'none' }}
            >
              {link.title.toUpperCase()}
              <span className={styles.rowMeta}>{link.subtitle}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className={styles.hint}>A: OPEN IN A NEW TAB &nbsp; B: BACK</p>
    </PanelFrame>
  );
}
