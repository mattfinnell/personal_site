import { workEntries } from '../../data/links';
import type { Press } from '../useInput';
import { PanelFrame } from './PanelFrame';
import { useListNav } from './useListNav';
import styles from './Panels.module.scss';

interface PanelProps {
  press: Press;
  onClose: () => void;
}

export function WorkPanel({ press, onClose }: PanelProps) {
  const { index, setIndex, activeRef } = useListNav({
    length: workEntries.length,
    press,
    onCancel: onClose,
    onSelect: (i) => {
      const href = workEntries[i].href;
      if (href) window.open(href, '_blank', 'noopener');
    },
  });

  const entry = workEntries[index];

  return (
    <PanelFrame title="BUILD LAB" onClose={onClose}>
      <ul className={styles.list}>
        {workEntries.map((item, i) => (
          <li key={item.title}>
            <button
              type="button"
              ref={i === index ? (el) => (activeRef.current = el) : undefined}
              className={i === index ? `${styles.row} ${styles.rowActive}` : styles.row}
              onMouseEnter={() => setIndex(i)}
              onClick={() => setIndex(i)}
            >
              {item.title}
              <span className={styles.rowMeta}>{item.eyebrow}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.detail}>
        <p className={styles.detailText}>{entry.description}</p>
        <div className={styles.tags}>
          {entry.tags.map((tag) => (
            <span
              key={tag.label}
              className={tag.variant === 'fill' ? `${styles.tag} ${styles.tagFill}` : styles.tag}
            >
              {tag.label}
            </span>
          ))}
        </div>
        {entry.href && (
          <a className={styles.link} href={entry.href} target="_blank" rel="noopener">
            A: OPEN LINK
          </a>
        )}
      </div>
    </PanelFrame>
  );
}
