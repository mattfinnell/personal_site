import type { WorkEntry } from '../types';
import styles from './WorkCard.module.scss';

function tagClass(variant: 'fill' | 'outline-ink' | undefined) {
  if (variant === 'fill') return `${styles.tag} ${styles.tagFill}`;
  if (variant === 'outline-ink') return `${styles.tag} ${styles.tagOutlineInk}`;
  return styles.tag;
}

export function WorkCard({ entry }: { entry: WorkEntry }) {
  const accentClass = styles[entry.accent];
  const content = (
    <>
      <div className={styles.top}>
        <span className={styles.eyebrow}>{entry.eyebrow}</span>
        <i className={`${entry.eyebrowIcon} ${styles.icon}`} />
      </div>
      <div className={styles.title}>{entry.title}</div>
      <p className={styles.description}>{entry.description}</p>
      <div className={styles.tagRow}>
        {entry.tags.map((tag) => (
          <span key={tag.label} className={tagClass(tag.variant)}>
            {tag.label}
          </span>
        ))}
      </div>
    </>
  );

  if (entry.href) {
    return (
      <a
        href={entry.href}
        target="_blank"
        rel="noopener"
        className={`${styles.card} ${accentClass} ${styles.isLink}`}
      >
        {content}
      </a>
    );
  }

  return <div className={`${styles.card} ${accentClass}`}>{content}</div>;
}
