import type { Photo } from '../types';
import styles from './Lightbox.module.scss';

interface LightboxProps {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onShift: (dir: 1 | -1) => void;
}

export function Lightbox({ photos, index, onClose, onShift }: LightboxProps) {
  const isOpen = index !== null;
  const photo = isOpen ? photos[index] : null;

  return (
    <div
      className={`${styles.lightbox} ${isOpen ? styles.isOpen : ''}`}
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button type="button" className={`${styles.lbBtn} ${styles.close}`} aria-label="Close" onClick={onClose}>
        <i className="ph ph-x" />
      </button>
      <button
        type="button"
        className={`${styles.lbBtn} ${styles.prev}`}
        aria-label="Previous"
        onClick={(e) => {
          e.stopPropagation();
          onShift(-1);
        }}
      >
        <i className="ph ph-arrow-left" />
      </button>
      <button
        type="button"
        className={`${styles.lbBtn} ${styles.next}`}
        aria-label="Next"
        onClick={(e) => {
          e.stopPropagation();
          onShift(1);
        }}
      >
        <i className="ph ph-arrow-right" />
      </button>
      <figure className={styles.figure} onClick={(e) => e.stopPropagation()}>
        <div className={styles.media}>
          <div className={styles.placeholder}>
            <i className="ph ph-image" />
          </div>
        </div>
        <figcaption className={styles.caption}>
          <i className="ph ph-mountains" />
          <span>{photo?.mtn ?? ''}</span>
        </figcaption>
      </figure>
    </div>
  );
}
