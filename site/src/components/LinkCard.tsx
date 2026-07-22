import type { LinkItem } from '../types';
import styles from './LinkCard.module.scss';

export function LinkCard({ href, icon, title, subtitle }: LinkItem) {
  return (
    <a href={href} target="_blank" rel="noopener" className={styles.card}>
      <i className={`${icon} ${styles.icon}`} />
      <div className={styles.body}>
        <div className={styles.title}>{title}</div>
        <div className={styles.subtitle}>{subtitle}</div>
      </div>
      <i className={`ph ph-arrow-up-right ${styles.arrow}`} />
    </a>
  );
}
