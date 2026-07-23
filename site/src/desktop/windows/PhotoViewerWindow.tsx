import styles from './PhotoViewerWindow.module.scss';

export function PhotoViewerWindow({ mtn }: { mtn: string }) {
  return (
    <div className={styles.viewer}>
      <div className={styles.frame}>
        <i className="ph ph-mountains" />
      </div>
      <p className={styles.caption}>{mtn} · shot on a good snow day</p>
    </div>
  );
}
