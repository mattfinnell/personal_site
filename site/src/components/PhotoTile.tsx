import type { Photo } from '../types';
import styles from './PhotoTile.module.scss';

interface PhotoTileProps {
  photo: Photo;
  onClick: () => void;
}

export function PhotoTile({ photo, onClick }: PhotoTileProps) {
  return (
    <button type="button" className={styles.tile} title="View photo" onClick={onClick}>
      <span className={styles.placeholder}>
        <i className="ph ph-image" />
      </span>
      <span className={styles.caption}>
        <i className="ph ph-magnifying-glass-plus" />
        {photo.mtn}
      </span>
    </button>
  );
}
