import { workEntries } from '../../data/links';
import styles from './WorkWindow.module.scss';

export function WorkWindow() {
  return (
    <div className={styles.folder}>
      {workEntries.map((entry) => {
        const Tag = entry.href ? 'a' : 'div';
        return (
          <Tag
            key={entry.title}
            className={styles.file}
            {...(entry.href ? { href: entry.href, target: '_blank', rel: 'noopener' } : {})}
          >
            <span className={styles.fileIcon}>
              <i className={entry.eyebrowIcon} />
            </span>
            <span className={styles.fileName}>{entry.title}</span>
            <span className={styles.fileMeta}>{entry.eyebrow}</span>
            <span className={styles.fileDesc}>{entry.description}</span>
          </Tag>
        );
      })}
    </div>
  );
}
